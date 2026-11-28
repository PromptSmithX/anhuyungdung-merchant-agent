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
        return <IconSpeakerPink size={22} />;
      case 'qr2':
        return <IconQr20 size={22} />;
      case 'hkd':
        return <IconHkdLink size={22} />;
      case 'global_pay':
        return <IconGlobalPay size={22} />;
    }
  };

  return (
    <div
      className={cn(
        'w-full relative flex items-stretch gap-2 select-none',
        className
      )}
    >
      {/* 4 cột dịch vụ nằm trong thẻ TRẮNG bo 16 */}
      <div className="flex-1 bg-surface border border-border/60 rounded-2xl shadow-card py-2.5 px-1.5 flex items-start justify-between gap-1 overflow-x-auto scrollbar-none">
        {services.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectService?.(item)}
            style={{ width: 78, minWidth: 78 }}
            className="flex flex-col items-center shrink-0 cursor-pointer group active:scale-95 transition-transform"
          >
            {/* Ô icon ~36pt, nền hồng rất nhạt */}
            <div className="relative w-9 h-9 rounded-xl bg-partner-service-pink flex items-center justify-center group-hover:bg-brand-soft transition-colors">
              {renderIcon(item.icon)}
              {item.badge && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-micro font-bold px-1.5 py-0.5 rounded-full leading-none shadow-2xs">
                  {item.badge}
                </span>
              )}
            </div>
            {/* Nhãn 2 dòng, chữ xám cỡ caption-13 */}
            <span className="text-label text-text-muted text-center leading-tight whitespace-pre-line mt-1.5">
              {item.title}
            </span>
          </button>
        ))}
      </div>

      {/* Ô "Xem tất cả" chỉ là thẻ trắng nổi có bóng, chữ ~14 */}
      <button
        type="button"
        onClick={onSeeAll}
        style={{ width: 72 }}
        className="self-stretch bg-surface border border-border/60 rounded-2xl shadow-card flex flex-col items-center justify-center py-2 px-1 shrink-0 cursor-pointer group active:scale-95 transition-transform"
      >
        <IconGridAll size={30} />
        <span className="text-body font-medium text-text text-center leading-tight mt-1 whitespace-nowrap">
          Xem tất cả
        </span>
      </button>
    </div>
  );
}

export default PartnerServiceRow;
