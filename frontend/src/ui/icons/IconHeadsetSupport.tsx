import type { IconProps } from './types';

export function IconHeadsetSupport({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Headband */}
      <path d="M4 14v-3a8 8 0 0 1 16 0v3" />
      {/* Left and right earcups */}
      <rect x={2} y={13} width={4} height={7} rx={2} />
      <rect x={18} y={13} width={4} height={7} rx={2} />
      {/* Mic boom */}
      <path d="M20 17v2a3 3 0 0 1-3 3h-4" />
      <circle cx={12} cy={22} r={1.2} fill="currentColor" stroke="none" />
    </svg>
  );
}
