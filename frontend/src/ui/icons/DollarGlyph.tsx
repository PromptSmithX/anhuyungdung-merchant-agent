import type { SVGProps } from 'react';

export interface DollarGlyphProps extends SVGProps<SVGGElement> {
  cx?: number;
  cy?: number;
  scale?: number;
  strokeWidth?: number;
  color?: string;
}

/**
 * Shared MoMo standard Dollar Sign ($) glyph.
 * Classic, clean, bold 'S' with vertical stem passing through top & bottom.
 * Centered at (0, 0) with radius ~7px.
 */
export function DollarGlyph({
  cx = 12,
  cy = 12,
  scale = 1,
  strokeWidth = 2.4,
  color = 'currentColor',
  ...rest
}: DollarGlyphProps) {
  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      {...rest}
    >
      {/* Vertical through-stem */}
      <line x1={0} y1={-7.2} x2={0} y2={7.2} />
      {/* S-curve */}
      <path d="M2.8 -3.2C2.8 -5 1.6 -6 0 -6C-1.8 -6 -2.8 -4.8 -2.8 -3.2C-2.8 -1 -1.4 0 0 0.5C1.6 1 2.8 2 2.8 3.8C2.8 5.4 1.6 6.4 0 6.4C-1.8 6.4 -2.8 5.2 -2.8 3.6" />
    </g>
  );
}
