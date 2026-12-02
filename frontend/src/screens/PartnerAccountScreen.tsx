import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  PartnerProfileCard,
  AccountMenuSection,
  ACCOUNT_MENU_SECTIONS,
  MoniFloatingButton,
  chatHref,
} from '@/features/partner';

const DEFAULT_ARTIFACT_VERSION = 'snap-2026-11-30-v1';

/**
 * Tab "Tài khoản" miniapp Đối tác MoMo (route `/doi-tac/tai-khoan`).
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
      overlay={
        <MoniFloatingButton
          to={chatHref(
            { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
            undefined,
            'account_guide'
          )}
          tooltip="Hướng dẫn quản lý cửa hàng, phân quyền và liên kết tài khoản"
          onNavigate={navigate}
        />
      }
    >
      <PartnerHeader
        mode="title"
        title="Tài khoản"
        gradient="pink"
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/doi-tac/tong-quan')}
        onHome={() => navigate('/')}
        onSupport={() =>
          navigate(
            chatHref(
              { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
              undefined,
              'golden_hour'
            )
          )
        }
      />

      <div className="px-3 pt-3 pb-20 flex flex-col gap-3 select-none">
        {/* Thẻ hồ sơ đối tác */}
        <PartnerProfileCard
          merchant={MOCK_MERCHANT}
          withdrawalLimitTo="/doi-tac/rut-tien"
          onProfileClick={() => comingSoon('Hồ sơ đối tác')}
        />

        {/* 5 nhóm menu quản lý & trợ giúp */}
        {ACCOUNT_MENU_SECTIONS.map((section) => (
          <AccountMenuSection
            key={section.id}
            section={section}
            onItemClick={(item) => comingSoon(item.title)}
          />
        ))}

        {/* Chân trang: Phiên bản */}
        <div className="flex flex-col items-center justify-center gap-2 mt-2">
          <span className="text-body font-semibold text-text-muted tabular">
            Ver-4138
          </span>
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerAccountScreen;
