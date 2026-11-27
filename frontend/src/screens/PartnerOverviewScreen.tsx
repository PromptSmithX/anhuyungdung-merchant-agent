import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { PartnerLayout, PartnerHeader, MOCK_MERCHANT } from '@/features/partner';

export function PartnerOverviewScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  return (
    <PartnerLayout
      activePath="/doi-tac/tong-quan"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
    >
      <PartnerHeader
        mode="merchant"
        gradient="overview"
        merchant={{ name: MOCK_MERCHANT.name, role: MOCK_MERCHANT.role }}
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      />

      <div className="flex-1 p-4 flex flex-col items-center justify-center gap-3 select-none">
        <SimulatedDataBadge />
        <div className="w-full max-w-xs p-6 rounded-2xl bg-surface border border-border shadow-card flex flex-col items-center text-center gap-2">
          <span className="text-3xl" aria-hidden="true">🏪</span>
          <h2 className="text-subheading font-bold text-text">Tổng quan đối tác</h2>
          <p className="text-body text-text-muted">Đang xây dựng</p>
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerOverviewScreen;
