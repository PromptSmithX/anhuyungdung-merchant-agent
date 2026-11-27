import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  PartnerProfileCard,
  AccountMenuSection,
  ACCOUNT_MENU_SECTIONS,
} from '@/features/partner';

/**
 * Tab "Tài khoản" miniapp Đối tác MoMo (route `/doi-tac/tai-khoan`).
 * - Header gradient hồng nhạt mode title "Tài khoản" (cuộn chuyển sang trắng).
 * - Thẻ hồ sơ thương nhân: avatar giỏ hàng kem, tên in hoa, các hàng mã, ví, hạn mức, trạng thái KYB, hotline.
 * - 5 nhóm menu data-driven: Quản lý tài khoản, Quản lý thanh toán, Hồ sơ doanh nghiệp, Khác, Trung tâm trợ giúp.
 * - Cuối trang: text "Ver-4133" xám căn giữa + SimulatedDataBadge.
 */
export function PartnerAccountScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  return (
    <PartnerLayout
      activePath="/doi-tac/tai-khoan"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
    >
      <PartnerHeader
        mode="title"
        title="Tài khoản"
        gradient="pink"
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      />

      <div className="px-3.5 pt-4 pb-8 flex flex-col gap-3 select-none">
        {/* Thẻ hồ sơ đối tác */}
        <PartnerProfileCard
          merchant={MOCK_MERCHANT}
          onProfileClick={() => comingSoon('Hồ sơ đối tác')}
          onWithdrawalLimitClick={() => comingSoon('Hạn mức rút tiền miễn phí')}
          onHotlineClick={() => comingSoon(`Tổng đài hỗ trợ ${MOCK_MERCHANT.supportHotline}`)}
        />

        {/* 5 nhóm menu quản lý & trợ giúp */}
        {ACCOUNT_MENU_SECTIONS.map((section) => (
          <AccountMenuSection
            key={section.id}
            section={section}
            onItemClick={(item) => comingSoon(item.title)}
          />
        ))}

        {/* Chân trang: Phiên bản & Dữ liệu mô phỏng */}
        <div className="flex flex-col items-center justify-center gap-2 mt-2">
          <span className="text-caption text-text-subtle tabular font-normal">
            Ver-4133
          </span>
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerAccountScreen;
