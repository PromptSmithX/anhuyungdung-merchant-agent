import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { SimChip } from './SimChip';
import { calculatePayLater } from './data';
import { FinanceInfoIcon } from '@/ui/icons/partner/FinanceIcons';

export interface PayLaterSimulatorProps {
  onActionClick?: () => void;
  className?: string;
}

const AMOUNT_OPTIONS: { label: string; value: number }[] = [
  { label: '5 triệu', value: 5_000_000 },
  { label: '10 triệu', value: 10_000_000 },
  { label: '20 triệu', value: 20_000_000 },
];

export function PayLaterSimulator({ onActionClick, className }: PayLaterSimulatorProps) {
  const [amount, setAmount] = useState<number>(5_000_000);
  const simulation = calculatePayLater(amount);

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border border-border shadow-card p-3.5 flex flex-col justify-between select-none',
        className
      )}
    >
      <div>
        {/* Tiêu đề & Chọn số tiền bằng Chip */}
        <div>
          <span className="text-title text-text font-normal">Nếu tháng này bạn dùng</span>
          <div className="flex items-center gap-2 mt-2.5">
            {AMOUNT_OPTIONS.map((opt) => (
              <SimChip
                key={opt.value}
                label={opt.label}
                active={amount === opt.value}
                onClick={() => setAmount(opt.value)}
              />
            ))}
          </div>
        </div>

        {/* Hộp viền xám chi tiết số tiền */}
        <div className="mt-4 rounded-md border border-border p-3.5 space-y-3">
          {/* Hàng 1: Số tiền bạn dùng */}
          <div className="flex items-center justify-between">
            <span className="text-title text-text font-normal">Số tiền bạn dùng</span>
            <span className="font-bold text-text" style={{ fontSize: 22 }}>
              {formatCurrency(simulation.spendingAmount)}
            </span>
          </div>

          {/* Hàng 2: Phí dịch vụ */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-title text-text font-normal">
              <span>Phí dịch vụ</span>
              <FinanceInfoIcon size={16} className="text-brand" />
            </div>
            <span className="text-subheading font-semibold text-text">
              {formatCurrency(simulation.serviceFee)}
            </span>
          </div>

          {/* Vạch kẻ phân cách */}
          <div className="border-t border-border/60 my-1.5" />

          {/* Hàng 3: Tổng phải trả */}
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-title font-medium text-text">Tổng phải trả</span>
            <div className="flex flex-col items-end">
              <span
                className="font-bold text-brand leading-tight"
                style={{ fontSize: 24 }}
              >
                {formatCurrency(simulation.totalPayment)}
              </span>
              <span className="text-label text-text-muted mt-0.5">(Vào tháng sau)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nút hành động */}
      <div className="mt-5 pt-1">
        <button
          type="button"
          onClick={() => onActionClick?.()}
          className="w-full py-3 px-3 rounded-md bg-brand text-white font-bold flex items-center justify-center gap-1 shadow-sm transition-all active:scale-98 active:opacity-90 cursor-pointer"
          style={{ fontSize: 17 }}
        >
          Xem hạn mức của bạn →
        </button>
      </div>
    </div>
  );
}

export default PayLaterSimulator;
