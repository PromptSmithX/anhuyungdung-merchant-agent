import type { IconProps } from './types';

export function IconHeadsetSupport({ size = 22, className = '', title, ...rest }: IconProps) {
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
      {/* Headset over-ear headband */}
      <path d="M4 13V9a8 8 0 0 1 16 0v4" strokeWidth={2} />
      {/* Earcups */}
      <rect x={2.5} y={11.5} width={3} height={5.5} rx={1.5} fill="currentColor" stroke="none" />
      <rect x={18.5} y={11.5} width={3} height={5.5} rx={1.5} fill="currentColor" stroke="none" />

      {/* Center chat bubble with 3 dots */}
      <rect x={7.5} y={8.5} width={9} height={6.5} rx={1.8} strokeWidth={1.4} fill="none" />
      <circle cx={9.5} cy={11.8} r={0.6} fill="currentColor" stroke="none" />
      <circle cx={12} cy={11.8} r={0.6} fill="currentColor" stroke="none" />
      <circle cx={14.5} cy={11.8} r={0.6} fill="currentColor" stroke="none" />

      {/* Microphone boom curling to mouth */}
      <path d="M19 16c0 2.5-2 3.8-4.5 3.8h-1.5" strokeWidth={1.8} />
      <circle cx={12.5} cy={19.8} r={0.8} fill="currentColor" stroke="none" />
    </svg>
  );
}
