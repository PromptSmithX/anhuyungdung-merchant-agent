import React from 'react';
import { cn } from '@/lib/utils';
import { formatPercent } from '@/lib/format';

export interface DeltaProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  includeSign?: boolean;
  includeArrow?: boolean;
}

export function Delta({
  className,
  value,
  includeSign = false,
  includeArrow = true,
  ...props
}: DeltaProps) {
  const isPositive = value > 0;
  const isNegative = value < 0;

  const colorClass = isPositive
    ? 'text-success'
    : isNegative
    ? 'text-danger'
    : 'text-text-muted';

  const formattedPct = formatPercent(Math.abs(value), false);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-body font-semibold tabular-nums select-none',
        colorClass,
        className
      )}
      {...props}
    >
      {includeArrow && (
        <span className="text-xs leading-none">
          {isPositive ? '▲' : isNegative ? '▼' : '—'}
        </span>
      )}
      <span>
        {includeSign && isPositive && '+'}
        {isNegative && '-'}
        {formattedPct}
      </span>
    </span>
  );
}
