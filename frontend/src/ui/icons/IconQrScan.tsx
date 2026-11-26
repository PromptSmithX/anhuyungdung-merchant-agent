import type { IconProps } from './types';

export function IconQrScan({ size = 28, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* 3 Rounded QR Finder Squares */}
      {/* Top Left */}
      <rect x={4} y={4} width={7} height={7} rx={1.8} />
      <rect x={6.5} y={6.5} width={2} height={2} rx={0.5} fill="var(--icon-brand)" stroke="none" />
      {/* Top Right */}
      <rect x={17} y={4} width={7} height={7} rx={1.8} />
      <rect x={19.5} y={6.5} width={2} height={2} rx={0.5} fill="var(--icon-brand)" stroke="none" />
      {/* Bottom Left */}
      <rect x={4} y={17} width={7} height={7} rx={1.8} />
      <rect x={6.5} y={19.5} width={2} height={2} rx={0.5} fill="var(--icon-brand)" stroke="none" />
      {/* Bottom Right Reticle Vạch */}
      <path d="M17 17h3v3h-3z M23 17v7 M17 23h3" />
    </svg>
  );
}
