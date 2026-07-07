import { ChartConfig, ColumnInfo, HRMetrics, HRColumnMapping } from '../types';

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#6366f1', '#ec4899', '#8b5cf6', '#14b8a6'];

export function generateCharts(
  data: any[],
  columns: ColumnInfo[],
  isHR: boolean,
  hrMetrics?: HRMetrics | null,
  hrMapping?: HRColumnMapping | null
): ChartConfig[] {
  const charts: ChartConfig[] = [];
  if (!data || data.length === 0) return charts;

  if (isHR && hrMetrics && hrMapping) {
    // HR Specific Charts
    
    // 1. Department Distribution
    if (Object.keys(hrMetrics.departmentDistribution).length > 0) {
      const deptData = Object.entries(hrMetrics.departmentDistribution)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
        
      charts.push({
        title: 'Phân bổ nhân sự theo phòng ban',
        type: 'bar',
        data: deptData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: [COLORS[0]]
      });
    }

    // 2. Gender Distribution
    if (Object.keys(hrMetrics.genderDistribution).length > 0) {
      const genderData = Object.entries(hrMetrics.genderDistribution)
        .map(([name, value]) => ({ name, value }));
        
      charts.push({
        title: 'Cơ cấu giới tính',
        type: 'pie',
        data: genderData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: COLORS.slice(0, genderData.length)
      });
    }

    // 3. Age Distribution
    if (Object.keys(hrMetrics.ageDistribution).length > 0) {
      const ageData = Object.entries(hrMetrics.ageDistribution)
        .map(([name, value]) => ({ name, value }));
        
      charts.push({
        title: 'Phân bổ độ tuổi',
        type: 'bar',
        data: ageData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: [COLORS[2]]
      });
    }

    // 4. Salary by Department
    if (Object.keys(hrMetrics.salaryByDepartment).length > 0) {
      const salData = Object.entries(hrMetrics.salaryByDepartment)
        .map(([name, value]) => ({ name, value: Math.round(value) }))
        .sort((a, b) => b.value - a.value);
        
      charts.push({
        title: 'Lương trung bình theo phòng ban',
        type: 'bar',
        data: salData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: [COLORS[3]]
      });
    }

    // 5. Hiring Trend
    if (Object.keys(hrMetrics.hiringTrend).length > 0) {
      const trendData = Object.entries(hrMetrics.hiringTrend)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => a.name.localeCompare(b.name));
        
      charts.push({
        title: 'Xu hướng tuyển dụng theo năm',
        type: 'line',
        data: trendData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: [COLORS[4]]
      });
    }
    
    // 6. Performance Distribution
    if (Object.keys(hrMetrics.performanceDistribution).length > 0) {
      const perfData = Object.entries(hrMetrics.performanceDistribution)
        .map(([name, value]) => ({ name, value }));
        
      charts.push({
        title: 'Phân bổ đánh giá hiệu suất',
        type: 'pie',
        data: perfData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: COLORS.slice(0, perfData.length)
      });
    }

  } else {
    // General Data Charts
    const categoricalColumns = columns.filter(c => c.type === 'categorical').sort((a, b) => b.uniqueCount - a.uniqueCount);
    const numericColumns = columns.filter(c => c.type === 'numeric');

    // Generate bar charts for top categorical columns
    categoricalColumns.slice(0, 4).forEach((col, i) => {
      const counts: Record<string, number> = {};
      data.forEach(row => {
        const val = String(row[col.name] || 'N/A');
        counts[val] = (counts[val] || 0) + 1;
      });
      
      const chartData = Object.entries(counts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10); // Limit to top 10 categories
        
      charts.push({
        title: `Phân bổ ${col.name}`,
        type: 'bar',
        data: chartData,
        categoryKey: 'name',
        valueKey: 'value',
        colors: [COLORS[i % COLORS.length]]
      });
    });

    // Generate scatter plot if we have at least 2 numeric columns
    if (numericColumns.length >= 2) {
      const col1 = numericColumns[0].name;
      const col2 = numericColumns[1].name;
      
      const scatterData = data
        .filter(row => row[col1] !== null && row[col2] !== null)
        .map(row => ({
          x: Number(row[col1]),
          y: Number(row[col2])
        }))
        .filter(pt => !isNaN(pt.x) && !isNaN(pt.y))
        .slice(0, 500); // Limit points for performance
        
      charts.push({
        title: `Tương quan: ${col1} vs ${col2}`,
        type: 'scatter',
        data: scatterData,
        xKey: 'x',
        yKey: 'y',
        colors: [COLORS[5]]
      });
    }
  }

  return charts;
}
