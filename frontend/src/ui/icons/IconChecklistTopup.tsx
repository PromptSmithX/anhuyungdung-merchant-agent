import type { IconProps } from './types';

export function IconChecklistTopup({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Shield outline */}
      <path d="M16 3L5 7.5v9c0 7.5 4.8 13 11 14.5 6.2-1.5 11-7 11-14.5v-9L16 3z" />
      {/* Central $ symbol */}
      <path
        d="M16 9.5v11m-2.5-8.5c.6-.9 1.6-1.1 2.5-1 1 .2 1.6.8 1.6 1.7 0 1-.8 1.4-1.8 1.7-1 .3-1.8.7-1.8 1.7 0 .9.7 1.6 2 1.6 1.1 0 2-.4 2-.4"
        strokeWidth={2.2}
      />
    </svg>
  );
}
