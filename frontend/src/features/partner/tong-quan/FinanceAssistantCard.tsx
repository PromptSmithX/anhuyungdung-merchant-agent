import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercent } from '@/lib/format';
import { Skeleton } from '@/ui';
import { IconChartPink, IconRefreshPink } from '@/ui/icons/partner/OverviewIcons';

export interface MonthBar {
  month: string;
  label: string;
  paymentValue: number;
  partial: boolean;
}

export interface FinanceAssistantCardProps {
  monthLabel?: string;
  monthRevenue?: number;
  previousMonthGrowthRate?: number | null;
  bars?: MonthBar[];
  loading?: boolean;
  error?: string | null;
  onAnalyze?: () => void;
  onAddRevenue?: () => void;
  onRefresh?: () => void;
  className?: string;
}

const DEFAULT_BARS: MonthBar[] = [
  { month: '2026-08', label: 'T08', paymentValue: 0, partial: false },
  { month: '2026-09', label: 'T09', paymentValue: 0, partial: false },
  { month: '2026-10', label: 'T10', paymentValue: 0, partial: false },
  { month: '2026-11', label: 'T11', paymentValue: 0, partial: false },
];

export function FinanceAssistantCard({
  monthLabel = 'tháng này',
  monthRevenue = 0,
  previousMonthGrowthRate = null,
  bars = DEFAULT_BARS,
  loading = false,
  error = null,
  onAnalyze,
  onAddRevenue,
  onRefresh,
  className,
}: FinanceAssistantCardProps) {
  const displayBars = bars.length > 0 ? bars : DEFAULT_BARS;
  const maxVal = Math.max(...displayBars.map((b) => b.paymentValue), 0);

  const renderGrowthClause = () => {
    if (previousMonthGrowthRate === null || previousMonthGrowthRate === undefined) {
      return null;
    }
    const absPct = formatPercent(Math.abs(previousMonthGrowthRate) * 100, false);
    if (previousMonthGrowthRate > 0) {
      return <>, tăng {absPct} so với tháng trước</>;
    }
    if (previousMonthGrowthRate < 0) {
      return <>, giảm {absPct} so với tháng trước</>;
    }
    return <>, không thay đổi so với tháng trước</>;
  };

  const amountToneClass =
    previousMonthGrowthRate !== null && previousMonthGrowthRate > 0
      ? 'text-success'
      : 'text-text';

  return (
    <div
      className={cn(
        'w-full bg-surface border border-border rounded-2xl p-3 shadow-card flex flex-col justify-between gap-2.5 select-none',
        className
      )}
    >
      {/* Header thẻ: icon biểu đồ hồng + tiêu đề */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <IconChartPink size={18} className="shrink-0" />
          <h3 className="text-body font-bold text-text leading-tight">Trợ thủ tài chính</h3>
        </div>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Cập nhật doanh thu"
            className="p-1 rounded-full text-brand hover:bg-brand-soft cursor-pointer transition-colors shrink-0"
          >
            <IconRefreshPink size={16} />
          </button>
        )}
      </div>

      {loading ? (
        <div aria-busy="true" className="flex flex-col gap-2.5">
          <Skeleton variant="rectangular" className="h-24 w-full rounded-xl" />
          <Skeleton variant="text" className="h-4 w-full" />
          <Skeleton variant="text" className="h-4 w-2/3" />
        </div>
      ) : error ? (
        <p role="alert" className="text-caption text-danger py-2 leading-snug">
          {error}
        </p>
      ) : (
        <>
          {/* Biểu đồ cột doanh thu các tháng gần nhất */}
          <div className="w-full bg-bg/60 border border-border/60 rounded-xl px-3 py-2.5 flex flex-col gap-1.5">
            <div
              className="grid gap-2 items-end h-16 border-b border-border pb-1"
              style={{ gridTemplateColumns: `repeat(${displayBars.length}, minmax(0, 1fr))` }}
            >
              {displayBars.map((bar, idx) => {
                const isLast = idx === displayBars.length - 1;
                const isPrev = idx === displayBars.length - 2;
                const heightPct =
                  maxVal > 0 ? Math.max(10, Math.round((bar.paymentValue / maxVal) * 100)) : 8;
                const barTone = isLast
                  ? 'bg-brand'
                  : isPrev
                    ? 'bg-link'
                    : 'bg-border';

                return (
                  <div key={bar.month} className="h-full flex items-end justify-center">
                    <div
                      data-testid={`finance-bar-${bar.label}`}
                      className={cn('w-full max-w-8 rounded-t-xs transition-all', barTone)}
                      style={{ height: `${heightPct}%` }}
                      title={`${bar.label}: ${formatCurrency(bar.paymentValue)}`}
                    />
                  </div>
                );
              })}
            </div>

            <div
              className="grid gap-2 text-center text-caption tabular"
              style={{ gridTemplateColumns: `repeat(${displayBars.length}, minmax(0, 1fr))` }}
            >
              {displayBars.map((bar, idx) => {
                const isLast = idx === displayBars.length - 1;
                return (
                  <span
                    key={bar.month}
                    className={cn(
                      isLast ? 'font-bold text-brand' : 'text-text-muted'
                    )}
                  >
                    {bar.label}
                  </span>
                );
              })}
            </div>
          </div>

          <p
            data-testid="finance-assistant-summary"
            className="text-caption text-text leading-snug tabular"
          >
            Doanh thu {monthLabel} là{' '}
            <span className={cn('font-bold', amountToneClass)}>
              {formatCurrency(monthRevenue)}
            </span>
            {renderGrowthClause()}
          </p>
        </>
      )}

      <button
        type="button"
        onClick={onAnalyze}
        className="self-start text-caption font-bold text-brand hover:opacity-80 cursor-pointer flex items-center gap-0.5"
      >
        <span>Hỏi Moni phân tích</span>
        <span aria-hidden="true">›</span>
      </button>

      <button
        type="button"
        onClick={onAddRevenue}
        className="w-full py-2 px-3 rounded-full border border-dashed border-brand text-text bg-surface text-caption font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-brand-soft transition-colors active:scale-98"
      >
        <Plus className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
        <span>Thêm doanh thu</span>
      </button>
    </div>
  );
}

export default FinanceAssistantCard;
