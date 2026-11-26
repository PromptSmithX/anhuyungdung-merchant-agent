import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-brand' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'pill';
  loading?: boolean;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 select-none relative';

  const variants = {
    primary:
      'bg-brand text-brand-fg hover:opacity-95 active:opacity-90 shadow-card disabled:bg-border/70 disabled:text-text-muted/60 disabled:shadow-none',
    secondary:
      'bg-surface text-text border border-border hover:bg-bg active:bg-border/20 disabled:bg-border/40 disabled:text-text-muted/60',
    'outline-brand':
      'border border-brand text-brand bg-transparent hover:bg-brand-soft active:opacity-90 disabled:border-border disabled:text-text-muted/60',
    ghost:
      'text-text hover:bg-bg active:bg-border/20 disabled:text-text-muted/60',
    danger:
      'bg-danger text-surface hover:opacity-95 active:opacity-90 disabled:bg-border/70 disabled:text-text-muted/60',
  };

  const sizes = {
    sm: 'h-8 px-3 text-caption py-1.5',
    md: 'min-h-11 h-10 px-4 text-body',
    lg: 'min-h-12 h-12 px-5 text-title w-full',
  };

  const shapes = {
    rounded: size === 'sm' ? 'rounded-sm' : 'rounded-md',
    pill: 'rounded-full',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      className={cn(
        base,
        variants[variant],
        sizes[size],
        shapes[shape],
        isDisabled && 'cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
