import type { IconProps } from './types';

export function IconChecklistExplore({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Top Left: Circle */}
      <circle cx={10} cy={10} r={4} />
      {/* Top Right: Square */}
      <rect x={18} y={6} width={8} height={8} rx={1.5} />
      {/* Bottom Left: Triangle */}
      <path d="M10 18l4 7H6l4-7z" />
      {/* Bottom Right: Diamond */}
      <path d="M22 18l4 4-4 4-4-4 4-4z" />
    </svg>
  );
}
