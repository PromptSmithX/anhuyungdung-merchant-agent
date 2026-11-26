import { useState } from 'react';
import type { ToolOutput } from '@/contracts';
import { DEFAULT_STORE_ID } from '../meta';
import { usePromoSimulation } from '../hooks/usePromoSimulation';
import { useDraftCampaign } from '../hooks/useDraftCampaign';
import { usePromoStore, useRecommendationState } from '../store';
import { RecommendationCard } from './RecommendationCard';
import { PromoSimCard } from './PromoSimCard';
import { EditDiscountSheet } from './EditDiscountSheet';
import { ApproveConfirm } from './ApproveConfirm';

export interface RecommendationFlowProps {
  data: ToolOutput<'draft_campaign'>;
  storeId?: string;
  compact?: boolean;
  /** Màn chi tiết: hiện thêm PromoSimCard đầy đủ bên dưới */
  showSimulation?: boolean;
  hideActions?: boolean;
  onViewDetails?: () => void;
}

/** Nối RecommendationCard + sheet Sửa % + xác nhận Duyệt + store trạng thái. */
export function RecommendationFlow({
  data,
  storeId = DEFAULT_STORE_ID,
  compact = false,
  showSimulation = false,
  hideActions = false,
  onViewDetails,
}: RecommendationFlowProps) {
  const state = useRecommendationState(data.id);
  const setStatus = usePromoStore((s) => s.setStatus);
  const setDiscount = usePromoStore((s) => s.setDiscount);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const pct = state.discountPct ?? data.discountPct;
  const edited = pct !== data.discountPct;
  const simQuery = usePromoSimulation(storeId, pct, { enabled: edited });
  const simulation = edited ? simQuery.data : data.simulation;

  return (
    <div className="flex flex-col gap-4">
      <RecommendationCard
        data={data}
        simulation={simulation}
        discountPct={pct}
        status={state.status}
        compact={compact}
        hideActions={hideActions}
        onApprove={() => setConfirmOpen(true)}
        onEdit={() => setEditOpen(true)}
        onDismiss={() => setStatus(data.id, 'dismissed')}
        onViewDetails={onViewDetails}
      />

      {showSimulation && (
        <PromoSimCard
          data={simulation}
          loading={edited && simQuery.isLoading}
          error={edited && simQuery.isError ? (simQuery.error as Error) : null}
          onRetry={() => void simQuery.refetch()}
        />
      )}

      <EditDiscountSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        storeId={storeId}
        value={pct}
        onSave={(next) => setDiscount(data.id, next)}
      />
      <ApproveConfirm
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        storeId={storeId}
        draft={data}
        discountPct={pct}
        simulation={simulation}
      />
    </div>
  );
}

export interface RecommendationDetailProps {
  storeId?: string;
  campaignId?: string;
}

/** Màn chi tiết đề xuất: tự lấy dữ liệu qua hook, có đủ 3 trạng thái. */
export function RecommendationDetail({ storeId = DEFAULT_STORE_ID, campaignId }: RecommendationDetailProps) {
  const q = useDraftCampaign(storeId, campaignId);

  if (q.isLoading || q.isError || !q.data) {
    return (
      <RecommendationCard
        loading={q.isLoading}
        error={q.isError ? (q.error as Error) : null}
        onRetry={() => void q.refetch()}
      />
    );
  }
  return <RecommendationFlow data={q.data} storeId={storeId} showSimulation />;
}
