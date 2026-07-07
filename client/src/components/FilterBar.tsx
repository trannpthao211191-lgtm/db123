import React from 'react';
import { motion } from 'framer-motion';
import { FilterState } from '../types';
import { X, Filter } from 'lucide-react';
import { Button } from './ui/button';

interface FilterBarProps {
  filterOptions: Record<string, string[]>;
  filters: FilterState;
  onFilterChange: (column: string, values: string[]) => void;
  onClearFilters: () => void;
}

export default function FilterBar({ filterOptions, filters, onFilterChange, onClearFilters }: FilterBarProps) {
  const activeFiltersCount = Object.values(filters).filter(f => f.length > 0).length;

  if (Object.keys(filterOptions).length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="bg-card border rounded-xl p-4 mb-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Bộ lọc dữ liệu động</h3>
        </div>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-muted-foreground h-8">
            <X className="w-4 h-4 mr-2" />
            Xóa bộ lọc ({activeFiltersCount})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        {Object.entries(filterOptions).map(([col, options]) => (
          <div key={col} className="w-full md:w-48">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">{col}</label>
            <select
              className="w-full flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={filters[col]?.[0] || ""}
              onChange={(e) => {
                const val = e.target.value;
                onFilterChange(col, val ? [val] : []);
              }}
            >
              <option value="">Tất cả</option>
              {options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
