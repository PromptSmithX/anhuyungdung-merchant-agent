import { cn } from '@/lib/utils';
import { DEFAULT_QUICK_ACTIONS } from '../types';

export interface QuickActionsGridProps {
  onActionClick?: (id: string, label: string) => void;
  className?: string;
}

/**
 * QuickActionsGrid: Lưới 12 tiện ích nhanh 4 cột × 3 hàng trên trang chủ
 * Chuẩn số đo theo Spec MoMo:
 * - 4 cột chia đều, khoảng cách dòng 16pt, cột 8pt
 * - Icon: 36 × 36pt vector SVG màu đặc trưng
 * - Nhãn: 12pt (caption), căn giữa, tối đa 2 dòng, text-text (#1C1C1E)
 */
export function QuickActionsGrid({ onActionClick, className }: QuickActionsGridProps) {
  return (
    <section
      aria-label="Lưới dịch vụ tiện ích MoMo"
      className={cn(
        'w-full bg-surface rounded-lg p-3.5 shadow-card border border-border/80 select-none',
        className
      )}
    >
      <div className="grid grid-cols-4 gap-x-2 gap-y-4">
        {DEFAULT_QUICK_ACTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onActionClick?.(item.id, item.label)}
            className="flex flex-col items-center justify-start text-center group cursor-pointer transition-transform active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md p-1"
          >
            <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-105">
              {item.icon}
            </div>

            <span className="mt-1 text-caption text-text font-normal leading-tight text-center whitespace-pre-line line-clamp-2 min-h-7 flex items-center justify-center">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActionsGrid;
