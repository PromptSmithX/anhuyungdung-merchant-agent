import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconLedgerEye, IconLedgerEyeOff } from '@/ui/icons/partner/LedgerIcons';

export interface RevenueSummaryProps {
  label: string;
  amount?: number;
  isMasked?: boolean;
  onToggleMask?: () => void;
  className?: string;
}

/**
 * Khối doanh thu (nền trắng, căn giữa):
 * - Nhãn xám đổi theo chip/ngày chọn
 * - Số tiền rất to đậm (mặc định 0) + icon mắt (bấm -> ẩn thành ***)
 */
export function RevenueSummary({
  label,
  amount = 0,
  isMasked = false,
  onToggleMask,
  className,
}: RevenueSummaryProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface px-4 pt-2.5 pb-2 flex flex-col items-center justify-center select-none text-center',
        className
      )}
    >
      <span className="text-title text-text-muted font-normal leading-normal">{label}</span>
      <div className="mt-0.5 flex items-center justify-center gap-2">
        {isMasked ? (
          <span className="text-4xl font-extrabold text-text tracking-widest leading-tight">***</span>
        ) : (
          <span className="text-4xl font-extrabold text-text tracking-tight leading-tight tabular">
            {formatCurrency(amount)}
          </span>
        )}
        <button
          type="button"
          onClick={onToggleMask}
          aria-label={isMasked ? 'Hiện doanh thu' : 'Ẩn doanh thu'}
          className="text-text hover:text-text-muted active:scale-90 transition-transform cursor-pointer p-1 -mr-2"
        >
          {isMasked ? <IconLedgerEyeOff size={24} /> : <IconLedgerEye size={24} />}
        </button>
      </div>
    </div>
  );
}

export default RevenueSummary;
