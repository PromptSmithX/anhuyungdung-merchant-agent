import { cn } from '@/lib/utils';
import { DEFAULT_TOP_ACTIONS } from '../types';

export interface TopActionsProps {
  onActionClick?: (id: string, label: string) => void;
  className?: string;
}

/**
 * TopActions: 4 nút tiện ích đỉnh trên nền header xanh lime
 * Bố cục: Nạp/Rút | Nhận tiền | QR Thanh toán | Ví tiện ích
 * - Ô icon: 40×40pt, bo góc 14pt (rounded-tile), nền trắng
 * - Nhãn: 14pt regular (text-body font-normal), 1 dòng đầy đủ không bị cắt "..."
 */
export function TopActions({ onActionClick, className }: TopActionsProps) {
  return (
    <div
      role="region"
      aria-label="Tiện ích nhanh đầu trang"
      className={cn(
        'w-full grid grid-cols-4 gap-0 px-1 pt-1 pb-1 select-none',
        className
      )}
    >
      {DEFAULT_TOP_ACTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onActionClick?.(item.id, item.label)}
          className="flex flex-col items-center justify-center py-1 px-0.5 group cursor-pointer transition-transform active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md"
        >
          <div className="w-10 h-10 rounded-tile bg-surface overflow-hidden shadow-xs border border-white/60 flex items-center justify-center group-hover:shadow-card transition-shadow shrink-0">
            {item.icon}
          </div>
          <span className="mt-1.5 text-caption font-normal text-text text-center tracking-tight leading-none whitespace-nowrap">
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}

export default TopActions;
