import type { IconProps } from './types';

export function IconSimCard({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-sky)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* SIM card outline with beveled corner at top-right */}
      <path d="M8 7a2 2 0 0 1 2-2h12l6 6v18a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V7z" />
      {/* Center chip contact pad */}
      <rect x={13} y={15} width={10} height={10} rx={2} strokeWidth={2} />
      <line x1={13} y1={20} x2={23} y2={20} strokeWidth={1.8} />
      <line x1={18} y1={15} x2={18} y2={25} strokeWidth={1.8} />
    </svg>
  );
}
