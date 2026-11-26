import type { IconProps } from './types';

export function IconTransferMoney({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-red)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Outer circular line with left-side opening */}
      <path d="M11 11.5A13 13 0 1 1 11 24.5" />
      {/* Left speed streaks */}
      <line x1={3} y1={14} x2={8} y2={14} strokeWidth={2.2} />
      <line x1={1.5} y1={18} x2={7} y2={18} strokeWidth={2.4} />
      <line x1={3} y1={22} x2={8} y2={22} strokeWidth={2.2} />
      {/* Central $ symbol */}
      <path
        d="M18 12.5v11m-3-8.5c.8-1.2 2-1.5 3-1.3 1.2.3 2 1.1 2 2.1 0 1.2-.9 1.8-2.2 2.1-1.3.3-2.3.9-2.3 2.1 0 1.1.9 2 2.5 2 1.3 0 2.5-.5 2.5-.5"
        strokeWidth={2.2}
      />
    </svg>
  );
}
