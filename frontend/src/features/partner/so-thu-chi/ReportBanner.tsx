import { cn } from '@/lib/utils';
import { IconChartTrendingPink } from '@/ui/icons/partner/LedgerIcons';
import { getPreviousMonthBannerText } from './calendar';
import type { LedgerPeriod } from './data';

export interface ReportBannerProps {
  period: LedgerPeriod;
  label?: string;
  referenceDate?: string;
  onViewReport?: () => void;
  variant?: 'ribbon' | 'inline';
  className?: string;
}

/**
 * Banner báo cáo tuần/tháng:
 * - 'inline': nằm gọn trong thẻ Doanh thu (prototype v2)
 * - 'ribbon': kèm nhãn cam "Mới" góc trên trái
 */
export function ReportBanner({
  period,
  label,
  referenceDate,
  onViewReport,
  variant = 'ribbon',
  className,
}: ReportBannerProps) {
  const monthText = getPreviousMonthBannerText(referenceDate);
  const bannerLabel =
    label ?? (period === 'month' ? monthText : 'Báo cáo tuần trước đã có');

  if (variant === 'inline') {
    return (
      <div
        className={cn(
          'w-full bg-brand-soft rounded-md px-3 py-2 flex items-center justify-between gap-2 select-none',
          className
        )}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <IconChartTrendingPink size={18} className="shrink-0" />
          <span className="text-label font-semibold text-text leading-snug text-left">
            {bannerLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onViewReport}
          className="shrink-0 bg-brand hover:bg-brand-strong text-brand-fg text-caption font-semibold px-3.5 py-1.5 rounded-full active:opacity-90 transition-opacity motion-reduce:transition-none cursor-pointer leading-tight"
        >
          Xem ngay
        </button>
      </div>
    );
  }

  return (
    <div className={cn('w-full px-4 pt-1 pb-1 select-none', className)}>
      <div className="relative w-full bg-brand-soft rounded-2xl p-3 flex items-center justify-between gap-3 shadow-xs">
        {/* Nhãn cam "Mới" lệch góc trên trái với tai gấp ribbon */}
        <div className="absolute -top-2.5 -left-1 flex items-center">
          <span className="bg-accent text-white text-label font-bold px-2 py-0.5 rounded-r-md rounded-tl-md shadow-xs leading-none">
            Mới
          </span>
          {/* Tai gấp nhỏ phía dưới */}
          <span
            className="w-0 h-0 border-t-4 border-t-amber-800 border-l-4 border-l-transparent absolute -bottom-1 left-0"
            aria-hidden="true"
          />
        </div>

        {/* Cụm biểu đồ + nội dung chữ */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <IconChartTrendingPink size={28} className="shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-search font-semibold text-text leading-snug">
              {bannerLabel}
            </span>
          </div>
        </div>

        {/* Nút Xem ngay */}
        <button
          type="button"
          onClick={onViewReport}
          className="shrink-0 bg-brand hover:bg-brand-strong text-brand-fg text-body font-bold px-3.5 py-1.5 rounded-full active:opacity-90 transition-opacity motion-reduce:transition-none cursor-pointer shadow-xs leading-tight"
        >
          Xem ngay
        </button>
      </div>
    </div>
  );
}

export default ReportBanner;
