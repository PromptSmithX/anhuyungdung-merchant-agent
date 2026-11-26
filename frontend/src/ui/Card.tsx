import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'highlight' | 'outline' | 'brand-outline' | 'gold-gradient';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Card({
  className,
  variant = 'default',
  padding = 'md',
  header,
  footer,
  children,
  ...props
}: CardProps) {
  const base = 'rounded-lg overflow-hidden transition-all';

  const variants = {
    default: 'bg-surface shadow-card border border-border/50 text-text',
    highlight: 'bg-brand-soft border border-brand/20 text-text',
    outline: 'bg-surface border border-border text-text',
    'brand-outline': 'bg-surface border-2 border-brand/50 text-text',
    'gold-gradient': 'bg-card-gold shadow-card text-text',
  };

  const paddings = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div className={cn(base, variants[variant], className)} {...props}>
      {header && (
        <div className="border-b border-border/40 px-4 py-3 bg-black/[0.02]">
          {header}
        </div>
      )}
      <div className={paddings[padding]}>{children}</div>
      {footer && (
        <div className="border-t border-border/40 px-4 py-3 bg-black/[0.02]">
          {footer}
        </div>
      )}
    </div>
  );
}
