import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { StoreSwitcher, type StoreOption } from '@/patterns/StoreSwitcher';
import { KpiOverviewContainer } from '@/features/kpis';
import { ForecastChartContainer } from '@/features/forecast';
import { AnomalyAlertContainer } from '@/features/anomaly';
import { MiniappTabBar } from './MiniappTabBar';

export interface InsightsScreenProps {
  defaultStoreId?: string;
  defaultStoreName?: string;
}

export function InsightsScreen({
  defaultStoreId = 'tiem-banh-an-nhien',
  defaultStoreName = 'Tiệm Bánh An Nhiên',
}: InsightsScreenProps) {
  const navigate = useNavigate();
  const [storeId, setStoreId] = useState(defaultStoreId);
  const [storeName, setStoreName] = useState(defaultStoreName);

  const handleSelectStore = (store: StoreOption) => {
    setStoreId(store.id);
    setStoreName(store.name);
  };

  return (
    <MobileFrame contentClassName="p-0 flex flex-col bg-bg">
      {/* 1. Header chuẩn MoMo (sub variant) */}
      <AppHeader
        variant="sub"
        title="Tổng quan kinh doanh"
        subtitle={storeName}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
      />

      {/* 2. Dải chọn cửa hàng & định danh Dữ liệu mô phỏng */}
      <div className="px-4 py-2 flex items-center justify-between bg-bg-brand-tint/70 border-b border-border/40 shrink-0 gap-2">
        <StoreSwitcher
          activeStoreId={storeId}
          onSelectStore={handleSelectStore}
          triggerVariant="compact"
        />
        <SimulatedDataBadge label="Dữ liệu mô phỏng" />
      </div>

      {/* 3. Nội dung các khối SectionCard */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Khối KPI: Doanh thu, Đơn hàng, AOV + Biểu đồ nhiệt giờ cao điểm */}
        <KpiOverviewContainer storeId={storeId} />

        {/* Khối Dự báo doanh thu với dải khoảng tin cậy (Recharts lazy-loaded) */}
        <ForecastChartContainer storeId={storeId} />

        {/* Khối Bất thường kinh doanh */}
        <AnomalyAlertContainer storeId={storeId} />
      </div>

      {/* 4. Miniapp TabBar 3 mục ở chân màn hình */}
      <MiniappTabBar activePath="/insights" />
    </MobileFrame>
  );
}

export default InsightsScreen;
