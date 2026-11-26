import type { IconProps } from './types';

export function IconTabMomo({ size = 24, className = '', title, active = true, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = active ? 'var(--icon-brand)' : 'var(--icon-tab-inactive)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Outer rounded squircle */}
      <rect x={2.5} y={2.5} width={19} height={19} rx={5.5} stroke={color} strokeWidth={2} />

      {/* Top 'mo' */}
      {/* 'm' top */}
      <path
        d="M6 11V7.8c0-.3.2-.5.5-.5s.5.2.5.5v.3c.3-.5.7-.8 1.4-.8.7 0 1.2.4 1.4.9.4-.6.9-.9 1.5-.9.9 0 1.5.6 1.5 1.5V11"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      {/* 'o' top */}
      <circle cx={15.5} cy={9.2} r={1.8} stroke={color} strokeWidth={1.4} />

      {/* Bottom 'mo' */}
      {/* 'm' bottom */}
      <path
        d="M6 16.5v-3.2c0-.3.2-.5.5-.5s.5.2.5.5v.3c.3-.5.7-.8 1.4-.8.7 0 1.2.4 1.4.9.4-.6.9-.9 1.5-.9.9 0 1.5.6 1.5 1.5v3.2"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      {/* 'o' bottom */}
      <circle cx={15.5} cy={14.8} r={1.8} stroke={color} strokeWidth={1.4} />
    </svg>
  );
}
