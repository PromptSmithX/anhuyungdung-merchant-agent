import { useState } from 'react';
import { PromoBanner } from './PromoBanner';

export function PromoBannerGallery() {
  const [clicked, setClicked] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">PromoBanner Gallery</h3>
        <p className="text-caption text-text-muted">
          Thẻ quảng cáo sự kiện/chiến dịch với hình minh họa SVG tự tạo và nút pill Vào xem.
        </p>
      </div>

      <PromoBanner onPromoClick={(id) => setClicked(id)} />

      {clicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm banner: {clicked} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default PromoBannerGallery;
