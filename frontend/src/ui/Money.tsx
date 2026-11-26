import React from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatCompactCurrency } from '@/lib/format';

export interface MoneyProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  size?: 'caption' | 'body' | 'title' | 'subheading' | 'heading' | 'display';
  compact?: boolean;
  colored?: boolean;
  sign?: boolean;
}

export function Money({
  className,
  value,
  size = 'body',
  compact = false,
  colored = false,
  sign = false,
  ...props
}: MoneyProps) {
  const sizes = {
    caption: 'text-caption',
    body: 'text-body font-medium',
    title: 'text-title font-semibold',
    subheading: 'text-subheading font-bold',
    heading: 'text-heading font-bold',
    display: 'text-display font-bold',
  };

  const formatted = compact ? formatCompactCurrency(value) : formatCurrency(value);
  const showPlus = sign && value > 0;
  const displayText = showPlus ? `+${formatted}` : formatted;

  const colorClass = colored
    ? value > 0
      ? 'text-success'
      : value < 0
      ? 'text-danger'
      : 'text-text'
    : 'text-text';

  return (
    <span
      className={cn('tabular-nums inline-block tracking-tight', sizes[size], colorClass, className)}
      {...props}
    >
      {displayText}
    </span>
  );
}
