import React from 'react';
import { cn } from '@/lib/utils';

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  dashed?: boolean;
}

export function Divider({
  className,
  orientation = 'horizontal',
  dashed = false,
  ...props
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn(
          'w-px self-stretch bg-border shrink-0',
          dashed && 'border-l border-dashed border-border bg-transparent',
          className
        )}
        role="separator"
        aria-orientation="vertical"
        {...props}
      />
    );
  }

  return (
    <div
      className={cn(
        'h-px w-full bg-border shrink-0',
        dashed && 'border-t border-dashed border-border bg-transparent',
        className
      )}
      role="separator"
      aria-orientation="horizontal"
      {...props}
    />
  );
}
