import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SectionCard, SectionHeader } from '@/patterns';
import { Chip, Delta, Divider, EmptyState, ErrorState, Money, Skeleton } from '@/ui';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ToolOutput } from '@/contracts';
import { useAnomalies, type UseAnomaliesOptions } from '../hooks/useAnomalies';
import { DetailLink } from './DetailLink';
import { WhyDisclosure } from './WhyDisclosure';

type Data = ToolOutput<'detect_anomaly'>;
type Anomaly = Data['anomalies'][number];

export interface AnomalyAlertProps {
  data: Data;
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

const SEVERITY: Record<Anomaly['severity'], { label: string; chip: 'warning' | 'danger' | 'neutral'; wrap: string }> = {
  low: { label: 'Mức nhẹ', chip: 'neutral', wrap: 'bg-border/60 text-text-muted' },
  medium: { label: 'Mức trung bình', chip: 'warning', wrap: 'bg-warning/10 text-warning' },
  high: { label: 'Mức cao', chip: 'danger', wrap: 'bg-danger/10 text-danger' },
  critical: { label: 'Nghiêm trọng', chip: 'danger', wrap: 'bg-danger/10 text-danger' },
};

/** Thanh so sánh: dải kỳ vọng (nền) và vị trí thực tế (chấm). */
function RangeBar({ a }: { a: Anomaly }) {
  const lo = Math.min(a.expectedRange.min, a.actualValue);
  const hi = Math.max(a.expectedRange.max, a.actualValue);
  const span = hi - lo || 1;
  const pct = (v: number) => `${((v - lo) / span) * 100}%`;
  const inside = a.actualValue >= a.expectedRange.min && a.actualValue <= a.expectedRange.max;
  return (
    <div className="relative mt-3 h-2 rounded-full bg-border" role="img" aria-label="So sánh thực tế với khoảng kỳ vọng">
      <div
        className="absolute top-0 h-full rounded-full bg-success/40"
        style={{ left: pct(a.expectedRange.min), width: `${((a.expectedRange.max - a.expectedRange.min) / span) * 100}%` }}
      />
      <div
        className={cn(
          'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full ring-2 ring-surface shadow-card',
          inside ? 'bg-success' : 'bg-danger'
        )}
        style={{ left: pct(a.actualValue) }}
      />
    </div>
  );
}

function AnomalyItem({ a, compact }: { a: Anomaly; compact: boolean }) {
  const sev = SEVERITY[a.severity];
  return (
    <div className="py-3">
      <div className="flex items-start gap-3">
        <span className={cn('w-9 h-9 rounded-full flex items-center justify-center shrink-0', sev.wrap)}>
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Chip variant={sev.chip} className="h-6 px-2.5 text-caption">
              {sev.label}
            </Chip>
            <span className="text-caption text-text-muted">{formatDateTime(a.timestamp)}</span>
          </div>
          <p className="mt-1.5 text-body font-semibold text-text leading-snug">{a.description}</p>
        </div>
      </div>

      <div className="mt-3 rounded-md bg-bg px-3 py-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-caption text-text-muted">Thực tế</p>
            <Money value={a.actualValue} size="title" compact className="font-bold" />
          </div>
          <Delta value={a.deviationPct} includeSign className="text-title" />
          <div className="text-right">
            <p className="text-caption text-text-muted">Kỳ vọng</p>
            <p className="text-body font-semibold text-text tabular-nums">
              <Money value={a.expectedRange.min} size="caption" compact className="font-semibold" /> –{' '}
              <Money value={a.expectedRange.max} size="caption" compact className="font-semibold" />
            </p>
          </div>
        </div>
        <RangeBar a={a} />
      </div>

      {!compact && (
        <WhyDisclosure
          className="mt-2"
          reasons={a.possibleCauses && a.possibleCauses.length > 0 ? a.possibleCauses : [a.description]}
          tools={['detect_anomaly']}
        />
      )}
    </div>
  );
}

export function AnomalyAlert({ data, compact = false, onNavigate }: AnomalyAlertProps) {
  if (!data.hasAnomaly || data.anomalies.length === 0) {
    return (
      <SectionCard aria-label="Phát hiện bất thường">
        <div className="flex items-center gap-3 py-1">
          <span className="w-9 h-9 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-body font-semibold text-text">Mọi chỉ số đang ổn định</p>
            <p className="text-caption text-text-muted">Không phát hiện bất thường trong kỳ vừa qua.</p>
          </div>
        </div>
      </SectionCard>
    );
  }
  const items = compact ? data.anomalies.slice(0, 1) : data.anomalies;
  return (
    <SectionCard aria-label="Cảnh báo bất thường">
      <SectionHeader title="Cảnh báo bất thường" showChevron={false} />
      {items.map((a, i) => (
        <div key={a.id}>
          {i > 0 && <Divider />}
          <AnomalyItem a={a} compact={compact} />
        </div>
      ))}
      {compact && (
        <div className="flex justify-end">
          <DetailLink to="/insights" onNavigate={onNavigate}>
            Xem chi tiết
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function AnomalyAlertSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang kiểm tra bất thường">
      <Skeleton variant="text" width="50%" height={22} />
      <div className="mt-4 flex gap-3">
        <Skeleton variant="circular" width={36} height={36} />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton variant="text" width="35%" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="80%" />
        </div>
      </div>
      <Skeleton height={84} className="mt-3" />
    </SectionCard>
  );
}

export function AnomalyAlertEmpty() {
  return (
    <SectionCard>
      <EmptyState
        title="Không có bất thường"
        description="Doanh thu và số đơn đang nằm trong khoảng kỳ vọng."
      />
    </SectionCard>
  );
}

export function AnomalyAlertError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không kiểm tra được bất thường" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface AnomalyAlertContainerProps extends UseAnomaliesOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

export function AnomalyAlertContainer({ compact, onNavigate, ...options }: AnomalyAlertContainerProps) {
  const q = useAnomalies(options);
  if (q.isPending) return <AnomalyAlertSkeleton />;
  if (q.isError) return <AnomalyAlertError onRetry={() => void q.refetch()} />;
  return <AnomalyAlert data={q.data} compact={compact} onNavigate={onNavigate} />;
}
