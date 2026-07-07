import React from 'react';
import { motion } from 'framer-motion';
import { ChartConfig } from '../types';
import { 
  BarChart, Bar, PieChart, Pie, LineChart, Line, AreaChart, Area, 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface ChartGridProps {
  charts: ChartConfig[];
}

export default function ChartGrid({ charts }: ChartGridProps) {
  const renderChart = (config: ChartConfig) => {
    switch (config.type) {
      case 'bar':
      case 'histogram':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={config.data} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
              <XAxis dataKey={config.categoryKey || 'name'} tick={{ fontSize: 12 }} tickMargin={10} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'var(--muted)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey={config.valueKey || 'value'} fill={config.colors?.[0] || 'hsl(var(--primary))'} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
        
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
              <Pie
                data={config.data}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey={config.valueKey || 'value'}
                nameKey={config.categoryKey || 'name'}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {config.data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={config.colors?.[index % (config.colors?.length || 1)] || 'hsl(var(--primary))'} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        );
        
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={config.data} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
              <XAxis dataKey={config.categoryKey || 'name'} tick={{ fontSize: 12 }} tickMargin={10} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey={config.valueKey || 'value'} stroke={config.colors?.[0] || 'hsl(var(--primary))'} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis type="number" dataKey={config.xKey || 'x'} name={config.xKey} tick={{ fontSize: 12 }} />
              <YAxis type="number" dataKey={config.yKey || 'y'} name={config.yKey} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Scatter data={config.data} fill={config.colors?.[0] || 'hsl(var(--primary))'} opacity={0.6} />
            </ScatterChart>
          </ResponsiveContainer>
        );
        
      default:
        return <div className="flex items-center justify-center h-full text-muted-foreground">Loại biểu đồ chưa được hỗ trợ</div>;
    }
  };

  if (charts.length === 0) {
    return <div className="p-12 text-center text-muted-foreground border rounded-xl border-dashed">Không có biểu đồ nào được tạo</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {charts.map((config, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
        >
          <Card className="h-[400px] flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium">{config.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 relative">
              {renderChart(config)}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
