import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconChecklistTopup({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-brand)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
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
      {/* Shield outline (enlarged to 85%) */}
      <path d="M16 2.5L4 7v10.5c0 8.5 5.5 13.5 12 15 6.5-1.5 12-6.5 12-15V7L16 2.5z" strokeWidth={2.4} />

      {/* Central standard Dollar Sign */}
      <DollarGlyph cx={16} cy={16} scale={1.2} strokeWidth={2.2} color={color} />
    </svg>
  );
}
