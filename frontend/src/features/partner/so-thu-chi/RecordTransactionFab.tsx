import { cn } from '@/lib/utils';

export interface RecordTransactionFabProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Nút nổi FAB "+ Ghi chép GD":
 * Nút hồng bo full, chữ trắng đậm lớn, nổi góc dưới phải ngay trên tab bar.
 */
export function RecordTransactionFab({ onClick, className }: RecordTransactionFabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'h-11 px-5 bg-brand hover:bg-brand-strong text-brand-fg font-bold text-heading rounded-full shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer select-none leading-none',
        className
      )}
      aria-label="Ghi chép giao dịch"
    >
      <span className="text-xl font-bold leading-none mb-0.5">+</span>
      <span className="text-heading font-bold leading-none">Ghi chép GD</span>
    </button>
  );
}

export default RecordTransactionFab;
