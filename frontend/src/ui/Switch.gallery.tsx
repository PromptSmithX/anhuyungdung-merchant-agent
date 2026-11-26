import { useState } from 'react';
import { Switch } from './Switch';

export function SwitchGallery() {
  const [checked1, setChecked1] = useState(false);
  const [checked2, setChecked2] = useState(true);

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">Switch (iOS style - nhan_tien/5)</h3>
        <p className="text-caption text-text-muted mb-3">
          Track xám đậm chuẩn iOS (~#C7C7CC), thumb trắng có vòng/chấm xám ở giữa khi tắt (off).
        </p>

        <div className="flex flex-col gap-4">
          <div data-shot="switch">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-body text-text">Nhận tiền tự động về Túi Thần Tài</span>
              <Switch checked={checked1} onCheckedChange={setChecked1} />
            </label>
          </div>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-body text-text">Bật thông báo giao dịch</span>
            <Switch checked={checked2} onCheckedChange={setChecked2} />
          </label>

          <label className="flex items-center justify-between opacity-60">
            <span className="text-body text-text">Tuỳ chọn vô hiệu hoá</span>
            <Switch disabled checked={false} />
          </label>
        </div>
      </div>
    </div>
  );
}

export default SwitchGallery;
