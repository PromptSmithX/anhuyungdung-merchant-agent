import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconBankBuilding({ size = 36, className = '', title, ...rest }: IconProps) {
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
      {/* Roof pediment triangle (large, 85% width) */}
      <path d="M18 4L32 11H4L18 4z" strokeWidth={2.4} fill="var(--icon-blue-fill)" />
      {/* Architrave bar below pediment */}
      <line x1={4} y1={13} x2={32} y2={13} strokeWidth={2.2} />

      {/* Outer 2 pillars */}
      <line x1={7} y1={14} x2={7} y2={28} strokeWidth={2.6} />
      <line x1={29} y1={14} x2={29} y2={28} strokeWidth={2.6} />

      {/* Central standard Dollar Sign */}
      <DollarGlyph cx={18} cy={20.5} scale={1.25} strokeWidth={2.2} color={color} />

      {/* Base steps */}
      <line x1={4} y1={28} x2={32} y2={28} strokeWidth={2.4} />
      <line x1={2} y1={31} x2={34} y2={31} strokeWidth={2.4} />
    </svg>
  );
}
