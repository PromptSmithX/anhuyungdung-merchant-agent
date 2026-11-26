import type { IconProps } from './types';

export function IconCoinMomo({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="coin-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-yellow-star)" />
          <stop offset="0.4" stopColor="var(--icon-coin-face)" />
          <stop offset="1" stopColor="var(--icon-coin-edge)" />
        </linearGradient>
      </defs>
      {/* Outer coin rim bevel */}
      <circle cx={16} cy={16} r={14} fill="url(#coin-grad)" />
      {/* Inner sunken face */}
      <circle cx={16} cy={16} r={11} fill="var(--icon-gold-mid)" stroke="var(--icon-coin-edge)" strokeWidth={1} />
      {/* Embossed 'm' MoMo glyph */}
      <path
        d="M10 20v-5c0-.6.4-1 1-1s1 .4 1 1v.5c.5-.7 1.3-1.1 2.2-1.1s1.7.4 2.1 1.2c.5-.8 1.4-1.2 2.3-1.2 1.4 0 2.4 1 2.4 2.5V20"
        stroke="var(--icon-white)"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}
