import type { IconProps } from './types';

export function IconVipHexagon({ size = 40, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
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
        <linearGradient id="vip-hex-top" x1="6" y1="16" x2="42" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
        <linearGradient id="vip-hex-left" x1="6" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-glow)" />
        </linearGradient>
        <linearGradient id="vip-hex-right" x1="42" y1="16" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-vibrant)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
        <linearGradient id="vip-inner-top" x1="17" y1="18" x2="31" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-pink-light)" />
        </linearGradient>
        <linearGradient id="vip-inner-right" x1="31" y1="18" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-brand)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
      </defs>
      {/* 3D Isometric Hexagon Outer Faces */}
      {/* Top Rhombus Face */}
      <polygon points="24,6 42,16 24,26 6,16" fill="url(#vip-hex-top)" />
      {/* Left Vertical Face */}
      <polygon points="6,16 24,26 24,44 6,34" fill="url(#vip-hex-left)" />
      {/* Right Vertical Face */}
      <polygon points="24,26 42,16 42,34 24,44" fill="url(#vip-hex-right)" />

      {/* Inner Floating 3D Cube / Diamond Badge */}
      <polygon points="24,13 31,17 24,21 17,17" fill="url(#vip-inner-top)" />
      <polygon points="17,17 24,21 24,27 17,23" fill="var(--icon-pink-glow)" />
      <polygon points="24,21 31,17 31,23 24,27" fill="url(#vip-inner-right)" />
    </svg>
  );
}
