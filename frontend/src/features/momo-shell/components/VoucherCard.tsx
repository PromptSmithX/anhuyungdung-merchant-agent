import { cn } from '@/lib/utils';
import { IconCoinMomo, IconVoucherBulb, IconVoucherBill } from '@/ui/icons';
import type { ReceiveVoucher } from '../receiveMoney';

export interface VoucherCardProps {
  voucher: ReceiveVoucher;
  onClick?: (voucher: ReceiveVoucher) => void;
  className?: string;
}

function TagIcon({ kind }: { kind: ReceiveVoucher['tagIcon'] }) {
  if (kind === 'bulb') return <IconVoucherBulb size={20} />;
  if (kind === 'bill') return <IconVoucherBill size={20} />;
  return (
    <span className="w-5 h-5 rounded-full bg-violet-500 text-white text-micro font-bold flex items-center justify-center">
      %
    </span>
  );
}

/**
 * VoucherCard (nhan_tien/1..2): thẻ đổi xu 154×171pt: nhãn dịch vụ, tiêu đề, điều kiện,
 * đường gạch đứt có 2 vết khía bán nguyệt, giá xu cam + giá gốc gạch ngang.
 */
export function VoucherCard({ voucher, onClick, className }: VoucherCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(voucher)}
      className={cn(
        'relative w-38.5 h-42.5 shrink-0 rounded-lg bg-surface border border-border/60 shadow-card text-left flex flex-col cursor-pointer select-none overflow-hidden',
        className
      )}
    >
      <div className="h-30.5 px-3 pt-2 flex flex-col">
        <div className="h-9.5 rounded-md bg-bg/60 flex items-center gap-2.5 px-2.5">
          <span className="shrink-0 w-5 h-5 flex items-center justify-center">
            <TagIcon kind={voucher.tagIcon} />
          </span>
          <span className="text-caption text-text-muted truncate">{voucher.tag}</span>
        </div>
        <p className="mt-2.5 text-title font-semibold text-text leading-6 truncate">{voucher.title}</p>
        <p className="text-caption text-text-subtle leading-5 line-clamp-2">{voucher.desc}</p>
      </div>

      {/* Đường gạch đứt + 2 vết khía */}
      <div className="relative h-0 w-full">
        <span className="absolute inset-x-3 top-0 border-t border-dashed border-border" aria-hidden="true" />
        <span className="absolute -left-1.75 -top-1.75 w-3.5 h-3.5 rounded-full bg-bg border border-border/60" aria-hidden="true" />
        <span className="absolute -right-1.75 -top-1.75 w-3.5 h-3.5 rounded-full bg-bg border border-border/60" aria-hidden="true" />
      </div>

      <div className="flex-1 flex items-center justify-center gap-1.5">
        <IconCoinMomo size={18} />
        <span className="text-body font-bold text-accent tabular">{voucher.coins}</span>
        <span className="text-caption text-text-subtle line-through tabular">{voucher.original}</span>
      </div>
    </button>
  );
}

export default VoucherCard;
