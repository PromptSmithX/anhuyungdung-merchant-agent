import { cn } from '@/lib/utils';
import { IconSearchSparkle } from '@/ui/icons';
import { IconMoniSparkle } from '@/ui/icons/IconMoniSparkle';

export interface AgentAvatarProps {
  size?: 'xs' | 'sm' | 'lg';
  variant?: 'default' | 'moni';
  className?: string;
}

export function AgentAvatar({
  size = 'sm',
  variant = 'default',
  className,
}: AgentAvatarProps) {
  if (variant === 'moni') {
    const sizeClasses =
      size === 'lg'
        ? 'w-14 h-14 shadow-card'
        : size === 'sm'
        ? 'w-8 h-8'
        : 'w-7 h-7';
    const iconSize = size === 'lg' ? 28 : size === 'sm' ? 17 : 15;

    return (
      <span
        className={cn(
          'shrink-0 rounded-full bg-gradient-to-br from-brand via-brand-border to-info text-brand-fg flex items-center justify-center',
          sizeClasses,
          className
        )}
        aria-hidden="true"
      >
        <IconMoniSparkle size={iconSize} />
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
