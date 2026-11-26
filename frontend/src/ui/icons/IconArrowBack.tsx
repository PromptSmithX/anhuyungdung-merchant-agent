import type { IconProps } from './types';

export function IconArrowBack({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Horizontal stem '←' with arrowhead */}
      <line x1={19} y1={12} x2={5} y2={12} strokeWidth={2.4} />
      <path d="M11 6l-6 6 6 6" strokeWidth={2.4} />
    </svg>
  );
}
