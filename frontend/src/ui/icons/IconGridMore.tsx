import type { IconProps } from './types';

export function IconGridMore({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-gray-500)';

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
      {/* 4 large geometric outline rounded squares (enlarged to 85%) */}
      <rect x={4.5} y={4.5} width={11.5} height={11.5} rx={3} strokeWidth={2.4} />
      <rect x={20} y={4.5} width={11.5} height={11.5} rx={3} strokeWidth={2.4} />
      <rect x={4.5} y={20} width={11.5} height={11.5} rx={3} strokeWidth={2.4} />
      <rect x={20} y={20} width={11.5} height={11.5} rx={3} strokeWidth={2.4} />
    </svg>
  );
}
