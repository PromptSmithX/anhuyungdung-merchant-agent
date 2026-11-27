import type { IconProps } from './types';

/**
 * IconPartnerTabCommunity: Màn hình hiển thị / monitor máy tính có chân đế.
 * Icon tab dạng nét (stroke, currentColor) cho tab "Cộng đồng".
 */
export function IconPartnerTabCommunity({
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
      {/* Khung màn hình monitor */}
      <rect x={3} y={4} width={18} height={13} rx={2} />
      {/* Chân đế đứng */}
      <line x1={12} y1={17} x2={12} y2={20.5} />
      {/* Đế ngang */}
      <line x1={8} y1={20.5} x2={16} y2={20.5} />
    </svg>
  );
}
