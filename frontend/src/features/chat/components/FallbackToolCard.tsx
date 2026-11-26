import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getToolDisplayName, type ToolName } from '@/contracts';

export interface FallbackToolCardProps {
  name: string;
  data?: unknown;
  detailRoute?: string | null;
  className?: string;
}

function compactJson(data: unknown): string {
  try {
    const s = JSON.stringify(data) ?? '';
    return s.length > 280 ? `${s.slice(0, 280)}…` : s;
  } catch {
    return String(data);
  }
}

export function FallbackToolCard({ name, data, detailRoute, className }: FallbackToolCardProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface rounded-lg border border-border/60 shadow-card p-4 flex flex-col',
        className
      )}
      data-testid="fallback-tool-card"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-body font-bold text-text">{getToolDisplayName(name as ToolName)}</p>
      </div>
      <p className="text-caption text-text-muted mt-0.5">{name}</p>
      <pre className="mt-2 text-caption text-text-muted bg-bg rounded-sm p-2 whitespace-pre-wrap break-all">
        {compactJson(data)}
      </pre>
      {detailRoute && (
        <div className="mt-3 pt-2.5 border-t border-border/40 flex justify-end">
          <Link
            to={detailRoute}
            className="inline-flex items-center gap-1 text-caption font-semibold text-brand hover:underline active:opacity-80 transition-opacity"
          >
            <span>Xem chi tiết</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
