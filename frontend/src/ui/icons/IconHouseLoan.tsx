import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconHouseLoan({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-orange)';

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
      {/* Roof triangle (enlarged to 85%) */}
      <path d="M18 3.5L33 15H3L18 3.5z" strokeWidth={2.4} fill="var(--icon-orange-tint)" />
      {/* Walls */}
      <path d="M6 15v16h24V15" strokeWidth={2.4} />

      {/* Central standard Dollar Sign */}
      <DollarGlyph cx={18} cy={23} scale={1.15} strokeWidth={2.2} color={color} />
    </svg>
  );
}
