import type { IconProps } from './types';

export function IconSend({ size = 18, className = '', title, ...rest }: IconProps) {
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
      <path
        d="M3 20V14L11 12L3 10V4L22 12L3 20Z"
        fill="currentColor"
      />
    </svg>
  );
}
