import type { IconProps } from './types';

export function IconGridMore({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-gray-500)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Top Left: Circle */}
      <circle cx={11} cy={11} r={4.5} />
      {/* Top Right: Square */}
      <rect x={20.5} y={6.5} width={9} height={9} rx={1.5} />
      {/* Bottom Left: Triangle */}
      <path d="M11 20l4.8 8.5H6.2L11 20z" />
      {/* Bottom Right: Plus / Diamond */}
      <path d="M25 20l4.5 4.5-4.5 4.5-4.5-4.5 4.5-4.5z" />
    </svg>
  );
}
