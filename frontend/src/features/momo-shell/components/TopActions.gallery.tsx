import { useState } from 'react';
import { TopActions } from './TopActions';

export function TopActionsGallery() {
  const [lastClicked, setLastClicked] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">TopActions Gallery</h3>
        <p className="text-caption text-text-muted">
          4 nút tiện ích đỉnh màn hình (Nạp/Rút, Nhận tiền, QR Thanh toán, Ví tiện ích) trên nền xanh lime của AppHeader home.
        </p>
      </div>

      <div className="bg-header-home p-4 rounded-lg">
        <TopActions
          onActionClick={(id, label) => setLastClicked(`${label} (${id})`)}
        />
      </div>

      {lastClicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Đã bấm: {lastClicked} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default TopActionsGallery;
