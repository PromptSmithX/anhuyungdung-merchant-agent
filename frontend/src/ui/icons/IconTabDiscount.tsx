import type { IconProps } from './types';

export function IconTabDiscount({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const strokeColor = active ? 'var(--icon-brand)' : 'var(--icon-tab-inactive)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* 2 bow loops on top */}
      <path
        d="M8.5 5.5C7 4 5 4.5 5 6s2 2 4 2M15.5 5.5C17 4 19 4.5 19 6s-2 2-4 2"
        strokeWidth={1.6}
      />
      {/* Lid bar */}
      <rect x={2.5} y={8} width={19} height={3.5} rx={1} strokeWidth={1.8} />

      {/* Box body */}
      <rect x={4} y={11.5} width={16} height={9.5} rx={1.5} strokeWidth={1.8} />

      {/* Center discount '%' glyph */}
      <circle cx={9} cy={14.5} r={1} fill={strokeColor} stroke="none" />
      <line x1={15} y1={13.5} x2={9} y2={19} strokeWidth={1.4} />
      <circle cx={15} cy={18} r={1} fill={strokeColor} stroke="none" />
    </svg>
  );
}
