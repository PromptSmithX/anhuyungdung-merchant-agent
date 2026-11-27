import { cn } from '@/lib/utils';
import { IconChartTrendingPink } from '@/ui/icons/partner/LedgerIcons';
import { getPreviousMonthBannerText } from './calendar';

export interface ReportBannerProps {
  period: 'week' | 'month';
  referenceDate?: string;
  onViewReport?: () => void;
  className?: string;
}

/**
 * Banner "Mới" (chỉ hiển thị ở tuần hoặc tháng):
 * Nền hồng rất nhạt bo 16, nhãn cam "Mới" lệch góc trên trái có tai gấp,
 * icon biểu đồ tăng hồng, nút hồng bo 8 "Xem ngay".
 */
export function ReportBanner({
  period,
  referenceDate,
  onViewReport,
  className,
}: ReportBannerProps) {
  const isWeek = period === 'week';
  const monthText = getPreviousMonthBannerText(referenceDate);

  return (
    <div className={cn('w-full px-4 pt-1 pb-1 select-none', className)}>
      <div className="relative w-full bg-brand-soft rounded-2xl p-3.5 flex items-center justify-between gap-3 border border-brand-border/25 shadow-xs">
        {/* Nhãn cam "Mới" lệch góc trên trái với tai gấp ribbon */}
        <div className="absolute -top-2.5 -left-1 flex items-center">
          <span className="bg-accent text-white text-micro font-bold px-2 py-0.5 rounded-r-md rounded-tl-md shadow-xs leading-none">
            Mới
          </span>
          {/* Tai gấp nhỏ phía dưới */}
          <span
            className="w-0 h-0 border-t-4 border-t-amber-800 border-l-4 border-l-transparent absolute -bottom-1 left-0"
            aria-hidden="true"
          />
        </div>

        {/* Cụm biểu đồ + nội dung chữ */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <IconChartTrendingPink size={28} className="shrink-0" />
          <div className="flex flex-col min-w-0">
            {isWeek ? (
              <span className="text-body font-semibold text-text leading-snug">
                Báo cáo tuần trước đã có
              </span>
            ) : (
              <span className="text-body font-semibold text-text leading-snug">
                {monthText}
              </span>
            )}
          </div>
        </div>

        {/* Nút Xem ngay */}
        <button
          type="button"
          onClick={onViewReport}
          className="shrink-0 bg-brand hover:bg-brand-strong text-brand-fg text-body font-semibold px-3.5 py-1.5 rounded-lg active:scale-95 transition-transform cursor-pointer shadow-xs"
        >
          Xem ngay
        </button>
      </div>
    </div>
  );
}

export default ReportBanner;
