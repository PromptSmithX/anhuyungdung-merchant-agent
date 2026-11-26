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
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vương miện 3 đỉnh: thân uốn cong */}
      <path d="M5.2 16.2 L3.4 8.6 L8.2 12 L12 6.2 L15.8 12 L20.6 8.6 L18.8 16.2 Z" />
      {/* Hạt tròn ở 3 đỉnh */}
      <circle cx={3.2} cy={7.6} r={1.2} fill="currentColor" />
      <circle cx={12} cy={5} r={1.2} fill="currentColor" />
      <circle cx={20.8} cy={7.6} r={1.2} fill="currentColor" />
      {/* Đế */}
      <path d="M5 20 H19" />
    </svg>
  );
}
