import React from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface ChipProps extends React.HTMLAttributes<HTMLButtonElement> {
  variant?: 'neutral' | 'brand' | 'success' | 'danger' | 'warning' | 'filter';
  selected?: boolean;
  icon?: React.ReactNode;
  onDelete?: () => void;
  disabled?: boolean;
}

export function Chip({
  className,
  variant = 'neutral',
  selected = false,
  icon,
  onDelete,
  disabled,
  children,
  onClick,
  ...props
}: ChipProps) {
  const isClickable = (Boolean(onClick) || variant === 'filter') && !disabled;

  const base =
    'relative inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-body font-medium select-none transition-all';

  const variants = {
    neutral: 'bg-bg text-text border border-border/50 hover:bg-border/30',
    brand: 'bg-brand-soft text-brand border border-brand/30',
    success: 'bg-success/10 text-success border border-success/30',
    danger: 'bg-danger/10 text-danger border border-danger/30',
    warning: 'bg-warning/10 text-warning border border-warning/30',
    filter: selected
      ? 'bg-brand-soft text-brand border border-brand font-semibold shadow-xs'
      : 'bg-bg text-text border border-transparent hover:bg-border/30 font-normal',
  };

  return (
    <button
      type="button"
      className={cn(
        base,
        variants[variant],
        isClickable ? 'cursor-pointer' : 'cursor-default',
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={isClickable ? onClick : undefined}
      disabled={disabled}
      aria-pressed={variant === 'filter' ? selected : undefined}
      {...props}
    >
      {icon && <span className="shrink-0 -ml-1 text-current">{icon}</span>}
      <span className="truncate">{children}</span>
      {onDelete && !disabled && (
        <span
          role="button"
          tabIndex={0}
          className="shrink-0 -mr-1 p-0.5 rounded-full hover:bg-black/10 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              onDelete();
            }
          }}
          aria-label="Xoá"
        >
          <X className="w-3.5 h-3.5 text-current" />
        </span>
      )}
    </button>
  );
}
