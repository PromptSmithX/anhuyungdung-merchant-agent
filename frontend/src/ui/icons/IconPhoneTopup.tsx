import type { IconProps } from './types';

export function IconPhoneTopup({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-blue-primary)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Phone chassis */}
      <rect x={11} y={4} width={19} height={28} rx={3.5} />
      {/* Speaker bar */}
      <line x1={18} y1={7} x2={23} y2={7} strokeWidth={1.8} />
      {/* Home bar/dot */}
      <circle cx={20.5} cy={28.5} r={0.8} fill="var(--icon-blue-primary)" stroke="none" />
      {/* $ in center */}
      <path
        d="M20.5 12.5v9m-2.2-7c.5-.8 1.4-1 2.2-.9.9.2 1.4.8 1.4 1.5 0 .9-.6 1.3-1.6 1.5-1 .3-1.7.7-1.7 1.5 0 .8.6 1.4 1.8 1.4 1 0 1.8-.4 1.8-.4"
        strokeWidth={2}
      />
      {/* Arrow pointing in from left */}
      <path d="M2.5 17h7m-3.5-3.5l3.5 3.5-3.5 3.5" strokeWidth={2.4} />
    </svg>
  );
}
