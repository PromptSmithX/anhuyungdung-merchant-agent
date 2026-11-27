import type { IconProps } from './types';

/**
 * IconPartnerTabOverview: Mặt tiền cửa hàng có mái hiên lượn sóng và cửa ra vào.
 * Icon tab dạng nét (stroke, currentColor) cho tab "Tổng quan".
 */
export function IconPartnerTabOverview({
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
      {/* Đỉnh mái hiên */}
      <path d="M3 8.5L4.5 4.5H19.5L21 8.5" />
      {/* Mái hiên lượn sóng 4 khía */}
      <path d="M3 8.5C3 10.2 5.2 10.2 5.2 8.5C5.2 10.2 7.5 10.2 7.5 8.5C7.5 10.2 9.8 10.2 9.8 8.5C9.8 10.2 12 10.2 12 8.5C12 10.2 14.2 10.2 14.2 8.5C14.2 10.2 16.5 10.2 16.5 8.5C16.5 10.2 18.8 10.2 18.8 8.5C18.8 10.2 21 10.2 21 8.5" />
      {/* Khung tường cửa hàng */}
      <path d="M4.5 10.5V20C4.5 20.6 4.9 21 5.5 21H18.5C19.1 21 19.5 20.6 19.5 20V10.5" />
      {/* Cửa giữa */}
      <path d="M9.5 21V14.5C9.5 14 9.9 13.5 10.5 13.5H13.5C14.1 13.5 14.5 14 14.5 14.5V21" />
    </svg>
  );
}
