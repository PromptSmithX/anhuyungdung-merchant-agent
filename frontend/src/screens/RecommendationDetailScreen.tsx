import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { StickyBottomAction } from '@/patterns/StickyBottomAction';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { Button } from '@/ui/Button';
import { Badge } from '@/ui/Badge';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';
import { formatNumber } from '@/lib/format';
import {
  RecommendationCard,
  PromoSimCard,
  EditDiscountSheet,
  ApproveConfirm,
  useDraftCampaign,
  usePromoSimulation,
  usePromoStore,
  useRecommendationState,
} from '@/features/promo';

export interface RecommendationDetailScreenProps {
  storeId?: string;
  storeName?: string;
}

export function RecommendationDetailScreen({
  storeId = 'tiem-banh-an-nhien',
  storeName = 'Tiệm Bánh An Nhiên',
}: RecommendationDetailScreenProps) {
  const { id = 'rec-vip-winback' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const state = useRecommendationState(id);
  const setStatus = usePromoStore((s) => s.setStatus);
  const setDiscount = usePromoStore((s) => s.setDiscount);

  // Mở sheet qua query param (?sheet=edit hoặc ?sheet=confirm) để kiểm thử chụp ảnh
  const sheetParam = searchParams.get('sheet');
  const [editOpen, setEditOpen] = useState(sheetParam === 'edit');
  const [confirmOpen, setConfirmOpen] = useState(sheetParam === 'confirm');
  const [showToast, setShowToast] = useState(false);

  // Hỗ trợ tham số ?approved=1 để xem/chụp ảnh trạng thái sau duyệt
  useEffect(() => {
    if (searchParams.get('approved') === '1') {
      setStatus(id, 'approved');
    }
  }, [id, searchParams, setStatus]);

  const query = useDraftCampaign(storeId, id);
  const data = query.data;

  const currentDiscount = state.discountPct ?? (data?.discountPct ?? 15);
  const isDiscountEdited = Boolean(data && currentDiscount !== data.discountPct);
  const simQuery = usePromoSimulation(storeId, currentDiscount, { enabled: isDiscountEdited });
  const simulation = isDiscountEdited ? simQuery.data : data?.simulation;

  const handleApproveSuccess = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const bottomBar = (
    <>
      {data && state.status === 'draft' && (
        <StickyBottomAction>
          <div className="flex items-center gap-2.5 w-full">
            <Button
              variant="ghost"
              shape="pill"
              onClick={() => setStatus(id, 'dismissed')}
              className="px-4 text-text-muted hover:text-danger"
            >
              Bỏ
            </Button>
            <Button
              variant="outline-brand"
              shape="pill"
              onClick={() => setEditOpen(true)}
              className="flex-1 font-semibold"
            >
              Sửa %
            </Button>
            <Button
              variant="primary"
              shape="pill"
              size="lg"
              onClick={() => setConfirmOpen(true)}
              className="flex-2 font-bold shadow-card h-12 text-body"
            >
              Duyệt
            </Button>
          </div>
        </StickyBottomAction>
      )}

      {/* StickyBottomAction sau khi đã duyệt */}
      {data && state.status === 'approved' && (
        <StickyBottomAction>
          <div className="flex flex-col gap-2 w-full">
            <Button
              variant="primary"
              shape="pill"
              size="lg"
              onClick={() => navigate('/campaigns/cmp-2026-10')}
              className="w-full font-bold shadow-card h-12"
            >
              Xem kết quả chiến dịch trước
            </Button>
            <Button
              variant="outline-brand"
              shape="pill"
              onClick={() =>
                navigate(
                  `/chat?q=${encodeURIComponent(
                    `Chiến dịch ${data.title} vừa duyệt thì khi nào bắt đầu đo lường hiệu quả?`
                  )}`
                )
              }
              className="w-full font-semibold"
            >
              Hỏi trợ lý về chiến dịch
            </Button>
          </div>
        </StickyBottomAction>
      )}

    </>
  );

  return (
    <MobileFrame
      contentClassName="p-0 overflow-hidden flex flex-col bg-bg"
      bottomBar={bottomBar}
    >
      {/* 1. Header chuẩn MoMo (sub variant) */}
      <AppHeader
        variant="sub"
        title="Đề xuất từ Trợ lý AI"
        subtitle={storeName}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
      />

      {/* 2. Dải định danh Dữ liệu mô phỏng */}
      <div className="px-4 py-1.5 flex items-center justify-between bg-bg-brand-tint/70 border-b border-border/40 shrink-0">
        <span className="text-caption text-text-muted truncate">
          {state.status === 'approved'
            ? 'Đề xuất ngày 24/11 · Đã duyệt'
            : state.status === 'dismissed'
            ? 'Đề xuất ngày 24/11 · Đã bỏ'
            : 'Đề xuất ngày 24/11 · Chờ bạn duyệt'}
        </span>
        <SimulatedDataBadge label="Dữ liệu mô phỏng" />
      </div>

      {/* 3. Toast thông báo nếu có */}
      {showToast && (
        <div className="mx-4 mt-3 p-3 bg-surface border border-success/40 text-text rounded-md shadow-card flex items-center gap-2.5 transition-all">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
          <span className="text-body font-medium flex-1">
            Đã duyệt chiến dịch thành công! Trợ lý sẽ theo dõi hiệu quả.
          </span>
          <Badge variant="success">Đã duyệt</Badge>
        </div>
      )}

      {/* 4. Nội dung cuộn chính */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Banner trạng thái thành công sau duyệt */}
        {state.status === 'approved' && (
          <div className="rounded-lg border border-success/40 bg-success/10 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <span className="font-bold text-text text-body">
                  Chiến dịch đã được duyệt thành công
                </span>
              </div>
              <Badge variant="success">Đã duyệt</Badge>
            </div>
            <p className="text-caption text-text-muted">
              Đã lên lịch gửi voucher tới {formatNumber(data?.targetCount ?? 12)} khách VIP. Bạn có thể xem kết quả chiến dịch tương tự đã chạy trước đây.
            </p>
          </div>
        )}

        {/* Banner trạng thái đã bỏ qua */}
        {state.status === 'dismissed' && (
          <div className="rounded-lg border border-border bg-surface p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-text text-body">Đề xuất đã bị bỏ qua</p>
              <p className="text-caption text-text-muted">Bạn có thể khôi phục lại bất kỳ lúc nào.</p>
            </div>
            <Button
              variant="outline-brand"
              size="sm"
              shape="pill"
              onClick={() => setStatus(id, 'draft')}
              className="gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục
            </Button>
          </div>
        )}

        {/* Trạng thái tải dữ liệu */}
        {query.isLoading && (
          <div className="flex flex-col gap-4" aria-busy="true">
            <Skeleton height={260} className="rounded-lg" />
            <Skeleton height={200} className="rounded-lg" />
          </div>
        )}

        {/* Trạng thái lỗi */}
        {query.isError && (
          <div className="bg-surface rounded-lg p-4 border border-border">
            <ErrorState
              title="Không tải được chi tiết đề xuất"
              message="Đã có lỗi xảy ra khi lấy thông tin đề xuất chiến dịch."
              onRetry={() => void query.refetch()}
            />
          </div>
        )}

        {/* Hiển thị chi tiết khi có dữ liệu */}
        {data && (
          <>
            {/* RecommendationCard đầy đủ (kèm Vì sao?, ẩn nút trong card để dùng StickyBottomAction) */}
            <RecommendationCard
              data={data}
              simulation={simulation}
              discountPct={currentDiscount}
              status={state.status}
              compact={false}
              hideActions={true}
              onApprove={() => setConfirmOpen(true)}
              onEdit={() => setEditOpen(true)}
              onDismiss={() => setStatus(id, 'dismissed')}
            />

            {/* PromoSimCard đầy đủ */}
            {simulation && (
              <PromoSimCard
                data={simulation}
                loading={isDiscountEdited && simQuery.isLoading}
                error={isDiscountEdited && simQuery.isError ? (simQuery.error as Error) : null}
                onRetry={() => void simQuery.refetch()}
                compact={false}
              />
            )}
          </>
        )}
      </div>

      {/* 6. Sheets tương tác: Sửa % giảm & Xác nhận duyệt */}
      {data && (
        <>
          <EditDiscountSheet
            open={editOpen}
            onOpenChange={setEditOpen}
            storeId={storeId}
            value={currentDiscount}
            onSave={(next) => {
              setDiscount(id, next);
              setEditOpen(false);
            }}
          />

          <ApproveConfirm
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            storeId={storeId}
            draft={data}
            discountPct={currentDiscount}
            simulation={simulation}
            onApproved={handleApproveSuccess}
          />
        </>
      )}
    </MobileFrame>
  );
}

export default RecommendationDetailScreen;
