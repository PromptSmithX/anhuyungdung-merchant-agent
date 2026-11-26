import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { AlertCircle, RefreshCw } from 'lucide-react';

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
}

export function ErrorState({
  className,
  title = 'Có lỗi xảy ra',
  message = 'Không thể tải được dữ liệu lúc này. Vui lòng thử lại sau ít phút.',
  onRetry,
  retryText = 'Thử lại',
  ...props
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-6 min-h-48',
        className
      )}
      role="alert"
      {...props}
    >
      <div className="w-12 h-12 rounded-full bg-danger/10 text-danger flex items-center justify-center mb-3 shrink-0">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-title font-bold text-text">{title}</h3>

      {message && (
        <p className="text-caption text-text-muted mt-1 max-w-xs leading-relaxed">
          {message}
        </p>
      )}

      {onRetry && (
        <Button
          size="sm"
          variant="outline-brand"
          onClick={onRetry}
          className="mt-4 gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{retryText}</span>
        </Button>
      )}
    </div>
  );
}
