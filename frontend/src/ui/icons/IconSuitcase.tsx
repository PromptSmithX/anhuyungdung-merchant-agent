import type { IconProps } from './types';

export function IconSuitcase({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-blue-bank)';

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
      {/* Top handle */}
      <path d="M14 7V3.5h8V7" strokeWidth={2.4} />

      {/* Suitcase body (enlarged to 85%) */}
      <rect
        x={4.5}
        y={7}
        width={27}
        height={22.5}
        rx={4}
        strokeWidth={2.4}
        fill="var(--icon-blue-fill)"
      />

      {/* 3 vertical stripes */}
      <line x1={11.5} y1={11} x2={11.5} y2={25.5} strokeWidth={2.2} />
      <line x1={18} y1={11} x2={18} y2={25.5} strokeWidth={2.2} />
      <line x1={24.5} y1={11} x2={24.5} y2={25.5} strokeWidth={2.2} />

      {/* 2 bottom wheels */}
      <line x1={9.5} y1={29.5} x2={9.5} y2={32.5} strokeWidth={2.8} />
      <line x1={26.5} y1={29.5} x2={26.5} y2={32.5} strokeWidth={2.8} />
    </svg>
  );
}
