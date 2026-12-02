import { ArrowRight, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FinanceAssistantCard, type MonthBar } from './FinanceAssistantCard';

export interface GrowthCarouselProps {
  monthLabel?: string;
  monthRevenue?: number;
  previousMonthGrowthRate?: number | null;
  bars?: MonthBar[];
  loading?: boolean;
  error?: string | null;
  onHeaderClick?: () => void;
  onFeaturedClick?: () => void;
  onLoanClick?: () => void;
  onAnalyzeFinance?: () => void;
  onAddRevenue?: () => void;
  className?: string;
}

export function GrowthCarousel({
  monthLabel,
  monthRevenue,
  previousMonthGrowthRate,
  bars,
  loading,
  error,
  onHeaderClick,
  onFeaturedClick,
  onAnalyzeFinance,
  onAddRevenue,
  className,
}: GrowthCarouselProps) {
  const handleHeader = onHeaderClick ?? onFeaturedClick;

  return (
    <section className={cn('w-full flex flex-col gap-2.5 select-none', className)}>
      <button
        type="button"
        onClick={handleHeader}
        className="w-full flex items-center justify-between px-1 text-left cursor-pointer hover:opacity-80 transition-opacity"
      >
        <h2 className="text-heading font-bold text-text">Tăng trưởng cùng MoMo</h2>
        <ChevronRight className="w-5 h-5 text-text shrink-0" aria-hidden="true" />
      </button>

      {/* Lưới 2 cột: Ưu đãi độc quyền & Trợ thủ tài chính */}
      <div className="grid grid-cols-2 gap-2.5 items-stretch">
        {/* Thẻ trái: Ưu đãi độc quyền đối tác MoMo */}
        <article className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden flex flex-col justify-between">
          <div className="relative h-24 bg-brand-surface overflow-hidden">
            <svg
              viewBox="0 0 200 100"
              className="w-full h-full"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="partner-growth-promo-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--color-brand-soft)" />
                  <stop offset="55%" stopColor="var(--color-partner-service-pink)" />
                  <stop offset="100%" stopColor="var(--color-brand-surface)" />
                </linearGradient>
              </defs>
              <rect width="200" height="100" fill="url(#partner-growth-promo-grad)" />
              <circle cx="36" cy="24" r="30" fill="var(--color-surface)" fillOpacity="0.45" />
              <circle cx="164" cy="76" r="36" fill="var(--color-brand)" fillOpacity="0.1" />
              {/* Gian hàng minh hoạ */}
              <g transform="translate(52, 22)">
                <path d="M6 18 L90 18 L82 36 L14 36 Z" fill="var(--color-brand)" />
                <path d="M22 18 L34 18 L30 36 L18 36 Z" fill="var(--color-surface)" />
                <path d="M58 18 L70 18 L66 36 L54 36 Z" fill="var(--color-surface)" />
                <rect
                  x="14"
                  y="36"
                  width="68"
                  height="34"
                  rx="4"
                  fill="var(--color-surface)"
                  stroke="var(--color-partner-dashed)"
                  strokeWidth="1.5"
                />
                <rect x="24" y="44" width="20" height="18" rx="3" fill="var(--color-brand-soft)" />
                <rect x="52" y="44" width="20" height="14" rx="3" fill="var(--color-partner-teal)" fillOpacity="0.2" />
              </g>
              {/* Huy hiệu tăng trưởng */}
              <circle cx="162" cy="30" r="12" fill="var(--color-partner-teal)" />
              <path
                d="M156 32l4-4 3 3 5-5"
                stroke="var(--color-surface)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-partner-red text-white text-micro font-bold shadow-2xs">
              Ưu đãi độc quyền
            </span>
          </div>

          <div className="p-3 flex flex-col gap-2.5 flex-1 justify-between">
            <p className="text-caption text-text leading-snug text-pretty">
              Tiếp cận hàng triệu khách hàng quanh khu vực.
            </p>

            <div className="bg-partner-teal/10 rounded-xl p-2 text-center">
              <p className="text-body font-bold text-partner-teal tabular">30 NGÀY</p>
              <p className="text-micro font-semibold text-text">Ưu tiên hiển thị</p>
            </div>

            <button
              type="button"
              onClick={onFeaturedClick}
              className="w-full bg-brand text-brand-fg rounded-full py-2 px-3 flex items-center justify-center gap-1 text-caption font-semibold cursor-pointer hover:opacity-90 transition-opacity active:scale-98"
            >
              <span className="truncate">Trải nghiệm ngay!</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Thẻ phải: Trợ thủ tài chính (dữ liệu thật) */}
        <FinanceAssistantCard
          monthLabel={monthLabel}
          monthRevenue={monthRevenue}
          previousMonthGrowthRate={previousMonthGrowthRate}
          bars={bars}
          loading={loading}
          error={error}
          onAnalyze={onAnalyzeFinance}
          onAddRevenue={onAddRevenue}
          className="h-full"
        />
      </div>
    </section>
  );
}

export default GrowthCarousel;
