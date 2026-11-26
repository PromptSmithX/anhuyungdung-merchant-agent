import { useState } from 'react';
import { MiniAppSplash } from './MiniAppSplash';
import { Button } from '@/ui/Button';

export function MiniAppSplashGallery() {
  const [showFull, setShowFull] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">MiniAppSplash</h3>
        <p className="text-caption text-text-muted">
          Màn hình splash chờ tải miniapp (loading/), icon trong ô trắng bo góc, tiêu đề 20pt, mô tả 2 dòng, thanh tiến độ và 2 lớp sóng hồng SVG.
        </p>
      </div>

      <div className="max-w-mobile">
        <Button onClick={() => setShowFull(!showFull)} className="mb-4">
          {showFull ? 'Thu nhỏ khung demo' : 'Xem dạng mô phỏng điện thoại'}
        </Button>

        <div
          className="border border-border rounded-lg overflow-hidden relative shadow-card"
          style={{ height: 540 }}
        >
          <MiniAppSplash
            appName="Nhận tiền"
            appDescription="Nhận tiền tức thì từ MoMo và tất cả ngân hàng Việt Nam hoàn toàn miễn phí"
            progress={65}
            onBack={() => alert('Quay lại')}
            onHome={() => alert('Về trang chủ')}
          />
        </div>
      </div>
    </div>
  );
}

export default MiniAppSplashGallery;
