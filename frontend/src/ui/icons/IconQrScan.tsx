import type { IconProps } from './types';

export function IconQrScan({ size = 32, className = '', title, ...rest }: IconProps) {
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
      {/* 3 corner rounded squares */}
      {/* Top-Left */}
      <rect x={4} y={4} width={11} height={11} rx={3} strokeWidth={2.4} />
      <rect x={7.5} y={7.5} width={4} height={4} rx={1} fill={color} stroke="none" />

      {/* Top-Right */}
      <rect x={21} y={4} width={11} height={11} rx={3} strokeWidth={2.4} />
      <rect x={24.5} y={7.5} width={4} height={4} rx={1} fill={color} stroke="none" />

      {/* Bottom-Left */}
      <rect x={4} y={21} width={11} height={11} rx={3} strokeWidth={2.4} />
      <rect x={7.5} y={24.5} width={4} height={4} rx={1} fill={color} stroke="none" />

      {/* Bottom-Right vertical barcode-like stripes */}
      <line x1={21} y1={21} x2={21} y2={32} strokeWidth={2.4} />
      <line x1={25} y1={21} x2={25} y2={32} strokeWidth={2.4} />
      <line x1={28.5} y1={21} x2={28.5} y2={32} strokeWidth={2.4} />
      <line x1={32} y1={21} x2={32} y2={32} strokeWidth={2.4} />
    </svg>
  );
}
