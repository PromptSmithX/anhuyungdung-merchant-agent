import { useState } from 'react';
import { StickyBottomAction } from './StickyBottomAction';

export function StickyBottomActionGallery() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-col gap-4 w-full max-w-mobile">
      <span className="px-3 pt-3 text-caption font-semibold text-text">1. disabled (nap_rut_2)</span>
      <div id="gal-sticky" className="pt-6 bg-bg">
        <StickyBottomAction label="Nạp tiền" disabled />
      </div>

      <span className="px-3 text-caption font-semibold text-text">2. bình thường + disclaimer</span>
      <div className="pt-6 bg-bg">
        <StickyBottomAction
          label="Nạp tiền ngay"
          onClick={() => undefined}
          disclaimer="Miễn phí nạp tiền từ mọi tài khoản ngân hàng liên kết"
        />
      </div>

      <span className="px-3 text-caption font-semibold text-text">3. loading</span>
      <div className="pt-6 bg-bg">
        <StickyBottomAction label="Đang xử lý..." loading={loading} onClick={() => setLoading(!loading)} />
      </div>
    </div>
  );
}

export default StickyBottomActionGallery;
