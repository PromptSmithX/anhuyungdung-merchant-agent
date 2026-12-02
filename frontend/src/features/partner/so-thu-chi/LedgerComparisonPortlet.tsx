import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';
import type { LedgerData } from '@/contracts';
import { LedgerBarChart, type LedgerChartBarItem } from './LedgerBarChart';
import { SameWeekdayChart } from './SameWeekdayChart';
import { formatDdMm } from './dateRange';
import type { LedgerPeriod } from './data';

export interface LedgerComparisonPortletProps {
  period: LedgerPeriod;
  ledger: LedgerData | null;
  daySlide: 0 | 1;
  onDaySlideChange: (slide: 0 | 1) => void;
  selectedRecentDate: string;
  onSelectRecentDate: (date: string) => void;
  selectedSameDayDate: string;
  onSelectSameDayDate: (date: string) => void;
  selectedWeekKey: string | null;
  onSelectWeekKey: (key: string) => void;
  selectedMonthKey: string | null;
  onSelectMonthKey: (key: string) => void;
  loading?: boolean;
  refetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  footer?: ReactNode;
  className?: string;
}

const SWIPE_THRESHOLD_PX = 36;
const SHORT_WEEKDAY_MAP: Record<number, string> = {
  1: 'T2',
  2: 'T3',
  3: 'T4',
  4: 'T5',
  5: 'T6',
  6: 'T7',
  7: 'CN',
};

function formatMillionsAria(paymentValue: number): string {
  return formatNumber(paymentValue / 1_000_000, 1, 1);
}

/**
 * Portlet biểu đồ so sánh doanh thu v2:
 * - Chế độ "Hôm nay": 2 slide trượt ngang ("7 ngày gần đây" ↔ "Cùng thứ")
 * - Chế độ "Tuần": biểu đồ cuộn ngang theo tuần (hỗ trợ cột partial "đang cập nhật")
 * - Chế độ "Tháng": biểu đồ cuộn ngang theo tháng (hỗ trợ cột partial "đang cập nhật")
 * - Chế độ "Tùy chỉnh": biểu đồ cùng thứ
 */
