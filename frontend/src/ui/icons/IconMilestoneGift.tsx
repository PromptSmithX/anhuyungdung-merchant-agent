import type { IconProps } from './types';

export function IconMilestoneGift({ size = 24, className = '', title, variant = 'gold', ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  const topGradId = `ms-top-${variant}`;
  const leftGradId = `ms-left-${variant}`;
  const rightGradId = `ms-right-${variant}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        {variant === 'purple' ? (
          <>
            <linearGradient id={topGradId} x1="6" y1="16" x2="42" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-pink-soft)" />
              <stop offset="1" stopColor="var(--icon-purple-light)" />
            </linearGradient>
            <linearGradient id={leftGradId} x1="6" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-purple-light)" />
              <stop offset="1" stopColor="var(--icon-purple)" />
            </linearGradient>
            <linearGradient id={rightGradId} x1="42" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-purple)" />
              <stop offset="1" stopColor="var(--icon-purple-dark)" />
            </linearGradient>
          </>
        ) : variant === 'silver' ? (
          <>
            <linearGradient id={topGradId} x1="6" y1="16" x2="42" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-white)" />
              <stop offset="1" stopColor="var(--icon-silver-light)" />
            </linearGradient>
            <linearGradient id={leftGradId} x1="6" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-silver-light)" />
              <stop offset="1" stopColor="var(--icon-silver)" />
            </linearGradient>
            <linearGradient id={rightGradId} x1="42" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-silver)" />
              <stop offset="1" stopColor="var(--icon-silver-dark)" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id={topGradId} x1="6" y1="16" x2="42" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-yellow-star)" />
              <stop offset="1" stopColor="var(--icon-gold-light)" />
            </linearGradient>
            <linearGradient id={leftGradId} x1="6" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-gold-light)" />
              <stop offset="1" stopColor="var(--icon-gold)" />
            </linearGradient>
            <linearGradient id={rightGradId} x1="42" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--icon-gold)" />
              <stop offset="1" stopColor="var(--icon-gold-dark)" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* 3D Isometric Hexagon Outer Faces */}
      {/* Top Face */}
      <polygon points="24,6 42,16 24,26 6,16" fill={`url(#${topGradId})`} />
      {/* Left Face */}
      <polygon points="6,16 24,26 24,44 6,34" fill={`url(#${leftGradId})`} />
      {/* Right Face */}
      <polygon points="24,26 42,16 42,34 24,44" fill={`url(#${rightGradId})`} />

      {/* Inner Gift / Diamond Emblem */}
      {variant === 'purple' ? (
        <>
          <polygon points="24,13 31,17 24,21 17,17" fill="var(--icon-pink-soft)" />
          <polygon points="17,17 24,21 24,27 17,23" fill="var(--icon-purple-violet)" />
          <polygon points="24,21 31,17 31,23 24,27" fill="var(--icon-purple-dark)" />
        </>
      ) : variant === 'silver' ? (
        <>
          <polygon points="24,13 31,17 24,21 17,17" fill="var(--icon-white)" />
          <polygon points="17,17 24,21 24,27 17,23" fill="var(--icon-blue-soft)" />
          <polygon points="24,21 31,17 31,23 24,27" fill="var(--icon-silver-dark)" />
        </>
      ) : (
        <>
          <polygon points="24,13 31,17 24,21 17,17" fill="var(--icon-yellow-star)" />
          <polygon points="17,17 24,21 24,27 17,23" fill="var(--icon-gold-mid)" />
          <polygon points="24,21 31,17 31,23 24,27" fill="var(--icon-gold-dark)" />
        </>
      )}
    </svg>
  );
}
