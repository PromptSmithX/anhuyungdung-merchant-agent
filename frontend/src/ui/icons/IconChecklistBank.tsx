import type { IconProps } from './types';

export function IconChecklistBank({ size = 32, className = '', title, ...rest }: IconProps) {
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
      {/* Triangular pediment roof (enlarged to 85%) */}
      <path d="M18 4L33 11.5H3L18 4z" strokeWidth={2.4} fill="var(--icon-blue-fill)" />
      {/* Architrave line */}
      <line x1={3} y1={13.5} x2={33} y2={13.5} strokeWidth={2.2} />

      {/* 2 outer pillars */}
      <line x1={6.5} y1={14.5} x2={6.5} y2={28.5} strokeWidth={2.6} />
      <line x1={29.5} y1={14.5} x2={29.5} y2={28.5} strokeWidth={2.6} />

      {/* Center bold plus sign '+' */}
      <path d="M18 16.5v9M13.5 21h9" strokeWidth={2.8} />

      {/* Base steps */}
      <line x1={3} y1={28.5} x2={33} y2={28.5} strokeWidth={2.4} />
      <line x1={1} y1={31.5} x2={35} y2={31.5} strokeWidth={2.4} />
    </svg>
  );
}
