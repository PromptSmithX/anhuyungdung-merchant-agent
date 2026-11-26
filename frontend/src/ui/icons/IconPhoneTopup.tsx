import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconPhoneTopup({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-blue-primary)';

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
      {/* Phone body (enlarged to 85%) */}
      <rect x={9} y={3} width={18} height={30} rx={4} strokeWidth={2.4} fill="var(--icon-blue-tint)" />
      {/* Top speaker line */}
      <line x1={15} y1={6.5} x2={21} y2={6.5} strokeWidth={2} />

      {/* Central standard Dollar Sign */}
      <DollarGlyph cx={18} cy={17.5} scale={1.2} strokeWidth={2.2} color={color} />

      {/* Arrow pointing in from the left */}
      <line x1={2} y1={17.5} x2={8} y2={17.5} strokeWidth={2.4} />
      <path d="M5.5 14.5L8.5 17.5L5.5 20.5" strokeWidth={2.2} />
    </svg>
  );
}
