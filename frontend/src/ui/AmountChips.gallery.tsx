import { useState } from 'react';
import { AmountChips } from './AmountChips';

export function AmountChipsGallery() {
  const [selected, setSelected] = useState<number>(100_000);

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">AmountChips (nap_rut/1 style)</h3>
        <p className="text-caption text-text-muted mb-3">
          Hiển thị "50.000" KHÔNG có "đ", 1 dòng không xuống dòng, chữ ~15pt semi-bold, nền xám nhạt, bo 8px, cao 36pt.
        </p>
        <AmountChips
          amounts={[50_000, 100_000, 200_000]}
          value={selected}
          onChange={setSelected}
        />
        <p className="text-caption text-brand mt-2 font-medium">
          Đang chọn: {selected.toLocaleString('vi-VN')} đ
        </p>
      </div>

      <div>
        <h3 className="text-title font-bold text-text mb-2">Disabled State</h3>
        <AmountChips
          amounts={[100_000, 500_000, 1_000_000]}
          value={500_000}
          disabled
        />
      </div>
    </div>
  );
}

export default AmountChipsGallery;
