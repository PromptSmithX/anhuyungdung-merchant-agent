import type { PromoResultDTO, PromoView } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge, type BadgeProps } from '@/ui/Badge';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export interface PromoScenarioCardProps {
  result?: PromoResultDTO | null;
  view?: PromoView | null;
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
  A: { label: 'Tiền trung bình mỗi lần trả (A)', shortLabel: 'tiền trung bình mỗi lần trả' },
  b: {
    label: 'Tỷ lệ khách tự quay lại (không ưu đãi)',
    shortLabel: 'tỷ lệ khách tự quay lại (không ưu đãi)',
  },
  r: {
    label: 'Tỷ lệ khách quay lại khi có ưu đãi',
    shortLabel: 'tỷ lệ khách quay lại khi có ưu đãi',
  },
  d: { label: 'Mức giảm giá (d)', shortLabel: 'mức giảm giá' },
  m: { label: 'Tỷ lệ lãi trên giá bán (m)', shortLabel: 'tỷ lệ lãi trên giá bán' },
  F: { label: 'Chi phí cố định (F)', shortLabel: 'chi phí cố định' },
  H: { label: 'Thời gian thử nghiệm (H)', shortLabel: 'thời gian thử nghiệm' },
  q0: { label: 'Số lần trả trung bình/ngày (q0)', shortLabel: 'số lần trả trung bình/ngày' },
  q1: { label: 'Số lần trả kỳ vọng/ngày (q1)', shortLabel: 'số lần trả kỳ vọng/ngày' },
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
  unknown_missing_margin: { label: 'Thiếu tỷ lệ lãi', badge: 'warning' },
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

function PromoScenarioViewCard({
  view,
  title,
  className,
}: {
  view: PromoView;
  title: string;
  className?: string;
}) {
  const isPositiveDelta = view.deltaGrossProfitVnd >= 0;
  const deltaText =
    view.deltaGrossProfitVnd > 0
      ? `+${formatCurrency(view.deltaGrossProfitVnd)} lãi gộp`
      : `${formatCurrency(view.deltaGrossProfitVnd)} lãi gộp`;

  return (
    <section
      aria-label={title || view.headline}
      className={cn('w-full min-w-0 flex flex-col gap-3 text-text', className)}
    >
      {/* Card A: plan */}
      <article className={cn(SHELL, 'p-4 flex flex-col gap-2.5')}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-title font-bold text-text min-w-0 break-words">{view.headline}</h3>
          <span className="px-2.5 py-0.5 rounded-full bg-brand-soft text-brand text-caption font-semibold shrink-0">
            {view.badge}
          </span>
        </div>

        {view.planRows.length > 0 && (
          <div className="flex flex-col gap-1.5 text-label">
            {view.planRows.map((row, idx) => (
              <div key={`${row.label}-${idx}`} className="flex items-start justify-between gap-3">
                <span className="text-text-muted min-w-0 break-words">{row.label}</span>
                <span className="font-semibold text-text text-right min-w-0 break-words tabular-nums">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-border text-label text-text-muted leading-relaxed break-words">
          <span className="font-semibold text-text">Mục tiêu:</span> {view.goal}
        </div>
      </article>

      {/* Card B: before / after */}
      <article className={cn(SHELL, 'p-4 flex flex-col gap-3')}>
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-title font-bold text-text min-w-0 break-words">{view.periodLabel}</h4>
          <span
            className={cn(
              'inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-semibold tabular-nums shrink-0',
              isPositiveDelta ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
            )}
          >
            {deltaText}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-md bg-bg p-3 border border-border flex flex-col gap-0.5 min-w-0">
            <span className="text-caption text-text-muted break-words">{view.before.label}</span>
            <span className="text-subheading font-bold text-text tabular-nums break-words">
              {formatCurrency(view.before.amountVnd)}
            </span>
            <span className="text-caption text-text-muted tabular-nums break-words">
              {view.before.sub}
            </span>
          </div>

          <div className="rounded-md bg-success/10 p-3 border border-success/40 flex flex-col gap-0.5 min-w-0">
            <span className="text-caption text-text-muted break-words">{view.after.label}</span>
            <span className="text-subheading font-bold text-success tabular-nums break-words">
              {formatCurrency(view.after.amountVnd)}
            </span>
            <span className="text-caption font-semibold text-success tabular-nums break-words">
              {view.after.sub}
            </span>
          </div>
        </div>

        {view.detailRows.length > 0 && (
          <div className="flex flex-col gap-1.5 text-label border-t border-border pt-2.5 tabular-nums">
            {view.detailRows.map((row, idx) => (
              <div key={`${row.label}-${idx}`} className="flex items-start justify-between gap-3">
                <span className="text-text-muted min-w-0 break-words">{row.label}</span>
                <span className="font-semibold text-text text-right shrink-0">{row.value}</span>
              </div>
            ))}
          </div>
        )}
      </article>

      {/* Assumptions box */}
      <div className="rounded-md bg-bg border border-border p-3 flex flex-col gap-1.5">
        <span className="text-caption font-semibold text-text">Các giả định Moni đang sử dụng</span>
        {view.assumptionNotes.length > 0 && (
          <ul className="flex flex-col gap-0.5 text-caption text-text-muted tabular-nums list-disc pl-4">
            {view.assumptionNotes.slice(0, 3).map((note, idx) => (
              <li key={idx} className="break-words">
                {note}
              </li>
            ))}
          </ul>
        )}
        <p className="text-caption text-text-muted italic pt-0.5">
          Kết quả tính thử, không phải lợi nhuận thực tế hay dự báo chắc chắn.
        </p>
      </div>
    </section>
  );
}

export function PromoScenarioCard({
  result,
  view,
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

  if (view) {
    return <PromoScenarioViewCard view={view} title={title} className={className} />;
  }

  if (!result) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có kịch bản thử nghiệm"
          description="Chưa có thông số tính thử cho chương trình khuyến mãi này."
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
              <span className="text-caption text-text-muted">Tỷ lệ lãi tối thiểu (mMin)</span>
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
              <span className="text-caption text-text-muted">Số lần trả tối thiểu/ngày</span>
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
