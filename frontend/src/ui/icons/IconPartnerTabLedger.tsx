import type { IconProps } from './types';

/**
 * IconPartnerTabLedger: Vòng tròn đồng $ + mũi tên tăng trưởng + cột thu chi.
 * Icon tab dạng nét (stroke, currentColor) cho tab "Sổ thu chi".
 */
export function IconPartnerTabLedger({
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
      {/* Vòng tròn đồng tiền xu bên trái */}
      <circle cx={9} cy={14.5} r={5.5} />
      {/* Ký hiệu $ bên trong đồng tiền */}
      <path d="M9 11.5V17.5" strokeWidth={1.6} />
      <path d="M10.5 12.8C10.5 12.8 10.2 12.2 9 12.2C7.8 12.2 7.7 13.2 8.4 13.8C9.1 14.4 10.3 14.6 10.3 15.6C10.3 16.6 9.3 16.8 8.8 16.8C8.3 16.8 7.5 16.5 7.5 16.5" strokeWidth={1.5} />

      {/* Mũi tên tăng trưởng chếch lên trên góc phải */}
      <path d="M13.5 10.5L20.5 3.5" />
      <path d="M16 3.5H20.5V8" />

      {/* Các cột biểu đồ thu chi phía bên phải */}
      <path d="M17 15V20.5" />
      <path d="M21 11.5V20.5" />
    </svg>
  );
}
