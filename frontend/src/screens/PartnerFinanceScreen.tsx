import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { PartnerLayout, PartnerHeader, MOCK_MERCHANT } from '@/features/partner';

export function PartnerFinanceScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  return (
    <PartnerLayout
      activePath="/doi-tac/tai-chinh"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
    >
      <PartnerHeader
        mode="title"
        title="Hỗ trợ tài chính"
        gradient="orange"
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      >
        <div className="px-4 pb-3">
          <p className="text-body font-bold text-text">Chủ cửa hàng {MOCK_MERCHANT.name}</p>
          <p className="text-caption text-text-muted">đang có những đặc quyền sau:</p>
        </div>
      </PartnerHeader>

      <div className="flex-1 p-4 flex flex-col items-center justify-center gap-3 select-none">
        <SimulatedDataBadge />
        <div className="w-full max-w-xs p-6 rounded-2xl bg-surface border border-border shadow-card flex flex-col items-center text-center gap-2">
          <span className="text-3xl" aria-hidden="true">💰</span>
          <h2 className="text-subheading font-bold text-text">Hỗ trợ tài chính</h2>
          <p className="text-body text-text-muted">Đang xây dựng</p>
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerFinanceScreen;
