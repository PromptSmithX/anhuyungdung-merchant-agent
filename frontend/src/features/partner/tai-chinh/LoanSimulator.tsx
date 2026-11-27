import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { SimChip } from './SimChip';
import { calculateLoanPayment } from './data';
import {
  FinanceHandMoneyIcon,
  FinanceFlashCashIcon,
  FinanceInfoIcon,
} from '@/ui/icons/partner/FinanceIcons';

export interface LoanSimulatorProps {
  onActionClick?: (type: 'all-loans' | 'fast-cash') => void;
  className?: string;
}

export function LoanSimulator({ onActionClick, className }: LoanSimulatorProps) {
  const [tab, setTab] = useState<'installment' | 'cash'>('installment');
  const [termMonths, setTermMonths] = useState<12 | 24>(12);

  const loanAmount = 50_000_000;
  const simulation = calculateLoanPayment(loanAmount, termMonths);

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border border-border shadow-card p-3.5 flex flex-col justify-between select-none',
        className
      )}
    >
      <div>
        {/* Tab chuyển đổi: Vay trả góp | Ứng nhanh chia đôi chiều ngang */}
        <div className="grid grid-cols-2 border-b border-border/40 relative">
          <button
            type="button"
            onClick={() => setTab('installment')}
            style={{ fontSize: 19 }}
            className={cn(
              'relative pb-3 flex items-center justify-center gap-2 font-bold transition-colors cursor-pointer',
              tab === 'installment' ? 'text-brand' : 'text-text-muted hover:text-text'
            )}
          >
            <FinanceHandMoneyIcon size={20} className="shrink-0" />
            <span>Vay trả góp</span>
            {tab === 'installment' && (
              <span
                style={{ height: 3 }}
                className="absolute bottom-0 inset-x-0 bg-brand rounded-full"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('cash')}
            style={{ fontSize: 19 }}
            className={cn(
              'relative pb-3 flex items-center justify-center gap-2 font-bold transition-colors cursor-pointer',
              tab === 'cash' ? 'text-brand' : 'text-text-muted hover:text-text'
            )}
          >
            <FinanceFlashCashIcon size={20} className="shrink-0" />
            <span>Ứng nhanh</span>
            {tab === 'cash' && (
              <span
                style={{ height: 3 }}
                className="absolute bottom-0 inset-x-0 bg-brand rounded-full"
              />
            )}
          </button>
        </div>

        {tab === 'installment' ? (
          <div className="mt-4 space-y-4">
            {/* Hàng 1: Vay nhanh - Số tiền */}
            <div className="flex items-center justify-between">
              <span className="text-title text-text font-normal">Vay nhanh</span>
              <span className="font-bold text-text" style={{ fontSize: 22 }}>
                {formatCurrency(loanAmount)}
              </span>
            </div>

            {/* Hàng 2: Kỳ hạn - Chips */}
            <div className="flex items-center justify-between">
              <span className="text-title text-text font-normal">Kỳ hạn</span>
              <div className="flex items-center gap-2">
                <SimChip
                  label="12 tháng"
                  active={termMonths === 12}
                  onClick={() => setTermMonths(12)}
                />
                <SimChip
                  label="24 tháng"
                  active={termMonths === 24}
                  onClick={() => setTermMonths(24)}
                />
              </div>
            </div>

            {/* Hộp kết quả mô phỏng trả góp */}
            <div className="mt-3.5 rounded-md bg-brand-surface p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-title text-text font-medium">
                <span>Bạn sẽ trả</span>
                <FinanceInfoIcon size={16} className="text-text-muted" />
              </div>
              <div className="flex flex-col items-end">
                <div className="flex items-baseline gap-0.5">
                  <span
                    className="font-bold text-brand leading-tight"
                    style={{ fontSize: 24 }}
                  >
                    {formatCurrency(simulation.monthlyPayment)}
                  </span>
                  <span className="text-title font-bold text-brand">/tháng</span>
                </div>
                <span className="text-search text-text-muted mt-0.5">
                  (Khoảng{' '}
                  <strong className="font-bold text-text">
                    {formatCurrency(simulation.dailyPayment)}
                  </strong>
                  /ngày)
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Mock nội dung tab Ứng nhanh */}
            <div className="flex items-center justify-between">
              <span className="text-title text-text font-normal">Hạn mức ứng</span>
              <span className="font-bold text-text" style={{ fontSize: 22 }}>
                5.000.000đ
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-title text-text font-normal">Thời hạn ứng</span>
              <div className="flex items-center gap-2">
                <SimChip label="30 ngày" active={true} onClick={() => {}} />
                <SimChip label="60 ngày" active={false} onClick={() => {}} />
              </div>
            </div>
            <div className="mt-3.5 rounded-md bg-brand-surface p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-title text-text font-medium">
                <span>Bạn sẽ trả</span>
                <FinanceInfoIcon size={16} className="text-text-muted" />
              </div>
              <div className="flex flex-col items-end">
                <div className="flex items-baseline gap-0.5">
                  <span
                    className="font-bold text-brand leading-tight"
                    style={{ fontSize: 24 }}
                  >
                    5.100.000đ
                  </span>
                  <span className="text-title font-bold text-brand">/kỳ</span>
                </div>
                <span className="text-search text-text-muted mt-0.5">
                  (Phí dịch vụ 100.000đ)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Nút hành động */}
      <div className="mt-5 pt-1">
        <button
          type="button"
          onClick={() => onActionClick?.(tab === 'installment' ? 'all-loans' : 'fast-cash')}
          className="w-full py-3 px-3 rounded-md bg-brand text-white font-bold flex items-center justify-center gap-1 shadow-sm transition-all active:scale-98 active:opacity-90 cursor-pointer"
          style={{ fontSize: 17 }}
        >
          {tab === 'installment' ? 'Kiểm tra tất cả gói vay →' : 'Kiểm tra gói ứng nhanh →'}
        </button>
      </div>
    </div>
  );
}

export default LoanSimulator;
