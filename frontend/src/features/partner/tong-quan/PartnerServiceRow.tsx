import { cn } from '@/lib/utils';
import { OVERVIEW_SERVICES, type ServiceItem } from './data';
import {
  IconSpeakerPink,
  IconQr20,
  IconHkdLink,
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
        return <IconSpeakerPink size={22} />;
      case 'qr2':
        return <IconQr20 size={22} />;
      case 'hkd':
        return <IconHkdLink size={22} />;
    }
  };

  return (
    <section
      className={cn(
        'w-full bg-surface border border-border/80 rounded-2xl p-3 shadow-card select-none',
        className
      )}
    >
      <div className="grid grid-cols-4 gap-1.5 text-center items-start">
        {services.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectService?.(item)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform px-0.5"
          >
            <div className="relative w-10 h-10 rounded-xl bg-partner-service-pink flex items-center justify-center group-hover:bg-brand-soft transition-colors">
              {renderIcon(item.icon)}
              {item.badge && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-micro font-bold px-1.5 py-0.5 rounded-full leading-none shadow-2xs">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-caption text-text leading-tight text-pretty">
              {item.title}
            </span>
          </button>
        ))}

        <button
          type="button"
          onClick={onSeeAll}
          className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform px-0.5"
        >
          <div className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center group-hover:bg-border/60 transition-colors">
            <IconGridAll size={22} />
          </div>
          <span className="text-caption text-text leading-tight text-pretty">
            Xem tất cả
          </span>
        </button>
      </div>
    </section>
  );
}

export default PartnerServiceRow;
