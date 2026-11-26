import type { IconProps } from './types';

export function IconTabDiscount({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = active ? 'var(--icon-brand)' : 'currentColor';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Gift box */}
      <rect x={3.5} y={8.5} width={17} height={12.5} rx={2} />
      {/* Lid */}
      <rect x={2} y={5} width={20} height={3.5} rx={1} />
      {/* Center ribbon */}
      <line x1={12} y1={5} x2={12} y2={21} />
      {/* Bow loops */}
      <path d="M8.5 5c-1.5-1.5-3.5-1-3.5.5s1.5 2 3.5 2M15.5 5c1.5-1.5 3.5-1 3.5.5s-1.5 2-3.5 2" strokeWidth={1.5} />
      {/* % percent symbol */}
      <circle cx={7.5} cy={13} r={0.8} fill={color} stroke="none" />
      <line x1={9.5} y1={12.5} x2={6.5} y2={17.5} strokeWidth={1.2} />
      <circle cx={8.5} cy={17} r={0.8} fill={color} stroke="none" />
    </svg>
  );
}
