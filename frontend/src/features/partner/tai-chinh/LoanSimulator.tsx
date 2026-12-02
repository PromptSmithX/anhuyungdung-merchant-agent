import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { SimChip } from './SimChip';
import { getLoanSimulation, type LoanTab, type LoanTermMonths } from './data';
import { FinanceInfoIcon } from '@/ui/icons/partner/FinanceIcons';

export interface LoanSimulatorProps {
  onActionClick?: (tab: LoanTab) => void;
  className?: string;
}

export function LoanSimulator({ onActionClick, className }: LoanSimulatorProps) {
  const [tab, setTab] = useState<LoanTab>('tra-gop');
  const [termMonths, setTermMonths] = useState<LoanTermMonths>(12);

  const simulation = getLoanSimulation(tab, termMonths);

  return (
    <article
      className={cn(
        'w-full bg-surface rounded-lg border border-border shadow-card p-4 flex flex-col gap-3 select-none',
        className
      )}
    >
      {/* Tabs: Vay trả góp | Ứng nhanh */}
      <div role="tablist" aria-label="Loại khoản vay tính thử" className="grid grid-cols-2 border-b border-border text-center">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'tra-gop'}
          onClick={() => setTab('tra-gop')}
          className={cn(
            'py-2 border-b-2 text-body font-bold transition-colors cursor-pointer',
            tab === 'tra-gop'
              ? 'border-brand text-brand'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          Vay trả góp
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ung-nhanh'}
          onClick={() => setTab('ung-nhanh')}
          className={cn(
            'py-2 border-b-2 text-body font-bold transition-colors cursor-pointer',
            tab === 'ung-nhanh'
              ? 'border-brand text-brand'
              : 'border-transparent text-text-muted hover:text-text'
          )}
        >
          Ứng nhanh
        </button>
      </div>

      {/* Hàng 1: Loại vay & Số tiền */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-body text-text-muted">{simulation.typeLabel}</span>
        <span className="text-heading font-bold text-text tabular">
          {formatCurrency(simulation.principal)}
        </span>
      </div>

      {/* Hàng 2: Kỳ hạn */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-body text-text-muted">Kỳ hạn</span>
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

      {/* Hộp kết quả */}
      <div className="rounded-md bg-brand-soft p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0 text-body text-text font-medium">
          <span>Bạn sẽ trả</span>
          <FinanceInfoIcon size={16} className="text-brand shrink-0" />
        </div>
        <div className="text-right">
          <p className="text-title font-bold text-brand tabular">
            {`${formatCurrency(simulation.monthlyPayment)}/tháng`}
          </p>
          <p className="text-caption text-text-muted tabular">
            {`(Khoảng ${formatCurrency(simulation.dailyPayment)}/ngày)`}
          </p>
        </div>
      </div>

      {/* CTA */}
      <button
        type="button"
        onClick={() => onActionClick?.(tab)}
        className="w-full py-3 px-4 rounded-full bg-brand hover:bg-brand-strong text-brand-fg text-body font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>Kiểm tra tất cả gói vay</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </article>
  );
}

export default LoanSimulator;
