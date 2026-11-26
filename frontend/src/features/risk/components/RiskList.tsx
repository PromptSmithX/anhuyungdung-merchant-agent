import { SectionCard, SectionHeader } from '@/patterns';
import { Avatar, Chip, Divider, EmptyState, ErrorState, Money, ProgressBar, Skeleton } from '@/ui';
import { formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ToolOutput } from '@/contracts';
import { useCustomersAtRisk, type UseCustomersAtRiskOptions } from '../hooks/useCustomersAtRisk';
import { DetailLink } from './DetailLink';

type Data = ToolOutput<'customers_at_risk'>;
type Customer = Data['customers'][number];

export interface RiskListProps {
  data: Data;
  compact?: boolean;
  onNavigate?: (to: string) => void;
  recommendationLink?: string;
  recommendationLabel?: string;
}

const LEVEL: Record<Customer['riskLevel'], { label: string; chip: 'danger' | 'warning' | 'neutral' }> = {
  critical: { label: 'Rất cao', chip: 'danger' },
  high: { label: 'Cao', chip: 'danger' },
  medium: { label: 'Trung bình', chip: 'warning' },
  low: { label: 'Thấp', chip: 'neutral' },
};

/** Màu thanh theo P(alive): thấp = danger, trung bình = warning, cao = success. */
function aliveTone(p: number): { fill: string; text: string } {
  if (p < 0.35) return { fill: '[&>div]:bg-danger', text: 'text-danger' };
  if (p < 0.65) return { fill: '[&>div]:bg-warning', text: 'text-warning' };
  return { fill: '[&>div]:bg-success', text: 'text-success' };
}

function RiskRow({ c, compact }: { c: Customer; compact: boolean }) {
  const tone = aliveTone(c.pAlive);
  return (
    <div className="py-3">
      <div className="flex items-start gap-3">
        <Avatar name={c.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-body font-semibold text-text truncate">{c.name}</p>
            <Money value={c.totalSpent} size="body" compact className="font-bold shrink-0" />
          </div>
          <p className="text-caption text-text-muted mt-0.5">
            Mua lần cuối {formatNumber(c.lastOrderDaysAgo)} ngày trước · {formatNumber(c.ordersCount)} đơn
          </p>
          <div className="mt-2 flex items-center gap-2">
            <ProgressBar
              value={Math.round(c.pAlive * 100)}
              className={cn('h-1.5 flex-1', tone.fill)}
              aria-label={`Khả năng quay lại ${formatPercent(c.pAlive * 100)}`}
            />
            <span className={cn('text-caption font-semibold tabular-nums w-10 text-right', tone.text)}>
              {formatPercent(c.pAlive * 100)}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <Chip variant={LEVEL[c.riskLevel].chip} className="h-6 px-2.5 text-caption">
              Nguy cơ {LEVEL[c.riskLevel].label.toLowerCase()}
            </Chip>
          </div>
          {!compact && c.suggestedAction && (
            <p className="mt-2 rounded-md bg-brand-soft px-3 py-2 text-caption text-text">
              <span className="font-semibold text-brand">Gợi ý: </span>
              {c.suggestedAction}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function RiskList({
  data,
  compact = false,
  onNavigate,
  recommendationLink,
  recommendationLabel,
}: RiskListProps) {
  const customers = compact ? data.customers.slice(0, 3) : data.customers;
  return (
    <SectionCard aria-label="Khách sắp rời bỏ">
      <SectionHeader
        title="Khách sắp rời bỏ"
        subtitle={compact ? undefined : 'Xác suất khách còn quay lại mua'}
        showChevron={false}
        action={
          <Chip variant="danger" className="h-6 px-2.5 text-caption">
            {formatNumber(data.totalAtRisk)} khách
          </Chip>
        }
      />
      {!compact && data.totalAtRisk > 0 && (
        <div className="mt-2 p-3.5 rounded-lg bg-brand-soft border border-brand/20 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-brand">Đề xuất giữ chân khách</p>
            <p className="text-caption text-text-muted mt-0.5">
              Ưu đãi tặng voucher 15% cho {formatNumber(data.totalAtRisk)} khách VIP để kích hoạt quay lại
            </p>
          </div>
          <DetailLink
            to={recommendationLink ?? '/recommendations/rec-vip-winback'}
            onNavigate={onNavigate}
            className="shrink-0 text-brand font-bold text-body"
          >
            {recommendationLabel ?? 'Xem đề xuất'}
          </DetailLink>
        </div>
      )}
      {customers.length === 0 ? (
        <RiskListEmpty inline />
      ) : (
        <ul className="mt-1">
          {customers.map((c, i) => (
            <li key={c.id}>
              {i > 0 && <Divider />}
              <RiskRow c={c} compact={compact} />
            </li>
          ))}
        </ul>
      )}
      {compact && data.totalAtRisk > customers.length && (
        <div className="flex justify-end">
          <DetailLink to="/customers" onNavigate={onNavigate}>
            Xem tất cả {formatNumber(data.totalAtRisk)} khách
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function RiskListSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải khách sắp rời bỏ">
      <Skeleton variant="text" width="50%" height={22} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-4 flex gap-3">
          <Skeleton variant="circular" width={36} height={36} />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="85%" />
            <Skeleton height={6} className="rounded-full" />
          </div>
        </div>
      ))}
    </SectionCard>
  );
}

export function RiskListEmpty({ inline = false }: { inline?: boolean }) {
  const body = (
    <EmptyState
      title="Chưa có khách nào sắp rời bỏ"
      description="Khách quen của bạn đang quay lại đều đặn. Tuyệt vời!"
    />
  );
  return inline ? body : <SectionCard>{body}</SectionCard>;
}

export function RiskListError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không tải được danh sách khách" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface RiskListContainerProps extends UseCustomersAtRiskOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
  recommendationLink?: string;
  recommendationLabel?: string;
}

export function RiskListContainer({
  compact,
  onNavigate,
  recommendationLink,
  recommendationLabel,
  ...options
}: RiskListContainerProps) {
  const q = useCustomersAtRisk(options);
  if (q.isPending) return <RiskListSkeleton />;
  if (q.isError) return <RiskListError onRetry={() => void q.refetch()} />;
  if (q.data.customers.length === 0) return <RiskListEmpty />;
  return (
    <RiskList
      data={q.data}
      compact={compact}
      onNavigate={onNavigate}
      recommendationLink={recommendationLink}
      recommendationLabel={recommendationLabel}
    />
  );
}
