import type { UiCard } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export type AtRiskSummaryUiCard = Extract<UiCard, { kind: 'at_risk_summary' }>;

export interface AtRiskSummaryCardProps {
  card?: AtRiskSummaryUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

export function AtRiskSummaryCard({
  card,
  loading = false,
  error = null,
  onRetry,
  className,
}: AtRiskSummaryCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width={160} height={16} />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton height={56} className="rounded-md" />
          <Skeleton height={56} className="rounded-md" />
        </div>
        <Skeleton variant="text" height={24} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được nhóm khách hàng" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!card) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có dữ liệu khách hàng"
          description="Chưa ghi nhận nhóm người thanh toán cần quan tâm."
        />
      </div>
    );
  }

  const coverageText =
    card.identificationCoverage !== null
      ? formatPercent(card.identificationCoverage * 100)
      : 'Chưa rõ';

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'p-4 flex flex-col gap-3', className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-body font-bold text-text">{card.title}</h3>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5 min-w-0">
          <span className="text-caption text-text-muted">Cần quan tâm / Đủ điều kiện</span>
          <span className="text-subheading font-bold text-text tabular-nums">
            {formatNumber(card.atRiskCount)} / {formatNumber(card.eligibleCount)}
          </span>
        </div>

        <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5 min-w-0">
          <span className="text-caption text-text-muted">Độ phủ định danh</span>
          <span className="text-subheading font-bold text-text tabular-nums">{coverageText}</span>
        </div>
      </div>

      {card.referencePaymentValue !== null && (
        <div className="flex items-center justify-between gap-2 text-caption text-text-muted tabular-nums">
          <span>Giá trị thanh toán tham chiếu</span>
          <span className="font-semibold text-text">{formatCurrency(card.referencePaymentValue)}</span>
        </div>
      )}

      {card.aliases.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-caption text-text-muted">Nhóm đại diện (ẩn danh):</span>
          <div className="flex flex-wrap gap-1.5">
            {card.aliases.map((alias) => (
              <span
                key={alias}
                className="inline-flex items-center px-2.5 py-1 rounded-full bg-brand-soft border border-brand-border/40 text-caption font-medium text-brand"
              >
                {alias}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-caption text-text-muted border-t border-border/60 pt-2 leading-relaxed">
        Lưu ý: Người thanh toán chưa chắc là người mua; nhóm này phản ánh khoảng cách từ lần thanh toán gần nhất dài hơn 2 lần chu kỳ trung vị.
      </p>
    </article>
  );
}
