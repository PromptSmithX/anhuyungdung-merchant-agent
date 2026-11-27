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
        'w-full relative flex items-stretch gap-1.5 select-none',
        className
      )}
    >
      {/* 4 cột dịch vụ đủ rộng nhãn chỉ 2 dòng */}
      <div className="flex-1 flex items-start justify-between gap-1 overflow-x-auto scrollbar-none py-0.5">
        {services.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectService?.(item)}
            className="w-service-col flex flex-col items-center shrink-0 cursor-pointer group active:scale-95 transition-transform"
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

      {/* "Xem tất cả": thẻ trắng nhô lên có bóng đổ sang trái, cao bằng hàng. Icon 4 ô xanh dương nét to ~30pt không nền */}
      <button
        type="button"
        onClick={onSeeAll}
        className="w-18 self-stretch bg-surface rounded-2xl shadow-left-shelf flex flex-col items-center justify-center py-2 px-1 shrink-0 cursor-pointer group active:scale-95 transition-transform border border-border/30"
      >
        <IconGridAll size={30} />
        <span className="text-label font-medium text-text text-center leading-tight mt-1 whitespace-nowrap">
          Xem tất cả
        </span>
      </button>
    </div>
  );
}

export default PartnerServiceRow;
