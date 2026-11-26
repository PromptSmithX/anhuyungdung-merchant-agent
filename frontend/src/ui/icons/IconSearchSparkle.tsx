import type { IconProps } from './types';

export function IconSearchSparkle({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="search-sparkle-grad" x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-blue-primary)" />
          <stop offset="0.4" stopColor="var(--icon-purple-violet)" />
          <stop offset="0.75" stopColor="var(--icon-brand)" />
          <stop offset="1" stopColor="var(--icon-orange)" />
        </linearGradient>
      </defs>
      {/* Magnifying glass circle with gradient stroke */}
      <circle
        cx={11.5}
        cy={12.5}
        r={7.5}
        stroke="url(#search-sparkle-grad)"
        strokeWidth={2.4}
      />
      {/* Handle with gradient stroke */}
      <path
        d="M17 18l6.5 6.5"
        stroke="url(#search-sparkle-grad)"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {/* 4-point sparkle star on top-right */}
      <path
        d="M21 3.5c0 2.2-1.8 3.5-3.5 3.5 1.7 0 3.5 1.3 3.5 3.5 0-2.2 1.8-3.5 3.5-3.5-1.7 0-3.5-1.3-3.5-3.5z"
        fill="var(--icon-brand)"
      />
    </svg>
  );
}
