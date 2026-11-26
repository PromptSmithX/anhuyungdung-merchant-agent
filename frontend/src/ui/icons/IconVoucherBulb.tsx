import type { IconProps } from './types';

export function IconVoucherBulb({ size = 28, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="bulb-orange-grad" x1="16" y1="4" x2="16" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-yellow)" />
          <stop offset="1" stopColor="var(--icon-orange)" />
        </linearGradient>
      </defs>
      {/* Bulb glass body */}
      <path
        d="M16 4a9 9 0 0 0-6 15.7c1.3 1.2 2 2.8 2 4.3h8c0-1.5.7-3.1 2-4.3A9 9 0 0 0 16 4z"
        fill="url(#bulb-orange-grad)"
      />
      {/* Inner glowing filament */}
      <path
        d="M13.5 14l1.5-3 2 3 1.5-3"
        stroke="var(--icon-white)"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Screw base contacts */}
      <rect x={13} y={25} width={6} height={2} rx={1} fill="var(--icon-gray-400)" />
      <path d="M14 27.5h4a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5z" fill="var(--icon-gray-500)" />
      {/* Radiant light rays */}
      <line x1={16} y1={1} x2={16} y2={2.5} stroke="var(--icon-orange)" strokeWidth={1.8} strokeLinecap="round" />
      <line x1={5} y1={7} x2={6.5} y2={8.5} stroke="var(--icon-orange)" strokeWidth={1.8} strokeLinecap="round" />
      <line x1={27} y1={7} x2={25.5} y2={8.5} stroke="var(--icon-orange)" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}
