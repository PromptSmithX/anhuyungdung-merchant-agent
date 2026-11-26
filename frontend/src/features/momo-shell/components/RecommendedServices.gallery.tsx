import { useState } from 'react';
import { RecommendedServices } from './RecommendedServices';

export function RecommendedServicesGallery() {
  const [clicked, setClicked] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">RecommendedServices Gallery</h3>
        <p className="text-caption text-text-muted">
          Khối MoMo đề xuất dạng băng chuyền cuộn ngang (HorizontalCarousel).
        </p>
      </div>

      <RecommendedServices
        onItemClick={(id, title) => setClicked(`${title} (${id})`)}
        onAllClick={() => setClicked('Xem tất cả đề xuất')}
      />

      {clicked && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm: {clicked} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default RecommendedServicesGallery;
