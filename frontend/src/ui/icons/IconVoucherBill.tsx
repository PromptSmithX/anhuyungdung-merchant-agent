import type { IconProps } from './types';

export function IconVoucherBill({ size = 28, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="voucher-pink-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-vibrant)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
      </defs>
      {/* Voucher bill card */}
      <rect x={4} y={5} width={24} height={22} rx={4} fill="url(#voucher-pink-grad)" />
      {/* Perforated dashed line */}
      <line x1={4} y1={16} x2={28} y2={16} stroke="var(--icon-white)" strokeWidth={1.5} strokeDasharray="2 2" strokeOpacity={0.8} />
      {/* Semicircular bites */}
      <path d="M4 14a2 2 0 0 1 0 4V14z" fill="var(--icon-white)" />
      <path d="M28 14a2 2 0 0 0 0 4V14z" fill="var(--icon-white)" />
      {/* Text lines */}
      <rect x={8} y={9} width={10} height={2} rx={1} fill="var(--icon-white)" />
      <rect x={8} y={20} width={16} height={2} rx={1} fill="var(--icon-white)" fillOpacity={0.7} />
      <rect x={8} y={23.5} width={10} height={1.5} rx={0.7} fill="var(--icon-white)" fillOpacity={0.7} />
    </svg>
  );
}
