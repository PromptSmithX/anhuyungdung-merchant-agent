import React from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedControlOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (val: string) => void;
  className?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  className,
  size = 'md',
  disabled = false,
}: SegmentedControlProps) {
  const sizes = {
    sm: 'h-8 p-0.5 text-caption',
    md: 'h-9 p-1 text-body',
  };

  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center w-full bg-bg/80 rounded-full border border-border/40 select-none',
        sizes[size],
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 h-full rounded-full transition-all cursor-pointer font-medium truncate px-2 leading-none',
              isSelected
                ? 'bg-surface text-text shadow-xs font-semibold'
                : 'text-text-muted hover:text-text active:text-text'
            )}
          >
            {option.icon && <span className="shrink-0">{option.icon}</span>}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
