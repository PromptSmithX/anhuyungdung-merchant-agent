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
        'w-full bg-surface rounded-2xl border border-border shadow-card p-4 flex flex-col justify-between select-none',
        className
      )}
    >
      <div>
        {/* Tab chuyển đổi: Vay trả góp | Ứng nhanh */}
        <div className="flex items-center border-b border-border/40 pb-2.5 gap-6">
          <button
            type="button"
            onClick={() => setTab('installment')}
            className={cn(
              'relative pb-1.5 flex items-center gap-1.5 text-body font-bold transition-colors cursor-pointer',
              tab === 'installment' ? 'text-brand' : 'text-text-muted hover:text-text'
            )}
          >
            <FinanceHandMoneyIcon size={18} className="shrink-0" />
            <span>Vay trả góp</span>
            {tab === 'installment' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-full" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('cash')}
            className={cn(
              'relative pb-1.5 flex items-center gap-1.5 text-body font-bold transition-colors cursor-pointer',
              tab === 'cash' ? 'text-brand' : 'text-text-muted hover:text-text'
            )}
          >
            <FinanceFlashCashIcon size={18} className="shrink-0" />
            <span>Ứng nhanh</span>
            {tab === 'cash' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-full" />
            )}
          </button>
        </div>

        {tab === 'installment' ? (
          <div className="mt-3.5 space-y-3.5">
            {/* Hàng 1: Vay nhanh - Số tiền */}
            <div className="flex items-center justify-between">
              <span className="text-body text-text">Vay nhanh</span>
              <span className="text-title font-extrabold text-text">
                {formatCurrency(loanAmount)}
              </span>
            </div>

            {/* Hàng 2: Kỳ hạn - Chips */}
            <div className="flex items-center justify-between">
              <span className="text-body text-text">Kỳ hạn</span>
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
            <div className="mt-3 rounded-xl bg-brand-surface p-3 flex items-center justify-between">
              <div className="flex items-center gap-1 text-caption text-text font-medium">
                <span>Bạn sẽ trả</span>
                <FinanceInfoIcon size={14} className="text-text-muted" />
              </div>
              <div className="flex flex-col items-end">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-subheading font-extrabold text-brand">
                    {formatCurrency(simulation.monthlyPayment)}
                  </span>
                  <span className="text-caption font-bold text-brand">/tháng</span>
                </div>
                <span className="text-caption text-text-muted mt-0.5">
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
          <div className="mt-3.5 space-y-3.5">
            {/* Mock nội dung tab Ứng nhanh */}
            <div className="flex items-center justify-between">
              <span className="text-body text-text">Hạn mức ứng</span>
              <span className="text-title font-extrabold text-text">5.000.000đ</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body text-text">Thời hạn ứng</span>
              <div className="flex items-center gap-2">
                <SimChip label="30 ngày" active={true} onClick={() => {}} />
                <SimChip label="60 ngày" active={false} onClick={() => {}} />
              </div>
            </div>
            <div className="mt-3 rounded-xl bg-brand-surface p-3 flex items-center justify-between">
              <div className="flex items-center gap-1 text-caption text-text font-medium">
                <span>Bạn sẽ trả</span>
                <FinanceInfoIcon size={14} className="text-text-muted" />
              </div>
              <div className="flex flex-col items-end">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-subheading font-extrabold text-brand">
                    5.100.000đ
                  </span>
                  <span className="text-caption font-bold text-brand">/kỳ</span>
                </div>
                <span className="text-caption text-text-muted mt-0.5">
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
          className="w-full py-2.5 px-3 rounded-lg bg-brand text-white font-semibold text-body flex items-center justify-center gap-1 shadow-sm transition-all active:scale-98 active:opacity-90 cursor-pointer"
        >
          {tab === 'installment' ? 'Kiểm tra tất cả gói vay →' : 'Kiểm tra gói ứng nhanh →'}
        </button>
      </div>
    </div>
  );
}

export default LoanSimulator;
