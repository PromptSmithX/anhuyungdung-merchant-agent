import { useState } from 'react';
import { StoreSwitcher, type StoreOption } from './StoreSwitcher';

export function StoreSwitcherGallery() {
  const [selectedStore, setSelectedStore] = useState('ca-phe-chieu-ta');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">StoreSwitcher</h3>
        <p className="text-caption text-text-muted">
          Bộ chuyển đổi 3 cửa hàng mô phỏng (Cà phê Chiều Tà, Mây Beauty Spa, Tiệm Bánh An Nhiên) hiển thị qua BottomSheet.
        </p>
      </div>

      <div className="flex flex-col gap-4 max-w-mobile">
        {/* Trigger variant pill */}
        <div className="p-4 bg-surface rounded-lg border border-border shadow-xs flex flex-col gap-2">
          <span className="text-caption font-semibold text-text">Dạng Pill (cho Header):</span>
          <div>
            <StoreSwitcher
              triggerVariant="pill"
              activeStoreId={selectedStore}
              onSelectStore={(s: StoreOption) => setSelectedStore(s.id)}
            />
          </div>
        </div>

        {/* Trigger variant card */}
        <div className="p-4 bg-surface rounded-lg border border-border shadow-xs flex flex-col gap-2">
          <span className="text-caption font-semibold text-text">Dạng Card (cho màn hình Tổng quan / Cài đặt):</span>
          <StoreSwitcher
            triggerVariant="card"
            activeStoreId={selectedStore}
            onSelectStore={(s: StoreOption) => setSelectedStore(s.id)}
          />
        </div>
      </div>
    </div>
  );
}

export default StoreSwitcherGallery;
