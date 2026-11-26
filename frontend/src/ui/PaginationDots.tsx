import React from 'react';
import { cn } from '@/lib/utils';

export interface PaginationDotsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  total: number;
  current: number;
  onSelect?: (index: number) => void;
}

export function PaginationDots({
  className,
  total,
  current,
  onSelect,
  ...props
}: PaginationDotsProps) {
  return (
    <div
      className={cn('inline-flex items-center gap-1 select-none', className)}
      role="tablist"
      aria-label="Chỉ báo trang"
      {...props}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx === current;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Trang ${idx + 1}`}
            onClick={() => onSelect?.(idx)}
            className={cn(
              'h-1 transition-all rounded-full cursor-pointer focus:outline-none',
              isActive
                ? 'w-3.5 bg-brand'
                : 'w-1 bg-border hover:bg-text-muted/40'
            )}
          />
        );
      })}
    </div>
  );
}
