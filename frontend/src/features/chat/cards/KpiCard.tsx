import { ArrowDown, ArrowUp } from 'lucide-react';
import type { UiCard } from '@/contracts';
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export type KpiUiCard = Extract<UiCard, { kind: 'kpi' }>;

export interface KpiCardProps {
  card?: KpiUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

export function KpiCard({ card, loading = false, error = null, onRetry, className }: KpiCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 grid grid-cols-2 gap-4', className)} aria-busy="true">
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" width={96} height={14} />
          <Skeleton variant="text" width={112} height={24} />
          <Skeleton variant="text" width={120} height={14} />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" width={88} height={14} />
          <Skeleton variant="text" width={64} height={24} />
          <Skeleton variant="text" width={104} height={14} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được KPI" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!card) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState title="Chưa có số liệu KPI" description="Chưa có dữ liệu giao dịch trong khoảng thời gian này." />
      </div>
    );
  }

  const growthRate = card.comparison?.paymentValueGrowthRate ?? null;
  const isUp = growthRate !== null && growthRate > 0;
  const isDown = growthRate !== null && growthRate < 0;
  const comparisonColor = isUp ? 'text-success' : isDown ? 'text-danger' : 'text-text-muted';

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'p-4 flex flex-col gap-3', className)}
    >
      {card.hourScope && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-caption font-medium text-text-muted truncate">{card.title}</span>
          <span className="px-2 py-0.5 rounded-full bg-brand-soft text-brand text-caption font-semibold shrink-0 tabular-nums">
            {card.hourScope.hourStart}h–{card.hourScope.hourEndExclusive}h
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 divide-x divide-border gap-3">
        <div className="flex flex-col gap-1 pr-2 min-w-0">
          <span className="text-caption text-text-muted">Tiền khách trả qua MoMo</span>
          <span className="text-heading font-bold text-text tabular-nums leading-tight">
            {formatCompactCurrency(card.totals.paymentValue)}
          </span>
          {card.comparison && growthRate !== null && (
            <div className={cn('inline-flex items-start gap-1 text-caption font-semibold tabular-nums', comparisonColor)}>
              {isUp && <ArrowUp className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />}
              {isDown && <ArrowDown className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />}
              <span>
                {formatPercent(Math.abs(growthRate) * 100)} {card.comparison.label}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 pl-3 min-w-0">
          <span className="text-caption text-text-muted">Số lần khách trả tiền</span>
          <span className="text-heading font-bold text-text tabular-nums leading-tight">
            {formatNumber(card.totals.transactionCount)}
          </span>
          <span className="text-caption text-text-muted tabular-nums">
            {card.totals.averagePaymentValue !== null
              ? `${formatCurrency(card.totals.averagePaymentValue)}/lần trả`
              : 'Chưa tính được tiền trung bình mỗi lần'}
          </span>
        </div>
      </div>
    </article>
  );
}
