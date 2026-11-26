import type { IconProps } from './types';

export function IconChecklistBank({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="var(--icon-blue-bank)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Roof pediment */}
      <path d="M16 4L28 10H4L16 4z" />
      {/* Outer pillars */}
      <line x1={7} y1={13} x2={7} y2={23} strokeWidth={2.4} />
      <line x1={25} y1={13} x2={25} y2={23} strokeWidth={2.4} />
      {/* Center plus sign + */}
      <path d="M16 14v8m-4-4h8" strokeWidth={2.6} />
      {/* Base steps */}
      <line x1={4} y1={25} x2={28} y2={25} strokeWidth={2.2} />
      <line x1={2} y1={28} x2={30} y2={28} strokeWidth={2.2} />
    </svg>
  );
}
