import type { IconProps } from './types';

export function IconReceiptBill({ size = 36, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="var(--icon-cyan)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Receipt body with zigzag bottom */}
      <path
        d="M8 5h20a1.5 1.5 0 0 1 1.5 1.5v22.5l-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2-1.3-1V6.5A1.5 1.5 0 0 1 8 5z"
      />
      {/* Text lines */}
      <line x1={13} y1={11} x2={23} y2={11} strokeWidth={2.2} />
      <line x1={13} y1={16} x2={23} y2={16} strokeWidth={2.2} />
      <line x1={13} y1={21} x2={19} y2={21} strokeWidth={2.2} />
    </svg>
  );
}
