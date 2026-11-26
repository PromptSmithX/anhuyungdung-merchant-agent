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
        <linearGradient id="paylater-bg-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-pastel)" />
        </linearGradient>
        <linearGradient id="paylater-card-grad" x1="12" y1="14" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-vibrant)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
      </defs>
      {/* Rounded container */}
      <rect width={48} height={48} rx={12} fill="url(#paylater-bg-grad)" />
      {/* Back wallet flap */}
      <path d="M10 20a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V20z" fill="var(--icon-brand-strong)" fillOpacity={0.25} />
      {/* Front credit card / voucher emerging */}
      <rect x={12} y={15} width={24} height={17} rx={3} fill="url(#paylater-card-grad)" />
      {/* Card magnetic chip / golden star */}
      <circle cx={18} cy={22} r={3} fill="var(--icon-gold-light)" />
      {/* Card decorative lines */}
      <line x1={15} y1={27} x2={29} y2={27} stroke="var(--icon-white)" strokeWidth={1.5} strokeLinecap="round" strokeOpacity={0.8} />
      {/* Floating golden spark star on top right */}
      <path
        d="M32 9c0 2-1.5 3-3 3 1.5 0 3 1 3 3 0-2 1.5-3 3-3-1.5 0-3-1-3-3z"
        fill="var(--icon-gold)"
      />
    </svg>
  );
}
