import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { Chip } from '@/ui/Chip';
import { SegmentListContainer } from '@/features/segments';
import { RiskListContainer } from '@/features/risk';
import { ClvListContainer } from '@/features/risk';
import { MiniappTabBar } from './MiniappTabBar';

type CustomerFilterTab = 'all' | 'risk' | 'clv';

export interface CustomersScreenProps {
  storeId?: string;
  storeName?: string;
}

export function CustomersScreen({
  storeId = 'tiem-banh-an-nhien',
  storeName = 'Tiệm Bánh An Nhiên',
}: CustomersScreenProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CustomerFilterTab>('all');

  return (
    <MobileFrame contentClassName="p-0 flex flex-col bg-bg">
      {/* 1. Header chuẩn MoMo (sub variant) */}
      <AppHeader
        variant="sub"
        title="Khách hàng"
        subtitle={storeName}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
      />

      {/* 2. Dải định danh Dữ liệu mô phỏng */}
      <div className="px-4 py-1.5 flex items-center justify-between bg-bg-brand-tint/70 border-b border-border/40 shrink-0">
        <span className="text-caption text-text-muted truncate">
          Phân tích tệp khách hàng
        </span>
        <SimulatedDataBadge label="Dữ liệu mô phỏng" />
      </div>

      {/* 3. Chip lọc kiểu MoMo (Tất cả / Sắp rời bỏ / Giá trị cao) */}
      <div className="px-4 py-2.5 bg-surface border-b border-border/60 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
        <Chip
          variant="filter"
          selected={activeTab === 'all'}
          onClick={() => setActiveTab('all')}
        >
          Tất cả nhóm
        </Chip>
        <Chip
          variant="filter"
          selected={activeTab === 'risk'}
          onClick={() => setActiveTab('risk')}
        >
          Sắp rời bỏ
        </Chip>
        <Chip
          variant="filter"
          selected={activeTab === 'clv'}
          onClick={() => setActiveTab('clv')}
        >
          Giá trị cao (CLV)
        </Chip>
      </div>

      {/* 4. Nội dung theo tab đang chọn */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {activeTab === 'all' && (
          <SegmentListContainer
            storeId={storeId}
            onNavigate={(to) => navigate(to)}
          />
        )}

        {activeTab === 'risk' && (
          <RiskListContainer
            storeId={storeId}
            onNavigate={(to) => navigate(to)}
            recommendationLink="/recommendations/rec-vip-winback"
            recommendationLabel="Xem đề xuất"
          />
        )}

        {activeTab === 'clv' && (
          <ClvListContainer
            storeId={storeId}
            onNavigate={(to) => navigate(to)}
          />
        )}
      </div>

      {/* 5. Miniapp TabBar 3 mục ở chân màn hình */}
      <MiniappTabBar activePath="/customers" />
    </MobileFrame>
  );
}

export default CustomersScreen;
