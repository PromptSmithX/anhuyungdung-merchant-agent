import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { Skeleton, ErrorState } from '@/ui';
import { IconLedgerEye, IconLedgerEyeOff } from '@/ui/icons/partner/LedgerIcons';
import { ReportBanner } from './ReportBanner';

export interface RevenueSummaryProps {
  label: string;
  amount?: number;
  isMasked?: boolean;
  onToggleMask?: () => void;
  onViewWeeklyReport?: () => void;
  weeklyReportLabel?: string;
  loading?: boolean;
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

/**
 * Thẻ doanh thu v2 (card bo góc nền trắng, căn giữa):
 * - Nhãn xám đổi theo kỳ / cột được chọn
 * - Số tiền lớn + icon mắt (bấm -> ẩn thành "••••••••")
 * - Banner "Báo cáo tuần trước đã có" + nút "Xem ngay"
 */
export function RevenueSummary({
  label,
  amount = 0,
  isMasked = false,
  onToggleMask,
  onViewWeeklyReport,
  weeklyReportLabel = 'Báo cáo tuần trước đã có',
  loading = false,
  fetching = false,
  error = null,
  onRetry,
  className,
}: RevenueSummaryProps) {
  return (
    <article
      aria-label="Tóm tắt doanh thu"
      aria-busy={loading || undefined}
      className={cn(
        'w-full bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col items-center gap-3 text-center select-none',
        className
      )}
    >
      {loading ? (
        <div
          aria-label="Đang tải doanh thu"
          className="w-full flex flex-col items-center justify-center gap-2 py-1"
        >
          <Skeleton width={160} height={16} className="motion-reduce:animate-none" />
          <Skeleton width={190} height={36} className="motion-reduce:animate-none" />
        </div>
      ) : error ? (
        <ErrorState
          title="Không tải được doanh thu"
          message={error}
          onRetry={onRetry}
          className="w-full min-h-24 p-2"
        />
      ) : (
        <div
          className={cn(
            'w-full flex flex-col items-center gap-1 transition-opacity motion-reduce:transition-none',
            fetching && 'opacity-75'
          )}
        >
          <span className="text-caption text-text-muted font-normal leading-normal">
            {label}
          </span>
          <div className="flex items-center justify-center gap-2">
            {isMasked ? (
              <span
                data-testid="revenue-amount-value"
                className="text-display font-bold text-text tracking-widest leading-tight"
              >
                ••••••••
              </span>
            ) : (
              <span
                data-testid="revenue-amount-value"
                className="text-display font-bold text-text tracking-tight leading-tight tabular"
              >
                {formatCurrency(amount)}
              </span>
            )}
            <button
              type="button"
              onClick={onToggleMask}
              aria-label={isMasked ? 'Hiện doanh thu' : 'Ẩn doanh thu'}
              className="text-text-muted hover:text-text active:scale-90 transition-transform cursor-pointer p-1 inline-flex items-center"
            >
              {isMasked ? <IconLedgerEyeOff size={20} /> : <IconLedgerEye size={20} />}
            </button>
          </div>
        </div>
      )}

      {onViewWeeklyReport && (
        <ReportBanner
          variant="inline"
          period="week"
          label={weeklyReportLabel}
          onViewReport={onViewWeeklyReport}
        />
      )}
    </article>
  );
}

export default RevenueSummary;
