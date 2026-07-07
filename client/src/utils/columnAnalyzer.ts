import { ColumnInfo } from '../types';

export function isDateValue(value: any): boolean {
  if (value instanceof Date && !isNaN(value.getTime())) return true;
  if (typeof value === 'string') {
    // Check common date formats
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    const ymdRegex = /^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}/;
    const dmyRegex = /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}/;
    
    if (isoRegex.test(value) || ymdRegex.test(value) || dmyRegex.test(value)) {
      const d = new Date(value);
      return !isNaN(d.getTime());
    }
  }
  return false;
}

export function isNumericValue(value: any): boolean {
  if (typeof value === 'number') return !isNaN(value);
  if (typeof value === 'string' && value.trim() !== '') {
    return !isNaN(Number(value));
  }
  return false;
}

export function analyzeColumns(data: any[]): ColumnInfo[] {
  if (!data || data.length === 0) return [];

  // Extract all unique keys from all rows
  const keysSet = new Set<string>();
  data.forEach(row => {
    Object.keys(row).forEach(key => keysSet.add(key));
  });
  
  const columns = Array.from(keysSet);
  const totalRows = data.length;
  
  return columns.map(col => {
    let missingCount = 0;
    let numericCount = 0;
    let dateCount = 0;
    let validCount = 0;
    const uniqueValues = new Set<any>();
    const sampleValues: any[] = [];

    data.forEach(row => {
      const val = row[col];
      
      if (val === null || val === undefined || val === '' || val === 'N/A' || val === 'n/a' || val === '-') {
        missingCount++;
      } else {
        validCount++;
        uniqueValues.add(val);
        
        if (sampleValues.length < 5 && !sampleValues.includes(val)) {
          sampleValues.push(val);
        }
        
        if (isNumericValue(val)) {
          numericCount++;
        } else if (isDateValue(val)) {
          dateCount++;
        }
      }
    });

    let type: 'numeric' | 'categorical' | 'date' | 'unknown' = 'unknown';
    
    if (validCount > 0) {
      if (numericCount / validCount >= 0.6) {
        type = 'numeric';
      } else if (dateCount / validCount >= 0.6) {
        type = 'date';
      } else {
        type = 'categorical';
      }
    }

    return {
      name: col,
      type,
      missingCount,
      missingRate: missingCount / totalRows,
      uniqueCount: uniqueValues.size,
      sampleValues
    };
  });
}
