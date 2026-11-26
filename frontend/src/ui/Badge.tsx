import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'accent' | 'brand' | 'success' | 'warning' | 'danger' | 'neutral' | 'dot' | 'count';
  count?: number;
}

export function Badge({
  className,
  variant = 'accent',
  count,
  children,
  ...props
}: BadgeProps) {
  if (variant === 'dot') {
    return (
      <span
        className={cn(
          'inline-block w-2 h-2 rounded-full bg-danger ring-2 ring-surface shrink-0',
          className
        )}
        {...props}
      />
    );
  }

  if (variant === 'count') {
    const displayCount = count !== undefined && count > 99 ? '99+' : count;
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-danger text-white text-xs font-bold leading-none ring-2 ring-surface shadow-xs shrink-0',
          className
        )}
        {...props}
      >
        {displayCount}
      </span>
    );
  }

  const variants = {
    accent: 'bg-accent text-white font-bold',
    brand: 'bg-brand text-brand-fg font-semibold',
    success: 'bg-success text-white font-semibold',
    warning: 'bg-warning text-white font-semibold',
    danger: 'bg-danger text-white font-semibold',
    neutral: 'bg-bg text-text-muted font-medium border border-border/50',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center h-5 px-2 rounded-full text-caption leading-tight select-none shrink-0',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
