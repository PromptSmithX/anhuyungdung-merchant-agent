import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { SectionCard } from '@/patterns';
import { Divider, EmptyState, ErrorState, IconSearchSparkle, Skeleton, Badge } from '@/ui';
import { formatDate, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ToolName, ToolOutput } from '@/contracts';
import { useMorningBrief, type UseMorningBriefOptions } from '../hooks/useMorningBrief';
import { DetailLink } from './DetailLink';
import { WhyDisclosure } from './WhyDisclosure';

type Data = ToolOutput<'morning_brief'>;
type Insight = Data['insights'][number];

export interface BriefCardProps {
  data: Data;
  compact?: boolean;
  /** Gọi khi bấm nút hành động của insight (mặc định: điều hướng bằng router nếu có). */
  onNavigate?: (target: string) => void;
  className?: string;
  recommendationStatus?: 'draft' | 'approved' | 'dismissed';
}

const SEVERITY = {
  info: { Icon: Info, wrap: 'bg-info/10 text-info' },
  warning: { Icon: AlertTriangle, wrap: 'bg-warning/10 text-warning' },
  danger: { Icon: AlertTriangle, wrap: 'bg-danger/10 text-danger' },
  success: { Icon: CheckCircle2, wrap: 'bg-success/10 text-success' },
} as const;

const TOOL_BY_TYPE: Record<string, ToolName> = {
  churn_risk: 'customers_at_risk',
  peak_hours: 'get_kpis',
  product_highlight: 'get_kpis',
};

function SeverityIcon({ severity = 'info' }: { severity?: Insight['severity'] }) {
  const { Icon, wrap } = SEVERITY[severity];
  return (
    <span className={cn('w-9 h-9 rounded-full flex items-center justify-center shrink-0', wrap)}>
      <Icon className="w-5 h-5" aria-hidden="true" />
    </span>
  );
}

function isFeatured(i: Insight): boolean {
  return Boolean(i.actionTarget?.startsWith('/recommendations/'));
}

function Why({ insight }: { insight: Insight }) {
  const tools: ToolName[] = [TOOL_BY_TYPE[insight.type ?? ''] ?? 'morning_brief', 'morning_brief'];
  return (
    <WhyDisclosure
      className="mt-1"
      reasons={[insight.description]}
      tools={Array.from(new Set(tools))}
    />
  );
}

function FeaturedInsight({
  insight,
  onNavigate,
  recommendationStatus = 'draft',
}: {
  insight: Insight;
  onNavigate?: (target: string) => void;
  recommendationStatus?: 'draft' | 'approved' | 'dismissed';
}) {
  const isApproved = recommendationStatus === 'approved';

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors',
        isApproved
          ? 'bg-success/5 border-success/30'
          : 'bg-brand-soft border-brand-border/60'
      )}
    >
      <div className="flex items-start gap-3">
        <SeverityIcon severity={isApproved ? 'success' : insight.severity} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-brand uppercase tracking-wide">
              Đề xuất cho bạn
            </p>
            {isApproved && <Badge variant="success">Đã duyệt</Badge>}
          </div>
          <h3 className="mt-0.5 text-title font-bold text-text">{insight.title}</h3>
          <p className="mt-1 text-caption text-text-muted leading-relaxed">
            {isApproved
              ? 'Chiến dịch đã được duyệt. Đang gửi voucher ưu đãi tới 12 khách VIP.'
              : insight.description}
          </p>
        </div>
      </div>
      {insight.actionTarget && (
        <ActionButton
          label={isApproved ? 'Xem kết quả' : (insight.actionLabel ?? 'Xem đề xuất')}
          target={isApproved ? '/campaigns/cmp-2026-10' : insight.actionTarget}
          onNavigate={onNavigate}
        />
      )}
      <Why insight={insight} />
    </div>
  );
}

function ActionButton({
  label,
  target,
  onNavigate,
}: {
  label: string;
  target: string;
  onNavigate?: (target: string) => void;
}) {
  // Bọc DetailLink chỉ để dùng điều hướng an toàn; hiển thị như nút pill hồng.
  return (
    <div className="mt-3">
      <DetailLinkButton label={label} target={target} onNavigate={onNavigate} />
    </div>
  );
}

function DetailLinkButton({
  label,
  target,
  onNavigate,
}: {
  label: string;
  target: string;
  onNavigate?: (target: string) => void;
}) {
  return (
    <DetailLink
      to={target}
      onNavigate={onNavigate}
      className="min-h-11 px-5 rounded-full bg-brand text-brand-fg shadow-card justify-center w-full"
    >
      {label}
    </DetailLink>
  );
}

