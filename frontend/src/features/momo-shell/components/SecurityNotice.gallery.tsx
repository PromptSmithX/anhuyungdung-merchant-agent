import { useState } from 'react';
import { SecurityNotice } from './SecurityNotice';

export function SecurityNoticeGallery() {
  const [clicked, setClicked] = useState(false);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">SecurityNotice Gallery</h3>
        <p className="text-caption text-text-muted">
          Thẻ cam kết an toàn & bảo mật MoMo với khiên 3D và logo PCI DSS / SSL GlobalSign.
        </p>
      </div>

      <SecurityNotice onLearnMore={() => setClicked(true)} />

      {clicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm: Tìm hiểu thêm (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default SecurityNoticeGallery;
