import React, { useState, useEffect } from 'react';
import { AppState, GeminiSettings } from './types';
import { parseExcelFile } from './utils/excelParser';
import { analyzeColumns } from './utils/columnAnalyzer';
import { calculateNumericStats, calculateCorrelationMatrix, getDatasetMetadata } from './utils/statistics';
import { isHRDataset, mapHRColumns, calculateHRMetrics } from './utils/hrDetector';
import { getFilterOptions, applyFilters } from './utils/dataFilter';
import { generateInsights } from './utils/insightGenerator';
import { generateCharts } from './utils/chartGenerator';
import { generateAIReport } from './utils/geminiService';

import KPICards from './components/KPICards';
import FilterBar from './components/FilterBar';
import ChartGrid from './components/ChartGrid';
import AIReport from './components/AIReport';
import { BarChart3, Settings, Moon, Sun, Upload, Sparkles, FileSpreadsheet } from 'lucide-react';
import { Button } from './components/ui/button';

const defaultSettings: GeminiSettings = {
  apiKey: '',
  model: 'gemini-2.5-pro',
  temperature: 0.7,
  maxOutputTokens: 2048
};

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(
    (localStorage.getItem('hr-analytics-theme') as 'light' | 'dark') || 'light'
  );
  
  const [settings, setSettings] = useState<GeminiSettings>(() => {
    const saved = localStorage.getItem('hr-analytics-settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [state, setState] = useState<Partial<AppState>>({
    rawData: [],
    filteredData: [],
    columns: [],
    metadata: null,
    fileName: '',
    fileSize: 0,
    sheetNames: [],
    selectedSheet: '',
    isHRData: false,
    hrMapping: null,
    hrMetrics: null,
    filters: {},
    filterOptions: {},
    numericStats: {},
    correlationMatrix: null,
    insights: [],
    charts: [],
    aiReport: '',
    isLoading: false,
    isGeneratingReport: false,
    activeTab: 'overview'
  });

  const [rawWorkbookSheets, setRawWorkbookSheets] = useState<Record<string, any[]>>({});

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('hr-analytics-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const processData = (data: any[], currentFilters = {}) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    setTimeout(() => {
      try {
        const columns = analyzeColumns(data);
        const filteredData = applyFilters(data, currentFilters, columns);
        
        const filteredColumns = analyzeColumns(filteredData);
        const metadata = getDatasetMetadata(filteredData, filteredColumns);
        
        const numericStats: Record<string, any> = {};
        metadata.numericColumns.forEach(col => {
          const values = filteredData.map(row => Number(row[col])).filter(v => !isNaN(v));
          numericStats[col] = calculateNumericStats(values);
        });
        
        const correlationMatrix = metadata.numericColumns.length >= 2 
          ? calculateCorrelationMatrix(filteredData, metadata.numericColumns) 
          : null;
          
        const isHR = isHRDataset(filteredColumns);
        let hrMapping = null;
        let hrMetrics = null;
        
        if (isHR) {
          hrMapping = mapHRColumns(filteredColumns, filteredData);
          hrMetrics = calculateHRMetrics(filteredData, hrMapping);
        }
        
        const filterOptions = getFilterOptions(data, columns);
        
        const insights = generateInsights(filteredData, filteredColumns, metadata, numericStats, isHR, hrMetrics, hrMapping);
        const charts = generateCharts(filteredData, filteredColumns, isHR, hrMetrics, hrMapping);
        
        setState(prev => ({
          ...prev,
          filteredData,
          columns: filteredColumns,
          metadata,
          isHRData: isHR,
          hrMapping,
          hrMetrics,
          filterOptions,
          numericStats,
          correlationMatrix,
          insights,
          charts,
          isLoading: false
        }));
      } catch (err) {
        console.error('Error processing data:', err);
        setState(prev => ({ ...prev, isLoading: false }));
        alert('Có lỗi xảy ra khi phân tích dữ liệu!');
      }
    }, 50);
  };

  const handleFileSelect = async (file: File) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, fileName: file.name, fileSize: file.size }));
      const { sheetNames, sheets } = await parseExcelFile(file);
      
      setRawWorkbookSheets(sheets);
      
      setState(prev => ({ 
        ...prev, 
        sheetNames,
        selectedSheet: sheetNames[0]
      }));
      
      if (sheetNames.length > 0 && sheets[sheetNames[0]]) {
        setState(prev => ({ ...prev, rawData: sheets[sheetNames[0]], filters: {}, aiReport: '' }));
        processData(sheets[sheetNames[0]], {});
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    } catch (err) {
      console.error(err);
      alert('Không thể đọc file Excel. Vui lòng kiểm tra lại!');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleGenerateReport = async () => {
    const apiKey = prompt('Vui lòng nhập Gemini API Key (tạm thời qua prompt):', settings.apiKey);
    if (apiKey !== null) {
      setSettings(prev => ({ ...prev, apiKey }));
      
      if (!state.metadata || !state.columns) return;
      
      setState(prev => ({ ...prev, isGeneratingReport: true, activeTab: 'ai-report' }));
      
      try {
        const report = await generateAIReport({
          metadata: state.metadata,
          columns: state.columns,
          stats: state.numericStats || {},
          correlationMatrix: state.correlationMatrix,
          insights: state.insights || [],
          isHR: state.isHRData || false,
          hrMetrics: state.hrMetrics,
          settings: { ...settings, apiKey }
        });
        
        setState(prev => ({ ...prev, aiReport: report, isGeneratingReport: false }));
      } catch (err: any) {
        console.error(err);
        alert('Lỗi tạo báo cáo: ' + err.message);
        setState(prev => ({ ...prev, isGeneratingReport: false }));
      }
    }
  };

  const hasData = !!state.filteredData && state.filteredData.length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col font-sans">
      <header className="sticky top-0 z-50 p-4 border-b bg-background/80 backdrop-blur-xl flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent hidden sm:block">
            HR Analytics Dashboard
          </h1>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <Button variant="outline" size="sm" onClick={() => document.getElementById('file-upload')?.click()} className="gap-2">
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Tải lên Excel</span>
          </Button>
          <input id="file-upload" type="file" className="hidden" accept=".xlsx, .xls" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} />
          
          {hasData && (
            <Button size="sm" onClick={handleGenerateReport} className="gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 border-0 text-white">
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">Báo cáo AI</span>
            </Button>
          )}

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </Button>
        </div>
      </header>
      
      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        {!hasData ? (
           <div className="flex items-center justify-center h-[70vh]">
              <div 
                className="text-center p-12 border-2 border-dashed border-primary/30 rounded-2xl bg-card max-w-lg w-full shadow-sm hover:border-primary/60 transition-colors cursor-pointer"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                 <div className="bg-primary/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                   <FileSpreadsheet className="w-10 h-10 text-primary" />
                 </div>
                 <h3 className="text-2xl font-semibold mb-2">Tải lên dữ liệu của bạn</h3>
                 <p className="text-muted-foreground mb-6">Kéo thả file Excel (.xlsx) vào đây hoặc click để chọn file từ máy tính.</p>
                 <Button>Chọn File Excel</Button>
                 {state.isLoading && <p className="text-primary mt-6 flex items-center justify-center gap-2"><Sparkles className="w-4 h-4 animate-spin"/> Đang phân tích dữ liệu...</p>}
              </div>
           </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Tổng quan dữ liệu</h2>
                <p className="text-muted-foreground mt-1">Đang hiển thị {state.isHRData ? 'Dashboard Nhân Sự (HR)' : 'Dashboard Thống Kê Tổng Quát'}</p>
              </div>
            </div>
            
            {state.metadata && <KPICards metadata={state.metadata} />}
            
            {state.filterOptions && state.filters && (
              <FilterBar 
                filterOptions={state.filterOptions} 
                filters={state.filters} 
                onFilterChange={(col, vals) => {
                  const newFilters = { ...state.filters, [col]: vals };
                  setState(prev => ({ ...prev, filters: newFilters }));
                  processData(state.rawData || [], newFilters);
                }} 
                onClearFilters={() => {
                  setState(prev => ({ ...prev, filters: {} }));
                  processData(state.rawData || [], {});
                }} 
              />
            )}

            <div className="space-y-8">
              {state.activeTab === 'ai-report' ? (
                <AIReport report={state.aiReport || ''} isGenerating={state.isGeneratingReport || false} onGenerate={handleGenerateReport} hasApiKey={!!settings.apiKey} />
              ) : (
                <>
                  <ChartGrid charts={state.charts || []} />
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
