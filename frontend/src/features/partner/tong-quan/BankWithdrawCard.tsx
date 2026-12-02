import { ChevronRight, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconMomoLogo } from '@/ui/icons';
import { IconPouchRed } from '@/ui/icons/partner/OverviewIcons';

export interface BankWithdrawCardProps {
  momoWalletAmount: number;
  pocketAmount: number;
  freeLimitRemaining: number;
  onHeaderClick?: () => void;
  onWithdrawMomo?: () => void;
  onWithdrawPocket?: () => void;
  className?: string;
}

export function BankWithdrawCard({
  momoWalletAmount,
  pocketAmount,
  freeLimitRemaining,
  onHeaderClick,
  onWithdrawMomo,
  onWithdrawPocket,
  className,
}: BankWithdrawCardProps) {
  return (
    <section
      className={cn(
        'w-full bg-surface border border-border/80 rounded-2xl p-4 shadow-card flex flex-col gap-3 select-none',
        className
      )}
    >
      <button
        type="button"
        onClick={onHeaderClick}
        className="w-full flex items-center justify-between text-left cursor-pointer hover:opacity-80 transition-opacity"
      >
        <h2 className="text-title font-bold text-text leading-snug">
          Rút tiền về ngân hàng
        </h2>
        <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
      </button>

      <div className="grid grid-cols-2 gap-2.5 items-stretch">
        <button
          type="button"
          onClick={onWithdrawMomo}
          className="rounded-xl border border-dashed border-border p-3 flex flex-col gap-2 text-left cursor-pointer hover:border-brand/50 transition-colors"
        >
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <IconMomoLogo size={18} className="shrink-0" />
              <span className="text-caption text-text-muted truncate">Từ Ví MoMo</span>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </div>
          <span className="text-title font-bold text-text tabular">
            {formatCurrency(momoWalletAmount)}
          </span>
        </button>

        <button
          type="button"
          onClick={onWithdrawPocket}
          className="rounded-xl border border-dashed border-border p-3 flex flex-col gap-2 text-left cursor-pointer hover:border-brand/50 transition-colors"
        >
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <IconPouchRed size={18} className="shrink-0" />
              <span className="text-caption text-text-muted truncate">Từ Túi Thần Tài</span>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
          </div>
          <span className="text-title font-bold text-text tabular">
            {formatCurrency(pocketAmount)}
          </span>
        </button>
      </div>

      <div className="flex items-start gap-1.5 text-text-muted">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-caption leading-snug tabular">
          Hạn mức rút tiền miễn phí trong tháng còn lại{' '}
          <span className="font-medium text-text">{formatCurrency(freeLimitRemaining)}</span>.
        </p>
      </div>
    </section>
  );
}

export default BankWithdrawCard;
