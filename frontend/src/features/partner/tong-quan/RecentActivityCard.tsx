import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { Button, Skeleton } from '@/ui';
import { IconEmptyBox } from '@/ui/icons';
import { IconQr20 } from '@/ui/icons/partner/OverviewIcons';

export interface RecentActivityItem {
  transactionAt: string;
  localDate: string;
  localTime: string;
  amount: number;
  channelLabel: string;
}

export interface RecentActivityCardProps {
  items?: RecentActivityItem[];
  supported?: boolean;
  referenceDate?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  seeAllTo?: string;
  onSeeAll?: () => void;
  className?: string;
  title?: string;
  emptyText?: string;
  unsupportedText?: string;
}

function formatDayMonth(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function RecentActivityCard({
  items = [],
  supported = true,
  referenceDate,
  loading = false,
  error = null,
  onRetry,
  seeAllTo = '/doi-tac/so-thu-chi',
  onSeeAll,
  className,
  title = 'Hoạt động gần đây',
  emptyText = 'Chưa có giao dịch hôm nay',
  unsupportedText = 'Chưa hỗ trợ xem danh sách giao dịch trong bản demo',
}: RecentActivityCardProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = items.length > 3;
  const visibleItems = expanded || !hasMore ? items : items.slice(0, 3);

  return (
    <article
      className={cn(
        'w-full bg-surface border border-border/80 rounded-2xl px-4 py-3.5 shadow-card flex flex-col gap-3 select-none',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-title font-bold text-text leading-snug">{title}</h3>
        {seeAllTo ? (
          <Link
            to={seeAllTo}
            onClick={onSeeAll}
            className="text-caption font-semibold text-brand hover:opacity-80 transition-opacity shrink-0"
          >
            Xem tất cả
          </Link>
        ) : (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-caption font-semibold text-brand hover:opacity-80 cursor-pointer transition-opacity shrink-0"
          >
            Xem tất cả
          </button>
        )}
      </div>

      {loading ? (
        <div aria-busy="true" aria-label="Đang tải hoạt động gần đây" className="flex flex-col gap-3">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <Skeleton variant="circular" width={36} height={36} />
                <div className="flex flex-col gap-1.5 flex-1">
                  <Skeleton variant="text" className="h-3.5 w-32" />
                  <Skeleton variant="text" className="h-3 w-24" />
                </div>
              </div>
              <Skeleton variant="text" className="h-4 w-20" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-3 flex items-center justify-between gap-3"
        >
          <p className="text-caption text-danger leading-snug">{error}</p>
          {onRetry && (
            <Button size="sm" variant="outline-brand" onClick={onRetry} className="shrink-0">
              Thử lại
            </Button>
          )}
        </div>
      ) : !supported ? (
        <p className="text-caption text-text-muted py-2 text-center leading-relaxed">
          {unsupportedText}
        </p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-2">
          <IconEmptyBox size={40} aria-label="Không có giao dịch" />
          <p className="text-label font-medium text-text-muted text-center mt-1.5 leading-snug">
            {emptyText}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col divide-y divide-border/80">
            {visibleItems.map((item, idx) => {
              const datePart =
                referenceDate && item.localDate === referenceDate
                  ? 'Hôm nay'
                  : formatDayMonth(item.localDate);
              return (
                <div
                  key={`${item.transactionAt}-${idx}`}
                  className="py-2.5 first:pt-0.5 last:pb-0.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0">
                      <IconQr20 size={18} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-label font-semibold text-text truncate">
                        {item.channelLabel}
                      </span>
                      <span className="text-caption text-text-muted tabular">
                        {item.localTime} · {datePart}
                      </span>
                    </div>
                  </div>
                  <span className="text-label font-bold text-success tabular shrink-0">
                    +{formatCurrency(item.amount)}
                  </span>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="w-full py-1.5 rounded-full border border-border bg-bg text-brand text-caption font-semibold flex items-center justify-center gap-1 cursor-pointer hover:bg-brand-soft/60 transition-colors"
            >
              <span>{expanded ? 'Thu gọn' : 'Xem thêm'}</span>
              {expanded ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </>
      )}
    </article>
  );
}

export default RecentActivityCard;
