import { lazy, Suspense } from 'react';
import { SectionCard, SectionHeader } from '@/patterns';
import { Chip, EmptyState, ErrorState, Money, Skeleton } from '@/ui';
import { formatDate, formatNumber, formatPercent } from '@/lib/format';
import type { ToolOutput } from '@/contracts';
import { useForecast, type UseForecastOptions } from '../hooks/useForecast';
import { DetailLink } from './DetailLink';
import { WhyDisclosure } from './WhyDisclosure';

// Recharts chỉ tải khi cần vẽ biểu đồ.
const ForecastAreaChart = lazy(() => import('./ForecastAreaChart'));

type Data = ToolOutput<'forecast'>;

export interface ForecastChartProps {
  data: Data;
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

const TREND = {
  increasing: { label: 'Xu hướng tăng', variant: 'success' },
  stable: { label: 'Ổn định', variant: 'neutral' },
  decreasing: { label: 'Xu hướng giảm', variant: 'danger' },
} as const;

function Legend({ confidence }: { confidence: number }) {
  return (
    <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
      <li className="flex items-center gap-1.5">
        <span className="w-4 h-0.5 bg-text rounded-full" /> Thực tế
      </li>
      <li className="flex items-center gap-1.5">
        <span className="w-4 border-t-2 border-dashed border-brand" /> Dự báo
      </li>
      <li className="flex items-center gap-1.5">
        <span className="w-4 h-2.5 rounded-xs bg-brand/20" /> Khoảng tin cậy {formatPercent(confidence * 100)}
      </li>
    </ul>
  );
}

export function ForecastChart({ data, compact = false, onNavigate }: ForecastChartProps) {
  const next = data.points.find((p) => p.actual == null);
  const isMoney = data.unit === 'VND';
  const title = data.metric === 'orders' ? 'Dự báo số đơn' : 'Dự báo doanh thu';
  const trend = data.trend ? TREND[data.trend] : null;

  if (data.points.length === 0) return <ForecastChartEmpty />;

  return (
    <SectionCard aria-label={title}>
      <SectionHeader
        title={title}
        subtitle={compact ? undefined : `${formatNumber(data.points.length)} ngày gần nhất và sắp tới`}
        showChevron={false}
        action={trend && !compact ? <Chip variant={trend.variant} className="h-6 px-2.5 text-caption">{trend.label}</Chip> : 'none'}
      />

      {trend && compact && (
        <Chip variant={trend.variant} className="mt-2 h-6 px-2.5 text-caption">
          {trend.label}
        </Chip>
      )}

      {next && (
        <div className="mt-3">
          <p className="text-caption text-text-muted">Dự kiến {formatDate(next.date)}</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            {isMoney ? (
              <Money value={next.predicted} size={compact ? 'heading' : 'display'} />
            ) : (
              <span className="text-display font-bold tabular-nums">{formatNumber(next.predicted)}</span>
            )}
          </div>
          <p className="text-caption text-text-muted mt-0.5">
            Khoảng {isMoney ? <Money value={next.lowerBound} size="caption" compact /> : formatNumber(next.lowerBound)} –{' '}
            {isMoney ? <Money value={next.upperBound} size="caption" compact /> : formatNumber(next.upperBound)} (độ tin cậy{' '}
            {formatPercent(data.confidenceLevel * 100)})
          </p>
        </div>
      )}

      <div className="mt-3">
        <Suspense fallback={<Skeleton height={compact ? 150 : 220} />}>
          <ForecastAreaChart data={data} height={compact ? 150 : 220} />
        </Suspense>
        <Legend confidence={data.confidenceLevel} />
      </div>

      {!compact && data.summary && (
        <p className="mt-3 text-body text-text leading-relaxed">{data.summary}</p>
      )}

      {!compact && (
        <WhyDisclosure
          className="mt-2"
          reasons={[
            `Dải khoảng thể hiện mức tin cậy ${formatPercent(data.confidenceLevel * 100)}: giá trị thực tế có khả năng rơi vào dải này.`,
            ...(data.summary ? [data.summary] : []),
          ]}
          tools={['forecast', 'get_kpis']}
        />
      )}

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

export function ForecastChartSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải dự báo">
      <Skeleton variant="text" width="45%" height={22} />
      <Skeleton variant="text" width="30%" className="mt-3" />
      <Skeleton width="60%" height={34} className="mt-2" />
      <Skeleton height={220} className="mt-4" />
    </SectionCard>
  );
}

export function ForecastChartEmpty() {
  return (
    <SectionCard>
      <EmptyState
        title="Chưa đủ dữ liệu để dự báo"
        description="Cần thêm vài ngày bán hàng để mô hình dự báo doanh thu."
      />
    </SectionCard>
  );
}

export function ForecastChartError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không tải được dự báo" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface ForecastChartContainerProps extends UseForecastOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

export function ForecastChartContainer({ compact, onNavigate, ...options }: ForecastChartContainerProps) {
  const q = useForecast(options);
  if (q.isPending) return <ForecastChartSkeleton />;
  if (q.isError) return <ForecastChartError onRetry={() => void q.refetch()} />;
  return <ForecastChart data={q.data} compact={compact} onNavigate={onNavigate} />;
}
