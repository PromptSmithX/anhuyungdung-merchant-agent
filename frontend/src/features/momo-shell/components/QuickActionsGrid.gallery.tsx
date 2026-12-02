import { useState } from 'react';
import { QuickActionsGrid } from './QuickActionsGrid';

export function QuickActionsGridGallery() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">QuickActionsGrid Gallery</h3>
        <p className="text-caption text-text-muted">
          Lưới 12 tiện ích chính 4 cột × 3 hàng, gồm ô Đối tác MoMo nổi bật kèm badge Moni AI.
        </p>
      </div>

      <QuickActionsGrid onActionClick={(id, label) => setSelected(`${label.replace('\n', ' ')} (${id})`)} />

      {selected && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm dịch vụ: {selected} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default QuickActionsGridGallery;