export function LedgerComparisonPortlet({
  period,
  ledger,
  daySlide,
  onDaySlideChange,
  selectedRecentDate,
  onSelectRecentDate,
  selectedSameDayDate,
  onSelectSameDayDate,
  selectedWeekKey,
  onSelectWeekKey,
  selectedMonthKey,
  onSelectMonthKey,
  loading = false,
  refetching = false,
  error = null,
  onRetry,
  footer,
  className,
}: LedgerComparisonPortletProps) {
  const swipeRef = useRef({
    tracking: false,
    startX: 0,
    startY: 0,
  });

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (period !== 'today') return;
    const target = e.target as HTMLElement | null;
    if (
      target?.closest('[data-chart-scroll="true"]') ||
      target?.closest('a') ||
      target?.closest('button')
    ) {
      return;
    }
    swipeRef.current = {
      tracking: true,
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const handlePointerUp = (e: PointerEvent<HTMLElement>) => {
    if (!swipeRef.current.tracking) return;
    swipeRef.current.tracking = false;
    const dx = e.clientX - swipeRef.current.startX;
    const dy = e.clientY - swipeRef.current.startY;
    if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && daySlide === 0) {
        onDaySlideChange(1);
      } else if (dx > 0 && daySlide === 1) {
        onDaySlideChange(0);
      }
    }
  };

  const handlePointerCancel = () => {
    swipeRef.current.tracking = false;
  };

  const shortWeekday = ledger?.sameWeekday?.isoWeekday
    ? (SHORT_WEEKDAY_MAP[ledger.sameWeekday.isoWeekday] ?? 'T2')
    : 'T2';

  const recentBars: LedgerChartBarItem[] = (ledger?.recentDays ?? []).map((bar) => {
    const label = bar.label || formatDdMm(bar.date);
    return {
      key: bar.date,
      axisLabel: label,
      ariaLabel: `${label}: ${formatMillionsAria(bar.paymentValue)} triệu đồng`,
      paymentValue: bar.paymentValue,
    };
  });

  const weekBars: LedgerChartBarItem[] = (ledger?.weeks ?? []).map((bar) => ({
    key: bar.key,
    axisLabel: bar.label,
    ariaLabel: `${bar.rangeLabel}: ${formatMillionsAria(bar.paymentValue)} triệu đồng${
      bar.partial ? ' (đang cập nhật)' : ''
    }`,
    paymentValue: bar.paymentValue,
    partial: bar.partial,
  }));

  const monthBars: LedgerChartBarItem[] = (ledger?.months ?? []).map((bar) => ({
    key: bar.key,
    axisLabel: bar.label,
    ariaLabel: `${bar.monthLabel}: ${formatMillionsAria(bar.paymentValue)} triệu đồng${
      bar.partial ? ' (đang cập nhật)' : ''
    }`,
    paymentValue: bar.paymentValue,
    partial: bar.partial,
  }));

  const weekVisibleCount = weekBars.length > 0 ? Math.min(4, weekBars.length) : 4;
  const monthVisibleCount = monthBars.length > 0 ? Math.min(6, monthBars.length) : 6;

  return (
    <section
      aria-label="So sánh doanh thu"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cn(
        'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3 overflow-hidden select-none',
        className
      )}
    >
      {period === 'today' && (
        <div className="flex flex-col gap-3">
          {/* Thanh chuyển slide + chấm chỉ báo */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center p-0.5 rounded-full bg-bg border border-border gap-0.5"
              role="tablist"
              aria-label="Chế độ so sánh doanh thu"
            >
              <button
                type="button"
                role="tab"
                aria-selected={daySlide === 0}
                onClick={() => onDaySlideChange(0)}
                className={cn(
                  'px-3 py-1 rounded-full text-caption font-semibold transition-colors motion-reduce:transition-none cursor-pointer',
                  daySlide === 0
                    ? 'bg-brand text-brand-fg'
                    : 'text-text-muted hover:text-text'
                )}
              >
                7 ngày gần đây
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={daySlide === 1}
                onClick={() => onDaySlideChange(1)}
                className={cn(
                  'px-3 py-1 rounded-full text-caption font-semibold transition-colors motion-reduce:transition-none cursor-pointer',
                  daySlide === 1
                    ? 'bg-brand text-brand-fg'
                    : 'text-text-muted hover:text-text'
                )}
              >
                {`Cùng thứ (${shortWeekday})`}
              </button>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Chọn biểu đồ">
              <button
                type="button"
                aria-label="Biểu đồ 7 ngày gần đây"
                onClick={() => onDaySlideChange(0)}
                className={cn(
                  'h-1.5 rounded-full transition-all motion-reduce:transition-none cursor-pointer',
                  daySlide === 0 ? 'w-4 bg-brand' : 'w-1.5 bg-border'
                )}
              />
              <button
                type="button"
                aria-label="Biểu đồ cùng thứ"
                onClick={() => onDaySlideChange(1)}
                className={cn(
                  'h-1.5 rounded-full transition-all motion-reduce:transition-none cursor-pointer',
                  daySlide === 1 ? 'w-4 bg-brand' : 'w-1.5 bg-border'
                )}
              />
            </div>
          </div>

          {/* 2-Slide Horizontal Portlet Track */}
          <div className="overflow-hidden -mx-1 px-1">
            <div
              data-testid="comparison-slide-track"
              className="flex transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                width: '200%',
                transform: daySlide === 0 ? 'translateX(0%)' : 'translateX(-50%)',
              }}
            >
              <div className="w-1/2 shrink-0 pr-1">
                <LedgerBarChart
                  title="So sánh 7 ngày gần đây"
                  badgeLabel="7 ngày"
                  badgeTone="brand"
                  subtitle="7 ngày gần nhất · Giá trị thanh toán (triệu đồng) · Kéo biểu đồ xem ngày trước"
                  bars={recentBars}
                  visibleColumns={7}
                  selectedKey={selectedRecentDate}
                  onSelectKey={onSelectRecentDate}
                  scrollTriggerKey={`today-recent-${recentBars.length}-${ledger?.selectedDate ?? ''}`}
                  loading={loading}
                  refetching={refetching}
                  error={error}
                  onRetry={onRetry}
                  emptyTitle="Chưa có dữ liệu 7 ngày gần đây"
                  emptyDescription="Biểu đồ sẽ hiển thị khi có dữ liệu thanh toán gần đây."
                />
              </div>

              <div className="w-1/2 shrink-0 pl-1">
                <SameWeekdayChart
                  data={ledger?.sameWeekday ?? null}
                  selectedDate={selectedSameDayDate}
                  onSelectDate={onSelectSameDayDate}
                  visibleColumns={7}
                  scrollTriggerKey={`today-sameday-${ledger?.sameWeekday?.points.length ?? 0}-${ledger?.selectedDate ?? ''}`}
                  loading={loading}
                  refetching={refetching}
                  error={error}
                  onRetry={onRetry}
                  className="p-0 shadow-none border-0 bg-transparent rounded-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {period === 'week' && (
        <LedgerBarChart
          title={`So sánh ${weekVisibleCount} tuần gần đây`}
          badgeLabel={`${weekVisibleCount} tuần`}
          badgeTone="brand"
          subtitle="Giá trị thanh toán theo tuần (triệu đồng) · Kéo biểu đồ để xem các tuần trước"
          bars={weekBars}
          visibleColumns={4}
          minColumnWidth={80}
          selectedKey={selectedWeekKey}
          onSelectKey={onSelectWeekKey}
          scrollTriggerKey={`week-${weekBars.length}-${ledger?.selectedBucketKey ?? ''}`}
          loading={loading}
          refetching={refetching}
          error={error}
          onRetry={onRetry}
          emptyTitle="Chưa có dữ liệu theo tuần"
          emptyDescription="Biểu đồ sẽ hiển thị khi có đủ dữ liệu thanh toán theo tuần."
        />
      )}

      {period === 'month' && (
        <LedgerBarChart
          title={`So sánh ${monthVisibleCount} tháng gần đây`}
          badgeLabel={`${monthVisibleCount} tháng`}
          badgeTone="brand"
          subtitle="Giá trị thanh toán theo tháng (triệu đồng) · Kéo biểu đồ để xem các tháng trước"
          bars={monthBars}
          visibleColumns={6}
          selectedKey={selectedMonthKey}
          onSelectKey={onSelectMonthKey}
          scrollTriggerKey={`month-${monthBars.length}-${ledger?.selectedBucketKey ?? ''}`}
          loading={loading}
          refetching={refetching}
          error={error}
          onRetry={onRetry}
          emptyTitle="Chưa có dữ liệu theo tháng"
          emptyDescription="Biểu đồ sẽ hiển thị khi có đủ dữ liệu thanh toán theo tháng."
        />
      )}

      {period === 'custom' && (
        <SameWeekdayChart
          data={ledger?.sameWeekday ?? null}
          selectedDate={selectedSameDayDate}
          onSelectDate={onSelectSameDayDate}
          loading={loading}
          refetching={refetching}
          error={error}
          onRetry={onRetry}
          className="p-0 shadow-none border-0 bg-transparent rounded-none"
        />
      )}

      {footer}
    </section>
  );
}

export default LedgerComparisonPortlet;
