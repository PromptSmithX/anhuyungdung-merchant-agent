import type { IconProps } from './types';

export function IconTabSubCrown({ size = 24, className = '', title, ...rest }: IconProps) {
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
      {/* 3-point crown outline */}
      <path d="M4 17l2-9 4.5 4.5L12 6l1.5 6.5L18 8l2 9H4z" />
      <circle cx={6} cy={8} r={1} fill="currentColor" stroke="none" />
      <circle cx={12} cy={6} r={1} fill="currentColor" stroke="none" />
      <circle cx={18} cy={8} r={1} fill="currentColor" stroke="none" />
      {/* Base line */}
      <line x1={4} y1={19} x2={20} y2={19} />
    </svg>
  );
}
