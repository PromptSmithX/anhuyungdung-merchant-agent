import { useState } from 'react';
import { FeedbackBanner } from './FeedbackBanner';

export function FeedbackBannerGallery() {
  const [clicked, setClicked] = useState(false);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">FeedbackBanner Gallery</h3>
        <p className="text-caption text-text-muted">
          Dòng liên kết góp ý cải thiện ở đáy trang chủ.
        </p>
      </div>

      <FeedbackBanner onFeedbackClick={() => setClicked(true)} />

      {clicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm: Góp ý ngay (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default FeedbackBannerGallery;
