import type { IconProps } from '../types';

/**
 * Mắt xem / ẩn số tiền doanh thu
 */
export function IconLedgerEye({ size = 20, className = '', title, ...rest }: IconProps) {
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx={12} cy={12} r={3} />
    </svg>
  );
}

export function IconLedgerEyeOff({ size = 20, className = '', title, ...rest }: IconProps) {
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
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1={1} y1={1} x2={23} y2={23} />
    </svg>
  );
}

/**
 * Biểu đồ tăng trưởng màu hồng cho banner "Mới"
 */
export function IconChartTrendingPink({ size = 28, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* 3 cột bar chart tăng dần */}
      <rect x="4" y="20" width="4.5" height="8" rx="1.5" fill="var(--color-brand)" />
      <rect x="11.5" y="15" width="4.5" height="13" rx="1.5" fill="var(--color-brand)" />
      <rect x="19" y="10" width="4.5" height="18" rx="1.5" fill="var(--color-brand)" />
      {/* Mũi tên tăng trưởng */}
      <path
        d="M4 16 L12 9 L18 13 L27 4"
        stroke="var(--color-brand)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 4 H27 V10"
        stroke="var(--color-brand)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Mascot AI: đầu tròn trắng-hồng sáng với 2 mắt đen dọc nhỏ, viền gradient hồng→xanh ngọc, sao hồng góc trên phải
 */
export function IconAiMascot({ size = 40, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="ai-mascot-border" x1="6" y1="8" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--icon-brand)" />
          <stop offset="100%" stopColor="var(--icon-cyan)" />
        </linearGradient>
        <linearGradient id="ai-sparkle-pink" x1="32" y1="2" x2="42" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--icon-pink-vibrant)" />
          <stop offset="100%" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
      </defs>

      {/* Vòng tròn đầu mascot: mặt trong màu trắng sáng, viền gradient hồng -> xanh ngọc */}
      <circle
        cx="21"
        cy="23"
        r="15"
        fill="var(--icon-white)"
        stroke="url(#ai-mascot-border)"
        strokeWidth="2.8"
      />

      {/* 2 mắt là vạch đen dọc nhỏ */}
      <rect x="17.5" y="19" width="2" height="7.5" rx="1" fill="var(--color-text)" />
      <rect x="23.5" y="19" width="2" height="7.5" rx="1" fill="var(--color-text)" />

      {/* Ngôi sao hồng 4 cánh lấp lánh góc trên phải */}
      <path
        d="M36 2 C36 6 38 8 42 8 C38 8 36 10 36 14 C36 10 34 8 30 8 C34 8 36 6 36 2 Z"
        fill="url(#ai-sparkle-pink)"
      />
      {/* Tia nhỏ bên cạnh */}
      <circle cx="41" cy="3" r="1.2" fill="var(--icon-pink-soft)" />
    </svg>
  );
}

/**
 * Biểu tượng máy bay giấy gửi câu hỏi AI
 */
export function IconPaperPlanePink({ size = 20, className = '', title, ...rest }: IconProps) {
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
        d="M2.5 11.5 L21 3 L12.5 21.5 L10.5 13.5 L2.5 11.5 Z"
        fill="var(--color-brand)"
      />
      <path
        d="M10.5 13.5 L21 3"
        stroke="var(--icon-white)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Biểu tượng bóng đèn gợi ý mẹo cho chủ cửa hàng
 */
export function IconLightbulbGold({ size = 18, className = '', title, ...rest }: IconProps) {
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
        d="M9 18h6m-5 3h4m-7-9.5A6.5 6.5 0 0 1 18.5 7c0 3-2 5-3 6.5-.5.75-.5 1.5-.5 2.5H9c0-1 0-1.75-.5-2.5C7.5 12 5.5 10 5.5 7A6.5 6.5 0 0 1 12 .5"
        stroke="var(--icon-amber)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="var(--icon-gray-50)"
      />
    </svg>
  );
}

/**
 * Đôi chevron lên (Đóng lịch)
 */
export function IconDoubleChevronUp({ size = 16, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M18 11l-6-6-6 6" />
      <path d="M18 18l-6-6-6 6" />
    </svg>
  );
}

/**
 * Đôi chevron xuống (Mở lịch)
 */
export function IconDoubleChevronDown({ size = 16, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <path d="M6 13l6 6 6-6" />
      <path d="M6 6l6 6 6-6" />
    </svg>
  );
}

/**
 * Minh họa hộp hồng mở nắp + kính lúp xanh lá (trạng thái rỗng)
 */
export function IconEmptyLedgerBox({ size = 130, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="box-inside" x1="70" y1="45" x2="70" y2="75" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-soft)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
        <linearGradient id="box-left" x1="40" y1="65" x2="70" y2="105" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-light)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
        <linearGradient id="box-right" x1="70" y1="65" x2="100" y2="105" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-soft)" />
          <stop offset="1" stopColor="var(--icon-pink-deep)" />
        </linearGradient>
        <linearGradient id="glass-lens" x1="75" y1="30" x2="95" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-lime)" />
        </linearGradient>
      </defs>

      {/* Lòng trong của thùng */}
      <path
        d="M38 58 L70 42 L102 58 L70 74 Z"
        fill="url(#box-inside)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Nắp sau mở lên */}
      <path
        d="M70 42 L88 32 L60 26 L42 36 Z"
        fill="var(--icon-pink-soft)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Nắp trái mở sang bên */}
      <path
        d="M38 58 L20 54 L32 40 L50 44 Z"
        fill="var(--icon-pink-light)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Mặt trước bên trái hộp */}
      <path
        d="M38 58 L70 74 L70 106 L38 90 Z"
        fill="url(#box-left)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Mặt trước bên phải hộp (có sọc vân ngang) */}
      <path
        d="M70 74 L102 58 L102 90 L70 106 Z"
        fill="url(#box-right)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Vân sọc ngang mặt phải */}
      <path d="M72 78 L100 64" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />
      <path d="M72 82 L100 68" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />
      <path d="M72 86 L100 72" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />
      <path d="M72 90 L100 76" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />
      <path d="M72 94 L100 80" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />
      <path d="M72 98 L100 84" stroke="var(--icon-brand-strong)" strokeWidth="0.8" opacity="0.6" />

      {/* Nắp trước bên phải mở xuống */}
      <path
        d="M70 74 L76 60 L108 46 L102 58 Z"
        fill="var(--icon-pink-soft)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Nắp trước bên trái mở xuống */}
      <path
        d="M38 58 L46 68 L76 77 L70 74 Z"
        fill="var(--icon-pink-light)"
        stroke="var(--icon-brand-dark)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Kính lúp xanh lá đặt nghiêng bên phải */}
      {/* Cán kính lúp */}
      <rect
        x="98"
        y="46"
        width="18"
        height="6.5"
        rx="3"
        transform="rotate(38 98 46)"
        fill="var(--icon-green)"
        stroke="var(--icon-green-pci)"
        strokeWidth="1.3"
      />
      {/* Vòng tròn kính lúp */}
      <circle
        cx="88"
        cy="40"
        r="14"
        fill="var(--icon-green-light)"
        stroke="var(--icon-green-pci)"
        strokeWidth="1.6"
      />
      {/* Mặt kính */}
      <circle
        cx="88"
        cy="40"
        r="10.5"
        fill="url(#glass-lens)"
      />
      {/* Ánh sáng phản chiếu mặt kính */}
      <path
        d="M83 33 A 7.5 7.5 0 0 1 93 36"
        stroke="var(--icon-white)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
