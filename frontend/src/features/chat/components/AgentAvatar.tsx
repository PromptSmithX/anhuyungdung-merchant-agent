import { cn } from '@/lib/utils';
import { IconSearchSparkle } from '@/ui/icons';

export function AgentAvatar({ size = 'sm', className }: { size?: 'sm' | 'lg'; className?: string }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full bg-surface border border-border/70 shadow-xs flex items-center justify-center',
        size === 'sm' ? 'w-8 h-8' : 'w-16 h-16 shadow-card',
        className
      )}
      aria-hidden="true"
    >
      <IconSearchSparkle size={size === 'sm' ? 18 : 36} />
    </span>
  );
}
