import { cn } from '@/lib/utils';
import { FinanceAssistantCard, type MonthBar } from './FinanceAssistantCard';
import { IconPouchRed } from '@/ui/icons/partner/OverviewIcons';

export interface GrowthCarouselProps {
  monthLabel?: string;
  monthRevenue?: number;
  previousMonthGrowthRate?: number | null;
  bars?: MonthBar[];
  loading?: boolean;
  error?: string | null;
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
  onFeaturedClick,
  onLoanClick,
  onAnalyzeFinance,
  onAddRevenue,
  className,
}: GrowthCarouselProps) {
  return (
    <div className={cn('w-full flex flex-col select-none', className)}>
      <h3 className="text-heading font-bold text-text mb-2.5 px-1">
        Tăng trưởng cùng MoMo
      </h3>

      {/* Carousel ngang snap lộ mép thẻ kế */}
      <div className="w-full flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4 scroll-px-4">
        {/* Thẻ (a) "Nổi bật" */}
        <div
          onClick={onFeaturedClick}
          className="snap-start w-growth-card bg-surface border border-border/80 rounded-2xl shadow-card overflow-hidden h-banner-hero relative cursor-pointer group active:scale-98 transition-transform"
        >
          <div className="absolute top-0 left-0 z-10 bg-accent text-white text-pill font-bold px-2.5 py-1 rounded-br-xl shadow-xs">
            Nổi bật
          </div>

          <div className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 320 230" className="w-full h-full" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="partner-growth-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-brand-soft)" />
                  <stop offset="35%" stopColor="var(--color-partner-service-pink)" />
                  <stop offset="70%" stopColor="var(--color-brand-surface)" />
                  <stop offset="100%" stopColor="var(--color-partner-dashed)" />
                </linearGradient>
                <filter id="icon-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="var(--color-brand-strong)" floodOpacity="0.22" />
                </filter>
              </defs>

              <rect width="320" height="230" fill="url(#partner-growth-grad)" />
              <circle cx="160" cy="180" r="130" fill="var(--color-surface)" fillOpacity="0.3" />
              <circle cx="270" cy="50" r="80" fill="var(--color-surface)" fillOpacity="0.25" />
              <circle cx="50" cy="80" r="60" fill="var(--color-surface)" fillOpacity="0.2" />

              <g fill="var(--color-surface)" fillOpacity="0.5">
                <path d="M22 42 C24 38, 32 36, 40 38 C48 40, 52 46, 50 52 C48 58, 42 62, 45 68 C48 74, 55 78, 52 84 C48 92, 42 98, 46 106 C49 112, 45 120, 42 124 C38 128, 36 122, 34 116 C30 108, 32 100, 30 92 C28 82, 22 76, 20 68 C18 58, 20 46, 22 42 Z" />
                <path d="M42 130 C46 130, 54 138, 52 148 C50 156, 44 164, 40 170 C36 174, 34 170, 35 162 C36 154, 38 144, 40 136 Z" />
                <path d="M120 34 C128 30, 142 32, 154 30 C166 28, 178 30, 192 28 C206 26, 220 30, 234 32 C248 34, 260 38, 272 44 C284 50, 296 56, 304 64 C310 70, 302 78, 292 82 C282 86, 274 84, 266 80 C256 76, 248 82, 238 84 C226 86, 216 80, 206 82 C196 84, 186 92, 176 90 C166 88, 160 80, 152 78 C144 76, 138 82, 130 80 C122 78, 118 70, 116 62 C114 52, 114 40, 120 34 Z" />
                <path d="M128 88 C136 86, 146 90, 148 98 C150 106, 156 114, 154 124 C152 134, 144 142, 140 150 C136 156, 132 152, 130 144 C126 134, 124 122, 122 112 C120 102, 122 92, 128 88 Z" />
                <path d="M268 136 C276 134, 286 138, 288 146 C290 154, 284 162, 276 164 C268 166, 262 160, 260 152 C258 144, 262 138, 268 136 Z" />
                <circle cx="240" cy="116" r="3" />
                <circle cx="248" cy="122" r="2.5" />
                <circle cx="258" cy="124" r="3" />
              </g>

              <g stroke="var(--color-surface)" strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.6" fill="none">
                <path d="M48 60 Q 100 35 155 35" />
                <path d="M155 35 Q 210 32 270 50" />
                <path d="M48 110 Q 100 95 160 95" />
                <path d="M270 50 Q 285 85 285 110" />
              </g>

              <g transform="translate(68, 76)">
                <path d="M10 32 L174 32 L160 65 L24 65 Z" fill="var(--color-brand)" />
                <path d="M30 32 L53 32 L47 65 L27 65 Z" fill="var(--color-surface)" />
                <path d="M76 32 L99 32 L93 65 L73 65 Z" fill="var(--color-surface)" />
                <path d="M122 32 L145 32 L139 65 L119 65 Z" fill="var(--color-surface)" />
                <g fill="var(--color-brand)">
                  <circle cx="24" cy="65" r="4.5" />
                  <circle cx="37" cy="65" r="4.5" fill="var(--color-surface)" />
                  <circle cx="50" cy="65" r="4.5" />
                  <circle cx="63" cy="65" r="4.5" fill="var(--color-surface)" />
                  <circle cx="76" cy="65" r="4.5" />
                  <circle cx="89" cy="65" r="4.5" fill="var(--color-surface)" />
                  <circle cx="102" cy="65" r="4.5" />
                  <circle cx="115" cy="65" r="4.5" fill="var(--color-surface)" />
                  <circle cx="128" cy="65" r="4.5" />
                  <circle cx="141" cy="65" r="4.5" fill="var(--color-surface)" />
                  <circle cx="152" cy="65" r="4.5" />
                  <circle cx="160" cy="65" r="4.5" />
                </g>
                <rect x="20" y="68" width="144" height="58" rx="7" fill="var(--color-surface)" stroke="var(--color-partner-dashed)" strokeWidth="1.5" />
                <rect x="32" y="78" width="28" height="32" rx="4" fill="var(--color-brand-surface)" />
                <rect x="36" y="82" width="9" height="13" rx="2" fill="var(--color-brand)" />
                <rect x="47" y="82" width="9" height="13" rx="2" fill="var(--color-partner-purple)" />
                <rect x="36" y="98" width="20" height="8" rx="2" fill="var(--color-brand-border)" />
                <rect x="68" y="75" width="34" height="36" rx="4" fill="var(--color-partner-service-pink)" />
                <rect x="74" y="81" width="22" height="16" rx="3" fill="var(--color-partner-purple)" />
                <rect x="76" y="101" width="18" height="6" rx="1.5" fill="var(--color-brand)" />
                <g transform="translate(114, 71)">
                  <rect x="0" y="0" width="34" height="42" rx="6" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="1.5" />
                  <rect x="6" y="6" width="22" height="22" rx="3" fill="var(--color-surface)" />
                  <rect x="9" y="9" width="6" height="6" fill="var(--color-brand)" />
                  <rect x="19" y="9" width="6" height="6" fill="var(--color-brand)" />
                  <rect x="9" y="19" width="6" height="6" fill="var(--color-brand)" />
                  <rect x="17" y="17" width="4" height="4" fill="var(--color-brand-strong)" />
                  <rect x="5" y="32" width="24" height="6" rx="2" fill="var(--color-brand-strong)" />
                </g>
                <path d="M28 126 L156 126" stroke="var(--color-brand-border)" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              <g transform="translate(142, 22)" filter="url(#icon-shadow)">
                <circle cx="18" cy="18" r="18" fill="var(--color-partner-red)" />
                <circle cx="18" cy="18" r="15" fill="var(--color-surface)" />
                <text x="18" y="22" textAnchor="middle" fill="var(--color-partner-red)" fontSize="9.5" fontWeight="900" fontFamily="sans-serif">One</text>
              </g>
              <g transform="translate(236, 42)" filter="url(#icon-shadow)">
                <circle cx="17" cy="17" r="17" fill="var(--color-success)" />
                <path d="M11 17l4 4 8-8" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform="translate(272, 98)" filter="url(#icon-shadow)">
                <circle cx="18" cy="18" r="18" fill="var(--color-info)" />
                <text x="18" y="24" textAnchor="middle" fill="var(--color-surface)" fontSize="15" fontWeight="bold">支</text>
              </g>
              <g transform="translate(36, 92)" filter="url(#icon-shadow)">
                <circle cx="18" cy="18" r="18" fill="var(--color-link)" />
                <rect x="10" y="10" width="16" height="16" rx="3.5" stroke="var(--color-surface)" strokeWidth="2.2" />
                <path d="M14 18h8" stroke="var(--color-surface)" strokeWidth="2" strokeLinecap="round" />
              </g>
              <g transform="translate(98, 92)" filter="url(#icon-shadow)">
                <circle cx="14" cy="14" r="14" fill="var(--color-partner-teal)" />
                <circle cx="11" cy="13" r="3" fill="var(--color-surface)" />
                <circle cx="17" cy="13" r="3" fill="var(--color-surface)" />
              </g>
              <g transform="translate(254, 168)" filter="url(#icon-shadow)">
                <circle cx="15" cy="15" r="15" fill="var(--color-success)" />
                <path d="M10 15h10M15 10v10" stroke="var(--color-surface)" strokeWidth="2.2" strokeLinecap="round" />
              </g>
              <g transform="translate(90, 162)" filter="url(#icon-shadow)">
                <circle cx="14" cy="14" r="14" fill="var(--color-partner-purple)" />
                <circle cx="14" cy="14" r="7" fill="var(--color-surface)" />
              </g>
            </svg>
          </div>
        </div>

        {/* Thẻ (b) "Vay nhanh" */}
        <div className="snap-start w-growth-card bg-surface border border-border/80 rounded-2xl shadow-card p-4 flex flex-col justify-between h-banner-hero">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconPouchRed size={24} className="text-partner-orange shrink-0" />
                <h4 className="text-subheading font-bold text-partner-orange">Vay nhanh</h4>
              </div>
              <span className="bg-partner-orange text-white text-micro font-bold px-2 py-0.5 rounded-full shadow-xs">
                Độc quyền
              </span>
            </div>

            <div className="w-full h-0.5 bg-brand-soft my-2" />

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
            monthLabel={monthLabel}
            monthRevenue={monthRevenue}
            previousMonthGrowthRate={previousMonthGrowthRate}
            bars={bars}
            loading={loading}
            error={error}
            onAnalyze={onAnalyzeFinance}
            onAddRevenue={onAddRevenue}
          />
        </div>
      </div>
    </div>
  );
}

export default GrowthCarousel;
