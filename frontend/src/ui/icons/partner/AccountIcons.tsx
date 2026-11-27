import type { IconProps } from '../types';

/**
 * Các icon nét hồng đặc thù của tab "Tài khoản" miniapp Đối tác MoMo.
 * Theo quy tắc: import trực tiếp theo đường dẫn, KHÔNG export vào src/ui/icons/index.ts.
 */

export function IconAccountShield({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M12 2.8L4.5 5.8v6c0 5 3.3 9.3 7.5 10.4 4.2-1.1 7.5-5.4 7.5-10.4v-6L12 2.8z" />
      <path d="M8.8 11.8l2.4 2.4 4.8-4.8" strokeWidth={2} />
    </svg>
  );
}

export function IconAccountStore({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Mái hiên cửa hàng */}
      <path d="M3 9.5L4.8 4h14.4L21 9.5" />
      <path d="M3 9.5c0 1.4 1 2.5 2.25 2.5S7.5 10.9 7.5 9.5c0 1.4 1 2.5 2.25 2.5s2.25-1.1 2.25-2.5c0 1.4 1 2.5 2.25 2.5s2.25-1.1 2.25-2.5c0 1.4 1 2.5 2.25 2.5S21 10.9 21 9.5" />
      {/* Tường và cửa */}
      <path d="M4.5 12V20h15V12" />
      <path d="M9.5 20v-5.5h5V20" />
    </svg>
  );
}

export function IconAccountPayLater({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Quai cặp */}
      <path d="M9 6.5V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5v2" />
      {/* Thân cặp / ví */}
      <rect x="3" y="6.5" width="18" height="14.5" rx="2.5" />
      {/* Nắp gấp cặp */}
      <path d="M3 10.5l7.9 4.2c.7.38 1.5.38 2.2 0l7.9-4.2" />
      {/* Khoá cặp */}
      <rect x="10.5" y="13.5" width="3" height="3" rx="0.8" fill="none" />
    </svg>
  );
}

export function IconAccountGlobal({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Quả địa cầu */}
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
      {/* Ký hiệu đô la $ ở góc */}
      <path d="M12 3v18" strokeDasharray="1 3" strokeOpacity={0.4} />
      <path d="M14.5 10.5c-.3-.8-1-1.3-2-1.3-1.1 0-1.8.6-1.8 1.4 0 1.8 3.6 1 3.6 2.8 0 1-.8 1.6-2 1.6-1.1 0-1.9-.5-2.2-1.4" strokeWidth={1.5} />
      <path d="M12.3 8.2v7.6" strokeWidth={1.4} />
    </svg>
  );
}

export function IconAccountTax({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Tài liệu với góc gập */}
      <path d="M13 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9.5L13 2.5z" />
      <path d="M13 2.5v7h7" />
      {/* Dòng chữ */}
      <path d="M7.5 12h3.5" />
      <path d="M7.5 15.5h2" />
      {/* Búa / gavel chéo */}
      <path d="M12 18.5l4.5-4.5" strokeWidth={2} />
      <path d="M15.5 12.5l2 2-1 1-2-2z" fill="currentColor" fillOpacity={0.2} strokeWidth={1.4} />
      <path d="M11 19.5h3" strokeWidth={1.6} />
    </svg>
  );
}

export function IconAccountStaff({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Người chính phía trước */}
      <circle cx="9" cy="7" r="3.5" />
      <path d="M3 19c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      {/* Người phụ phía sau */}
      <path d="M15.5 4.5a3.2 3.2 0 0 1 0 5" />
      <path d="M16.5 13.5c2.2.4 4.5 2.1 4.5 5.5" />
    </svg>
  );
}

export interface IconAccountReceiveMoneyProps extends IconProps {
  hasRedDot?: boolean;
}

export function IconAccountReceiveMoney({
  size = 24,
  className = '',
  hasRedDot,
  title,
  ...rest
}: IconAccountReceiveMoneyProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        {...ariaProps}
        {...rest}
      >
        {title && <title>{title}</title>}
        {/* Thẻ chìa ra trên đỉnh ví */}
        <path d="M6 7.5V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5v2" />
        {/* Thân ví */}
        <rect x="3" y="7.5" width="18" height="13.5" rx="2.5" />
        {/* Nắp / rãnh ngăn ví */}
        <path d="M14.5 14h4" />
        <circle cx="15" cy="14" r="1" fill="currentColor" />
      </svg>
      {/* Chấm đỏ ở góc trên phải icon */}
      {hasRedDot && (
        <span
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-danger ring-2 ring-surface"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function IconAccountNotification({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Chuông */}
      <path d="M18 10a6 6 0 1 0-12 0c0 4-1.5 5.5-2.5 6.5h17c-1-1-2.5-2.5-2.5-6.5z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function IconAccountFaq({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vòng tròn câu hỏi thường gặp */}
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9.2a2.3 2.3 0 0 1 4.4 1.1c0 1.5-1.7 1.9-1.7 3" strokeWidth={2} />
      <circle cx="12.2" cy="16.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconAccountLifebuoy({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vòng phao ngoài và trong */}
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.2" />
      {/* Dây sọc 4 góc */}
      <path d="M5.6 5.6l3 3" />
      <path d="M15.4 15.4l3 3" />
      <path d="M18.4 5.6l-3 3" />
      <path d="M8.6 15.4l-3 3" />
    </svg>
  );
}

export function IconAccountHistory({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vòng tròn mũi tên quay ngược thời gian */}
      <path d="M3.8 12a8.2 8.2 0 1 1 2.4 5.8l-2.4-2.4" />
      <path d="M3.5 19v-4.5H8" />
      {/* Kim đồng hồ */}
      <path d="M12 7.5v4.5l3.2 2" strokeWidth={1.8} />
    </svg>
  );
}

/**
 * Avatar giỏ hàng trên nền kem vuông bo 8 (chuẩn tab Tài khoản Đối tác MoMo, không có chấm online).
 */
export function AccountCartAvatar({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-12 h-12 rounded-lg bg-partner-cream flex items-center justify-center shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
        {/* Khung xe */}
        <path
          d="M5 8h4l2.5 12h13l3-9H10"
          stroke="var(--color-brand-strong)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thùng hàng màu cam */}
        <path d="M11.5 11h13l-1.5 6.5h-10z" fill="var(--color-accent)" opacity="0.9" />
        {/* Sọc trang trí */}
        <path d="M12 14h11" stroke="var(--color-surface)" strokeWidth="1" strokeLinecap="round" />
        {/* Bánh xe hồng brand */}
        <circle cx="13.5" cy="23.5" r="2" fill="var(--color-brand)" />
        <circle cx="22.5" cy="23.5" r="2" fill="var(--color-brand)" />
      </svg>
    </div>
  );
}
