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
        'w-full bg-surface rounded-2xl border border-border shadow-card p-4 flex flex-col justify-between select-none',
        className
      )}
    >
      <div>
        {/* Hàng 1: Doanh thu tháng */}
        <div className="flex items-center justify-between">
          <span className="text-body text-text">Doanh thu tháng</span>
          <span className="text-title font-extrabold text-text">
            {formatCurrency(monthlyRevenue)}
          </span>
        </div>

        {/* Hàng 2: Thời gian bật sinh lời */}
        <div className="mt-3">
          <span className="text-body text-text">Thời gian bật sinh lời</span>
          <div className="flex items-center gap-2 mt-2">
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
        <div className="border-t border-border/60 my-3" />

        {/* Hàng 3: Bạn sẽ nhận & Tiền lời */}
        <div className="flex items-center justify-between">
          <span className="text-body font-medium text-text">Bạn sẽ nhận</span>
          <div className="flex flex-col items-end">
            <span className="text-subheading font-extrabold text-brand leading-tight">
              {formatCurrency(simulation.totalAmount)}
            </span>
            <span className="text-caption font-bold text-success mt-0.5">
              +{formatCurrency(simulation.profit)} tiền lời
            </span>
          </div>
        </div>
      </div>

      {/* Nút hành động */}
      <div className="mt-5 pt-1">
        <button
          type="button"
          onClick={() => onActionClick?.()}
          className="w-full py-2.5 px-3 rounded-lg bg-brand text-white font-semibold text-body flex items-center justify-center gap-1 shadow-sm transition-all active:scale-98 active:opacity-90 cursor-pointer"
        >
          Sinh lời ngay →
        </button>
      </div>
    </div>
  );
}

export default ProfitSimulator;
