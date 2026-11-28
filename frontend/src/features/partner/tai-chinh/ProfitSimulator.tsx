import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { SimChip } from './SimChip';
import { calculateProfit } from './data';

export interface ProfitSimulatorProps {
  onActionClick?: () => void;
  className?: string;
}

const DURATION_OPTIONS: { label: string; days: number }[] = [
  { label: '10 ngày', days: 10 },
  { label: '3 tháng', days: 90 },
  { label: '6 tháng', days: 180 },
];

export function ProfitSimulator({ onActionClick, className }: ProfitSimulatorProps) {
  const [durationDays, setDurationDays] = useState<number>(10);
  const monthlyRevenue = 20_000_000;
  const simulation = calculateProfit(monthlyRevenue, durationDays);

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border border-border shadow-card p-3.5 flex flex-col select-none',
        className
      )}
    >
      <div>
        {/* Hàng 1: Doanh thu tháng */}
        <div className="flex items-center justify-between">
          <span className="text-text font-normal whitespace-nowrap" style={{ fontSize: 16 }}>
            Doanh thu tháng
          </span>
          <span className="font-bold text-text whitespace-nowrap" style={{ fontSize: 22 }}>
            {formatCurrency(monthlyRevenue)}
          </span>
        </div>

        {/* Hàng 2: Thời gian bật sinh lời */}
        <div className="mt-4">
          <span className="text-text font-normal whitespace-nowrap" style={{ fontSize: 16 }}>
            Thời gian bật sinh lời
          </span>
          <div className="flex items-center gap-2 mt-2.5">
            {DURATION_OPTIONS.map((opt) => (
              <SimChip
                key={opt.days}
                label={opt.label}
                active={durationDays === opt.days}
                onClick={() => setDurationDays(opt.days)}
              />
            ))}
          </div>
        </div>

        {/* Vạch kẻ phân cách */}
        <div className="border-t border-border/60 my-3.5" />

        {/* Hàng 3: Bạn sẽ nhận & Tiền lời */}
        <div className="flex items-center justify-between">
          <span className="font-medium text-text whitespace-nowrap" style={{ fontSize: 16 }}>
            Bạn sẽ nhận
          </span>
          <div className="flex flex-col items-end">
            <span
              className="font-bold text-brand leading-tight whitespace-nowrap"
              style={{ fontSize: 22 }}
            >
              {formatCurrency(simulation.totalAmount)}
            </span>
            <span className="font-bold text-success mt-0.5 whitespace-nowrap" style={{ fontSize: 15 }}>
              +{formatCurrency(simulation.profit)} tiền lời
            </span>
          </div>
        </div>
      </div>

      {/* Nút hành động ngay dưới nội dung (cách ~16pt) */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => onActionClick?.()}
          className="w-full py-3 px-3 rounded-md bg-brand text-white font-semibold flex items-center justify-center gap-1 shadow-sm transition-all active:scale-98 active:opacity-90 cursor-pointer"
          style={{ fontSize: 17 }}
        >
          Sinh lời ngay →
        </button>
      </div>
    </div>
  );
}

export default ProfitSimulator;
