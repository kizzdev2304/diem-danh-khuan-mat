'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export interface UserStatsChartProps {
  data: Array<{
    role: string;
    count: number;
  }>;
  height?: number;
  showLegend?: boolean;
  horizontal?: boolean;
}

const ROLE_COLORS = {
  admin: '#ef4444',       // red-600
  instructor: '#10b981',  // green-600
  user: '#6366f1',        // primary-600
  student: '#6366f1',     // primary-600
  other: '#94a3b8',       // slate-400
};

const UserStatsChart: React.FC<UserStatsChartProps> = ({
  data,
  height = 300,
  showLegend = true,
  horizontal = false,
}) => {
  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {data.payload.role}
          </p>
          <p className="text-sm text-primary-600 dark:text-primary-400">
            Số lượng: {data.value}
          </p>
        </div>
      );
    }
    return null;
  };

  // Map color based on role name
  const getCellColor = (role: string) => {
    const lowerRole = role.toLowerCase();
    if (lowerRole.includes('admin') || lowerRole.includes('quản trị')) {
      return ROLE_COLORS.admin;
    } else if (lowerRole.includes('instructor') || lowerRole.includes('giảng viên')) {
      return ROLE_COLORS.instructor;
    } else if (lowerRole.includes('user') || lowerRole.includes('sinh viên') || lowerRole.includes('student')) {
      return ROLE_COLORS.student;
    }
    return ROLE_COLORS.other;
  };

  if (horizontal) {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 80, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-slate-200 dark:stroke-slate-700"
          />
          <XAxis
            type="number"
            className="text-xs text-slate-600 dark:text-slate-400"
            tick={{ fill: 'currentColor' }}
          />
          <YAxis
            type="category"
            dataKey="role"
            className="text-xs text-slate-600 dark:text-slate-400"
            tick={{ fill: 'currentColor' }}
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            <Legend
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '14px',
              }}
            />
          )}
          <Bar
            dataKey="count"
            name="Số lượng người dùng"
            radius={[0, 8, 8, 0]}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getCellColor(entry.role)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        <XAxis
          dataKey="role"
          className="text-xs text-slate-600 dark:text-slate-400"
          tick={{ fill: 'currentColor' }}
        />
        <YAxis
          className="text-xs text-slate-600 dark:text-slate-400"
          tick={{ fill: 'currentColor' }}
        />
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend
            wrapperStyle={{
              paddingTop: '20px',
              fontSize: '14px',
            }}
          />
        )}
        <Bar
          dataKey="count"
          name="Số lượng người dùng"
          radius={[8, 8, 0, 0]}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getCellColor(entry.role)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default UserStatsChart;
