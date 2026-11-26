import type { IconProps } from './types';

export function IconWalletTopup({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-brand)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Rounded rect card opening on the LEFT side */}
      <path
        d="M13 7H29a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H13"
        strokeWidth={2.4}
      />

      {/* Arrow coming from outside on the left pointing RIGHTWARD INTO the card */}
      <line x1={3} y1={18} x2={19} y2={18} strokeWidth={2.4} />
      <path d="M15 14l4 4-4 4" strokeWidth={2.4} />
    </svg>
  );
}
