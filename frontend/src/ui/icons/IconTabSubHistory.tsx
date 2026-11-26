import type { IconProps } from './types';

export function IconTabSubHistory({ size = 24, className = '', title, ...rest }: IconProps) {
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
      {/* Clock body */}
      <circle cx={12} cy={12} r={7.5} />
      {/* Clock hands */}
      <polyline points="12 8.5 12 12 14.5 13.5" />
      {/* Circular rewind arrow arc */}
      <path d="M4.5 8A9.5 9.5 0 0 1 12 2.5" />
      <polyline points="2.5 8 5 8 5 5.5" />
    </svg>
  );
}
