import { cn } from '@/lib/utils';
import { DEFAULT_QUICK_ACTIONS } from '../types';

export interface QuickActionsGridProps {
  onActionClick?: (id: string, label: string) => void;
  className?: string;
}

/**
 * QuickActionsGrid: Lưới 12 tiện ích nhanh 4 cột × 3 hàng trên trang chủ
 * Đặt trực tiếp trên nền trang (không nằm trong card trắng bo góc).
 * - 4 cột chia đều, hàng cao ~83pt (khớp y 640/805/965 trong ảnh 0 @2x)
 * - Icon: ~36pt vector SVG màu đặc trưng
 * - Nhãn: 14pt regular (text-body font-normal), căn giữa, tối đa 2 dòng, text-text (#1C1C1E)
 */
export function QuickActionsGrid({ onActionClick, className }: QuickActionsGridProps) {
  return (
    <section
      aria-label="Lưới dịch vụ tiện ích MoMo"
      className={cn('w-full px-1 py-1 select-none', className)}
    >
      <div className="grid grid-cols-4 gap-x-2 gap-y-2">
        {DEFAULT_QUICK_ACTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.highlight ? 'Đối tác MoMo – có trợ lý Moni AI' : undefined}
            onClick={() => onActionClick?.(item.id, item.label)}
            className="flex flex-col items-center justify-start text-center group cursor-pointer transition-transform active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md p-1 min-h-20"
          >
            {item.highlight ? (
              <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                <span
                  aria-hidden="true"
                  className="partner-tile-glow pointer-events-none absolute inset-0 rounded-tile bg-brand/35 ring-2 ring-brand/40"
                />
                <span className="partner-tile-bob relative z-10 inline-flex items-center justify-center transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  {item.icon}
                </span>
                <span
                  aria-hidden="true"
                  className="partner-badge-shimmer absolute -top-1.5 -right-5 z-20 overflow-hidden h-3.5 px-1.5 rounded-full bg-brand text-brand-fg text-micro font-bold flex items-center justify-center leading-none whitespace-nowrap shadow-xs ring-1 ring-surface pointer-events-none"
                >
                  Moni AI
                </span>
              </div>
            ) : (
              <div className="w-9 h-9 flex items-center justify-center transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 shrink-0">
                {item.icon}
              </div>
            )}

            <span className="mt-1 text-caption text-text font-normal leading-snug text-center whitespace-pre-line line-clamp-2 min-h-7 flex items-center justify-center">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActionsGrid;
