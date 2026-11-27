import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

export interface TransactionSearchProps {
  value?: string;
  onChange?: (value: string) => void;
  onReconcileClick?: () => void;
  className?: string;
}

/**
 * Thanh tìm kiếm giao dịch:
 * - Ô "Tìm kiếm giao dịch" nền xám bo full, kính lúp
 * - Link hồng "Xem đối soát" bên phải
 */
export function TransactionSearch({
  value = '',
  onChange,
  onReconcileClick,
  className,
}: TransactionSearchProps) {
  return (
    <div className={cn('w-full flex items-center justify-between gap-3 select-none', className)}>
      {/* Ô tìm kiếm bo tròn nền xám */}
      <div className="flex-1 flex items-center bg-bg rounded-full px-3.5 py-2 gap-2 text-text">
        <Search className="w-4 h-4 text-text-subtle shrink-0" aria-hidden="true" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Tìm kiếm giao dịch"
          className="w-full bg-transparent text-title text-text placeholder:text-text-subtle focus:outline-none min-w-0"
        />
      </div>

      {/* Link hồng Xem đối soát */}
      <button
        type="button"
        onClick={onReconcileClick}
        className="shrink-0 text-brand hover:text-brand-strong text-title font-semibold cursor-pointer active:scale-95 transition-transform"
      >
        Xem đối soát
      </button>
    </div>
  );
}

export default TransactionSearch;
