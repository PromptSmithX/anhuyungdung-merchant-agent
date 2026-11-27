import { cn } from '@/lib/utils';
import { OVERVIEW_SERVICES, type ServiceItem } from './data';
import {
  IconSpeakerPink,
  IconQr20,
  IconHkdLink,
  IconGlobalPay,
  IconGridAll,
} from '@/ui/icons/partner/OverviewIcons';

export interface PartnerServiceRowProps {
  services?: ServiceItem[];
  onSelectService?: (service: ServiceItem) => void;
  onSeeAll?: () => void;
  className?: string;
}

export function PartnerServiceRow({
  services = OVERVIEW_SERVICES,
  onSelectService,
  onSeeAll,
  className,
}: PartnerServiceRowProps) {
  const renderIcon = (icon: ServiceItem['icon']) => {
    switch (icon) {
      case 'speaker':
        return <IconSpeakerPink size={24} />;
      case 'qr2':
        return <IconQr20 size={24} />;
      case 'hkd':
        return <IconHkdLink size={24} />;
      case 'global_pay':
        return <IconGlobalPay size={24} />;
    }
  };

  return (
    <div
      className={cn(
        'w-full bg-surface border border-border rounded-2xl p-3 shadow-card relative select-none overflow-hidden',
        className
      )}
    >
      {/* 4 ô dịch vụ cuộn ngang */}
      <div className="flex items-start gap-2.5 overflow-x-auto scrollbar-none pr-20 py-0.5">
        {services.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectService?.(item)}
            className="flex flex-col items-center shrink-0 cursor-pointer group active:scale-95 transition-transform w-15"
          >
            <div className="relative w-12 h-12 rounded-xl bg-brand-surface/70 flex items-center justify-center group-hover:bg-brand-surface transition-colors">
              {renderIcon(item.icon)}
              {item.badge && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-micro font-bold px-1.5 py-0.5 rounded-full leading-none shadow-xs">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-caption text-text-muted text-center leading-tight whitespace-pre-line mt-1.5">
              {item.title}
            </span>
          </button>
        ))}
      </div>

      {/* Ô thứ 5 "Xem tất cả" cố định bên phải với gradient fade */}
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-surface flex items-center justify-center pr-2 pl-1 before:absolute before:right-full before:inset-y-0 before:w-4 before:bg-gradient-to-r before:from-transparent before:to-surface pointer-events-none">
        <button
          type="button"
          onClick={onSeeAll}
          className="flex flex-col items-center cursor-pointer pointer-events-auto group active:scale-95 transition-transform"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-border/60 flex items-center justify-center group-hover:bg-slate-100 transition-colors">
            <IconGridAll size={22} />
          </div>
          <span className="text-caption font-medium text-text text-center leading-tight mt-1.5 whitespace-nowrap">
            Xem tất cả
          </span>
        </button>
      </div>
    </div>
  );
}

export default PartnerServiceRow;
