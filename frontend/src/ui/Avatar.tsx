import React from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  badge?: React.ReactNode;
}

function getInitials(name?: string): string {
  if (!name) return 'M';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  className,
  src,
  alt = 'Avatar',
  name,
  size = 'md',
  badge,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = React.useState(false);

  const sizes = {
    sm: 'w-7 h-7 text-caption',
    md: 'w-9 h-9 text-body',
    lg: 'w-11 h-11 text-title',
    xl: 'w-14 h-14 text-heading',
  };

  const showFallback = !src || imgError;

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center rounded-full bg-brand-soft text-brand font-bold select-none shrink-0 overflow-visible ring-1 ring-border/30',
        sizes[size],
        className
      )}
      {...props}
    >
      {showFallback ? (
        <span className="uppercase">{getInitials(name)}</span>
      ) : (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover rounded-full"
          onError={() => setImgError(true)}
        />
      )}
      {badge && (
        <div className="absolute -bottom-0.5 -right-0.5 z-10 shrink-0">
          {badge}
        </div>
      )}
    </div>
  );
}
