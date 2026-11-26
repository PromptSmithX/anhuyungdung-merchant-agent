import type { IconProps } from './types';

export function IconHeaderHome({ size = 22, className = '', title, ...rest }: IconProps) {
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
      {/* House roof */}
      <path d="M3 10.5L12 3l9 7.5" strokeWidth={2.2} />
      {/* Chimney */}
      <path d="M17 7V4.5h2.5V9" strokeWidth={1.8} />
      {/* House walls */}
      <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" strokeWidth={2} />
      {/* Center door */}
      <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" strokeWidth={1.8} />
    </svg>
  );
}
