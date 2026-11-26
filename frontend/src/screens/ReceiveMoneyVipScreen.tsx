import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/patterns/AppHeader';
import { useFrameToast } from '@/patterns';
import {
  RECEIVE_PROFILE,
  VipClubCard,
  VipLevelBanner,
  VipProgressCard,
} from '@/features/momo-shell';
import { ReceiveMoneyLayout } from './ReceiveMoneyLayout';

/** Vân sóng mờ trắng phủ nền hồng nhạt khu vực hạng VIP (nhan_tien/4). */
function VipWaves() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none text-white"
      viewBox="0 0 414 370"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 12 }, (_, i) => {
        const y = 10 + i * 30;
        return (
          <path
            key={i}
            d={`M-10 ${y} C 70 ${y - 14}, 150 ${y + 14}, 220 ${y} S 360 ${y - 12}, 430 ${y + 6}`}
            stroke="currentColor"
            strokeWidth="9"
            opacity={0.35}
          />
        );
      })}
    </svg>
  );
}

/** /nhan-tien/vip (nhan_tien/4): Nhận tiền VIP Club. */
export function ReceiveMoneyVipScreen() {
  const navigate = useNavigate();
  const { show: toast, comingSoon, host: toastHost } = useFrameToast();
  const [activated, setActivated] = useState(false);

  return (
    <ReceiveMoneyLayout activePath="/nhan-tien/vip" frameOverlay={toastHost}>
      <div className="relative bg-brand-soft shrink-0 pb-3">
        <VipWaves />
        <AppHeader
          variant="sub"
          title="Nhận tiền VIP Club"
          showBack={false}
          statusBar
          className="relative pt-15 pb-2.75 bg-none! bg-transparent!"
          onHome={() => navigate('/')}
          onSupport={() => comingSoon('Hỗ trợ')}
        />
        <VipLevelBanner
          className="relative mt-1"
          name={RECEIVE_PROFILE.displayName}
          onViewBenefits={() => comingSoon('Ưu đãi mỗi hạng')}
        />
        <div className="relative px-3 mt-3">
          <VipProgressCard received={0} remaining={1_000_000} />
          <p className="mt-2 text-caption text-text/80 leading-5">
            Thứ hạng sẽ được cập nhật lại sau 30/11/2026.
          </p>
        </div>
      </div>

      <div className="px-3 mt-3 shrink-0">
        <VipClubCard
          checked={activated}
          onCheckedChange={(v) => {
            setActivated(v);
            toast(v ? 'Đã bật Nhận tiền tự động (mô phỏng)' : 'Đã tắt Nhận tiền tự động');
          }}
        />
      </div>
    </ReceiveMoneyLayout>
  );
}

export default ReceiveMoneyVipScreen;
