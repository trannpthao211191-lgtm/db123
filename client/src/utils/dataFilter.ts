import { ColumnInfo, FilterState } from '../types';

export function getFilterOptions(data: any[], columns: ColumnInfo[]): Record<string, string[]> {
  const options: Record<string, string[]> = {};
  
  columns.forEach(col => {
    if (col.type === 'categorical') {
      const counts: Record<string, number> = {};
      data.forEach(row => {
        const val = row[col.name];
        if (val !== null && val !== undefined && val !== '') {
          const strVal = String(val);
          counts[strVal] = (counts[strVal] || 0) + 1;
        }
      });
      
      // Get top 20 most frequent values for the filter to avoid massive dropdowns
      options[col.name] = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(entry => entry[0])
        .sort((a, b) => a.localeCompare(b));
    } else if (col.type === 'date') {
      const years = new Set<string>();
      data.forEach(row => {
        const val = row[col.name];
        if (val) {
          const date = new Date(val);
          if (!isNaN(date.getTime())) {
            years.add(date.getFullYear().toString());
          }
        }
      });
      
      if (years.size > 0) {
        options[col.name] = Array.from(years).sort((a, b) => b.localeCompare(a));
      }
    }
  });
  
  return options;
}

export function applyFilters(data: any[], filters: FilterState, columns: ColumnInfo[]): any[] {
  if (Object.keys(filters).length === 0) return data;
  
  // Only keep filters that have selections
  const activeFilters = Object.entries(filters).filter(([_, values]) => values.length > 0);
  
  if (activeFilters.length === 0) return data;

  return data.filter(row => {
    // Row must match ALL active filters (AND logic)
    return activeFilters.every(([colName, selectedValues]) => {
      const rowValue = row[colName];
      if (rowValue === null || rowValue === undefined || rowValue === '') return false;
      
      const colInfo = columns.find(c => c.name === colName);
      
      if (colInfo?.type === 'date') {
        const date = new Date(rowValue);
        if (isNaN(date.getTime())) return false;
        const year = date.getFullYear().toString();
        return selectedValues.includes(year);
      }
      
      return selectedValues.includes(String(rowValue));
    });
  });
}
