import { Banknote, ChevronRight, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MOCK_BUSINESS_RESERVES, type BusinessReserveItem } from './data';

export interface BusinessReserveSectionProps {
  items?: BusinessReserveItem[];
  onHeaderClick?: () => void;
  onSelectItem?: (item: BusinessReserveItem) => void;
  className?: string;
}

export function BusinessReserveSection({
  items = MOCK_BUSINESS_RESERVES,
  onHeaderClick,
  onSelectItem,
  className,
}: BusinessReserveSectionProps) {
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
        className="w-full flex items-center justify-between text-left cursor-pointer"
      >
        <h2 className="text-title font-bold text-text">Khoản dự phòng kinh doanh</h2>
        <ChevronRight className="w-5 h-5 text-text shrink-0" aria-hidden="true" />
      </button>

      <div className="grid grid-cols-2 gap-2.5 items-stretch">
        {items.map((item) => {
          const isPink = item.tone === 'pink';
          return (
            <div
              key={item.id}
              className={cn(
                'rounded-xl p-3 border flex flex-col justify-between gap-2.5',
                isPink
                  ? 'bg-brand-soft border-brand-border/30'
                  : 'bg-partner-yellow-banner border-partner-yellow-border'
              )}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  {isPink ? (
                    <CreditCard className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                  ) : (
                    <Banknote className="w-4 h-4 text-partner-teal shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-label font-bold text-text leading-tight">
                    {item.title}
                  </span>
                </div>
                <p className="text-caption text-text-muted leading-snug tabular text-pretty">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectItem?.(item)}
                className="self-end text-caption font-semibold text-brand hover:opacity-80 cursor-pointer transition-opacity"
              >
                Xem chi tiết
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BusinessReserveSection;
