import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Button, Skeleton } from '@/ui';
import { IconEye, IconEyeOff } from '@/ui/icons';
import { IconBellPink, IconVerifiedPink } from '@/ui/icons/partner/OverviewIcons';
import { MOCK_OVERVIEW_ASSETS } from './data';

export interface RevenueTodayCardProps {
  amount?: number;
  transactionCount?: number;
  totalAssets?: number;
  payables?: number;
  snapshotLabel?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onCardClick?: () => void;
  onTotalAssetsClick?: () => void;
  onPayablesClick?: () => void;
  onNotificationClick?: () => void;
  onPayLaterClick?: () => void;
  className?: string;
}

export function RevenueTodayCard({
  amount = 0,
  transactionCount = 0,
  totalAssets = MOCK_OVERVIEW_ASSETS.totalAssets,
  payables = MOCK_OVERVIEW_ASSETS.payables,
  snapshotLabel,
  loading = false,
  error = null,
  onRetry,
  onCardClick,
  onTotalAssetsClick,
  onPayablesClick,
  onNotificationClick,
  onPayLaterClick,
  className,
}: RevenueTodayCardProps) {
  const [isHidden, setIsHidden] = useState(false);

  return (
    <article
      data-testid="revenue-today-card"
      onClick={onCardClick}
      className={cn(
        'w-full bg-surface border border-partner-peach-border rounded-2xl p-4 shadow-card flex flex-col gap-3 select-none',
        onCardClick && 'cursor-pointer hover:border-brand/50 transition-colors',
        className
      )}
    >
      {/* Hàng 1: Doanh thu hôm nay + mắt + pill Ví Trả Sau + chuông */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
          <h2 className="text-banner-sub font-bold text-text whitespace-nowrap">
            Doanh thu hôm nay
          </h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsHidden((prev) => !prev);
            }}
            aria-label={isHidden ? 'Hiện doanh thu' : 'Ẩn doanh thu'}
            className="text-text-muted hover:text-text cursor-pointer p-0.5 rounded transition-colors"
          >
            {isHidden ? <IconEyeOff size={18} /> : <IconEye size={18} />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPayLaterClick?.();
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-soft border border-brand-border/50 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <span className="text-pill font-semibold text-brand whitespace-nowrap">
              Chấp nhận Ví Trả Sau
            </span>
            <IconVerifiedPink size={12} className="shrink-0" />
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNotificationClick?.();
          }}
          aria-label="Thông báo"
          className="p-1 rounded-full text-brand hover:bg-brand-soft cursor-pointer transition-colors shrink-0"
        >
          <IconBellPink size={20} />
        </button>
      </div>

      {loading ? (
        <div aria-busy="true" aria-label="Đang tải doanh thu hôm nay" className="flex flex-col gap-3">
          <div className="grid grid-cols-2 items-center divide-x divide-border/80">
            <div className="pr-3">
              <Skeleton variant="text" className="h-8 w-36 max-w-full" />
            </div>
            <div className="pl-3 flex justify-end">
              <Skeleton variant="text" className="h-8 w-24 max-w-full" />
            </div>
          </div>
          <div className="rounded-xl border border-border p-3 grid grid-cols-2 divide-x divide-border">
            <div className="pr-3 flex flex-col gap-1.5">
              <Skeleton variant="text" className="h-3.5 w-20" />
              <Skeleton variant="text" className="h-5 w-24" />
            </div>
            <div className="pl-3 flex flex-col gap-1.5">
              <Skeleton variant="text" className="h-3.5 w-20" />
              <Skeleton variant="text" className="h-5 w-16" />
            </div>
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-3 flex items-center justify-between gap-3"
        >
          <p className="text-caption text-danger leading-snug">{error}</p>
          {onRetry && (
            <Button
              size="sm"
              variant="outline-brand"
              onClick={(e) => {
                e.stopPropagation();
                onRetry();
              }}
              className="shrink-0"
            >
              Thử lại
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Hàng 2: Số tiền | vạch dọc | Số giao dịch */}
          <div className="@container">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 @xs:flex-nowrap @xs:gap-x-0 @xs:divide-x @xs:divide-border/80">
              <div className="min-w-0 @xs:min-w-1/2 @xs:pr-3">
                <span
                  data-testid="revenue-today-amount"
                  className="text-banner-title @xs:text-display font-bold text-text tabular tracking-tight leading-none block whitespace-nowrap"
                >
                  {isHidden ? '••••••••' : formatCurrency(amount)}
                </span>
              </div>

              <div className="min-w-0 flex items-baseline justify-end gap-1 shrink-0 @xs:flex-1 @xs:pl-3">
                <span
                  data-testid="revenue-today-count"
                  className="text-banner-title @xs:text-display font-bold text-text tabular tracking-tight leading-none"
                >
                  {isHidden ? '•••' : formatNumber(transactionCount)}
                </span>
                <span className="text-body text-text-muted whitespace-nowrap">giao dịch</span>
              </div>
            </div>
          </div>

          {/* Hàng 3: Tổng tài sản & Khoản cần trả (mock tĩnh ngoài phạm vi MA.01) */}
          <div className="rounded-xl border border-border p-3 grid grid-cols-2 divide-x divide-border">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTotalAssetsClick?.();
              }}
              className="pr-3 flex flex-col gap-1 text-left cursor-pointer hover:opacity-80 transition-opacity"
            >
              <span className="inline-flex items-center gap-0.5 text-caption text-text-muted">
                <span>Tổng tài sản</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-title font-bold text-text tabular">
                {isHidden ? '••••••••' : formatCurrency(totalAssets)}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPayablesClick?.();
              }}
              className="pl-3 flex flex-col gap-1 text-left cursor-pointer hover:opacity-80 transition-opacity"
            >
              <span className="inline-flex items-center gap-0.5 text-caption text-text-muted">
                <span>Khoản cần trả</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-title font-bold text-text tabular">
                {isHidden ? '••••••••' : formatCurrency(payables)}
              </span>
            </button>
          </div>
        </>
      )}

      {snapshotLabel && (
        <p
          data-testid="overview-snapshot-label"
          className="text-micro text-text-subtle leading-tight"
        >
          {snapshotLabel}
        </p>
      )}
    </article>
  );
}

export default RevenueTodayCard;
