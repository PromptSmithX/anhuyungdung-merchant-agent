import React from 'react';
import { cn } from '@/lib/utils';

export interface SimulatedDataBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  dotColor?: 'accent' | 'brand' | 'warning';
}

/**
 * SimulatedDataBadge: Nhãn định danh "Dữ liệu mô phỏng"
 * Hiển thị nhỏ gọn, tinh tế ở góc màn hình hoặc trong header để người dùng/giám khảo nhận biết dữ liệu demo
 */
export function SimulatedDataBadge({
  label = 'Dữ liệu mô phỏng',
  dotColor = 'accent',
  className,
  ...props
}: SimulatedDataBadgeProps) {
  const dotColors = {
    accent: 'bg-accent',
    brand: 'bg-brand',
    warning: 'bg-warning',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full',
        'bg-surface/90 backdrop-blur-xs border border-border shadow-xs',
        'text-caption font-semibold text-text-muted select-none shrink-0',
        className
      )}
      role="status"
      aria-label={label}
      {...props}
    >
      <span
        className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[dotColor])}
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
