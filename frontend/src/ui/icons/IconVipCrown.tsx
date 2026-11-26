import type { IconProps } from './types';

export function IconVipCrown({ size = 36, className = '', title, ...rest }: IconProps) {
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
      {/* White container box with soft corners */}
      <rect x={4} y={4} width={40} height={40} rx={10} fill="var(--icon-white)" />

      {/* 3 Jewels / pearls at the crown tips */}
      <circle cx={14} cy={18} r={2} fill="var(--icon-brand)" />
      <circle cx={24} cy={13} r={2.4} fill="var(--icon-brand)" />
      <circle cx={34} cy={18} r={2} fill="var(--icon-brand)" />

      {/* Pink outline crown peaks */}
      <path
        d="M12 31L14 19.5L19 24.5L24 15L29 24.5L34 19.5L36 31H12Z"
        stroke="var(--icon-brand)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="var(--icon-brand-soft)"
      />

      {/* Bottom base band of the crown */}
      <line
        x1={12}
        y1={35}
        x2={36}
        y2={35}
        stroke="var(--icon-brand)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </svg>
  );
}
