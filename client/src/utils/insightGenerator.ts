import { ColumnInfo, DatasetMetadata, NumericStats, InsightItem, HRMetrics, HRColumnMapping } from '../types';

export function generateInsights(
  data: any[], 
  columns: ColumnInfo[], 
  metadata: DatasetMetadata, 
  numericStats: Record<string, NumericStats>, 
  isHR: boolean, 
  hrMetrics?: HRMetrics | null,
  hrMapping?: HRColumnMapping | null
): InsightItem[] {
  const insights: InsightItem[] = [];
  
  if (data.length === 0) return insights;

  // 1. Basic Metadata Insight
  insights.push({
    title: 'Tổng quan dữ liệu',
    description: `Tập dữ liệu có ${metadata.totalRows} dòng và ${metadata.totalColumns} cột.`,
    type: 'info',
    icon: 'Database',
    value: metadata.totalRows
  });

  // 2. Missing Data Warning
  if (metadata.missingRate > 0.1) {
    insights.push({
      title: 'Cảnh báo dữ liệu thiếu',
      description: `Tỷ lệ dữ liệu bị thiếu khá cao (${(metadata.missingRate * 100).toFixed(1)}%). Cần kiểm tra lại quy trình thu thập.`,
      type: 'warning',
      icon: 'AlertTriangle',
      value: `${(metadata.missingRate * 100).toFixed(1)}%`
    });
  }

  // 3. Outlier Detection
  let maxOutliersCol = '';
  let maxOutliersCount = 0;
  
  Object.keys(numericStats).forEach(col => {
    const stats = numericStats[col];
    if (stats.outliers && stats.outliers.length > maxOutliersCount) {
      maxOutliersCount = stats.outliers.length;
      maxOutliersCol = col;
    }
  });
  
  if (maxOutliersCount > 0) {
    insights.push({
      title: 'Bất thường dữ liệu',
      description: `Cột "${maxOutliersCol}" có ${maxOutliersCount} giá trị ngoại lệ (outliers) khác biệt so với phần còn lại.`,
      type: 'warning',
      icon: 'AlertTriangle',
      value: maxOutliersCount
    });
  }

  // HR Specific Insights
  if (isHR && hrMetrics && hrMapping) {
    // 4. Highest Salary Department
    if (Object.keys(hrMetrics.salaryByDepartment).length > 0) {
      const depts = Object.entries(hrMetrics.salaryByDepartment).sort((a, b) => b[1] - a[1]);
      if (depts.length > 0) {
        insights.push({
          title: 'Phòng ban lương cao nhất',
          description: `Phòng ban "${depts[0][0]}" có mức lương trung bình cao nhất hệ thống.`,
          type: 'success',
          icon: 'DollarSign',
          value: Math.round(depts[0][1]).toLocaleString()
        });
      }
    }
    
    // 5. Largest Department
    if (Object.keys(hrMetrics.departmentDistribution).length > 0) {
      const depts = Object.entries(hrMetrics.departmentDistribution).sort((a, b) => b[1] - a[1]);
      if (depts.length > 0) {
        insights.push({
          title: 'Quy mô phòng ban',
          description: `Phòng ban "${depts[0][0]}" đông nhân sự nhất chiếm ${((depts[0][1] / hrMetrics.headcount) * 100).toFixed(1)}%.`,
          type: 'info',
          icon: 'Users',
          value: depts[0][1]
        });
      }
    }
    
    // 6. Turnover Warning
    if (hrMetrics.turnoverRate > 0.15) {
      insights.push({
        title: 'Cảnh báo nghỉ việc',
        description: `Tỷ lệ nghỉ việc cao ở mức ${(hrMetrics.turnoverRate * 100).toFixed(1)}%. Cần có chính sách giữ chân nhân tài.`,
        type: 'danger',
        icon: 'TrendingDown',
        value: `${(hrMetrics.turnoverRate * 100).toFixed(1)}%`
      });
    } else if (hrMetrics.turnoverRate > 0) {
      insights.push({
        title: 'Tỷ lệ giữ chân nhân viên',
        description: `Tỷ lệ giữ chân nhân sự khá tốt ở mức ${(hrMetrics.retentionRate * 100).toFixed(1)}%.`,
        type: 'success',
        icon: 'Award',
        value: `${(hrMetrics.retentionRate * 100).toFixed(1)}%`
      });
    }
    
    // 7. Age Group
    if (Object.keys(hrMetrics.ageDistribution).length > 0) {
      const ages = Object.entries(hrMetrics.ageDistribution).sort((a, b) => b[1] - a[1]);
      if (ages.length > 0 && ages[0][1] > 0) {
        insights.push({
          title: 'Độ tuổi chủ đạo',
          description: `Phần lớn nhân sự thuộc nhóm tuổi ${ages[0][0]}, cho thấy độ tuổi lao động trung bình của công ty.`,
          type: 'info',
          icon: 'Users',
          value: ages[0][1]
        });
      }
    }
  } else {
    // General Insights
    const catCols = columns.filter(c => c.type === 'categorical');
    if (catCols.length > 0) {
      const maxUniqueCol = catCols.reduce((prev, current) => (prev.uniqueCount > current.uniqueCount) ? prev : current);
      if (maxUniqueCol.uniqueCount > 0) {
        insights.push({
          title: 'Đa dạng phân loại',
          description: `Biến phân loại "${maxUniqueCol.name}" có số lượng giá trị độc nhất nhiều nhất (${maxUniqueCol.uniqueCount}).`,
          type: 'info',
          icon: 'Tag',
          value: maxUniqueCol.uniqueCount
        });
      }
    }
  }

  // Cap at 10 insights
  return insights.slice(0, 10);
}
