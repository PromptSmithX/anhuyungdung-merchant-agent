import React from 'react';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

export interface SearchPillProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'on-header' | 'outlined';
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function SearchPill({
  className,
  variant = 'outlined',
  icon,
  trailing,
  placeholder = 'Tìm kiếm...',
  disabled,
  ...props
}: SearchPillProps) {
  const base =
    'relative flex items-center h-10 w-full rounded-full transition-all px-3 gap-2 select-none';

  const variants = {
    'on-header':
      'bg-surface text-text shadow-sm border border-transparent focus-within:border-brand/50',
    outlined:
      'bg-surface text-text border border-border focus-within:border-brand focus-within:ring-1 focus-within:ring-brand/30',
  };

  return (
    <div
      className={cn(
        base,
        variants[variant],
        disabled && 'opacity-50 cursor-not-allowed bg-bg',
        className
      )}
    >
      <span className="shrink-0 text-text-muted flex items-center justify-center">
        {icon || <Search className="w-4 h-4" />}
      </span>
      <input
        type="search"
        className="w-full bg-transparent text-body text-text placeholder:text-text-muted focus:outline-none min-w-0"
        placeholder={placeholder}
        disabled={disabled}
        {...props}
      />
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}
