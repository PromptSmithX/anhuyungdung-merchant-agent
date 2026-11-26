import { cn } from '@/lib/utils';
import { IconVipHexagon } from '@/ui/icons';

export interface VipLevelBannerProps {
  name: string;
  tierLabel?: string;
  onViewBenefits?: () => void;
  className?: string;
}

/** VipLevelBanner (nhan_tien/4): huy hiệu lục giác 3D, tên, pill hạng và link "Xem ưu đãi mỗi hạng ›". */
export function VipLevelBanner({
  name,
  tierLabel = 'TIÊU CHUẨN',
  onViewBenefits,
  className,
}: VipLevelBannerProps) {
  return (
    <div className={cn('w-full flex items-center gap-3 px-4.5 select-none', className)}>
      <IconVipHexagon size={64} className="shrink-0" />
      <div className="min-w-0 flex flex-col gap-1.5">
        <h2 className="text-subheading font-bold text-text leading-7 truncate">{name}</h2>
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 h-5.5 px-2.5 rounded-full bg-linear-to-r from-brand/65 to-brand/35 text-white text-label font-medium tracking-wide flex items-center">
            {tierLabel}
          </span>
          <button
            type="button"
            onClick={onViewBenefits}
            className="flex items-center gap-1 text-caption font-bold text-brand cursor-pointer whitespace-nowrap"
          >
            <span aria-hidden="true">·</span>
            Xem ưu đãi mỗi hạng
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default VipLevelBanner;
