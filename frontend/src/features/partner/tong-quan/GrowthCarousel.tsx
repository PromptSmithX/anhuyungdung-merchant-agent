import { cn } from '@/lib/utils';
import { FinanceAssistantCard } from './FinanceAssistantCard';
import { IconPouchRed } from '@/ui/icons/partner/OverviewIcons';

export interface GrowthCarouselProps {
  onFeaturedClick?: () => void;
  onLoanClick?: () => void;
  onAnalyzeFinance?: () => void;
  onAddRevenue?: () => void;
  className?: string;
}

export function GrowthCarousel({
  onFeaturedClick,
  onLoanClick,
  onAnalyzeFinance,
  onAddRevenue,
  className,
}: GrowthCarouselProps) {
  return (
    <div className={cn('w-full flex flex-col select-none', className)}>
      <h3 className="text-heading font-bold text-text mb-2.5 px-1">Tăng trưởng cùng MoMo</h3>

      {/* Carousel ngang snap lộ mép thẻ kế */}
      <div className="w-full flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4">
        {/* Thẻ (a) "Nổi bật": minh họa thuần phủ kín thẻ cao ~230pt, không tiêu đề/mô tả/nút */}
        <div
          onClick={onFeaturedClick}
          className="snap-start w-growth-card bg-surface border border-border/80 rounded-2xl shadow-card overflow-hidden h-banner-hero relative cursor-pointer group active:scale-98 transition-transform"
        >
          {/* Nhãn "Nổi bật" cam-đỏ góc trên trái bo góc như tag */}
          <div className="absolute top-0 left-0 z-10 bg-accent text-white text-pill font-bold px-2.5 py-1 rounded-br-xl shadow-xs">
            Nổi bật
          </div>

          {/* Minh hoạ quầy hàng + vòng tròn thanh toán phủ kín toàn bộ thẻ */}
          <div className="w-full h-full bg-brand-soft/80 relative overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 320 230" className="w-full h-full" fill="none" aria-hidden="true">
              {/* Nền sóng hồng nhạt tạo chiều sâu */}
              <circle cx="160" cy="180" r="140" fill="var(--color-brand-soft)" fillOpacity="0.6" />
              <circle cx="280" cy="60" r="70" fill="var(--color-brand-surface)" fillOpacity="0.4" />
              <circle cx="40" cy="90" r="50" fill="var(--color-brand-surface)" fillOpacity="0.3" />

              {/* Quầy hàng mini ở giữa */}
              <g transform="translate(30, 20)">
                {/* Mái che quầy hàng sọc hồng/trắng */}
                <path d="M60 75 L200 75 L185 105 L75 105 Z" fill="var(--color-brand)" />
                <path d="M75 75 L95 75 L90 105 L75 105 Z" fill="var(--color-surface)" />
                <path d="M115 75 L135 75 L130 105 L115 105 Z" fill="var(--color-surface)" />
                <path d="M155 75 L175 75 L170 105 L155 105 Z" fill="var(--color-surface)" />

                {/* Bàn quầy hàng */}
                <rect x="70" y="105" width="120" height="46" rx="6" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="2" />
                {/* Cửa sổ / kệ bên trong */}
                <rect x="85" y="115" width="22" height="24" rx="3" fill="var(--color-brand)" />
                <rect x="115" y="112" width="26" height="28" rx="3" fill="var(--color-partner-purple)" />
                
                {/* Loa MoMo / Biển QR nhỏ trên bàn */}
                <g transform="translate(148, 114)">
                  <rect x="0" y="0" width="24" height="28" rx="4" fill="var(--color-brand)" />
                  <rect x="4" y="5" width="16" height="16" rx="2" fill="var(--color-surface)" />
                  <rect x="7" y="8" width="4" height="4" fill="var(--color-brand)" />
                  <rect x="13" y="8" width="4" height="4" fill="var(--color-brand)" />
                  <rect x="7" y="14" width="4" height="4" fill="var(--color-brand)" />
                </g>

                {/* Chân đế bàn quầy */}
                <path d="M78 151 L182 151" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
              </g>

              {/* Các vòng tròn app thanh toán xung quanh quầy */}
              {/* Circle 1: Đỏ One ở trên */}
              <g transform="translate(140, 22)">
                <circle cx="17" cy="17" r="17" fill="var(--color-partner-red)" />
                <circle cx="17" cy="17" r="14" fill="var(--color-surface)" />
                <text x="17" y="21" textAnchor="middle" fill="var(--color-partner-red)" fontSize="9" fontWeight="bold">One</text>
              </g>

              {/* Circle 2: Xanh lá góc trên phải */}
              <g transform="translate(230, 45)">
                <circle cx="17" cy="17" r="17" fill="var(--color-success)" />
                <path d="M12 17l4 4 7-7" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              {/* Circle 3: Xanh Alipay bên phải */}
              <g transform="translate(265, 105)">
                <circle cx="17" cy="17" r="17" fill="var(--color-partner-link-blue)" />
                <text x="17" y="22" textAnchor="middle" fill="var(--color-surface)" fontSize="13" fontWeight="bold">支</text>
              </g>

              {/* Circle 4: Xanh VietQR bên trái */}
              <g transform="translate(40, 95)">
                <circle cx="17" cy="17" r="17" fill="var(--color-link)" />
                <rect x="10" y="10" width="14" height="14" rx="3" stroke="var(--color-surface)" strokeWidth="2.2" />
              </g>

              {/* Circle 5: Xanh lá dưới */}
              <g transform="translate(200, 175)">
                <circle cx="14" cy="14" r="14" fill="var(--color-success)" />
                <path d="M10 14h8M14 10v8" stroke="var(--color-surface)" strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Circle 6: Tím hoa cà góc dưới trái */}
              <g transform="translate(95, 165)">
                <circle cx="14" cy="14" r="14" fill="var(--color-partner-purple)" />
                <circle cx="14" cy="14" r="7" fill="var(--color-surface)" />
              </g>
            </svg>
          </div>
        </div>

        {/* Thẻ (b) "Vay nhanh": icon túi tiền cam + tiêu đề cam, gạch hồng dưới header thẻ, chữ "Vay nhanh..." bên dưới */}
        <div
          className="snap-start w-growth-card bg-surface border border-border/80 rounded-2xl shadow-card p-4 flex flex-col justify-between h-banner-hero"
        >
          <div>
            {/* Header thẻ: icon túi tiền cam + tiêu đề cam + badge Độc quyền */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconPouchRed size={24} className="text-partner-orange shrink-0" />
                <h4 className="text-subheading font-bold text-partner-orange">Vay nhanh</h4>
              </div>
              <span className="bg-partner-orange text-white text-micro font-bold px-2 py-0.5 rounded-full shadow-xs">
                Độc quyền
              </span>
            </div>

            {/* Gạch hồng dưới header thẻ */}
            <div className="w-full h-0.5 bg-brand-soft my-2" />

            {/* Chữ "Vay nhanh..." bên dưới */}
            <p className="text-label text-text leading-snug">
              Vay nhanh dành cho Hộ kinh doanh Đối tác MoMo với nguồn vốn lưu động tức thì.
            </p>

            <div className="mt-2 p-2.5 bg-partner-cream rounded-xl flex flex-col gap-1 border border-amber-100">
              <div className="flex justify-between items-center text-caption">
                <span className="text-text-muted">Hạn mức lên đến:</span>
                <span className="font-bold text-partner-red">100.000.000đ</span>
              </div>
              <div className="flex justify-between items-center text-caption">
                <span className="text-text-muted">Thời gian duyệt:</span>
                <span className="font-bold text-success">Chỉ 5 phút</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLoanClick}
            className="w-full mt-2 py-2 px-3 rounded-xl bg-brand text-brand-fg text-label font-bold text-center cursor-pointer hover:opacity-90 transition-opacity active:scale-98"
          >
            Đăng ký vay
          </button>
        </div>

        {/* Thẻ (c) "Trợ thủ tài chính" */}
        <div className="snap-start w-growth-card">
          <FinanceAssistantCard
            onAnalyze={onAnalyzeFinance}
            onAddRevenue={onAddRevenue}
          />
        </div>
      </div>
    </div>
  );
}

export default GrowthCarousel;
