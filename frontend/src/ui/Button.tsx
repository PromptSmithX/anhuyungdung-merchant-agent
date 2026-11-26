import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-brand' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-50 cursor-pointer';

  const variants = {
    primary: 'bg-brand text-brand-fg hover:opacity-90 active:opacity-95',
    secondary: 'bg-surface text-text border border-border hover:bg-bg',
    'outline-brand': 'border border-brand text-brand bg-transparent hover:bg-brand-soft',
    ghost: 'text-text hover:bg-bg',
    danger: 'bg-danger text-surface hover:opacity-90',
  };

  const sizes = {
    sm: 'h-8 px-3 text-caption rounded-sm',
    md: 'h-10 px-4 text-body rounded-md',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
