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
        'bg-brand hover:bg-brand-strong text-brand-fg font-bold text-title px-5 py-2.5 rounded-full shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer select-none',
        className
      )}
      aria-label="Ghi chép giao dịch"
    >
      <span className="text-xl font-bold leading-none">+</span>
      <span>Ghi chép GD</span>
    </button>
  );
}

export default RecordTransactionFab;
