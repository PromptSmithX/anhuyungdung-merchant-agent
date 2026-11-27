import type { SVGProps } from 'react';

export interface OverviewIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
  title?: string;
}

/** Loa thông báo (hộp loa viền hồng với lưới tròn và sóng âm) */
export function IconSpeakerPink({ size = 24, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vỏ loa bo góc */}
      <rect x="3" y="6" width="14" height="13" rx="3" stroke="var(--color-brand)" strokeWidth="1.7" />
      {/* Lưới loa tròn ở giữa */}
      <circle cx="10" cy="12.5" r="3.2" stroke="var(--color-brand)" strokeWidth="1.5" />
      <circle cx="10" cy="12.5" r="1.2" fill="var(--color-brand)" />
      {/* Nút nguồn / ăng ten trên đỉnh */}
      <path d="M8 6V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2" stroke="var(--color-brand)" strokeWidth="1.5" />
      {/* Sóng âm thanh bên phải */}
      <path d="M19 10c0.8 1.4 0.8 3.6 0 5" stroke="var(--color-brand)" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M21.5 8c1.5 2.6 1.5 6.4 0 9" stroke="var(--color-brand)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** Nhận QR 2.0 miễn phí (QR code tím hồng) */
export function IconQr20({ size = 24, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* 3 góc định vị QR */}
      <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="var(--color-brand)" strokeWidth="1.6" />
      <rect x="4.8" y="4.8" width="2.4" height="2.4" rx="0.5" fill="var(--color-brand)" />

      <rect x="15" y="3" width="6" height="6" rx="1.5" stroke="var(--color-brand)" strokeWidth="1.6" />
      <rect x="16.8" y="4.8" width="2.4" height="2.4" rx="0.5" fill="var(--color-brand)" />

      <rect x="3" y="15" width="6" height="6" rx="1.5" stroke="var(--color-brand)" strokeWidth="1.6" />
      <rect x="4.8" y="16.8" width="2.4" height="2.4" rx="0.5" fill="var(--color-brand)" />

      {/* Cụm dữ liệu và ngôi sao 2.0 */}
      <rect x="13" y="13" width="3" height="3" rx="0.5" fill="var(--color-brand)" />
      <path d="M18 13v5h-2" stroke="var(--color-brand)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="7" r="1" fill="var(--color-accent)" />
    </svg>
  );
}

/** Liên kết tài khoản HKD (nhà tiệm + mắt xích) */
export function IconHkdLink({ size = 24, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Mái nhà */}
      <path d="M3 9.5L12 3l9 6.5" stroke="var(--color-brand)" strokeWidth="1.7" strokeLinecap="round" />
      {/* Cột nhà */}
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" stroke="var(--color-brand)" strokeWidth="1.7" />
      {/* Mắt xích liên kết ở giữa */}
      <path d="M9 14a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" stroke="var(--color-brand-strong)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15 16a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2" stroke="var(--color-brand-strong)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Thanh toán quốc tế (quả địa cầu + ký hiệu $) */
export function IconGlobalPay({ size = 24, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <circle cx="11.5" cy="12.5" r="8.5" stroke="var(--color-brand)" strokeWidth="1.6" />
      <ellipse cx="11.5" cy="12.5" rx="4" ry="8.5" stroke="var(--color-brand)" strokeWidth="1.4" />
      <path d="M3 12.5h17" stroke="var(--color-brand)" strokeWidth="1.4" />
      {/* Ký hiệu đô la $ nhỏ góc trên phải */}
      <circle cx="19" cy="6" r="4.5" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="1.2" />
      <text x="17.2" y="8.8" fill="var(--color-accent)" fontSize="8" fontWeight="bold">$</text>
    </svg>
  );
}

/** Xem tất cả (4 ô vuông xanh dương nét) */
export function IconGridAll({ size = 30, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-partner-link-blue)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

/** Chuông vàng 3D kèm sóng âm xanh trong banner liên kết loa */
export function IconSpeakerYellow({ size = 28, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Thân chuông vàng */}
      <path
        d="M6 10a5 5 0 0 1 10 0v5l2 2H4l2-2v-5z"
        fill="var(--color-partner-gold)"
        stroke="var(--color-partner-orange)"
        strokeWidth="1.2"
      />
      {/* Quả lắc chuông */}
      <circle cx="11" cy="18.5" r="2" fill="var(--color-partner-orange)" />
      {/* Sóng âm màu xanh dương */}
      <path d="M19 8c1.5 1.8 1.5 5.2 0 7" stroke="var(--color-link)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22 6c2.5 2.8 2.5 8.2 0 11" stroke="var(--color-link)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Biểu đồ phân tích (hồng) */
export function IconChartPink({ size = 20, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-brand)"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M7 16l3-4 4 3 4-5" />
      <path d="M15 10h3v3" />
    </svg>
  );
}

/** Icon refresh hồng */
export function IconRefreshPink({ size = 16, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-brand)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M21 2v6h-6" />
      <path d="M3 12a9 9 0 0 1 15.5-6.36L21 8" />
      <path d="M3 22v-6h6" />
      <path d="M21 12a9 9 0 0 1-15.5 6.36L3 16" />
    </svg>
  );
}

/** Icon túi tiền màu đỏ/cam nhỏ */
export function IconPouchRed({ size = 18, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <circle cx="12" cy="6" r="2.5" fill="var(--color-accent)" />
      <path
        d="M6 10c0-2 2-3 6-3s6 1 6 3l1 8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3l1-8z"
        fill="var(--color-danger)"
      />
      <path d="M6 10h12" stroke="var(--color-partner-gold-soft)" strokeWidth={1.5} />
      <circle cx="12" cy="15" r="2" fill="var(--color-partner-gold-soft)" />
    </svg>
  );
}

/** Icon chuông hồng viền nét */
export function IconBellPink({ size = 20, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-brand)"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

/** Icon verified checkmark màu hồng */
export function IconVerifiedPink({ size = 14, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path
        d="M12 2l2.4 2.1 3.2-.3 1.2 3 3 1.2-.3 3.2 2.1 2.4-2.1 2.4.3 3.2-3 1.2-1.2 3-3.2-.3L12 22l-2.4-2.1-3.2.3-1.2-3-3-1.2.3-3.2L0.4 12l2.1-2.4-.3-3.2 3-1.2 1.2-3 3.2.3L12 2z"
        fill="var(--color-brand)"
      />
      <path
        d="M8 12l3 3 5-5"
        stroke="var(--color-surface)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Icon cửa hàng màu hồng cho avatar Đối tác MoMo */
export function IconStorePink({ size = 20, className = '', title, ...rest }: OverviewIconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-brand)"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M3 9l1-5h16l1 5" />
      <path d="M3 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 4 0" />
      <path d="M4 11v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M10 21v-6h4v6" />
    </svg>
  );
}

/** Icon địa cầu nhỏ (globe) */
export function IconGlobe({ size = 12, className = '', title, ...rest }: OverviewIconProps) {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

/** Icon like thumb-up nét */
export function IconThumbUp({ size = 14, className = '', title, ...rest }: OverviewIconProps) {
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
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
    </svg>
  );
}

/** Icon bình luận (speech bubble) nét */
export function IconSpeechBubble({ size = 14, className = '', title, ...rest }: OverviewIconProps) {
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
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
