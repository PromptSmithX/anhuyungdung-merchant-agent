import { useState } from 'react';
import { NumericKeypad } from './NumericKeypad';
import { formatNumber } from '@/lib/format';

export function NumericKeypadGallery() {
  const [val, setVal] = useState('100000');

  const handleKeyPress = (char: string) => {
    if (val.length >= 10) return;
    setVal((prev) => prev + char);
  };

  const handleDelete = () => {
    setVal((prev) => prev.slice(0, -1));
  };

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      <div>
        <h3 className="text-title font-bold text-text mb-2">iOS Numeric Keypad (nap_rut/1)</h3>
        <p className="text-caption text-text-muted mb-3">
          Nền khối xám iOS chuẩn, phím trắng bo góc ~5px, bóng đáy 1px xám đậm, khe hở nhỏ ~6px, số lớn weight 400 không đậm, chữ ABC nhỏ ĐEN đậm giãn chữ, phím phẩy và xoá không có nền phím.
        </p>

        <div className="mb-4 p-3 bg-surface rounded-md border border-border">
          <div className="text-caption text-text-muted">Giá trị nhập:</div>
          <div className="text-display font-bold text-brand tabular-nums">
            {val ? `${formatNumber(Number(val) || 0)}đ` : '0đ'}
          </div>
        </div>

        <div data-shot="numeric_keypad">
          <NumericKeypad
            onKeyPress={handleKeyPress}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}

export default NumericKeypadGallery;
