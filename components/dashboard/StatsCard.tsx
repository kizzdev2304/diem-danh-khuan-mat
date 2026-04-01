'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
  };
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const colorClasses = {
  primary: {
    bg: 'bg-primary-100 dark:bg-primary-900',
    icon: 'text-primary-600 dark:text-primary-400',
    change: 'text-primary-600 dark:text-primary-400',
  },
  success: {
    bg: 'bg-green-100 dark:bg-green-900',
    icon: 'text-green-600 dark:text-green-400',
    change: 'text-green-600 dark:text-green-400',
  },
  warning: {
    bg: 'bg-amber-100 dark:bg-amber-900',
    icon: 'text-amber-600 dark:text-amber-400',
    change: 'text-amber-600 dark:text-amber-400',
  },
  danger: {
    bg: 'bg-red-100 dark:bg-red-900',
    icon: 'text-red-600 dark:text-red-400',
    change: 'text-red-600 dark:text-red-400',
  },
  info: {
    bg: 'bg-blue-100 dark:bg-blue-900',
    icon: 'text-blue-600 dark:text-blue-400',
    change: 'text-blue-600 dark:text-blue-400',
  },
};

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  change,
  color = 'primary',
  className,
}) => {
  const colors = colorClasses[color];

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl shadow-card p-6',
        'hover:shadow-card-hover transition-shadow duration-200',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            {value}
          </p>
          {change && (
            <div className="flex items-center mt-2 text-sm">
              {change.type === 'increase' ? (
                <svg
                  className={cn('w-4 h-4 mr-1', colors.change)}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              ) : (
                <svg
                  className={cn('w-4 h-4 mr-1', colors.change)}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                  />
                </svg>
              )}
              <span className={colors.change}>
                {change.value}%{' '}
                {change.type === 'increase' ? 'tăng' : 'giảm'}
              </span>
              <span className="text-slate-500 dark:text-slate-400 ml-1">
                so với tháng trước
              </span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center',
            colors.bg
          )}
        >
          <div className={cn('w-7 h-7', colors.icon)}>{icon}</div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
