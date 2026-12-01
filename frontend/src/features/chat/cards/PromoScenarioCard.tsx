import type { PromoResultDTO } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge, type BadgeProps } from '@/ui/Badge';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export interface PromoScenarioCardProps {
  result?: PromoResultDTO | null;
  title?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

type ParamKey = keyof PromoResultDTO['scenario']['params'];
type ScenarioParam = NonNullable<PromoResultDTO['scenario']['params'][ParamKey]>;
type SourceType = ScenarioParam['source'];

const PARAM_ORDER: readonly ParamKey[] = ['d', 'm', 'H', 'q0', 'A', 'N', 'b', 'r', 'F', 'q1'];

const PARAM_META: Record<ParamKey, { label: string; shortLabel: string }> = {
  N: { label: 'Khách mục tiêu (N)', shortLabel: 'khách mục tiêu' },
  A: { label: 'Giá trị TB/giao dịch (A)', shortLabel: 'giá trị TB/giao dịch' },
  b: { label: 'Tỉ lệ phản hồi (b)', shortLabel: 'tỉ lệ phản hồi' },
  r: { label: 'Tỉ lệ giữ chân nền (r)', shortLabel: 'tỉ lệ giữ chân nền' },
  d: { label: 'Mức giảm giá (d)', shortLabel: 'mức giảm giá' },
  m: { label: 'Biên lợi nhuận (m)', shortLabel: 'biên lợi nhuận' },
  F: { label: 'Chi phí cố định (F)', shortLabel: 'chi phí cố định' },
  H: { label: 'Thời gian thử nghiệm (H)', shortLabel: 'thời gian thử nghiệm' },
  q0: { label: 'Giao dịch TB/ngày (q0)', shortLabel: 'giao dịch TB/ngày' },
  q1: { label: 'Giao dịch kỳ vọng/ngày (q1)', shortLabel: 'giao dịch kỳ vọng' },
};

const SOURCE_META: Record<SourceType, { label: string; className: string }> = {
  observed: { label: 'Dữ liệu', className: 'bg-info/10 text-info border-info/30' },
  merchant_provided: {
    label: 'Anh/chị cung cấp',
    className: 'bg-brand-soft text-brand border-brand-border/40',
  },
  assumed: { label: 'Giả định', className: 'bg-warning/10 text-warning border-warning/30' },
  derived: { label: 'Tính toán', className: 'bg-bg text-text-muted border-border' },
};

const FEASIBILITY_META: Record<
  PromoResultDTO['feasibility'],
  { label: string; badge: NonNullable<BadgeProps['variant']> }
> = {
  profitable: { label: 'Có lãi', badge: 'success' },
  loss: { label: 'Lỗ', badge: 'danger' },
  break_even: { label: 'Hoà vốn', badge: 'warning' },
  unknown_missing_margin: { label: 'Thiếu biên lợi nhuận', badge: 'warning' },
  unknown_missing_volume: { label: 'Thiếu số lượt mua dự kiến', badge: 'warning' },
  not_feasible: { label: 'Không khả thi', badge: 'danger' },
};

function formatParamValue(param: ScenarioParam): string {
  if (param.value === null) return 'Chưa có';
  switch (param.unit) {
    case 'vnd':
      return formatCurrency(param.value);
    case 'rate':
      return formatPercent(param.value * 100);
    case 'days':
      return `${formatNumber(param.value)} ngày`;
    case 'customers':
      return `${formatNumber(param.value)} khách`;
    case 'count':
      return `${formatNumber(param.value, 1)} lượt/ngày`;
  }
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

export function PromoScenarioCard({
  result,
  title = 'Kế hoạch thử nghiệm',
  loading = false,
  error = null,
  onRetry,
  className,
}: PromoScenarioCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <div className="flex items-center justify-between gap-2">
          <Skeleton variant="text" width={140} height={18} />
          <Skeleton width={96} height={22} className="rounded-full" />
        </div>
        <Skeleton height={112} className="rounded-md" />
        <Skeleton variant="text" width={180} height={14} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được kịch bản" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!result) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có kịch bản thử nghiệm"
          description="Chưa có thông số mô phỏng cho chương trình khuyến mãi này."
        />
      </div>
    );
  }

  const modeLabel =
    result.scenario.mode === 'happy_hour' ? 'Happy Hour' : 'Giữ chân khách';
  const feasibilityMeta = FEASIBILITY_META[result.feasibility];
  const unresolvedSet = new Set(result.unresolvedParameters);

  const visibleParams = PARAM_ORDER.map((key) => ({
    key,
    param: result.scenario.params[key],
  })).filter(
    (entry): entry is { key: ParamKey; param: ScenarioParam } =>
      Boolean(entry.param && (entry.param.value !== null || unresolvedSet.has(entry.key)))
  );

  const { deltaVnd, mMin, kMin, q1Min } = result.outputs;
  const hasOutputs =
    deltaVnd !== null || mMin !== null || kMin !== null || q1Min !== null;

  return (
    <article
      aria-label={title}
      className={cn(SHELL, 'p-4 flex flex-col gap-3', className)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h3 className="text-body font-bold text-text">{title}</h3>
          <span className="text-caption font-medium text-brand">{modeLabel}</span>
        </div>
        <Badge variant={feasibilityMeta.badge}>{feasibilityMeta.label}</Badge>
      </div>

      {/* Key parameters table with source badges */}
      {visibleParams.length > 0 && (
        <div className="flex flex-col divide-y divide-border/60 border border-border/60 rounded-md overflow-hidden">
          {visibleParams.map(({ key, param }) => {
            const sourceMeta = SOURCE_META[param.source];
            return (
              <div
                key={key}
                className="px-3 py-2 flex items-center justify-between gap-2 bg-surface text-caption"
              >
                <div className="flex flex-col items-start gap-0.5 min-w-0">
                  <span className="text-text-muted">{PARAM_META[key].label}</span>
                  <span
                    className={cn(
                      'inline-flex items-center px-1.5 py-0.5 rounded-full border text-micro font-medium shrink-0',
                      sourceMeta.className
                    )}
                  >
                    {sourceMeta.label}
                  </span>
                </div>
                <span
                  className={cn(
                    'font-semibold tabular-nums shrink-0',
                    param.value === null ? 'text-text-muted' : 'text-text'
                  )}
                >
                  {formatParamValue(param)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Server-computed outputs (never computed client-side) */}
      {hasOutputs && (
        <div className="grid grid-cols-2 gap-2">
          {deltaVnd !== null && (
            <div className="bg-bg rounded-md px-3 py-2 flex flex-col gap-0.5">
              <span className="text-caption text-text-muted">Chênh lệch lợi nhuận</span>
              <span
                className={cn(
                  'text-body font-bold tabular-nums',
                  deltaVnd > 0 ? 'text-success' : deltaVnd < 0 ? 'text-danger' : 'text-text'
                )}
              >
                {deltaVnd > 0 ? `+${formatCurrency(deltaVnd)}` : formatCurrency(deltaVnd)}
              </span>
            </div>
          )}
          {mMin !== null && (
            <div className="bg-bg rounded-md px-3 py-2 flex flex-col gap-0.5">
              <span className="text-caption text-text-muted">Biên tối thiểu (mMin)</span>
              <span className="text-body font-bold text-text tabular-nums">
                {formatPercent(mMin * 100)}
              </span>
            </div>
          )}
          {kMin !== null && (
            <div className="bg-bg rounded-md px-3 py-2 flex flex-col gap-0.5">
              <span className="text-caption text-text-muted">Mức tăng tối thiểu</span>
              <span className="text-body font-bold text-text tabular-nums">
                {formatPercent(kMin * 100)}
              </span>
            </div>
          )}
          {q1Min !== null && (
            <div className="bg-bg rounded-md px-3 py-2 flex flex-col gap-0.5">
              <span className="text-caption text-text-muted">GD tối thiểu/ngày</span>
              <span className="text-body font-bold text-text tabular-nums">
                {formatNumber(q1Min, 1)} lượt
              </span>
            </div>
          )}
        </div>
      )}

      {/* Unresolved parameters */}
      {result.unresolvedParameters.length > 0 && (
        <div className="rounded-md bg-warning/10 border border-warning/30 px-3 py-2 text-caption text-text">
          <span className="font-semibold">Cần thêm: </span>
          <span>
            {result.unresolvedParameters.map((k) => PARAM_META[k].shortLabel).join(', ')}
          </span>
        </div>
      )}
    </article>
  );
}
