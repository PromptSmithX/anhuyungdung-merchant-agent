import { useState } from 'react';
import { TabBar } from './TabBar';

export function TabBarGallery() {
  const [mainActive, setMainActive] = useState('/');
  const [subActive, setSubActive] = useState('/history');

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
    </div>
  );
}

export default TabBarGallery;
