import type { IconProps } from './types';
import { DollarGlyph } from './DollarGlyph';

export function IconFinancialShield({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-blue-link)';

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
      {/* Hand cupping from below supporting plant */}
      <path
        d="M5 28c4 0 7.5-2 10.5-4 3-2 6-3 10-2.2 2 .4 4.5 1.8 4.5 4.2 0 2.2-3 5-8 5H7"
        strokeWidth={2.4}
      />

      {/* Sprouting plant stalk */}
      <line x1={18} y1={24} x2={18} y2={15.5} strokeWidth={2.4} />
      {/* Leaves */}
      <path d="M18 19c-3-2.5-4 0-4 0" strokeWidth={2} />
      <path d="M18 17c3-2.5 4 0 4 0" strokeWidth={2} />

      {/* Round coin with standard $ on top */}
      <circle cx={18} cy={9.5} r={6} strokeWidth={2.4} fill="var(--icon-blue-fill)" />
      <DollarGlyph cx={18} cy={9.5} scale={0.7} strokeWidth={2.2} color={color} />
    </svg>
  );
}
