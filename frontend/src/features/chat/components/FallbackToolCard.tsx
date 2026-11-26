import { cn } from '@/lib/utils';
import { getToolDisplayName, type ToolName } from '@/contracts';

export interface FallbackToolCardProps {
  name: string;
  data?: unknown;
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

export function FallbackToolCard({ name, data, className }: FallbackToolCardProps) {
  return (
    <div
      className={cn('w-full bg-surface rounded-lg border border-border/60 shadow-card p-4', className)}
      data-testid="fallback-tool-card"
    >
      <p className="text-body font-bold text-text">{getToolDisplayName(name as ToolName)}</p>
      <p className="text-caption text-text-muted mt-0.5">{name}</p>
      <pre className="mt-2 text-caption text-text-muted bg-bg rounded-sm p-2 whitespace-pre-wrap break-all">
        {compactJson(data)}
      </pre>
    </div>
  );
}
