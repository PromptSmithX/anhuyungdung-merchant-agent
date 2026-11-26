import type { IconProps } from './types';

export function IconGoldPouch({ size = 36, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="pouch-box-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-gold-light)" />
          <stop offset="1" stopColor="var(--icon-coin-edge)" stopOpacity={0.25} />
        </linearGradient>
        <linearGradient id="pouch-gold-grad" x1="24" y1="14" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-gold-light)" />
          <stop offset="0.5" stopColor="var(--icon-gold)" />
          <stop offset="1" stopColor="var(--icon-gold-dark)" />
        </linearGradient>
      </defs>
      {/* Rounded container */}
      <rect width={48} height={48} rx={12} fill="url(#pouch-box-bg)" />
      {/* Gold coins behind pouch */}
      <circle cx={20} cy={14} r={4.5} fill="var(--icon-gold-mid)" />
      <circle cx={28} cy={14} r={4.5} fill="var(--icon-gold)" />
      {/* Pouch bag */}
      <path
        d="M13 22c0-4 4-6 11-6s11 2 11 6c0 10-3 17-11 17S13 32 13 22z"
        fill="url(#pouch-gold-grad)"
      />
      {/* Red tie ribbon and bow */}
      <path d="M15 19c3 1 6 1.3 9 1.3s6-.3 9-1.3" stroke="var(--icon-red)" strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={24} cy={19.5} r={2.2} fill="var(--icon-red)" />
      <path d="M23 20.5l-3 5m5-5l3 5" stroke="var(--icon-red)" strokeWidth={1.8} strokeLinecap="round" />
      {/* Lucky fortune medal on pouch front */}
      <circle cx={24} cy={29} r={4.2} fill="var(--icon-red)" />
      <rect x={22.5} y={27.5} width={3} height={3} rx={0.5} fill="var(--icon-gold-light)" />
    </svg>
  );
}
