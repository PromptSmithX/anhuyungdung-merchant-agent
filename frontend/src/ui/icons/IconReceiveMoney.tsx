import type { IconProps } from './types';

export function IconReceiveMoney({ size = 28, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Banknote frame */}
      <rect x={5} y={5} width={20} height={18} rx={3} />
      {/* Central $ symbol */}
      <path
        d="M16 9v10m-2.2-7.5c.5-.8 1.4-1 2.2-.9.9.2 1.4.8 1.4 1.5 0 .9-.6 1.3-1.6 1.5-1 .3-1.7.7-1.7 1.5 0 .8.6 1.4 1.8 1.4 1 0 1.8-.4 1.8-.4"
        strokeWidth={2}
      />
      {/* Arrow pointing in from left */}
      <path d="M2 14h5m-3-3l-3 3 3 3" />
    </svg>
  );
}
