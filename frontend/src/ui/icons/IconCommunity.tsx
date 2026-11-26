import type { IconProps } from './types';

export function IconCommunity({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-community-pink)';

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
      {/* Computer monitor screen (enlarged to 85%) */}
      <rect
        x={3.5}
        y={5}
        width={29}
        height={21}
        rx={3.5}
        strokeWidth={2.4}
        fill="var(--icon-community-fill)"
      />

      {/* Short horizontal bar on top edge */}
      <line x1={15} y1={5} x2={21} y2={5} strokeWidth={3} />

      {/* Stand base with 2 horizontal/diagonal feet */}
      <line x1={18} y1={26} x2={18} y2={30} strokeWidth={2.6} />
      <line x1={11} y1={30} x2={25} y2={30} strokeWidth={2.6} />
    </svg>
  );
}
