'use client';

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export interface MethodPieChartProps {
  data: Array<{
    name: string;
    value: number;
  }>;
  height?: number;
  showLegend?: boolean;
}

const COLORS = {
  face: '#10b981', // green-600
  qr: '#6366f1',   // primary-600
  other: '#94a3b8', // slate-400
};

const MethodPieChart: React.FC<MethodPieChartProps> = ({
  data,
  height = 300,
  showLegend = true,
}) => {
  // Custom label to show percentage
  const renderLabel = (entry: any) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const percentage = ((entry.value / total) * 100).toFixed(1);
    return `${percentage}%`;
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {data.name}
          </p>
          <p className="text-sm text-primary-600 dark:text-primary-400">
            Số lượng: {data.value}
          </p>
        </div>
      );
    }
    return null;
  };

  // Map color based on method name
  const getCellColor = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('face') || lowerName.includes('khuôn mặt')) {
      return COLORS.face;
    } else if (lowerName.includes('qr')) {
      return COLORS.qr;
    }
    return COLORS.other;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderLabel}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getCellColor(entry.name)} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend
            verticalAlign="bottom"
            height={36}
            wrapperStyle={{
              fontSize: '14px',
              paddingTop: '20px',
            }}
            iconType="circle"
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
};

export default MethodPieChart;
