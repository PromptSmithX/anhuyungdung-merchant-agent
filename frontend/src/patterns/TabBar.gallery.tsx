import { useState } from 'react';
import { TabBar, type TabBarItem } from './TabBar';
import {
  IconPartnerTabOverview,
  IconPartnerTabLedger,
  IconPartnerTabFinance,
  IconPartnerTabCommunity,
  IconPartnerTabAccount,
} from '@/ui/icons';

const PARTNER_DEMO_ITEMS: TabBarItem[] = [
  { id: 'overview', label: 'Tổng quan', to: '/doi-tac/tong-quan', icon: <IconPartnerTabOverview size={24} /> },
  { id: 'ledger', label: 'Sổ thu chi', to: '/doi-tac/so-thu-chi', icon: <IconPartnerTabLedger size={24} /> },
  { id: 'finance', label: 'Tài chính', to: '/doi-tac/tai-chinh', icon: <IconPartnerTabFinance size={24} />, badge: 'Mới' },
  { id: 'community', label: 'Cộng đồng', to: '/doi-tac/cong-dong', icon: <IconPartnerTabCommunity size={24} /> },
  { id: 'account', label: 'Tài khoản', to: '/doi-tac/tai-khoan', icon: <IconPartnerTabAccount size={24} /> },
];

export function TabBarGallery() {
  const [mainActive, setMainActive] = useState('/');
  const [subActive, setSubActive] = useState('/history');
  const [partnerActive, setPartnerActive] = useState('/doi-tac/tong-quan');

  return (
    <div className="flex flex-col gap-4 w-full max-w-mobile">
      <span className="px-3 pt-3 text-caption font-semibold text-text">
        1. main (MoMo / Ưu đãi / QR ngân hàng / Giao dịch / Tôi)
      </span>
      <div id="gal-tabbar-main" className="pt-6 bg-bg">
        <TabBar variant="main" activePath={mainActive} onTabClick={(item) => setMainActive(item.to)} />
      </div>

      <span className="px-3 text-caption font-semibold text-text">2. sub-app (3 mục)</span>
      <div id="gal-tabbar-sub" className="pt-4 bg-bg">
        <TabBar variant="sub-app" activePath={subActive} onTabClick={(item) => setSubActive(item.to)} />
      </div>

      <span className="px-3 text-caption font-semibold text-text">3. partner sub-app (5 mục có badge "Mới")</span>
      <div id="gal-tabbar-partner" className="pt-4 bg-bg">
        <TabBar
          variant="sub-app"
          items={PARTNER_DEMO_ITEMS}
          activePath={partnerActive}
          onTabClick={(item) => setPartnerActive(item.to)}
        />
      </div>
    </div>
  );
}

export default TabBarGallery;