function InsightRow({ insight, onNavigate }: { insight: Insight; onNavigate?: (t: string) => void }) {
  return (
    <div className="py-3 flex items-start gap-3">
      <SeverityIcon severity={insight.severity} />
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold text-text">{insight.title}</h3>
        <p className="mt-0.5 text-caption text-text-muted leading-relaxed">{insight.description}</p>
        <div className="flex items-center gap-3 flex-wrap">
          {insight.actionTarget && (
            <DetailLink to={insight.actionTarget} onNavigate={onNavigate} className="min-h-8 text-caption">
              {insight.actionLabel ?? 'Xem'}
            </DetailLink>
          )}
          <Why insight={insight} />
        </div>
      </div>
    </div>
  );
}

export function BriefCard({
  data,
  compact = false,
  onNavigate,
  className,
  recommendationStatus = 'draft',
}: BriefCardProps) {
  const featured = data.insights.find(isFeatured);
  const others = data.insights.filter((i) => i !== featured);
  const shownOthers = compact ? [] : others;
  const hiddenCount = compact ? others.length : 0;

  return (
    <SectionCard className={className} aria-label="Bản tin sáng">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="w-7 h-7 rounded-full bg-brand-soft flex items-center justify-center">
            <IconSearchSparkle size={18} />
          </span>
          <span className="text-caption font-semibold text-brand">Trợ lý AI</span>
        </div>
        <span className="text-caption text-text-muted">{formatDate(data.date)}</span>
      </div>

      <h2 className="mt-2 text-subheading font-bold text-text tracking-tight">Bản tin sáng</h2>

      {data.summary.length === 0 ? (
        <p className="mt-2 text-caption text-text-muted">Chưa có tóm tắt cho hôm nay.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {data.summary.map((line, i) => (
            <li key={line} className="flex items-start gap-2.5 text-body text-text leading-snug">
              <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-brand text-brand-fg text-xs font-bold flex items-center justify-center tabular-nums">
                {formatNumber(i + 1)}
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}

      {featured && (
        <div className="mt-4">
          <FeaturedInsight
            insight={featured}
            onNavigate={onNavigate}
            recommendationStatus={recommendationStatus}
          />
        </div>
      )}

      {shownOthers.length > 0 && (
        <div className="mt-3">
          <h3 className="flex items-center gap-1.5 text-subheading font-bold text-text tracking-tight">
            <Sparkles className="w-4 h-4 text-brand" aria-hidden="true" />
            Điểm đáng chú ý
          </h3>
          <div className="mt-1">
            {shownOthers.map((i, idx) => (
              <div key={i.id}>
                {idx > 0 && <Divider />}
                <InsightRow insight={i} onNavigate={onNavigate} />
              </div>
            ))}
          </div>
        </div>
      )}

      {compact && (
        <div className="mt-1 flex justify-end">
          <DetailLink to="/" onNavigate={onNavigate}>
            {hiddenCount > 0 ? `Xem thêm ${formatNumber(hiddenCount)} điểm khác` : 'Xem chi tiết'}
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function BriefCardSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải bản tin sáng">
      <div className="flex justify-between">
        <Skeleton width={90} height={24} className="rounded-full" />
        <Skeleton width={60} height={16} />
      </div>
      <Skeleton variant="text" width="45%" height={22} className="mt-3" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-3 flex gap-2.5">
          <Skeleton variant="circular" width={20} height={20} />
          <Skeleton variant="text" width={i === 1 ? '90%' : '75%'} />
        </div>
      ))}
      <Skeleton height={120} className="mt-4 rounded-lg" />
    </SectionCard>
  );
}

export function BriefCardEmpty() {
  return (
    <SectionCard>
      <EmptyState
        title="Chưa có bản tin hôm nay"
        description="Trợ lý sẽ tổng hợp tình hình kinh doanh ngay khi có đủ dữ liệu."
      />
    </SectionCard>
  );
}

export function BriefCardError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không tải được bản tin sáng" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface BriefCardContainerProps extends UseMorningBriefOptions {
  compact?: boolean;
  onNavigate?: (target: string) => void;
  recommendationStatus?: 'draft' | 'approved' | 'dismissed';
}

/** Tự lấy dữ liệu, xử lý loading / empty / error. Dùng trên trang chủ. */
export function BriefCardContainer({
  compact,
  onNavigate,
  recommendationStatus,
  ...options
}: BriefCardContainerProps) {
  const q = useMorningBrief(options);
  if (q.isPending) return <BriefCardSkeleton />;
  if (q.isError) return <BriefCardError onRetry={() => void q.refetch()} />;
  if (q.data.summary.length === 0 && q.data.insights.length === 0) return <BriefCardEmpty />;
  return (
    <BriefCard
      data={q.data}
      compact={compact}
      onNavigate={onNavigate}
      recommendationStatus={recommendationStatus}
    />
  );
}

