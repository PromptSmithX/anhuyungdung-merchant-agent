import type { IconProps } from './types';

export function IconTabProfile({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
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
      {/* Outer circle */}
      <circle cx={12} cy={12} r={9.5} />
      {/* Avatar head */}
      <circle cx={12} cy={9.5} r={3} />
      {/* Shoulders arc */}
      <path d="M6.8 18.2a5.5 5.5 0 0 1 10.4 0" />
    </svg>
  );
}
