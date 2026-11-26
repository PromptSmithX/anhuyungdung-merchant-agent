import type { IconProps } from './types';

export function IconHouseLoan({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-orange)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* House roof and walls */}
      <path d="M18 5L32 16h-3.5v13a1.5 1.5 0 0 1-1.5 1.5H11a1.5 1.5 0 0 1-1.5-1.5V16H6l12-11z" />
      {/* Central prominent $ symbol */}
      <path
        d="M18 16v9m-2.5-7c.6-.9 1.6-1.1 2.5-1 1 .2 1.6.8 1.6 1.7 0 1-.8 1.4-1.8 1.7-1 .3-1.8.7-1.8 1.7 0 .9.7 1.6 2 1.6 1.1 0 2-.4 2-.4"
        strokeWidth={2.2}
      />
    </svg>
  );
}
