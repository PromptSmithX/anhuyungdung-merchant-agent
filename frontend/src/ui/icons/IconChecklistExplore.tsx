import type { IconProps } from './types';

export function IconChecklistExplore({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-brand)';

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
      {/* 4 large geometric outline shapes (enlarged to 85%) */}
      {/* Top Left: Rounded square */}
      <rect x={4.5} y={4.5} width={11.5} height={11.5} rx={3} strokeWidth={2.4} />

      {/* Top Right: Circle */}
      <circle cx={25.5} cy={10.2} r={5.8} strokeWidth={2.4} />

      {/* Bottom Left: Triangle */}
      <path d="M10.2 20.5l5.8 10.5H4.4L10.2 20.5z" strokeWidth={2.4} />

      {/* Bottom Right: Diamond */}
      <path d="M25.5 20.5l5.5 5.5-5.5 5.5-5.5-5.5 5.5-5.5z" strokeWidth={2.4} />
    </svg>
  );
}
