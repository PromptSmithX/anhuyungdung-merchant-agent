import { cn } from '@/lib/utils';

/**
 * Ảnh minh họa vector (không dùng ảnh người thật) cho banner nhóm Cộng đồng Kinh Doanh Hiệu Quả.
 */
export function CommunityGroupBannerIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 130"
      className={cn('w-full h-32 block', className)}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Minh họa Cộng đồng Kinh Doanh Hiệu Quả"
    >
      <defs>
        <linearGradient id="communityBannerGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-brand-surface)" />
          <stop offset="55%" stopColor="var(--color-partner-cream)" />
          <stop offset="100%" stopColor="var(--icon-blue-light)" />
        </linearGradient>
      </defs>
      <rect width="380" height="130" fill="url(#communityBannerGrad)" />
      {/* Vòng tròn trang trí */}
      <circle cx="320" cy="24" r="46" fill="var(--color-brand-border)" fillOpacity="0.18" />
      <circle cx="52" cy="18" r="32" fill="var(--color-partner-link-blue)" fillOpacity="0.1" />

      {/* Cửa hàng cách điệu bên trái */}
      <g transform="translate(46, 28)">
        <rect x="4" y="24" width="68" height="48" rx="6" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="2" />
        <path d="M0 26L8 8h60l8 18" fill="var(--color-brand)" />
        <rect x="24" y="42" width="28" height="30" rx="3" fill="var(--color-brand-soft)" stroke="var(--color-brand-border)" strokeWidth="1.5" />
        <circle cx="48" cy="57" r="2" fill="var(--color-brand)" />
      </g>

      {/* Biểu đồ tăng trưởng ở giữa */}
      <g transform="translate(152, 24)">
        <rect x="0" y="6" width="96" height="68" rx="10" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.5" />
        <rect x="14" y="44" width="12" height="18" rx="3" fill="var(--color-brand-border)" />
        <rect x="34" y="34" width="12" height="28" rx="3" fill="var(--color-brand)" />
        <rect x="54" y="24" width="12" height="38" rx="3" fill="var(--color-partner-teal)" />
        <rect x="74" y="16" width="12" height="46" rx="3" fill="var(--color-partner-link-blue)" />
      </g>

      {/* Bong bóng chat cộng đồng bên phải */}
      <g transform="translate(274, 24)">
        <rect x="0" y="0" width="64" height="38" rx="10" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="1.8" />
        <path d="M12 38l-4 10 12-10" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="20" cy="19" r="3.5" fill="var(--color-brand)" />
        <circle cx="32" cy="19" r="3.5" fill="var(--color-accent)" />
        <circle cx="44" cy="19" r="3.5" fill="var(--color-partner-teal)" />
      </g>
    </svg>
  );
}

/**
 * Ảnh minh họa vector (không dùng ảnh người thật) cho bài viết Hóa đơn điện tử.
 */
export function CommunityEInvoiceIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 150"
      className={cn('w-full h-40 block', className)}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Minh họa miễn phí 1 năm hóa đơn điện tử"
    >
      <defs>
        <linearGradient id="einvoiceGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-brand-soft)" />
          <stop offset="100%" stopColor="var(--color-partner-peach-soft)" />
        </linearGradient>
      </defs>
      <rect width="360" height="150" fill="url(#einvoiceGrad)" />
      <circle cx="290" cy="30" r="50" fill="var(--color-brand)" fillOpacity="0.08" />
      <circle cx="40" cy="120" r="42" fill="var(--color-partner-teal)" fillOpacity="0.1" />

      {/* Tờ hóa đơn điện tử cách điệu */}
      <g transform="translate(36, 20)">
        <rect x="0" y="0" width="96" height="110" rx="10" fill="var(--color-surface)" stroke="var(--color-brand-border)" strokeWidth="2" />
        <rect x="14" y="16" width="44" height="8" rx="4" fill="var(--color-brand)" />
        <rect x="14" y="34" width="68" height="6" rx="3" fill="var(--color-border)" />
        <rect x="14" y="48" width="56" height="6" rx="3" fill="var(--color-border)" />
        <rect x="14" y="62" width="64" height="6" rx="3" fill="var(--color-border)" />
        <circle cx="72" cy="88" r="14" fill="var(--color-partner-teal)" fillOpacity="0.18" />
        <path
          d="M66 88l4 4 8-9"
          fill="none"
          stroke="var(--color-partner-teal)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Khối thông điệp ưu đãi 0đ */}
      <g transform="translate(154, 28)">
        <rect x="0" y="0" width="172" height="94" rx="12" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.5" />
        <rect x="14" y="14" width="84" height="20" rx="10" fill="var(--color-brand)" />
        <text x="56" y="28" textAnchor="middle" fill="var(--color-surface)" fontSize="10" fontWeight="bold">
          MIỄN PHÍ 1 NĂM
        </text>
        <text x="14" y="54" fill="var(--color-text)" fontSize="14" fontWeight="bold">
          Hóa đơn điện tử
        </text>
        <text x="14" y="74" fill="var(--color-text-muted)" fontSize="12">
          Chữ ký số cho Đối tác
        </text>
      </g>
    </svg>
  );
}
