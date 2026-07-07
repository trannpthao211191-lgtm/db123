import React from 'react';
import { motion } from 'framer-motion';
import { DatasetMetadata } from '../types';
import { Database, Columns3, Hash, Tag, Calendar, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface KPICardsProps {
  metadata: DatasetMetadata;
}

export default function KPICards({ metadata }: KPICardsProps) {
  const kpis = [
    { label: 'Tổng số bản ghi', value: metadata.totalRows.toLocaleString(), icon: Database, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Tổng số cột', value: metadata.totalColumns, icon: Columns3, color: 'text-violet-500', bg: 'bg-violet-500/10' },
    { label: 'Cột Dữ liệu Số', value: metadata.numericColumns.length, icon: Hash, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Cột Phân loại', value: metadata.categoricalColumns.length, icon: Tag, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Cột Ngày tháng', value: metadata.dateColumns.length, icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Cột thiếu dữ liệu', value: metadata.columnsWithMissing.length, icon: AlertCircle, color: metadata.columnsWithMissing.length > 0 ? 'text-amber-500' : 'text-emerald-500', bg: metadata.columnsWithMissing.length > 0 ? 'bg-amber-500/10' : 'bg-emerald-500/10' },
    { label: 'Tỷ lệ dữ liệu thiếu', value: (metadata.missingRate * 100).toFixed(2) + '%', icon: AlertTriangle, color: metadata.missingRate > 0.1 ? 'text-red-500' : 'text-emerald-500', bg: metadata.missingRate > 0.1 ? 'bg-red-500/10' : 'bg-emerald-500/10' },
    { label: 'Tỷ lệ hợp lệ', value: (metadata.validRate * 100).toFixed(2) + '%', icon: CheckCircle, color: metadata.validRate < 0.9 ? 'text-amber-500' : 'text-emerald-500', bg: metadata.validRate < 0.9 ? 'bg-amber-500/10' : 'bg-emerald-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {kpis.map((kpi, i) => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
          className="p-4 rounded-xl border bg-card shadow-sm flex items-center space-x-4 hover:shadow-md transition-shadow"
        >
          <div className={`p-3 rounded-lg ${kpi.bg}`}>
            <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
            <h4 className="text-2xl font-bold tracking-tight">{kpi.value}</h4>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
