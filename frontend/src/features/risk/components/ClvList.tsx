import { SectionCard, SectionHeader } from '@/patterns';
import { Avatar, Chip, Divider, EmptyState, ErrorState, Money, Skeleton } from '@/ui';
import { formatPercent } from '@/lib/format';
import type { ToolOutput } from '@/contracts';
import { useCustomerValue, type UseCustomerValueOptions } from '../hooks/useCustomerValue';
import { DetailLink } from './DetailLink';

type Data = ToolOutput<'customer_value'>;

export interface ClvListProps {
  data: Data;
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

function riskChip(pct: number): 'danger' | 'warning' | 'success' {
  return pct >= 60 ? 'danger' : pct >= 30 ? 'warning' : 'success';
}

export function ClvList({ data, compact = false, onNavigate }: ClvListProps) {
  const customers = compact ? data.customers.slice(0, 3) : data.customers;
  return (
    <SectionCard aria-label="Giá trị khách hàng">
      <SectionHeader
        title="Giá trị khách hàng"
        subtitle={compact ? undefined : 'Dự báo tổng chi tiêu trong vòng đời'}
        showChevron={false}
      />

      {data.distribution && !compact && (
        <div className="mt-3 flex gap-3">
          <div className="flex-1 rounded-md bg-bg px-3 py-3">
            <p className="text-caption text-text-muted">CLV trung bình</p>
            <Money value={data.distribution.averageClv} size="title" compact className="mt-1 font-bold" />
          </div>
          <div className="flex-1 rounded-md bg-bg px-3 py-3">
            <p className="text-caption text-text-muted">Top 10% khách đóng góp</p>
            <p className="mt-1 text-title font-bold text-text tabular-nums">
              {formatPercent(data.distribution.top10PctRevenueShare)}
            </p>
          </div>
        </div>
      )}

      {customers.length === 0 ? (
        <ClvListEmpty inline />
      ) : (
        <ul className="mt-2">
          {customers.map((c, i) => (
            <li key={c.id}>
              {i > 0 && <Divider />}
              <div className="py-3 flex items-center gap-3">
                <Avatar name={c.name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-body font-semibold text-text truncate">{c.name}</p>
                  <p className="text-caption text-text-muted truncate">
                    {c.segment}
                    {!compact && (
                      <>
                        {' '}· đã chi <Money value={c.historicalSpend} size="caption" compact />
                      </>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <Money value={c.clvPredicted} size="body" compact className="font-bold" />
                  <div className="mt-1">
                    <Chip variant={riskChip(c.churnRiskPct)} className="h-5 px-2 text-xs">
                      Rủi ro {formatPercent(c.churnRiskPct)}
                    </Chip>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {compact && (
        <div className="flex justify-end">
          <DetailLink to="/customers" onNavigate={onNavigate}>
            Xem chi tiết
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function ClvListSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải giá trị khách hàng">
      <Skeleton variant="text" width="55%" height={22} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="mt-4 flex items-center gap-3">
          <Skeleton variant="circular" width={36} height={36} />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton variant="text" width="55%" />
            <Skeleton variant="text" width="75%" />
          </div>
          <Skeleton width={60} height={32} />
        </div>
      ))}
    </SectionCard>
  );
}

export function ClvListEmpty({ inline = false }: { inline?: boolean }) {
  const body = (
    <EmptyState
      title="Chưa có dữ liệu giá trị khách"
      description="Cần thêm lịch sử mua hàng để ước tính giá trị vòng đời của từng khách."
    />
  );
  return inline ? body : <SectionCard>{body}</SectionCard>;
}

export function ClvListError({ onRetry }: { onRetry?: () => void }) {
  return (
    <SectionCard>
      <ErrorState title="Không tải được giá trị khách hàng" onRetry={onRetry} />
    </SectionCard>
  );
}

export interface ClvListContainerProps extends UseCustomerValueOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

export function ClvListContainer({ compact, onNavigate, ...options }: ClvListContainerProps) {
  const q = useCustomerValue(options);
  if (q.isPending) return <ClvListSkeleton />;
  if (q.isError) return <ClvListError onRetry={() => void q.refetch()} />;
  if (q.data.customers.length === 0) return <ClvListEmpty />;
  return <ClvList data={q.data} compact={compact} onNavigate={onNavigate} />;
}
