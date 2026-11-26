import { cn } from '@/lib/utils';
import { IconMomoLogo, IconCopy } from '@/ui/icons';

export interface BankAccountCardProps {
  bankLabel?: string;
  bankName: string;
  accountLabel?: string;
  accountNumber: string;
  ownerLabel?: string;
  ownerName: string;
  onCopy?: () => void;
  className?: string;
}

/**
 * BankAccountCard (nhan_tien/0): thẻ "Ngân hàng nhận": header magenta đậm + logo MoMo tròn,
 * thân trắng viền hồng với số tài khoản (SĐT) + nút sao chép và tên chủ tài khoản.
 */
export function BankAccountCard({
  bankLabel = 'Ngân hàng nhận',
  bankName,
  accountLabel = 'Số tài khoản (SĐT của bạn)',
  accountNumber,
  ownerLabel = 'Chủ tài khoản',
  ownerName,
  onCopy,
  className,
}: BankAccountCardProps) {
  return (
    <div
      className={cn(
        'w-full rounded-md overflow-hidden border border-brand-border bg-surface select-none',
        className
      )}
    >
      <div className="h-17 bg-brand-strong flex items-center gap-2.5 px-3 text-white">
        <span className="shrink-0 w-8 h-8 rounded-full bg-surface flex items-center justify-center">
          <IconMomoLogo size={22} variant="square" />
        </span>
        <div className="min-w-0 flex flex-col">
          <span className="text-label leading-5 text-white/90">{bankLabel}</span>
          <span className="text-title font-semibold leading-6 truncate">{bankName}</span>
        </div>
      </div>

      <div className="px-3 pt-3.5 pb-2.75">
        <p className="text-label text-text-muted leading-4.5">{accountLabel}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-title font-semibold text-text tabular leading-6">
            {accountNumber}
          </span>
          <button
            type="button"
            onClick={onCopy}
            aria-label="Sao chép số tài khoản"
            className="w-6 h-6 flex items-center justify-center cursor-pointer"
          >
            <IconCopy size={18} />
          </button>
        </div>

        <p className="mt-2 text-label text-text-muted leading-4.5">{ownerLabel}</p>
        <p className="mt-0.5 text-title font-semibold text-text leading-6 uppercase">{ownerName}</p>
      </div>
    </div>
  );
}

export default BankAccountCard;
