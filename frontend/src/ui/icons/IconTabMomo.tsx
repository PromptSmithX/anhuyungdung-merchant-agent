import type { IconProps } from './types';

export function IconTabMomo({ size = 24, className = '', title, active = true, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const strokeColor = active ? 'var(--icon-brand)' : 'var(--icon-tab-inactive)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Rounded squircle border */}
      <rect
        x={3.5}
        y={3.5}
        width={41}
        height={41}
        rx={11}
        stroke={strokeColor}
        strokeWidth={3}
        fill="none"
      />

      {/* Top line "mo" */}
      <path
        d="M9 21.5V14C9 10.5 11 8 12.8 8S16.5 10.5 16.5 14V21.5M16.5 14C16.5 10.5 18.5 8 20.3 8S24 10.5 24 14V21.5"
        stroke={strokeColor}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle
        cx={34.5}
        cy={15}
        r={5}
        stroke={strokeColor}
        strokeWidth={3.6}
        fill="none"
      />

      {/* Bottom line "mo" */}
      <path
        d="M9 39V31.5C9 28 11 25.5 12.8 25.5S16.5 28 16.5 31.5V39M16.5 31.5C16.5 28 18.5 25.5 20.3 25.5S24 28 24 31.5V39"
        stroke={strokeColor}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle
        cx={34.5}
        cy={32.5}
        r={5}
        stroke={strokeColor}
        strokeWidth={3.6}
        fill="none"
      />
    </svg>
  );
}
