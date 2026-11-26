import { SectionCard, SectionHeader } from '@/patterns';
import { Chip, Divider, EmptyState, ErrorState, Money, Skeleton } from '@/ui';
import { formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ToolOutput } from '@/contracts';
import { useCustomerSegments, type UseCustomerSegmentsOptions } from '../hooks/useCustomerSegments';
import { DetailLink } from './DetailLink';

type Data = ToolOutput<'segment_customers'>;

export interface SegmentListProps {
  data: Data;
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

// Màu theo thứ tự nhóm (danh mục, không mang nghĩa tốt/xấu); nhóm nguy cơ luôn là danger.
const TONES = ['bg-brand', 'bg-link', 'bg-accent', 'bg-text-subtle'];
function toneOf(id: string, index: number): string {
  return id === 'at_risk' ? 'bg-danger' : TONES[index % TONES.length];
}

export function SegmentList({ data, compact = false, onNavigate }: SegmentListProps) {
  const segments = compact ? data.segments.slice(0, 3) : data.segments;

  return (
    <SectionCard aria-label="Nhóm khách hàng">
      <SectionHeader
        title="Nhóm khách hàng"
        subtitle={`${formatNumber(data.totalCustomers)} khách đã mua hàng`}
        showChevron={false}
      />

      {segments.length === 0 ? (
        <SegmentListEmpty inline />
      ) : (
        <>
          <div
            className="mt-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full"
            role="img"
            aria-label="Tỷ trọng doanh thu theo nhóm"
          >
            {data.segments.map((s, i) => (
              <div
                key={s.id}
                className={cn('h-full', toneOf(s.id, i))}
                style={{ width: `${s.revenueSharePct}%` }}
              />
            ))}
          </div>

          <ul className="mt-2">
            {segments.map((s) => {
              const i = data.segments.indexOf(s);
              return (
                <li key={s.id}>
                  {segments.indexOf(s) > 0 && <Divider />}
                  <div className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={cn('w-2.5 h-2.5 rounded-full shrink-0', toneOf(s.id, i))} />
                        <h3 className="text-title font-semibold text-text truncate">{s.name}</h3>
                      </div>
                      <Chip variant={s.id === 'at_risk' ? 'danger' : 'neutral'} className="h-6 px-2.5 text-caption">
                        {formatNumber(s.customerCount)} khách
                      </Chip>
                    </div>
                    {!compact && (
                      <p className="mt-1 text-caption text-text-muted leading-relaxed">{s.description}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-caption">
                      <span className="text-text-muted">
                        <strong className="text-text font-semibold tabular-nums">
                          {formatPercent(s.revenueSharePct)}
                        </strong>{' '}
                        doanh thu
                      </span>
                      <span className="text-text-muted">
                        Đơn TB <Money value={s.aov} size="caption" compact className="font-semibold" />
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {compact && data.segments.length > 0 && (
        <div className="flex justify-end">
          <DetailLink to="/customers" onNavigate={onNavigate}>
            Xem chi tiết
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function SegmentListSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải nhóm khách hàng">
      <Skeleton variant="text" width="50%" height={22} />
      <Skeleton height={10} className="mt-4 rounded-full" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-4 flex flex-col gap-2">
          <div className="flex justify-between">
            <Skeleton variant="text" width="40%" />
            <Skeleton variant="text" width="20%" />
          </div>
          <Skeleton variant="text" width="85%" />
        </div>
      ))}
    </SectionCard>
  );
}

export function SegmentListEmpty({ inline = false }: { inline?: boolean }) {
  const body = (
    <EmptyState
      title="Chưa có nhóm khách hàng"
      description="Cần thêm giao dịch để phân nhóm khách theo thói quen mua sắm."
    />
  );
  return inline ? body : <SectionCard>{body}</SectionCard>;
}

export function SegmentListError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không tải được nhóm khách hàng" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface SegmentListContainerProps extends UseCustomerSegmentsOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

export function SegmentListContainer({ compact, onNavigate, ...options }: SegmentListContainerProps) {
  const q = useCustomerSegments(options);
  if (q.isPending) return <SegmentListSkeleton />;
  if (q.isError) return <SegmentListError onRetry={() => void q.refetch()} />;
  if (q.data.segments.length === 0) return <SegmentListEmpty />;
  return <SegmentList data={q.data} compact={compact} onNavigate={onNavigate} />;
}
