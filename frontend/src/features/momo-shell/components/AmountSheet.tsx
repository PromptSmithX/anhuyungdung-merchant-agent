import { useEffect, useState } from 'react';
import { Button } from '@/ui/Button';
import { TextField } from '@/ui/TextField';
import { NumericKeypad } from '@/ui/NumericKeypad';
import { AmountChips } from '@/ui/AmountChips';
import { X } from 'lucide-react';

export interface AmountSheetProps {
  open: boolean;
  initialAmount?: number;
  title?: string;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}

const MAX_DIGITS = 9;

/**
 * AmountSheet: sheet nhập số tiền ("+ Thêm số tiền") trượt từ đáy KHUNG điện thoại.
 * Đặt absolute trong vùng `relative` của màn hình (không dùng `fixed` để không lệch khung desktop).
 */
export function AmountSheet({
  open,
  initialAmount = 0,
  title = 'Thêm số tiền',
  onClose,
  onConfirm,
}: AmountSheetProps) {
  const [digits, setDigits] = useState('');

  useEffect(() => {
    if (open) setDigits(initialAmount > 0 ? String(initialAmount) : '');
  }, [open, initialAmount]);

  if (!open) return null;

  const amount = Number(digits || '0');

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-label={title}>
      <button
        type="button"
        aria-label="Đóng"
        onClick={onClose}
        className="absolute inset-0 bg-black/45 cursor-default"
      />
      <div className="relative bg-surface rounded-t-lg shadow-sheet flex flex-col">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h2 className="text-subheading font-bold text-text">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-full bg-border/40 text-text-muted flex items-center justify-center cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div className="px-4 pt-3 flex flex-col gap-3">
          <TextField
            label="Số tiền"
            variant="money"
            value={digits}
            readOnly
            onChangeValue={(v) => setDigits(v.slice(0, MAX_DIGITS))}
          />
          <AmountChips
            amounts={[50000, 100000, 200000]}
            value={amount}
            onChange={(a) => setDigits(String(a))}
          />
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={amount <= 0}
            onClick={() => onConfirm(amount)}
          >
            Xác nhận
          </Button>
        </div>

        <NumericKeypad
          className="mt-3"
          onKeyPress={(k) => {
            if (k === ',') return;
            setDigits((d) => (d + k).replace(/^0+/, '').slice(0, MAX_DIGITS));
          }}
          onDelete={() => setDigits((d) => d.slice(0, -1))}
        />
      </div>
    </div>
  );
}

export default AmountSheet;
