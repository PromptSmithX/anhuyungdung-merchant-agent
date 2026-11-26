import type { IconProps } from './types';

export function IconBell({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Bell body */}
      <path d="M18 8.5c0-3.5-2.7-6-6-6s-6 2.5-6 6c0 6.5-2.5 8.5-2.5 8.5h17s-2.5-2-2.5-8.5z" />
      {/* Clapper */}
      <path d="M13.7 20.5a2 2 0 0 1-3.4 0" />
    </svg>
  );
}
