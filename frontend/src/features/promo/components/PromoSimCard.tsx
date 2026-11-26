import { cn } from '@/lib/utils';
import { formatNumber, formatPercent } from '@/lib/format';
import type { ToolOutput } from '@/contracts';
import { Badge } from '@/ui/Badge';
import { Money } from '@/ui/Money';
import { Skeleton } from '@/ui/Skeleton';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { VERDICT_META } from '../meta';
import { WhyDisclosure } from './WhyDisclosure';

export interface PromoSimCardProps {
  data?: ToolOutput<'simulate_promo'>;
  compact?: boolean;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onViewDetails?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg border border-border/60 shadow-card text-text';

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5 min-w-0">
      <span className="text-caption text-text-muted">{label}</span>
      <span className="text-title font-semibold text-text tabular-nums">{children}</span>
    </div>
  );
}

/** Tool `simulate_promo`: lời/lỗ của một mức giảm giá. Số liệu lấy từ fixture, không tính lại. */
export function PromoSimCard({
  data,
  compact = false,
  loading = false,
  error = null,
  onRetry,
  onViewDetails,
  className,
}: PromoSimCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width={140} height={20} />
          <Skeleton width={56} height={20} className="rounded-full" />
        </div>
        <Skeleton height={compact ? 64 : 96} className="rounded-md" />
        {!compact && (
          <>
            <Skeleton variant="text" height={8} />
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} height={56} className="rounded-md" />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState
          title="Không tải được mô phỏng"
          message="Chưa lấy được kết quả mô phỏng khuyến mãi. Bạn thử lại nhé."
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có mô phỏng"
          description="Chưa có kết quả mô phỏng cho mức giảm này."
        />
      </div>
    );
  }

  const v = VERDICT_META[data.verdict];
  const profit = (
    <Money
      value={data.netProfit}
      sign={v.sign}
      size={compact ? 'heading' : 'display'}
      className={v.text}
    />
  );

  if (compact) {
    return (
      <div className={cn(SHELL, 'p-3.5 flex flex-col gap-2.5', className)}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title font-bold">Mô phỏng giảm {formatPercent(data.discountPct)}</h3>
          <Badge variant={v.badge}>{v.label}</Badge>
        </div>
        <div className={cn('rounded-md px-3 py-2.5 flex items-baseline justify-between gap-2', v.tint)}>
          <span className="text-caption text-text-muted">Lợi nhuận ròng</span>
          {profit}
        </div>
        <p className="text-caption text-text-muted tabular-nums">
          {formatNumber(data.expectedRedemptions)} lượt dùng · +{formatNumber(data.expectedIncremental)} đơn thêm ·
          hoà vốn {formatPercent(data.breakEvenRatio * 100)}
        </p>
        {onViewDetails && (
          <button
            type="button"
            onClick={onViewDetails}
            className="self-start text-body font-semibold text-link cursor-pointer"
          >
            Xem chi tiết
          </button>
        )}
      </div>
    );
  }

  const ratioPct = Math.min(Math.max(data.breakEvenRatio, 0), 1) * 100;

  return (
    <div className={cn(SHELL, 'p-4 flex flex-col gap-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-subheading font-bold tracking-tight">
            Mô phỏng giảm {formatPercent(data.discountPct)}
          </h3>
          <p className="text-caption text-text-muted">Dự kiến cho đợt ưu đãi này</p>
        </div>
        <Badge variant={v.badge} className="h-6 px-3 text-body">
          {v.label}
        </Badge>
      </div>

      <div className={cn('rounded-md px-4 py-4 flex flex-col gap-1', v.tint)}>
        <span className="text-body text-text-muted">Lợi nhuận ròng dự kiến</span>
        {profit}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-body text-text">Tỉ lệ hoà vốn</span>
          <span className={cn('text-body font-semibold tabular-nums', v.text)}>
            {formatPercent(data.breakEvenRatio * 100)}
          </span>
        </div>
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ratioPct)}
          aria-label="Tỉ lệ hoà vốn"
          className="relative w-full h-2 rounded-full bg-border overflow-hidden"
        >
          <div className={cn('h-full rounded-full', v.bar)} style={{ width: `${ratioPct}%` }} />
        </div>
        <p className="text-caption text-text-muted">
          Giảm giá chiếm {formatPercent(data.breakEvenRatio * 100)} biên lợi nhuận; đạt 100% là hoà vốn.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Biên lợi nhuận">{formatPercent(data.marginPct)}</Stat>
        <Stat label="Giá trị đơn TB">
          <Money value={data.aov} size="title" />
        </Stat>
        <Stat label="Lượt dùng dự kiến">{formatNumber(data.expectedRedemptions)} lượt</Stat>
        <Stat label="Đơn tăng thêm">
          <span className="text-success">+{formatNumber(data.expectedIncremental)} đơn</span>
        </Stat>
      </div>

      <WhyDisclosure label="Căn cứ" reasons={data.assumptions} tools={['simulate_promo']} />
    </div>
  );
}
