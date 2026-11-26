import React from 'react';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'glass' | 'light' | 'plain';
  badge?: number;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

export function IconButton({
  className,
  variant = 'plain',
  size = 'md',
  badge,
  children,
  disabled,
  ...props
}: IconButtonProps) {
  const base =
    'relative inline-flex items-center justify-center rounded-full transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer shrink-0';

  const variants = {
    glass:
      'bg-black/25 text-white backdrop-blur-md hover:bg-black/35 active:bg-black/45 disabled:bg-black/10 disabled:text-white/40',
    light:
      'bg-surface text-text border border-border shadow-card hover:bg-bg active:bg-border/30 disabled:bg-border/30 disabled:text-text-muted/50',
    plain:
      'bg-transparent text-text hover:bg-bg active:bg-border/30 disabled:text-text-muted/50',
  };

  const sizes = {
    sm: 'w-8 h-8 p-1',
    md: 'min-w-11 min-h-11 w-10 h-10',
    lg: 'min-w-12 min-h-12 w-12 h-12',
  };

  return (
    <button
      className={cn(
        base,
        variants[variant],
        sizes[size],
        disabled && 'cursor-not-allowed pointer-events-none opacity-50',
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
      {badge !== undefined && badge > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-danger text-white text-xs font-bold flex items-center justify-center leading-none ring-2 ring-surface shadow-xs"
          aria-label={`${badge} thông báo`}
        >
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}
