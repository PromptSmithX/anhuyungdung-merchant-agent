import type { IconProps } from './types';

/**
 * IconPartnerTabFinance: Biểu đồ cột bậc thang + đường xu hướng phía trên.
 * Icon tab dạng nét (stroke, currentColor) cho tab "Tài chính".
 */
export function IconPartnerTabFinance({
  size = 24,
  className = '',
  title,
  ...rest
}: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* 3 cột khối tăng dần */}
      <rect x={3} y={14} width={4.5} height={7} rx={1} />
      <rect x={9.75} y={10} width={4.5} height={11} rx={1} />
      <rect x={16.5} y={6} width={4.5} height={15} rx={1} />

      {/* Đường nối xu hướng phía trên */}
      <path d="M3.5 11L9.75 6.5L14 8.5L20.5 3.5" />
      <circle cx={20.5} cy={3.5} r={0.75} fill="currentColor" />
    </svg>
  );
}
