import type { IconProps } from './types';

export function IconMoniSparkle({ size = 20, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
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
      {/* Main 4-point sparkle */}
      <path
        d="M11 3L13.1 8.9L19 11L13.1 13.1L11 19L8.9 13.1L3 11L8.9 8.9L11 3Z"
        fill="currentColor"
      />
      {/* Top-right secondary sparkle */}
      <path
        d="M19 3L19.9 5.1L22 6L19.9 6.9L19 9L18.1 6.9L16 6L18.1 5.1L19 3Z"
        fill="currentColor"
      />
      {/* Bottom-right small sparkle */}
      <path
        d="M18.5 15.5L19.2 17.3L21 18L19.2 18.7L18.5 20.5L17.8 18.7L16 18L17.8 17.3L18.5 15.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
