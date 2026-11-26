import type { IconProps } from './types';

export function IconPaylater({ size = 36, className = '', title, ...rest }: IconProps) {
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
        {/* Soft pink gradient for container */}
        <linearGradient id="paylater-soft-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-brand-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
        {/* Pink card gradient */}
        <linearGradient id="paylater-pink-card" x1="12" y1="14" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-vibrant)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
      </defs>

      {/* Rounded container with pink border & soft pink background */}
      <rect
        x={1}
        y={1}
        width={46}
        height={46}
        rx={12}
        fill="url(#paylater-soft-bg)"
        stroke="var(--icon-brand-border)"
        strokeWidth={1.5}
      />

      {/* Pink smartphone / credit card emerging */}
      <rect x={12} y={15} width={24} height={18} rx={3.5} fill="url(#paylater-pink-card)" />

      {/* Golden star / flower in center */}
      <path
        d="M24 19c0 2-1.5 3-3 3 1.5 0 3 1 3 3 0-2 1.5-3 3-3-1.5 0-3-1-3-3z"
        fill="var(--icon-yellow-star)"
      />
      <circle cx={24} cy={22} r={1.5} fill="var(--icon-gold-mid)" />

      {/* Card decorative bottom line */}
      <line x1={15} y1={29} x2={30} y2={29} stroke="var(--icon-white)" strokeWidth={1.4} strokeLinecap="round" strokeOpacity={0.8} />
    </svg>
  );
}
