import { useState } from 'react';
import { TabBar } from './TabBar';

export function TabBarGallery() {
  const [mainActive, setMainActive] = useState('/');
  const [subActive, setSubActive] = useState('/');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">TabBar</h3>
        <p className="text-caption text-text-muted">
          Thanh điều hướng chân trang chuẩn MoMo: main (5 tab với nút QR nổi vươn cao & vạch hồng trên), sub-app (3 tab miniapp).
        </p>
      </div>

      {/* 1. Main TabBar (5 tabs) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. Variant: main (5 mục, nút QR nổi, active vạch hồng mép trên)</span>
        <div className="border border-border rounded-lg overflow-visible max-w-mobile pt-8 bg-bg shadow-card">
          <TabBar
            variant="main"
            activePath={mainActive}
            onTabClick={(item) => setMainActive(item.to)}
          />
        </div>
      </div>

      {/* 2. Sub-app TabBar (3 tabs) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. Variant: sub-app (3 mục cho miniapp)</span>
        <div className="border border-border rounded-lg overflow-hidden max-w-mobile pt-4 bg-bg shadow-card">
          <TabBar
            variant="sub-app"
            activePath={subActive}
            onTabClick={(item) => setSubActive(item.to)}
          />
        </div>
      </div>
    </div>
  );
}

export default TabBarGallery;
