import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconChecklistLink({ size = 32, className = '', title, ...rest }: IconProps) {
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
      {/* Pink bank building roof */}
      <path d="M14 4L26 10H2L14 4z" strokeWidth={2.4} fill="var(--icon-pink-tint)" />
      <line x1={2} y1={12} x2={26} y2={12} strokeWidth={2} />

      {/* Pillars */}
      <line x1={5} y1={13} x2={5} y2={27} strokeWidth={2.4} />
      <line x1={23} y1={13} x2={23} y2={18} strokeWidth={2.4} />

      {/* Center standard Dollar Sign */}
      <DollarGlyph cx={14} cy={19} scale={1} strokeWidth={2.2} color={color} />

      {/* Bank base */}
      <line x1={2} y1={27} x2={18} y2={27} strokeWidth={2.4} />

      {/* Overlapping chain link circles at bottom right */}
      <circle cx={25} cy={25} r={5.5} strokeWidth={2.4} />
      <circle cx={29} cy={20} r={5.5} strokeWidth={2.4} />
    </svg>
  );
}
