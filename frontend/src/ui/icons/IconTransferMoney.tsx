import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconTransferMoney({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-red)';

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
      {/* 3 speed streaks on the left */}
      <line x1={3} y1={13} x2={9} y2={13} strokeWidth={2.4} />
      <line x1={1} y1={18} x2={10} y2={18} strokeWidth={2.4} />
      <line x1={3} y1={23} x2={9} y2={23} strokeWidth={2.4} />

      {/* Speed circular arc open on left */}
      <path
        d="M11 10.5A13.5 13.5 0 1 1 11 25.5"
        strokeWidth={2.4}
      />
      {/* Arrowhead on upper arc tip */}
      <path d="M12 7l-2 3.5 4 1" strokeWidth={2.2} fill="none" />

      {/* Central standard Dollar Sign */}
      <DollarGlyph cx={20} cy={18} scale={1.15} strokeWidth={2.2} color={color} />
    </svg>
  );
}
