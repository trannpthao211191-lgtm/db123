import { ColumnInfo, NumericStats, DatasetMetadata } from '../types';

export function calculateNumericStats(values: number[]): NumericStats {
  const validValues = values.filter(v => typeof v === 'number' && !isNaN(v)).sort((a, b) => a - b);
  
  if (validValues.length === 0) {
    return {
      mean: 0, median: 0, mode: [], max: 0, min: 0, variance: 0, stdDev: 0,
      q1: 0, q2: 0, q3: 0, iqr: 0, outliers: [], skewness: 0, kurtosis: 0
    };
  }

  const n = validValues.length;
  const sum = validValues.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  
  const min = validValues[0];
  const max = validValues[n - 1];
  
  // Median (Q2)
  const median = n % 2 === 0 
    ? (validValues[n/2 - 1] + validValues[n/2]) / 2 
    : validValues[Math.floor(n/2)];
    
  // Mode
  const frequency: Record<number, number> = {};
  let maxFreq = 0;
  validValues.forEach(v => {
    frequency[v] = (frequency[v] || 0) + 1;
    if (frequency[v] > maxFreq) maxFreq = frequency[v];
  });
  const mode = Object.keys(frequency).filter(k => frequency[Number(k)] === maxFreq).map(Number);
  
  // Variance & StdDev
  const sumSquaredDiff = validValues.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
  const variance = sumSquaredDiff / n;
  const stdDev = Math.sqrt(variance);
  
  // Quartiles
  const q1Index = Math.floor(n * 0.25);
  const q3Index = Math.floor(n * 0.75);
  const q1 = validValues[q1Index];
  const q3 = validValues[q3Index];
  const iqr = q3 - q1;
  
  // Outliers
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  const outliers = validValues.filter(v => v < lowerBound || v > upperBound);
  
  // Skewness and Kurtosis
  let sumCubed = 0;
  let sumQuad = 0;
  validValues.forEach(v => {
    const diff = v - mean;
    sumCubed += Math.pow(diff, 3);
    sumQuad += Math.pow(diff, 4);
  });
  
  const skewness = stdDev > 0 ? (sumCubed / n) / Math.pow(stdDev, 3) : 0;
  const kurtosis = stdDev > 0 ? (sumQuad / n) / Math.pow(stdDev, 4) - 3 : 0;

  return { mean, median, mode, max, min, variance, stdDev, q1, q2: median, q3, iqr, outliers, skewness, kurtosis };
}

export function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;
  
  for (let i = 0; i < n; i++) {
    sumXY += x[i] * y[i];
    sumX2 += x[i] * x[i];
    sumY2 += y[i] * y[i];
  }
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  if (denominator === 0) return 0;
  return numerator / denominator;
}

export function calculateCorrelationMatrix(data: any[], numericColumns: string[]): { columns: string[]; matrix: number[][] } {
  const matrix: number[][] = Array(numericColumns.length).fill(0).map(() => Array(numericColumns.length).fill(0));
  
  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = 0; j <= i; j++) {
      if (i === j) {
        matrix[i][j] = 1;
      } else {
        const col1 = numericColumns[i];
        const col2 = numericColumns[j];
        
        const x: number[] = [];
        const y: number[] = [];
        
        data.forEach(row => {
          const val1 = Number(row[col1]);
          const val2 = Number(row[col2]);
          if (!isNaN(val1) && !isNaN(val2)) {
            x.push(val1);
            y.push(val2);
          }
        });
        
        const corr = calculateCorrelation(x, y);
        matrix[i][j] = corr;
        matrix[j][i] = corr;
      }
    }
  }
  
  return { columns: numericColumns, matrix };
}

export function getDatasetMetadata(data: any[], columns: ColumnInfo[]): DatasetMetadata {
  const totalRows = data.length;
  const totalColumns = columns.length;
  
  const numericColumns = columns.filter(c => c.type === 'numeric').map(c => c.name);
  const categoricalColumns = columns.filter(c => c.type === 'categorical').map(c => c.name);
  const dateColumns = columns.filter(c => c.type === 'date').map(c => c.name);
  
  let missingCells = 0;
  const columnsWithMissing: string[] = [];
  
  columns.forEach(col => {
    missingCells += col.missingCount;
    if (col.missingCount > 0) {
      columnsWithMissing.push(col.name);
    }
  });
  
  const totalCells = totalRows * totalColumns;
  const missingRate = totalCells > 0 ? missingCells / totalCells : 0;
  const validRate = 1 - missingRate;
  
  return {
    totalRows,
    totalColumns,
    numericColumns,
    categoricalColumns,
    dateColumns,
    missingCells,
    totalCells,
    missingRate,
    validRate,
    columnsWithMissing
  };
}
