import type { IconProps } from './types';

export function IconBankBuilding({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-blue-bank)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Roof pediment */}
      <path d="M18 5L31 12H5L18 5z" fill="var(--icon-blue-fill)" />
      {/* Left pillar */}
      <line x1={8} y1={15} x2={8} y2={26} strokeWidth={3} />
      {/* Right pillar */}
      <line x1={28} y1={15} x2={28} y2={26} strokeWidth={3} />
      {/* Central prominent $ symbol */}
      <path
        d="M18 15v11m-2.8-8.5c.7-1 1.8-1.3 2.8-1.1 1.1.3 1.8 1 1.8 1.9 0 1.1-.8 1.6-2 1.9-1.2.3-2.1.8-2.1 1.9 0 1 .8 1.8 2.3 1.8 1.2 0 2.2-.5 2.2-.5"
        strokeWidth={2.2}
      />
      {/* Base steps */}
      <line x1={5} y1={28} x2={31} y2={28} strokeWidth={2.4} />
      <line x1={3} y1={31.5} x2={33} y2={31.5} strokeWidth={2.4} />
    </svg>
  );
}
