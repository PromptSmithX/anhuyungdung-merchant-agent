import type { IconProps } from './types';

export function IconVoucherTicket({ size = 32, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="vt-soft-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-brand-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
        <linearGradient id="vt-card-grad" x1="10" y1="12" x2="38" y2="36" gradientUnits="userSpaceOnUse">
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
        fill="url(#vt-soft-bg)"
        stroke="var(--icon-brand-border)"
        strokeWidth={1.5}
      />

      {/* Angled voucher card */}
      <rect x={10} y={14} width={28} height={20} rx={4} fill="url(#vt-card-grad)" />

      {/* Perforated dashed line */}
      <line x1={19} y1={14} x2={19} y2={34} stroke="var(--icon-white)" strokeWidth={1.5} strokeDasharray="2 2" strokeOpacity={0.8} />

      {/* Semicircle notches */}
      <circle cx={19} cy={14} r={2} fill="url(#vt-soft-bg)" />
      <circle cx={19} cy={34} r={2} fill="url(#vt-soft-bg)" />

      {/* Golden star / spark icon on right side */}
      <path
        d="M29 20c0 2-1.5 3-3 3 1.5 0 3 1 3 3 0-2 1.5-3 3-3-1.5 0-3-1-3-3z"
        fill="var(--icon-yellow-star)"
      />
    </svg>
  );
}
