import { useState } from 'react';
import { OnboardingChecklist } from './OnboardingChecklist';

export function OnboardingChecklistGallery() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-mobile">
      <div>
        <h3 className="text-subheading font-bold text-text">OnboardingChecklist Gallery</h3>
        <p className="text-caption text-text-muted">
          Danh sách 4 bước bắt đầu với MoMo trên trang chủ.
        </p>
      </div>

      <OnboardingChecklist onItemClick={(id, title) => setSelected(`${title} (${id})`)} />

      {selected && (
        <p className="text-caption text-brand font-semibold text-center">
          Bấm: {selected} (Tính năng minh hoạ)
        </p>
      )}
    </div>
  );
}

export default OnboardingChecklistGallery;
