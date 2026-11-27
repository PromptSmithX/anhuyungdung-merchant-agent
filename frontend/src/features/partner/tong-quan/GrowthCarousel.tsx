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
      <h3 className="text-title font-bold text-text mb-3 px-1">Tăng trưởng cùng MoMo</h3>

      {/* Carousel ngang snap lộ mép thẻ kế */}
      <div className="w-full flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4">
        {/* Thẻ (a) "Nổi bật" */}
        <div
          style={{ width: '83%', flexShrink: 0 }}
          className="snap-start bg-surface border border-border rounded-2xl shadow-card overflow-hidden flex flex-col relative"
        >
          {/* Nhãn cam-đỏ "Nổi bật" góc trên trái */}
          <div className="absolute top-0 left-0 z-10 bg-accent text-white text-micro font-bold px-2.5 py-1 rounded-br-xl shadow-xs">
            Nổi bật
          </div>

          {/* Minh hoạ quầy hàng + vòng tròn thanh toán */}
          <div className="w-full h-44 bg-brand-surface/50 relative overflow-hidden flex items-center justify-center p-3">
            <svg viewBox="0 0 280 160" className="w-full h-full" fill="none" aria-hidden="true">
              {/* Nền hồng nhạt họa tiết sóng */}
              <circle cx="140" cy="180" r="130" fill="var(--color-brand-surface)" />
              <circle cx="240" cy="50" r="60" fill="var(--color-brand-soft)" />

              {/* Quầy hàng mini */}
              {/* Mái che sọc hồng/trắng */}
              <path d="M70 70 L210 70 L195 95 L85 95 Z" fill="var(--color-brand)" />
              <path d="M85 70 L105 70 L100 95 L85 95 Z" fill="var(--color-surface)" />
              <path d="M125 70 L145 70 L140 95 L125 95 Z" fill="var(--color-surface)" />
              <path d="M165 70 L185 70 L180 95 L165 95 Z" fill="var(--color-surface)" />

              {/* Bàn quầy hàng */}
              <rect x="80" y="95" width="120" height="40" rx="4" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="2" />
              {/* Vật phẩm trên bàn */}
              <rect x="95" y="105" width="16" height="20" rx="2" fill="var(--color-partner-purple)" />
              <rect x="120" y="100" width="22" height="25" rx="3" fill="var(--color-brand-strong)" />
              {/* Biển QR nhỏ */}
              <rect x="155" y="102" width="24" height="26" rx="2" fill="var(--color-brand-soft)" stroke="var(--color-brand)" strokeWidth="1.5" />
              <rect x="160" y="107" width="14" height="14" fill="var(--color-brand)" />

              {/* Các vòng tròn app thanh toán xung quanh quầy */}
              {/* Circle 1: Đỏ One */}
              <g transform="translate(75, 25)">
                <circle cx="16" cy="16" r="16" fill="var(--color-partner-red)" />
                <circle cx="16" cy="16" r="14" fill="var(--color-surface)" />
                <circle cx="16" cy="16" r="10" fill="var(--color-partner-red)" />
              </g>

              {/* Circle 2: Xanh lá */}
              <g transform="translate(150, 20)">
                <circle cx="16" cy="16" r="16" fill="var(--color-success)" />
                <path d="M12 18a5 5 0 1 1 8 0l1 3-3-1a5 5 0 0 1-6-2z" fill="var(--color-surface)" />
              </g>

              {/* Circle 3: Xanh dương */}
              <g transform="translate(180, 55)">
                <circle cx="16" cy="16" r="16" fill="var(--color-partner-link-blue)" />
                <path d="M11 16h10M16 11v10" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              {/* Circle 4: Xanh biển VietQR */}
              <g transform="translate(25, 70)">
                <circle cx="16" cy="16" r="16" fill="var(--color-link)" />
                <rect x="10" y="10" width="12" height="12" rx="2" stroke="var(--color-surface)" strokeWidth="2" />
              </g>
            </svg>
          </div>

          {/* Nội dung text thẻ Nổi bật */}
          <div className="p-4 flex flex-col justify-between flex-1">
            <div>
              <h4 className="text-body font-bold text-text leading-snug">
                Đa dạng phương thức thanh toán toàn cầu
              </h4>
              <p className="text-caption text-text-muted mt-1 leading-snug">
                Chấp nhận mọi ví điện tử và ứng dụng ngân hàng trong và ngoài nước.
              </p>
            </div>
            <button
              type="button"
              onClick={onFeaturedClick}
              className="mt-3 py-2 px-3 rounded-xl bg-brand text-white text-caption font-bold text-center cursor-pointer hover:opacity-90 transition-opacity active:scale-98"
            >
              Khám phá ngay
            </button>
          </div>
        </div>

        {/* Thẻ (b) "Vay nhanh" */}
        <div
          style={{ width: '83%', flexShrink: 0 }}
          className="snap-start bg-surface border border-border rounded-2xl shadow-card p-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <IconPouchRed size={24} />
                <h4 className="text-title font-bold text-text">Vay nhanh</h4>
              </div>
              <span className="bg-partner-orange text-white text-micro font-bold px-2 py-0.5 rounded-full shadow-xs">
                Độc quyền
              </span>
            </div>

            <p className="text-caption text-text leading-snug">
              Nguồn vốn lưu động tức thì dành riêng cho Hộ kinh doanh Đối tác MoMo.
            </p>

            <div className="mt-3 p-3 bg-partner-cream rounded-xl flex flex-col gap-1.5 border border-amber-100">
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
            className="w-full mt-4 py-2 px-3 rounded-xl bg-brand text-white text-caption font-bold text-center cursor-pointer hover:opacity-90 transition-opacity active:scale-98"
          >
            Đăng ký vay
          </button>
        </div>

        {/* Thẻ (c) "Trợ thủ tài chính" */}
        <div style={{ width: '83%', flexShrink: 0 }} className="snap-start">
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
