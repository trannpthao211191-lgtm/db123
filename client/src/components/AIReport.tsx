import React, { useState } from 'react';
import { GeminiSettings } from '../types';
import { Sparkles, FileText, Download, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { exportToPDF, exportReportToWord } from '../utils/exportService';

interface AIReportProps {
  report: string;
  isGenerating: boolean;
  onGenerate: () => void;
  hasApiKey: boolean;
}

export default function AIReport({ report, isGenerating, onGenerate, hasApiKey }: AIReportProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF('ai-report-content', 'HR-AI-Report');
    } catch (e) {
      alert('Có lỗi khi xuất PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWord = () => {
    const htmlContent = document.getElementById('ai-report-content')?.innerHTML;
    if (htmlContent) {
      exportReportToWord(htmlContent, 'HR-AI-Report');
    }
  };

  if (!report && !isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center border rounded-xl bg-card shadow-sm">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Sparkles className="w-10 h-10 text-primary" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Phân tích chuyên sâu bằng AI</h3>
        <p className="text-muted-foreground mb-8 max-w-lg">
          Gemini AI sẽ phân tích bộ dữ liệu của bạn, phát hiện các xu hướng, bất thường và đưa ra các khuyến nghị chuyên môn dành cho bộ phận HR và Ban Giám đốc.
        </p>
        <Button size="lg" onClick={onGenerate} className="gap-2" disabled={!hasApiKey}>
          <Sparkles className="w-5 h-5" />
          Tạo báo cáo AI ngay
        </Button>
        {!hasApiKey && (
          <p className="text-sm text-amber-500 mt-4 bg-amber-500/10 px-4 py-2 rounded-md">
            Yêu cầu nhập Gemini API Key trong phần Settings (Cài đặt).
          </p>
        )}
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center border rounded-xl bg-card shadow-sm">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <h3 className="text-xl font-medium">AI đang phân tích dữ liệu...</h3>
        <p className="text-muted-foreground mt-2">Quá trình này có thể mất từ 15-30 giây.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={handleExportWord} className="gap-2">
          <FileText className="w-4 h-4" /> Xuất Word
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={isExporting} className="gap-2">
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Xuất PDF
        </Button>
      </div>
      
      <div 
        id="ai-report-content" 
        className="bg-card border rounded-xl p-8 shadow-sm prose prose-slate dark:prose-invert max-w-none 
        prose-headings:text-primary prose-a:text-blue-500 prose-table:border-collapse prose-th:bg-muted prose-th:p-2 prose-td:p-2 prose-td:border-b"
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {report}
        </ReactMarkdown>
      </div>
    </div>
  );
}
