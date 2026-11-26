import { cn } from '@/lib/utils';
import { formatNumber, formatPercent } from '@/lib/format';
import type { ToolOutput } from '@/contracts';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Money } from '@/ui/Money';
import { Skeleton } from '@/ui/Skeleton';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { IconVoucherTicket } from '@/ui/icons';
import { Users, Send, CalendarClock } from 'lucide-react';
import { channelLabel, VERDICT_META } from '../meta';
import type { RecommendationStatus } from '../store';
import { WhyDisclosure } from './WhyDisclosure';

export interface RecommendationCardProps {
  data?: ToolOutput<'draft_campaign'>;
  /** Mô phỏng theo % đang chọn (khi đã Sửa % giảm); mặc định dùng data.simulation */
  simulation?: ToolOutput<'simulate_promo'>;
  /** % giảm đang chọn; mặc định data.discountPct */
  discountPct?: number;
  status?: RecommendationStatus;
  compact?: boolean;
  hideActions?: boolean;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onApprove?: () => void;
  onEdit?: () => void;
  onDismiss?: () => void;
  onViewDetails?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg border border-border/60 shadow-card text-text';

function StatusBadge({ status }: { status: RecommendationStatus }) {
  if (status === 'approved') return <Badge variant="success">Đã duyệt</Badge>;
  if (status === 'dismissed') return <Badge variant="neutral">Đã bỏ</Badge>;
  return <Badge variant="neutral">Chờ duyệt</Badge>;
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-8 h-8 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-caption text-text-muted">{label}</p>
        <p className="text-body font-semibold text-text leading-snug">{children}</p>
      </div>
    </div>
  );
}

/** Tool `draft_campaign`: đề xuất chiến dịch. Không tự đổi state: mọi hành động qua callback. */
export function RecommendationCard({
  data,
  simulation,
  discountPct,
  status = 'draft',
  compact = false,
  hideActions = false,
  loading = false,
  error = null,
  onRetry,
  onApprove,
  onEdit,
  onDismiss,
  onViewDetails,
  className,
}: RecommendationCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width="70%" height={22} />
        <Skeleton variant="text" width="45%" />
        {!compact && <Skeleton height={44} className="rounded-md" />}
        <Skeleton height={56} className="rounded-md" />
        <div className="flex gap-2">
          <Skeleton height={40} className="rounded-full flex-1" />
          <Skeleton height={40} className="rounded-full flex-1" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState
          title="Không tải được đề xuất"
          message="Chưa lấy được đề xuất chiến dịch. Bạn thử lại nhé."
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState title="Chưa có đề xuất" description="Agent chưa có đề xuất mới cho cửa hàng của bạn." />
      </div>
    );
  }

  const pct = discountPct ?? data.discountPct;
  const sim = simulation ?? data.simulation;
  const v = sim ? VERDICT_META[sim.verdict] : undefined;
  const isDraft = status === 'draft';

  const summary = sim && v && (
    <div className={cn('rounded-md px-3 py-2.5 flex items-center justify-between gap-3', v.tint)}>
      <div className="min-w-0">
        <p className="text-caption text-text-muted">Mô phỏng lợi nhuận ròng</p>
        <Money value={sim.netProfit} sign={v.sign} size={compact ? 'title' : 'heading'} className={v.text} />
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <Badge variant={v.badge}>{v.label}</Badge>
        {!compact && data.expectedRoiPct !== undefined && (
          <span className="text-caption text-text-muted tabular-nums">
            ROI {formatPercent(data.expectedRoiPct)}
          </span>
        )}
      </div>
    </div>
  );

  const actions = isDraft && !hideActions ? (
    <div className="flex items-center gap-2">
      <Button size={compact ? 'sm' : 'md'} shape="pill" className="flex-1" onClick={onApprove}>
        Duyệt
      </Button>
      <Button size={compact ? 'sm' : 'md'} shape="pill" variant="outline-brand" className="flex-1" onClick={onEdit}>
        Sửa
      </Button>
      <Button size={compact ? 'sm' : 'md'} shape="pill" variant="ghost" onClick={onDismiss}>
        Bỏ
      </Button>
    </div>
  ) : null;

  if (compact) {
    return (
      <div className={cn(SHELL, 'p-3.5 flex flex-col gap-2.5', className)}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-title font-bold leading-snug">{data.title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="text-caption text-text-muted">
          {data.targetSegment} · giảm {formatPercent(pct)} · {formatNumber(data.validDays)} ngày
        </p>
        {summary}
        {actions}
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

  const reasons = [
    ...(sim?.assumptions ?? []),
    ...(data.expectedRoiPct !== undefined ? [`ROI dự kiến ${formatPercent(data.expectedRoiPct)} trên chi phí ưu đãi`] : []),
  ];

  return (
    <div className={cn(SHELL, 'p-4 flex flex-col gap-4', className)}>
      <div className="flex items-start gap-3">
        <IconVoucherTicket size={40} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-subheading font-bold tracking-tight leading-snug">{data.title}</h3>
          </div>
          <div className="mt-1">
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <InfoRow icon={<Users className="w-4 h-4" />} label="Nhóm khách mục tiêu">
          {data.targetSegment}
        </InfoRow>
        <InfoRow icon={<CalendarClock className="w-4 h-4" />} label="Ưu đãi">
          Giảm {formatPercent(pct)} · hiệu lực {formatNumber(data.validDays)} ngày
        </InfoRow>
        <InfoRow icon={<Send className="w-4 h-4" />} label="Kênh gửi">
          {channelLabel(data.channel)}
        </InfoRow>
      </div>

      <blockquote className="bg-bg rounded-md px-3 py-2.5 text-body text-text-muted leading-snug">
        {data.messageTemplate.split(formatPercent(data.discountPct)).join(formatPercent(pct))}
      </blockquote>

      {summary}

      <WhyDisclosure reasons={reasons} tools={['segment_customers', 'simulate_promo', 'draft_campaign']} />

      {actions}
    </div>
  );
}
