export interface ColumnInfo {
  name: string;
  type: 'numeric' | 'categorical' | 'date' | 'unknown';
  missingCount: number;
  missingRate: number;
  uniqueCount: number;
  sampleValues: any[];
}

export interface NumericStats {
  mean: number;
  median: number;
  mode: number[];
  max: number;
  min: number;
  variance: number;
  stdDev: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  outliers: number[];
  skewness: number;
  kurtosis: number;
}

export interface DatasetMetadata {
  totalRows: number;
  totalColumns: number;
  numericColumns: string[];
  categoricalColumns: string[];
  dateColumns: string[];
  missingCells: number;
  totalCells: number;
  missingRate: number;
  validRate: number;
  columnsWithMissing: string[];
}

export interface GeminiSettings {
  apiKey: string;
  model: 'gemini-2.5-pro' | 'gemini-2.5-flash';
  temperature: number;
  maxOutputTokens: number;
}

export interface FilterState {
  [columnName: string]: string[];
}

export interface InsightItem {
  title: string;
  description: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  icon: string;
  value?: string | number;
}

export interface ChartConfig {
  type: 'bar' | 'pie' | 'line' | 'area' | 'scatter' | 'radar' | 'histogram' | 'heatmap' | 'treemap' | 'box' | 'stacked-bar' | 'bubble';
  title: string;
  data: any[];
  xKey?: string;
  yKey?: string;
  categoryKey?: string;
  valueKey?: string;
  colors?: string[];
}

export interface HRColumnMapping {
  age?: string;
  gender?: string;
  department?: string;
  salary?: string;
  performance?: string;
  experience?: string;
  education?: string;
  jobLevel?: string;
  location?: string;
  status?: string;
  joiningDate?: string;
  resignationDate?: string;
  manager?: string;
  employeeName?: string;
  employeeId?: string;
  position?: string;
}

export interface HRMetrics {
  headcount: number;
  genderDistribution: Record<string, number>;
  departmentDistribution: Record<string, number>;
  avgSalary: number;
  medianSalary: number;
  avgAge: number;
  ageDistribution: Record<string, number>;
  avgExperience: number;
  turnoverRate: number;
  retentionRate: number;
  performanceDistribution: Record<string, number>;
  educationDistribution: Record<string, number>;
  locationDistribution: Record<string, number>;
  salaryByDepartment: Record<string, number>;
  salaryByGender: Record<string, number>;
  hiringTrend: Record<string, number>;
  attritionTrend: Record<string, number>;
}

export interface AppState {
  rawData: any[];
  filteredData: any[];
  columns: ColumnInfo[];
  metadata: DatasetMetadata | null;
  fileName: string;
  fileSize: number;
  sheetNames: string[];
  selectedSheet: string;
  isHRData: boolean;
  hrMapping: HRColumnMapping | null;
  hrMetrics: HRMetrics | null;
  filters: FilterState;
  filterOptions: Record<string, string[]>;
  numericStats: Record<string, NumericStats>;
  correlationMatrix: { columns: string[]; matrix: number[][] } | null;
  insights: InsightItem[];
  charts: ChartConfig[];
  aiReport: string;
  isLoading: boolean;
  isGeneratingReport: boolean;
  activeTab: string;
  settings: GeminiSettings;
}
