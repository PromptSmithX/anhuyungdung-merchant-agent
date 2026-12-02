import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Button, Skeleton } from '@/ui';
import { MoniMascot } from '@/ui/icons';
import type { DataSource } from '@/data';
import { useOverview } from '../hooks/useOverview';
import { MoniInsightCard, chatHref } from '../shared';

export interface HomeMoniBriefCardProps {
  /** Điều hướng (router.navigate) khi bấm "Xem Tổng quan" hoặc CTA của nhận xét. */
  onNavigate: (target: string) => void;
  dataSource?: DataSource;
  className?: string;
}

const OVERVIEW_ROUTE = '/doi-tac/tong-quan';

/**
 * Khối "Trợ lý AI · Moni" trên trang chủ ví.
 * Dùng chung nguồn dữ liệu với màn Tổng quan (/api/merchant/overview):
 * doanh thu + số giao dịch hôm nay và nhận xét Moni.
 */
export function HomeMoniBriefCard({ onNavigate, dataSource, className }: HomeMoniBriefCardProps) {
  const { overview, envelope, isLoading, isError, error, refetch } = useOverview(dataSource);

  const errorMessage = isError
    ? error instanceof Error
      ? error.message
      : 'Không thể tải dữ liệu lúc này'
    : envelope && envelope.status === 'error' && !overview
      ? envelope.limitations[0] ?? 'Không thể tải dữ liệu lúc này'
      : null;

  const totals = overview?.today.totals;

  return (
    <section
      data-testid="home-moni-brief"
      aria-label="Trợ lý AI Moni"
      className={cn('w-full bg-surface rounded-2xl p-4 shadow-card flex flex-col gap-3', className)}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MoniMascot size={24} expression="happy" track aria-hidden className="shrink-0" />
          <h2 className="text-banner-sub font-bold text-text truncate">Trợ lý AI · Moni</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(OVERVIEW_ROUTE)}
          className="inline-flex items-center gap-0.5 text-caption font-semibold text-brand cursor-pointer hover:opacity-80 transition-opacity shrink-0"
        >
          Xem Tổng quan
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>

      {isLoading ? (
        <div aria-busy="true" aria-label="Đang tải trợ lý AI" className="flex flex-col gap-2">
          <Skeleton variant="text" className="h-7 w-40 max-w-full" />
          <Skeleton variant="text" className="h-16 w-full" />
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-3 flex items-center justify-between gap-3"
        >
          <p className="text-caption text-danger leading-snug">{errorMessage}</p>
          <Button size="sm" variant="outline-brand" onClick={() => void refetch()} className="shrink-0">
            Thử lại
          </Button>
        </div>
      ) : (
        <>
          {totals && (
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="text-caption text-text-muted">Doanh thu hôm nay</span>
                <span className="text-title font-bold text-text tabular-nums">
                  {formatCurrency(totals.paymentValue)}
                </span>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span className="text-caption text-text-muted">Giao dịch</span>
                <span className="text-title font-bold text-text tabular-nums">
                  {formatNumber(totals.transactionCount)}
                </span>
              </div>
            </div>
          )}
          {overview?.insight && (
            <MoniInsightCard
              insight={overview.insight}
              variant="inline"
              onCta={(ins) =>
                onNavigate(chatHref(ins.entryContext, ins.suggestedQuestion, 'golden_hour'))
              }
            />
          )}
        </>
      )}
    </section>
  );
}
