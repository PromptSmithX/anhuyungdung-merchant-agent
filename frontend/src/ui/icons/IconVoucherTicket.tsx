import type { IconProps } from './types';

export function IconVoucherTicket({ size = 36, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="voucher-box-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-light)" />
        </linearGradient>
        <linearGradient id="ticket-body-grad" x1="8" y1="12" x2="40" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-orange-bright)" />
          <stop offset="1" stopColor="var(--icon-brand)" />
        </linearGradient>
      </defs>
      {/* Rounded container */}
      <rect width={48} height={48} rx={12} fill="url(#voucher-box-bg)" />
      {/* Ticket with scalloped notches */}
      <path
        d="M9 16a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v4a3 3 0 0 0 0 6v4a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3v-4a3 3 0 0 0 0-6v-4z"
        fill="url(#ticket-body-grad)"
      />
      {/* Perforated divider */}
      <line x1={31} y1={14} x2={31} y2={32} stroke="var(--icon-white)" strokeWidth={1.5} strokeDasharray="2 2" strokeOpacity={0.8} />
      {/* Star symbol on left */}
      <path
        d="M20 18c0 2.5-2 3.5-3.5 3.5 1.5 0 3.5 1 3.5 3.5 0-2.5 2-3.5 3.5-3.5-1.5 0-3.5-1-3.5-3.5z"
        fill="var(--icon-white)"
      />
      {/* Ticket barcode lines on right */}
      <rect x={34} y={18} width={2.5} height={10} rx={0.8} fill="var(--icon-white)" fillOpacity={0.7} />
    </svg>
  );
}
