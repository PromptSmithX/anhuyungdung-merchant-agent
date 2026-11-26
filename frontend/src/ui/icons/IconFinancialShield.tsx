import type { IconProps } from './types';

export function IconFinancialShield({ size = 24, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="shield-blue-grad" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-blue-link)" />
          <stop offset="1" stopColor="var(--icon-blue-navy)" />
        </linearGradient>
      </defs>
      {/* Shield body */}
      <path
        d="M16 2.5l11 4v9.5c0 8-5 13-11 14.5C10 29 5 24 5 16V6.5l11-4z"
        fill="url(#shield-blue-grad)"
      />
      {/* Inner bank / dollar columns in white */}
      {/* Pediment triangle */}
      <path d="M10 11l6-3.5 6 3.5v1.5H10V11z" fill="var(--icon-white)" />
      {/* Columns */}
      <rect x={11} y={13.5} width={2} height={6} rx={0.5} fill="var(--icon-white)" />
      <rect x={15} y={13.5} width={2} height={6} rx={0.5} fill="var(--icon-white)" />
      <rect x={19} y={13.5} width={2} height={6} rx={0.5} fill="var(--icon-white)" />
      {/* Base */}
      <rect x={9.5} y={20.5} width={13} height={1.5} rx={0.5} fill="var(--icon-white)" />
    </svg>
  );
}
