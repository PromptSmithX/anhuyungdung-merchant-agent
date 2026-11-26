import { useState } from 'react';
import { StickyBottomAction } from './StickyBottomAction';

export function StickyBottomActionGallery() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">StickyBottomAction</h3>
        <p className="text-caption text-text-muted">
          Thanh hành động cố định đáy màn hình (nap_rut/1,2,3) chứa nút lớn full-width, có safe-area và các trạng thái.
        </p>
      </div>

      <div className="flex flex-col gap-4 max-w-mobile">
        {/* Normal state */}
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <div className="p-4 text-caption text-text-muted">Trạng thái bình thường:</div>
          <StickyBottomAction
            label="Nạp tiền ngay"
            onClick={() => alert('Nạp tiền')}
            disclaimer="Miễn phí nạp tiền từ mọi tài khoản ngân hàng liên kết"
          />
        </div>

        {/* Disabled state */}
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <div className="p-4 text-caption text-text-muted">Trạng thái disabled (khi chưa nhập tiền):</div>
          <StickyBottomAction
            label="Tiếp tục"
            disabled={true}
          />
        </div>

        {/* Loading state */}
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <div className="p-4 text-caption text-text-muted">Trạng thái loading:</div>
          <StickyBottomAction
            label="Đang xử lý..."
            loading={loading}
            onClick={() => setLoading(!loading)}
          />
        </div>
      </div>
    </div>
  );
}

export default StickyBottomActionGallery;
