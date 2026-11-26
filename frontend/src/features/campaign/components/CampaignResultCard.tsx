import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCompactCurrency, formatDate, formatNumber, formatPercent } from '@/lib/format';
import { getToolDisplayName, type ToolOutput } from '@/contracts';
import { Badge } from '@/ui/Badge';
import { Delta } from '@/ui/Delta';
import { Money } from '@/ui/Money';
import { Skeleton } from '@/ui/Skeleton';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';

type Result = ToolOutput<'measure_campaign'>;
type Group = Result['treatmentGroup'];

export interface CampaignResultCardProps {
  data?: Result;
  compact?: boolean;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onViewDetails?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg border border-border/60 shadow-card text-text';

/** p < 0.05 coi là khác biệt có ý nghĩa thống kê. */
function significance(p?: number): { label: string; tone: string } | undefined {
  if (p === undefined) return undefined;
  return p < 0.05
    ? { label: `Khác biệt có ý nghĩa thống kê (p = ${formatNumber(p, 3)})`, tone: 'text-success' }
    : { label: `Chưa đủ chắc chắn (p = ${formatNumber(p, 3)})`, tone: 'text-warning' };
}

function GroupColumn({
  title,
  group,
  barClass,
  highlight,
}: {
  title: string;
  group: Group;
  barClass: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn('rounded-md p-3 flex flex-col gap-2.5 min-w-0', highlight ? 'bg-info/10' : 'bg-bg')}>
      <div>
        <p className="text-body font-semibold leading-tight">{title}</p>
        <p className="text-caption text-text-muted tabular-nums">{formatNumber(group.size)} khách</p>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-text-muted">Tỉ lệ quay lại</span>
        <span className="text-heading font-bold tabular-nums leading-none">
          {formatPercent(group.conversionRate * 100)}
        </span>
        <div className="w-full h-2 rounded-full bg-border overflow-hidden" aria-hidden>
          <div className={cn('h-full rounded-full', barClass)} style={{ width: `${Math.min(group.conversionRate, 1) * 100}%` }} />
        </div>
        <span className="text-caption text-text-muted tabular-nums">
          {formatNumber(group.converted)}/{formatNumber(group.size)} khách
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-caption text-text-muted">Doanh thu</span>
        <Money value={group.revenue} compact size="title" />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-caption text-text-muted">Giá trị đơn TB</span>
        <Money value={group.aov} compact size="body" />
      </div>
    </div>
  );
}

/** Tool `measure_campaign`: nhóm nhận ưu đãi vs nhóm đối chứng, mức tăng (uplift) và kết luận. */
export function CampaignResultCard({
  data,
  compact = false,
  loading = false,
  error = null,
  onRetry,
  onViewDetails,
  className,
}: CampaignResultCardProps) {
  const [whyOpen, setWhyOpen] = useState(false);

  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width="65%" height={22} />
        <Skeleton variant="text" width="40%" />
        <Skeleton height={compact ? 56 : 88} className="rounded-md" />
        {!compact && (
          <div className="grid grid-cols-2 gap-2">
            <Skeleton height={190} className="rounded-md" />
            <Skeleton height={190} className="rounded-md" />
          </div>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState
          title="Không tải được kết quả"
          message="Chưa lấy được kết quả đo lường chiến dịch. Bạn thử lại nhé."
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có kết quả chiến dịch"
          description="Kết quả sẽ hiện khi chiến dịch kết thúc và có nhóm đối chứng."
        />
      </div>
    );
  }

  const { uplift, treatmentGroup: t, controlGroup: c } = data;
  const sig = significance(uplift.pValue);
  const period = `${formatDate(data.period.from)} – ${formatDate(data.period.to)}`;
  const conclusion = `Nhóm nhận ưu đãi quay lại ${formatPercent(t.conversionRate * 100)}, so với ${formatPercent(
    c.conversionRate * 100,
  )} ở nhóm đối chứng: tăng ${formatNumber(uplift.conversionRateDiffPct, 1)} điểm % quay lại nhờ chiến dịch.`;

  if (compact) {
    return (
      <div className={cn(SHELL, 'p-3.5 flex flex-col gap-2.5', className)}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-title font-bold leading-snug">{data.name}</h3>
          <Badge variant="success">ROI {formatPercent(data.roiPct, true)}</Badge>
        </div>
        <div className="rounded-md bg-success/10 px-3 py-2.5 flex items-center justify-between gap-2">
          <span className="text-caption text-text-muted">Quay lại so với đối chứng</span>
          <Delta value={uplift.conversionRateDiffPct} includeSign className="text-title" />
        </div>
        <p className="text-caption text-text-muted tabular-nums">
          Nhận ưu đãi {formatPercent(t.conversionRate * 100)} · đối chứng {formatPercent(c.conversionRate * 100)} · thêm{' '}
          {formatCompactCurrency(uplift.revenueIncremental)} doanh thu
        </p>
        {onViewDetails && (
          <button type="button" onClick={onViewDetails} className="self-start text-body font-semibold text-link cursor-pointer">
            Xem chi tiết
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn(SHELL, 'p-4 flex flex-col gap-4', className)}>
      <div>
        <h3 className="text-subheading font-bold tracking-tight leading-snug">{data.name}</h3>
        <p className="text-caption text-text-muted tabular-nums">{period}</p>
      </div>

      <div className="rounded-md bg-success/10 px-4 py-4 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-body text-text-muted">Mức tăng quay lại (điểm %)</span>
          <Delta value={uplift.conversionRateDiffPct} includeSign className="text-display leading-none" />
        </div>
        <div className="flex flex-col items-end gap-0.5 shrink-0">
          <span className="text-caption text-text-muted">Doanh thu tăng thêm</span>
          <Money value={uplift.revenueIncremental} sign colored size="subheading" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <GroupColumn title="Nhóm nhận ưu đãi" group={t} barClass="bg-info" highlight />
        <GroupColumn title="Nhóm đối chứng" group={c} barClass="bg-text-subtle" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5">
          <span className="text-caption text-text-muted">Chi phí ưu đãi</span>
          <Money value={data.cost} size="title" />
        </div>
        <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5">
          <span className="text-caption text-text-muted">ROI</span>
          <span className={cn('text-title font-semibold tabular-nums', data.roiPct >= 0 ? 'text-success' : 'text-danger')}>
            {formatPercent(data.roiPct, true)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <h4 className="text-title font-bold">Kết luận</h4>
        <p className="text-body text-text leading-snug">{conclusion}</p>
        {sig && <p className={cn('text-caption font-semibold', sig.tone)}>{sig.label}</p>}
      </div>

      <div className="border-t border-border/50 pt-3">
        <button
          type="button"
          aria-expanded={whyOpen}
          onClick={() => setWhyOpen((v) => !v)}
          className="w-full flex items-center justify-between min-h-9 cursor-pointer text-left"
        >
          <span className="text-body font-semibold text-link">Vì sao?</span>
          <ChevronDown className={cn('w-4 h-4 text-text-subtle transition-transform', whyOpen && 'rotate-180')} />
        </button>
        {whyOpen && (
          <div className="mt-2 flex flex-col gap-1.5 text-body text-text leading-snug">
            <p>
              Hai nhóm cùng quy mô ({formatNumber(t.size)} và {formatNumber(c.size)} khách), chỉ khác việc có nhận ưu đãi.
              Phần chênh lệch giữa hai nhóm mới là hiệu quả thật của chiến dịch.
            </p>
            <p className="text-caption text-text-muted">Nguồn: {getToolDisplayName('measure_campaign')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
