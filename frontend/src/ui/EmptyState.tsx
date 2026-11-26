import React from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  illustration?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  titleClassName?: string;
}

export function EmptyState({
  className,
  illustration,
  title,
  description,
  action,
  titleClassName,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-6 min-h-56',
        className
      )}
      {...props}
    >
      <div className="mb-4 text-text-muted/60 flex items-center justify-center">
        {illustration || (
          <div className="w-20 h-20 rounded-full bg-bg flex items-center justify-center text-text-muted">
            <Inbox className="w-10 h-10" />
          </div>
        )}
      </div>

      <h3 className={cn('text-title font-bold text-text max-w-xs', titleClassName)}>{title}</h3>

      {description && (
        <p className="text-caption text-text-muted mt-1.5 max-w-xs leading-relaxed">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
