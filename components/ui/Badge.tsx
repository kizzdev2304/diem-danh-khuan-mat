import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-full transition-colors';

    const variants = {
      default:
        'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
      primary:
        'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300',
      success:
        'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      warning:
        'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
      danger: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base',
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };
