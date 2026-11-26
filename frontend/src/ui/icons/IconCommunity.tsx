import type { IconProps } from './types';

export function IconCommunity({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-community-pink)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Screen monitor */}
      <rect x={5} y={6} width={26} height={18} rx={3} />
      {/* Stand */}
      <path d="M15 24v5m-4 0h14" />
      {/* 2 User silhouette heads */}
      <circle cx={14} cy={13} r={2.5} />
      <path d="M9.5 19.5a4.5 4.5 0 0 1 9 0" />
      <circle cx={22.5} cy={14} r={2} />
      <path d="M19 19.5a3.5 3.5 0 0 1 7 0" />
    </svg>
  );
}
