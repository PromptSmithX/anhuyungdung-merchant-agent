import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { StickyBottomAction } from '@/patterns/StickyBottomAction';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { Button } from '@/ui/Button';
import { CampaignResult } from '@/features/campaign';

export interface CampaignDetailScreenProps {
  storeId?: string;
  storeName?: string;
}

export function CampaignDetailScreen({
  storeId = 'tiem-banh-an-nhien',
  storeName = 'Tiệm Bánh An Nhiên',
}: CampaignDetailScreenProps) {
  const { id = 'cmp-2026-10' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleCreateSimilar = () => {
    setToastMessage('Tính năng tạo chiến dịch đang được xử lý (Minh hoạ luồng demo)');
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <MobileFrame
      contentClassName="p-0 overflow-hidden flex flex-col bg-bg"
      bottomBar={
        <StickyBottomAction>
          <div className="flex flex-col gap-2 w-full">
            <Button
              variant="primary"
              shape="pill"
              size="lg"
              onClick={handleCreateSimilar}
              className="w-full font-bold shadow-card h-12 text-body"
            >
              Tạo chiến dịch tương tự
            </Button>
            <Button
              variant="outline-brand"
              shape="pill"
              onClick={() =>
                navigate(
                  `/chat?q=${encodeURIComponent(
                    `Phân tích chi tiết kết quả chiến dịch cũ ${id} để rút kinh nghiệm`
                  )}`
                )
              }
              className="w-full font-semibold"
            >
              Hỏi trợ lý về kết quả
            </Button>
          </div>
        </StickyBottomAction>
      }
    >
      {/* 1. Header chuẩn MoMo (sub variant) */}
      <AppHeader
        variant="sub"
        title="Kết quả chiến dịch"
        subtitle={storeName}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
      />

      {/* 2. Dải định danh Dữ liệu mô phỏng */}
      <div className="px-4 py-1.5 flex items-center justify-between bg-bg-brand-tint/70 border-b border-border/40 shrink-0">
        <span className="text-caption text-text-muted truncate">
          Báo cáo chiến dịch · #{id}
        </span>
        <SimulatedDataBadge label="Dữ liệu mô phỏng" />
      </div>

      {/* 3. Toast minh hoạ */}
      {toastMessage && (
        <div className="mx-4 mt-3 p-3 bg-surface border border-brand/30 text-text rounded-md shadow-card flex items-center gap-2.5 transition-all">
          <CheckCircle2 className="w-5 h-5 text-brand shrink-0" />
          <span className="text-body font-medium flex-1">{toastMessage}</span>
        </div>
      )}

      {/* 4. Nội dung báo cáo chiến dịch đầy đủ */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <CampaignResult storeId={storeId} campaignId={id} />
      </div>

    </MobileFrame>
  );
}

export default CampaignDetailScreen;
