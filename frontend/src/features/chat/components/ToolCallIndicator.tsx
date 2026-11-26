import { Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getToolIndicator, getToolDisplayName, type ToolName } from '@/contracts';

export interface ToolCallIndicatorProps {
  name: ToolName;
  status?: 'running' | 'done';
  className?: string;
}

export function ToolCallIndicator({ name, status = 'running', className }: ToolCallIndicatorProps) {
  const running = status === 'running';
  return (
    <div className={cn('pl-10', className)} role="status">
      <span
        className={cn(
          'inline-flex items-center gap-2 h-8 px-3 rounded-full border text-caption font-medium',
          running
            ? 'bg-brand-soft text-brand border-brand/30'
            : 'bg-surface text-text-muted border-border/70'
        )}
      >
        {running ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
        )}
        {running ? getToolIndicator(name) : `Đã xong: ${getToolDisplayName(name)}`}
      </span>
    </div>
  );
}
