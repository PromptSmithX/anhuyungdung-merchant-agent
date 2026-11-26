import { useState } from 'react';
import { PaginationDots } from './PaginationDots';

export function PaginationDotsGallery() {
  const [current, setCurrent] = useState(0);

  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h3 className="text-title font-bold text-text mb-2">PaginationDots (nap_rut/3)</h3>
        <p className="text-caption text-text-muted mb-3">
          Chấm chỉ báo trang: active là pill hồng w=11pt h=3pt, inactive là hình tròn nhỏ d=3pt xám.
        </p>

        <div className="flex items-center gap-4">
          <PaginationDots total={5} current={current} onSelect={setCurrent} />
          <span className="text-caption text-text-muted">Trang {current + 1} / 5</span>
        </div>
      </div>
    </div>
  );
}

export default PaginationDotsGallery;
