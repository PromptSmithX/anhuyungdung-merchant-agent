import { cn } from '@/lib/utils';
import { IconSearchSparkle, MoniMascot, type MoniExpression } from '@/ui/icons';

export interface AgentAvatarProps {
  size?: 'xs' | 'sm' | 'lg';
  variant?: 'default' | 'moni';
  expression?: MoniExpression;
  cycle?: boolean;
  className?: string;
}

export function AgentAvatar({
  size = 'sm',
  variant = 'default',
  expression = 'happy',
  cycle = false,
  className,
}: AgentAvatarProps) {
  if (variant === 'moni') {
    const sizeClasses =
      size === 'lg'
        ? 'w-14 h-14 shadow-card rounded-full'
        : size === 'sm'
        ? 'w-8 h-8'
        : 'w-7 h-7';
    const mascotSize = size === 'lg' ? 56 : size === 'sm' ? 32 : 28;

    return (
      <span
        className={cn(
          'shrink-0 inline-flex items-center justify-center',
          sizeClasses,
          className
        )}
        aria-hidden="true"
      >
        <MoniMascot
          size={mascotSize}
          expression={expression}
          cycle={cycle}
          track
          aria-hidden
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        'shrink-0 rounded-full bg-surface border border-border/70 shadow-xs flex items-center justify-center',
        size === 'xs' ? 'w-7 h-7' : size === 'sm' ? 'w-8 h-8' : 'w-16 h-16 shadow-card',
        className
      )}
      aria-hidden="true"
    >
      <IconSearchSparkle size={size === 'xs' ? 16 : size === 'sm' ? 18 : 36} />
    </span>
  );
}
