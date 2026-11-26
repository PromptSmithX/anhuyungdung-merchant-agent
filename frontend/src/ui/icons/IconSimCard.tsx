import type { IconProps } from './types';

export function IconSimCard({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-blue-primary)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* SIM card body with beveled top-right corner (enlarged to 85%) */}
      <path
        d="M6 32V6a2.5 2.5 0 0 1 2.5-2.5h14.5L30 10.5V32a2.5 2.5 0 0 1-2.5 2.5H8.5A2.5 2.5 0 0 1 6 32z"
        strokeWidth={2.4}
        fill="var(--icon-blue-tint)"
      />

      {/* Wifi broadcast symbol in center-bottom */}
      {/* Outer arc */}
      <path d="M12 18a8 8 0 0 1 12 0" strokeWidth={2.2} />
      {/* Inner arc */}
      <path d="M14.5 21.5a4.5 4.5 0 0 1 7 0" strokeWidth={2.2} />
      {/* Center dot */}
      <circle cx={18} cy={25} r={1.5} fill={color} stroke="none" />
    </svg>
  );
}
