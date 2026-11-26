import type { IconProps } from './types';

export function IconSuitcase({ size = 36, className = '', title, ...rest }: IconProps) {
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
      {/* Telescopic handle */}
      <path d="M14 10V5.5a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5V10" strokeWidth={2} />
      {/* Main luggage body */}
      <rect x={8} y={10} width={20} height={19} rx={3.5} />
      {/* Vertical ridge lines */}
      <line x1={13.5} y1={14} x2={13.5} y2={25} strokeWidth={1.8} />
      <line x1={18} y1={14} x2={18} y2={25} strokeWidth={1.8} />
      <line x1={22.5} y1={14} x2={22.5} y2={25} strokeWidth={1.8} />
      {/* Wheels */}
      <circle cx={12} cy={30.5} r={1.5} fill="var(--icon-blue-bank)" stroke="none" />
      <circle cx={24} cy={30.5} r={1.5} fill="var(--icon-blue-bank)" stroke="none" />
    </svg>
  );
}
