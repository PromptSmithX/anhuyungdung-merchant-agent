import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatNumber, formatPercent } from '@/lib/format';
import type { CustomerAttention } from '@/contracts';
import { Button, Skeleton, EmptyState, ErrorState } from '@/ui';
import { IconCustomerGroup, IconChevronDown } from '@/ui/icons/partner/LedgerAnalyticsIcons';

export interface CustomerAttentionCardProps {
  data: CustomerAttention | null;
  onAsk?: () => void;
  loading?: boolean;
  error?: string | boolean | null;
  onRetry?: () => void;
  className?: string;
}

/**
 * Thẻ hiển thị nhóm khách hàng cần quan tâm (cố định cửa sổ 180 ngày).
 */
export function CustomerAttentionCard({
  data,
  onAsk,
  loading = false,
  error = null,
  onRetry,
  className,
}: CustomerAttentionCardProps) {
  const [isRuleOpen, setIsRuleOpen] = useState(true);

  if (loading) {
    return (
      <section
        aria-label="Khách hàng cần quan tâm"
        aria-busy="true"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <Skeleton width={170} height={20} className="motion-reduce:animate-none" />
          <Skeleton width={64} height={22} variant="circular" className="motion-reduce:animate-none" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton width={56} height={36} className="motion-reduce:animate-none" />
          <div className="flex-1 flex flex-col gap-1.5">
            <Skeleton width="100%" height={14} className="motion-reduce:animate-none" />
            <Skeleton width="70%" height={12} className="motion-reduce:animate-none" />
          </div>
        </div>
        <Skeleton width="100%" height={8} variant="circular" className="motion-reduce:animate-none" />
        <Skeleton width="75%" height={12} className="motion-reduce:animate-none" />
        <Skeleton width="100%" height={40} variant="circular" className="motion-reduce:animate-none" />
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-label="Khách hàng cần quan tâm"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60',
          className
        )}
      >
        <ErrorState
          title="Không tải được dữ liệu khách hàng"
          message={typeof error === 'string' ? error : undefined}
          onRetry={onRetry}
          className="min-h-40 p-3"
        />
      </section>
    );
  }

  if (!data) {
    return (
      <section
        aria-label="Khách hàng cần quan tâm"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-2',
          className
        )}
      >
        <div className="flex items-center gap-1.5">
          <IconCustomerGroup size={20} className="text-link shrink-0" />
          <h2 className="text-title font-bold text-text">Khách hàng cần quan tâm</h2>
        </div>
        <EmptyState
          title="Chưa đủ dữ liệu khách hàng"
          description="Thông tin nhóm khách hàng sẽ hiển thị khi có đủ lịch sử giao dịch định danh."
          className="min-h-36 p-3"
        />
      </section>
    );
  }

  const coveragePct =
    data.identificationCoverage !== null ? data.identificationCoverage * 100 : null;
  const clampedWidth =
    coveragePct !== null ? Math.max(0, Math.min(100, coveragePct)) : 0;

  const ruleText =
    data.rule.includes('rời bỏ') && data.rule.includes('người mua')
      ? data.rule
      : `${data.rule} Lưu ý: người thanh toán chưa chắc là người mua; đây không phải xác suất rời bỏ.`;

  return (
    <section
      aria-label="Khách hàng cần quan tâm"
      className={cn(
        'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <IconCustomerGroup size={20} className="text-link shrink-0" />
          <h2 className="text-title font-bold text-text leading-snug">
            Khách hàng cần quan tâm
          </h2>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-bg border border-border text-caption font-semibold text-text-muted tabular shrink-0">
          {formatNumber(data.windowDays)} ngày
        </span>
      </div>

      {/* Big metric */}
      <div className="flex items-center gap-3">
        <span className="text-display font-bold text-text tabular shrink-0 leading-none">
          {formatNumber(data.atRiskCount)}
        </span>
        <div className="flex flex-col gap-0.5 min-w-0">
          <p className="text-body text-text leading-snug">
            người thanh toán đã lâu chưa quay lại so với chu kỳ thanh toán trước đây của chính họ
          </p>
          <p className="text-caption text-text-muted tabular">
            trên {formatNumber(data.eligibleCount)} người thanh toán đủ dữ liệu
          </p>
        </div>
      </div>

      {/* Data Coverage Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="w-full h-2 rounded-full bg-border/60 overflow-hidden">
          <div
            className="h-full bg-link rounded-full transition-all motion-reduce:transition-none"
            style={{ width: `${clampedWidth}%` }}
          />
        </div>
        <span className="text-caption text-text-muted tabular">
          {coveragePct !== null
            ? `${formatPercent(coveragePct)} giao dịch có định danh · Cửa sổ ${formatNumber(
                data.windowDays
              )} ngày`
            : `Chưa có tỷ lệ định danh giao dịch · Cửa sổ ${formatNumber(data.windowDays)} ngày`}
        </span>
      </div>

      {/* Collapsible Footnote */}
      <div className="bg-bg rounded-md px-3 py-2">
        <button
          type="button"
          onClick={() => setIsRuleOpen((prev) => !prev)}
          aria-expanded={isRuleOpen}
          className="w-full flex items-center justify-between gap-2 text-left text-caption font-semibold text-text-muted hover:text-text cursor-pointer"
        >
          <span>Cách Moni nhận diện</span>
          <IconChevronDown
            size={15}
            className={cn(
              'shrink-0 transition-transform motion-reduce:transition-none',
              isRuleOpen && 'rotate-180'
            )}
          />
        </button>
        {isRuleOpen && (
          <p className="text-caption text-text-muted leading-relaxed mt-1.5">
            {ruleText}
          </p>
        )}
      </div>

      {/* CTA Outline Button */}
      <Button
        type="button"
        variant="outline-brand"
        shape="pill"
        onClick={onAsk}
        className="w-full"
      >
        Hỏi Moni về nhóm khách này
      </Button>
    </section>
  );
}

export default CustomerAttentionCard;
