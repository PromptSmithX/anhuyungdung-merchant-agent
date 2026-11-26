import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconReceiveMoney({ size = 32, className = '', title, ...rest }: IconProps) {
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
      {/* Rounded rectangular frame open on the right side */}
      <path
        d="M23 7H7a4 4 0 0 0-4 4v14a4 4 0 0 0 4 4h16"
        strokeWidth={2.4}
      />

      {/* Central-left standard Dollar Sign */}
      <DollarGlyph cx={13} cy={18} scale={1.15} strokeWidth={2.2} color={color} />

      {/* Incoming arrow '<' pointing INWARD to the left */}
      <line x1={33} y1={18} x2={22} y2={18} strokeWidth={2.4} />
      <path d="M26 14l-4 4 4 4" strokeWidth={2.4} />
    </svg>
  );
}
