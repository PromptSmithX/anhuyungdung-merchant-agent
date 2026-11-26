import type { IconProps } from './types';

export function IconReceiptBill({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-cyan)';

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
      {/* Paper receipt with zigzag bottom edge & pale teal tint fill (enlarged to 85%) */}
      <path
        d="M6 4h24v24.5l-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2V4z"
        strokeWidth={2.4}
        fill="var(--icon-cyan-tint)"
      />

      {/* 3 horizontal lines */}
      <line x1={10.5} y1={10} x2={18} y2={10} strokeWidth={2.4} />
      <line x1={10.5} y1={16} x2={25.5} y2={16} strokeWidth={2.4} />
      <line x1={10.5} y1={22} x2={25.5} y2={22} strokeWidth={2.4} />
    </svg>
  );
}
