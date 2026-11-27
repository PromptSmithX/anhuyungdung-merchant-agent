import type { SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

/**
 * Túi tiền cam trên bàn tay (minh hoạ Vay Nhanh & Vay trả góp)
 */
export function FinanceHandMoneyIcon({ size = 48, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Vạch tốc độ */}
      <path
        d="M7 23h5M8 26h4"
        stroke="var(--color-partner-orange)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Túi tiền */}
      <path
        d="M26 12c-4 0-7 3.5-7 8 0 4.5 3.2 8.5 7.5 9.5 4.3.8 8.5-2 9.5-6.5s-2-8.5-6.5-10.5c-1.1-.4-2.3-.5-3.5-.5z"
        fill="var(--color-partner-cream)"
        stroke="var(--color-partner-orange)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Miệng túi & nơ */}
      <path
        d="M23 12.5l2-3.5h3.5l1.5 3.5"
        stroke="var(--color-partner-orange)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26.5" cy="12.5" r="1.5" fill="var(--color-partner-orange)" />
      {/* Ký hiệu $ */}
      <path
        d="M26.5 16.5v8M28.5 18.5c0-1.1-.9-1.8-2-1.8-1.2 0-2 .7-2 1.8 0 1.5 3.5 1.2 3.5 3 0 1.1-.9 1.8-2 1.8-1.2 0-2.2-.7-2.2-1.8"
        stroke="var(--color-partner-orange)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bàn tay đỡ bên dưới */}
      <path
        d="M13 32.5c2.5-1.5 6-2.5 10-1.5l8 2c2 .5 5-1 6.5-2.5 1.5-1.5 2-1 3.5.5s.5 3-1 4.5l-6 5.5c-2.5 2-6 2.5-9 1.5l-10-3c-2-.6-3.5-2.5-3.5-4.5 0-1.2.6-2 1.5-2z"
        fill="var(--color-partner-cream)"
        stroke="var(--color-partner-orange)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Icon túi tiền xám (cho tab Ứng nhanh khi inactive)
 */
export function FinanceFlashCashIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M13 6c-2 0-3.5 1.8-3.5 4 0 2.3 1.6 4.3 3.8 4.8 2.2.4 4.3-1 4.8-3.3s-1-4.3-3.3-5.3c-.6-.2-1.2-.2-1.8-.2z"
        stroke="var(--icon-gray-500)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 6.3L12.5 4.5h2l1 1.8"
        stroke="var(--icon-gray-500)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 16.5c1.3-.8 3-1.3 5-.8l4 1c1 .3 2.5-.5 3.3-1.3.8-.8 1-.5 1.8.3s.3 1.5-.5 2.3l-3 2.8c-1.3 1-3 1.3-4.5.8l-5-1.5c-1-.3-1.8-1.3-1.8-2.3 0-.6.3-1 .7-1.3z"
        stroke="var(--icon-gray-500)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 8.5v4M14.5 9.5c0-.6-.5-1-1.1-1-.6 0-1.1.4-1.1 1 0 .8 1.8.6 1.8 1.5 0 .6-.5 1-1.1 1-.6 0-1.1-.4-1.1-1"
        stroke="var(--icon-gray-500)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Ví / Thẻ hồng tím trong ô vuông bo (minh hoạ Ví Trả Sau)
 */
export function FinanceWalletIcon({ size = 48, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect width="48" height="48" rx="14" fill="var(--icon-pink-pastel)" />
      {/* Khung điện thoại / màn hình */}
      <rect
        x="13"
        y="9"
        width="18"
        height="30"
        rx="3"
        stroke="var(--color-partner-purple)"
        strokeWidth="2"
        fill="var(--icon-white)"
      />
      <circle cx="22" cy="12" r="1" fill="var(--color-partner-purple)" />
      {/* Thẻ thanh toán nổi */}
      <rect
        x="17"
        y="17"
        width="20"
        height="13"
        rx="2.5"
        fill="var(--icon-brand)"
        transform="rotate(-10 17 17)"
      />
      {/* Vạch chip thẻ */}
      <rect
        x="19"
        y="21"
        width="4"
        height="3"
        rx="0.8"
        fill="var(--icon-gold-light)"
        transform="rotate(-10 19 21)"
      />
      {/* Dải từ thẻ */}
      <line
        x1="18"
        y1="19.5"
        x2="35"
        y2="16.5"
        stroke="var(--icon-brand-strong)"
        strokeWidth="1.5"
      />
      {/* Thẻ thứ hai màu cam nhạt phía sau */}
      <rect
        x="20"
        y="14"
        width="14"
        height="8"
        rx="2"
        fill="var(--icon-orange)"
        opacity="0.85"
        transform="rotate(8 20 14)"
      />
    </svg>
  );
}

/**
 * Túi lì xì / túi tài lộc đỏ trên nền cam bo (minh hoạ Sinh lời từ doanh thu)
 */
export function FinanceLuckyBagIcon({ size = 48, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect width="48" height="48" rx="14" fill="var(--icon-orange)" />
      {/* Vầng hào quang nhẹ */}
      <circle cx="24" cy="24" r="18" fill="var(--icon-orange-bright)" opacity="0.4" />
      {/* Thỏi vàng phía sau */}
      <path
        d="M15 20c0-2 2-3 5-3h8c3 0 5 1 5 3 0 2-2 3-5 3h-8c-3 0-5-1-5-3z"
        fill="var(--icon-yellow)"
      />
      <circle cx="24" cy="18" r="2.5" fill="var(--icon-gold-light)" />
      {/* Thân túi đỏ Túi Thần Tài */}
      <path
        d="M15 25c0-4 3.5-7 9-7s9 3 9 7c0 7-3.5 13-9 13s-9-6-9-13z"
        fill="var(--color-partner-red)"
      />
      {/* Miệng túi loe */}
      <path
        d="M18 19c-1-2 0-3.5 2-4h8c2 .5 3 2 2 4l-2 1h-8l-2-1z"
        fill="var(--icon-red)"
      />
      {/* Dây thắt vàng */}
      <path
        d="M18.5 22c2 .8 9 .8 11 0"
        stroke="var(--icon-yellow)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="22.5" r="1.5" fill="var(--icon-yellow)" />
      <path
        d="M24 23.5v3M23 26l2-2.5 2 2.5"
        stroke="var(--icon-yellow)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Đồng xu vàng / ngọc trước ngực */}
      <circle cx="24" cy="28.5" r="3" fill="var(--icon-yellow)" />
      <circle cx="24" cy="28.5" r="1.5" fill="var(--color-partner-red)" />
      {/* Đồng tiền vàng rơi bên cạnh */}
      <circle cx="36" cy="31" r="3.5" fill="var(--icon-yellow)" />
      <circle cx="36" cy="31" r="2" fill="var(--icon-gold)" />
      <circle cx="12" cy="33" r="2.5" fill="var(--icon-yellow)" opacity="0.9" />
    </svg>
  );
}

/**
 * Icon người có dấu tick hồng
 */
export function FinanceVerifiedUserIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Đầu người */}
      <circle cx="10" cy="8" r="4" stroke="var(--icon-brand)" strokeWidth="2" />
      {/* Thân người */}
      <path
        d="M3 20c0-3.5 3.1-6 7-6 1.8 0 3.5.5 4.8 1.5"
        stroke="var(--icon-brand)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Chấm tròn tick xác thực */}
      <circle cx="17.5" cy="15.5" r="4.5" fill="var(--icon-brand)" />
      <path
        d="M15.5 15.5l1.5 1.5 3-3"
        stroke="var(--icon-white)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Icon loa thông báo chuyển khoản MoMo
 */
export function FinanceSpeakerIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Hộp loa bo góc */}
      <rect
        x="3"
        y="5"
        width="15"
        height="14"
        rx="3"
        stroke="var(--icon-brand)"
        strokeWidth="1.8"
      />
      {/* Màng loa tròn */}
      <circle cx="10.5" cy="12" r="3.5" stroke="var(--icon-brand)" strokeWidth="1.5" />
      <circle cx="10.5" cy="12" r="1.5" fill="var(--icon-brand)" />
      {/* Khe cắm / nút */}
      <circle cx="6" cy="8" r="0.8" fill="var(--icon-brand)" />
      {/* Sóng âm thanh phát ra bên phải */}
      <path
        d="M20 9c.8 1 1.2 2 1.2 3s-.4 2-1.2 3"
        stroke="var(--icon-brand)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M22 7c1.4 1.6 2 3.2 2 5s-.6 3.4-2 5"
        stroke="var(--icon-brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Dấu tick hồng cho checklist quyền lợi
 */
export function FinanceCheckPinkIcon({ size = 16, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="var(--icon-brand)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Icon ngón tay cái hướng lên (Thumbs up)
 */
export function FinanceThumbsUpIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M7 11v9M7 11l4.2-7.4c.5-.8 1.4-1.1 2.2-.7.7.3 1.1 1.1 1.1 1.9V8h4.5c1.4 0 2.4 1.3 2 2.7l-1.5 6c-.3 1.1-1.3 1.8-2.5 1.8H7M7 11H4c-.6 0-1 .4-1 1v7c0 .6.4 1 1 1h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Icon ngón tay cái hướng xuống (Thumbs down)
 */
export function FinanceThumbsDownIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M7 13V4M7 13l4.2 7.4c.5.8 1.4 1.1 2.2.7.7-.3 1.1-1.1 1.1-1.9V16h4.5c1.4 0 2.4-1.3 2-2.7l-1.5-6c-.3-1.1-1.3-1.8-2.5-1.8H7M7 13H4c-.6 0-1-.4-1-1V5c0-.6.4-1 1-1h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Icon thông tin ⓘ nhỏ
 */
export function FinanceInfoIcon({ size = 14, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="5.2" r="0.8" fill="currentColor" />
      <path d="M8 7.5v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
