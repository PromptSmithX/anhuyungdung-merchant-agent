import type { IconProps } from './types';

export function IconTabProfile({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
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
      {/* Outer circle border */}
      <circle cx={12} cy={12} r={9.5} strokeWidth={2} />

      {/* User avatar head */}
      <circle cx={12} cy={9.5} r={3} strokeWidth={1.8} />

      {/* Shoulders arc */}
      <path d="M6.8 18.2a5.5 5.5 0 0 1 10.4 0" strokeWidth={1.8} />
    </svg>
  );
}
