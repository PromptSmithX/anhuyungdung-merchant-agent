import type { UiCard } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { IconMoniSparkle } from '@/ui/icons';
import { Skeleton } from '@/ui/Skeleton';

export type AtRiskSummaryUiCard = Extract<UiCard, { kind: 'at_risk_summary' }>;

export interface AtRiskSummaryCardProps {
  card?: AtRiskSummaryUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

type ProfileBucket = NonNullable<AtRiskSummaryUiCard['profile']>['hourShare'][number];

function bucketShare(bucket: ProfileBucket, buckets: ProfileBucket[]): number {
  const total = buckets.reduce((sum, item) => sum + item.count, 0);
  return bucket.share ?? (total > 0 ? bucket.count / total : 0);
}

function largestBucket(buckets: ProfileBucket[]): ProfileBucket | null {
  return buckets.reduce<ProfileBucket | null>((top, bucket) => {
    const share = bucketShare(bucket, buckets);
    return share > (top ? bucketShare(top, buckets) : 0) ? bucket : top;
  }, null);
}

export function AtRiskSummaryCard({
  card,
  loading = false,
  error = null,
  onRetry,
  className,
}: AtRiskSummaryCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width={160} height={16} />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton height={56} className="rounded-md" />
          <Skeleton height={56} className="rounded-md" />
        </div>
        <Skeleton variant="text" height={24} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được nhóm khách hàng" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!card) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có dữ liệu khách hàng"
          description="Chưa ghi nhận nhóm người thanh toán cần quan tâm."
        />
      </div>
    );
  }

  const hasV2Fields =
    card.profile != null || card.cohortPaymentValue != null || card.windowDays != null;

  if (!hasV2Fields) {
    const coverageText =
      card.identificationCoverage !== null
        ? formatPercent(card.identificationCoverage * 100)
        : 'Chưa rõ';

    return (
      <article
        aria-label={card.title}
        className={cn(SHELL, 'p-4 flex flex-col gap-3', className)}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-body font-bold text-text">{card.title}</h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5 min-w-0">
            <span className="text-caption text-text-muted">Cần quan tâm / Đủ điều kiện</span>
            <span className="text-subheading font-bold text-text tabular-nums">
              {formatNumber(card.atRiskCount)} / {formatNumber(card.eligibleCount)}
            </span>
          </div>

          <div className="bg-bg rounded-md px-3 py-2.5 flex flex-col gap-0.5 min-w-0">
            <span className="text-caption text-text-muted">Độ phủ định danh</span>
            <span className="text-subheading font-bold text-text tabular-nums">{coverageText}</span>
          </div>
        </div>

        {card.referencePaymentValue !== null && (
          <div className="flex items-center justify-between gap-2 text-caption text-text-muted tabular-nums">
            <span>Giá trị thanh toán tham chiếu</span>
            <span className="font-semibold text-text">
              {formatCurrency(card.referencePaymentValue)}
            </span>
          </div>
        )}

        {card.aliases.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-caption text-text-muted">Nhóm đại diện (ẩn danh):</span>
            <div className="flex flex-wrap gap-1.5">
              {card.aliases.map((alias) => (
                <span
                  key={alias}
                  className="inline-flex items-center px-2.5 py-1 rounded-full bg-brand-soft border border-brand-border/40 text-caption font-medium text-brand"
                >
                  {alias}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="text-caption text-text-muted border-t border-border/60 pt-2 leading-relaxed">
          Lưu ý: Người thanh toán chưa chắc là người mua; nhóm này phản ánh khoảng cách từ lần
          thanh toán gần nhất dài hơn 2 lần chu kỳ trung vị.
        </p>
      </article>
    );
  }

  const profile = card.profile ?? null;
  const hourShare = profile?.hourShare ?? [];
  const valueBands = profile?.valueBands ?? [];
  const recencyBands = profile?.recencyBands ?? [];

  const topHourBucket = largestBucket(hourShare);
  const maxHourShare = topHourBucket ? bucketShare(topHourBucket, hourShare) : 0;
  const topValueBucket = largestBucket(valueBands);
  const topRecencyBucket = largestBucket(recencyBands);
  const maxRecencyCount = recencyBands.reduce((max, b) => Math.max(max, b.count), 0);

  const hasRecencyOrCoverage =
    recencyBands.length > 0 ||
    card.identificationCoverage !== null ||
    card.windowDays != null;

  const coverageFooterParts: string[] = [];
  if (card.identificationCoverage !== null) {
    coverageFooterParts.push(
      `${formatPercent(card.identificationCoverage * 100)} giao dịch có định danh`
    );
  }
  if (card.windowDays != null) {
    coverageFooterParts.push(`Cửa sổ ${formatNumber(card.windowDays)} ngày`);
  }

  return (
    <div className={cn('w-full flex flex-col gap-3', className)} aria-label={card.title}>
      {/* Portlet 01: 2x2 KPI stats */}
      <article className={cn(SHELL, 'p-4 flex flex-col gap-3')}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-body font-bold text-text">{card.title}</h3>
          {card.windowDays != null && (
            <span className="px-2.5 py-0.5 rounded-full bg-bg border border-border text-caption font-semibold text-text-muted tabular-nums shrink-0">
              {formatNumber(card.windowDays)} ngày
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-bg rounded-md p-2.5 flex flex-col gap-0.5 min-w-0">
            <span className="text-caption text-text-muted">Khách cần quan tâm</span>
            <span className="text-subheading font-bold text-text tabular-nums">
              {formatNumber(card.atRiskCount)}
            </span>
          </div>

          {card.cohortPaymentValue != null && (
            <div className="bg-brand-soft/60 rounded-md p-2.5 flex flex-col gap-0.5 min-w-0">
              <span className="text-caption text-text-muted">Tổng giá trị từng thanh toán</span>
              <span className="text-subheading font-bold text-brand tabular-nums">
                {formatCurrency(card.cohortPaymentValue)}
              </span>
            </div>
          )}

          {profile?.averagePaymentValue != null && (
            <div className="bg-bg rounded-md p-2.5 flex flex-col gap-0.5 min-w-0">
              <span className="text-caption text-text-muted">Trung bình mỗi giao dịch</span>
              <span className="text-subheading font-bold text-text tabular-nums">
                {formatCurrency(profile.averagePaymentValue)}
              </span>
            </div>
          )}

          {profile?.typicalCycleDays != null && (
            <div className="bg-bg rounded-md p-2.5 flex flex-col gap-0.5 min-w-0">
              <span className="text-caption text-text-muted">Chu kỳ giao dịch điển hình</span>
              <span className="text-subheading font-bold text-text tabular-nums">
                {formatNumber(profile.typicalCycleDays)} ngày
              </span>
            </div>
          )}
        </div>
      </article>

      {/* Portlet 02: Hour share bars */}
      {hourShare.length > 0 && (
        <article className={cn(SHELL, 'p-4 flex flex-col gap-3')}>
          <div className="flex flex-col gap-0.5">
            <h4 className="text-body font-bold text-text">Khung giờ khách thường giao dịch</h4>
            <span className="text-caption text-text-muted">
              Phân bố giao dịch trước đây của nhóm khách quen
            </span>
          </div>

          <div className="grid grid-flow-col auto-cols-fr gap-2 pt-2">
            {hourShare.map((bucket) => {
              const share = bucketShare(bucket, hourShare);
              const isPeak = bucket === topHourBucket;
              const heightPct =
                maxHourShare > 0 ? Math.max((share / maxHourShare) * 84, share > 0 ? 12 : 0) : 0;

              return (
                <div key={bucket.key} className="flex flex-col items-center min-w-0">
                  <div className="w-full h-28 px-1 pb-1.5 border-b border-border flex flex-col items-center justify-end gap-1">
                    <span
                      className={cn(
                        'text-caption font-semibold tabular-nums',
                        isPeak ? 'text-brand' : 'text-text-muted'
                      )}
                    >
                      {bucket.share !== null ? formatPercent(share * 100) : formatNumber(bucket.count)}
                    </span>
                    <div
                      className={cn(
                        'w-full rounded-t-xs',
                        isPeak ? 'bg-brand ring-2 ring-brand-soft' : 'bg-info/40'
                      )}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'pt-1.5 text-pill leading-tight text-center tabular-nums truncate max-w-full',
                      isPeak ? 'text-brand font-semibold' : 'text-text-muted'
                    )}
                  >
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>

          {topHourBucket && topHourBucket.share !== null && (
            <div className="rounded-md bg-brand-soft px-3 py-2 flex items-start gap-1.5">
              <span className="text-brand shrink-0 mt-0.5" aria-hidden="true">
                <IconMoniSparkle size={15} />
              </span>
              <p className="text-caption text-text tabular-nums leading-relaxed">
                {formatPercent(topHourBucket.share * 100)} giao dịch của nhóm khách này từng diễn ra
                vào khung giờ {topHourBucket.label}.
              </p>
            </div>
          )}
        </article>
      )}

      {/* Portlet 03: Value bands */}
      {valueBands.length > 0 && (
        <article className={cn(SHELL, 'p-4 flex flex-col gap-3')}>
          <div className="flex flex-col gap-0.5">
            <h4 className="text-body font-bold text-text">Khách thường thanh toán bao nhiêu?</h4>
            <span className="text-caption text-text-muted">Phân bố giá trị mỗi giao dịch</span>
          </div>

          <div className="flex flex-col gap-2.5 tabular-nums">
            {valueBands.map((band) => {
              const share = bucketShare(band, valueBands);
              const isTop = band === topValueBucket;
              const widthPct = Math.max(0, Math.min(100, Math.round(share * 100)));

              return (
                <div key={band.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-caption">
                    <span className={cn(isTop ? 'font-semibold text-text' : 'text-text-muted')}>
                      {band.label}
                    </span>
                    <span className={cn('font-semibold shrink-0', isTop ? 'text-brand' : 'text-text')}>
                      {band.share !== null ? formatPercent(share * 100) : formatNumber(band.count)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-bg overflow-hidden">
                    <div
                      className={cn('h-full rounded-full', isTop ? 'bg-brand' : 'bg-info/60')}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      )}

      {/* Portlet 04: Recency bands & coverage footer */}
      {hasRecencyOrCoverage && (
        <article className={cn(SHELL, 'p-4 flex flex-col gap-3')}>
          {recencyBands.length > 0 && (
            <>
              <h4 className="text-body font-bold text-text">Thời gian chưa ghi nhận giao dịch</h4>
              <div className="flex flex-col gap-2.5 tabular-nums">
                {recencyBands.map((band) => {
                  const pct =
                    band.share !== null
                      ? Math.max(0, Math.min(100, Math.round(band.share * 100)))
                      : maxRecencyCount > 0
                        ? Math.round((band.count / maxRecencyCount) * 100)
                        : 0;
                  const isHighlight = band === topRecencyBucket;

                  return (
                    <div key={band.key} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-caption">
                        <span className="text-text-muted">{band.label}</span>
                        <span
                          className={cn(
                            'font-semibold shrink-0',
                            isHighlight ? 'text-brand' : 'text-text'
                          )}
                        >
                          {formatNumber(band.count)} khách
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-bg overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            isHighlight ? 'bg-brand' : 'bg-info/60'
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {coverageFooterParts.length > 0 && (
            <div
              className={cn(
                'flex flex-col gap-1.5',
                recencyBands.length > 0 && 'border-t border-border pt-3'
              )}
            >
              {card.identificationCoverage !== null && (
                <div className="w-full h-2 rounded-full bg-bg overflow-hidden">
                  <div
                    className="h-full bg-info rounded-full"
                    style={{
                      width: `${Math.max(0, Math.min(100, Math.round(card.identificationCoverage * 100)))}%`,
                    }}
                  />
                </div>
              )}
              <span className="text-caption text-text-muted tabular-nums">
                {coverageFooterParts.join(' · ')}
              </span>
              <p className="text-caption text-text-muted italic leading-relaxed">
                Nhận diện dựa trên chu kỳ giao dịch trước đây, không đồng nghĩa khách hàng đã rời bỏ
                cửa hàng.
              </p>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
