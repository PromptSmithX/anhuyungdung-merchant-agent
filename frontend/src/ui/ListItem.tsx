import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

export interface ListItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  actionText?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export function ListItem({
  className,
  leading,
  title,
  subtitle,
  trailing,
  chevron,
  actionText,
  onClick,
  disabled,
  ...props
}: ListItemProps) {
  const isClickable = Boolean(onClick) && !disabled;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 px-4 py-3 min-h-12 select-none transition-colors',
        isClickable && 'cursor-pointer hover:bg-black/[0.02] active:bg-black/[0.04]',
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      {...props}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {leading && <div className="shrink-0 flex items-center justify-center">{leading}</div>}
        <div className="min-w-0 flex-1">
          <div className="text-body font-medium text-text truncate">{title}</div>
          {subtitle && (
            <div className="text-caption text-text-muted truncate mt-0.5">{subtitle}</div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {trailing && <div className="text-body text-text font-medium">{trailing}</div>}
        {actionText && (
          <span className="text-caption font-bold text-brand hover:underline">
            {actionText}
          </span>
        )}
        {chevron && <ChevronRight className="w-4 h-4 text-text-muted" />}
      </div>
    </div>
  );
}
