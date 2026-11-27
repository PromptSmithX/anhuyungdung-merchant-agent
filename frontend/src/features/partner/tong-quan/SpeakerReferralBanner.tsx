import { cn } from '@/lib/utils';
import { IconSpeakerPink } from '@/ui/icons/partner/OverviewIcons';

export interface SpeakerReferralBannerProps {
  onReferClick?: () => void;
  className?: string;
}

export function SpeakerReferralBanner({ onReferClick, className }: SpeakerReferralBannerProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface border border-border rounded-2xl shadow-card overflow-hidden select-none flex flex-col',
        className
      )}
    >
      {/* Nửa trên nền hồng nhạt với sọc caro hồng bên phải */}
      <div className="w-full bg-brand-surface relative p-4 flex items-center justify-between overflow-hidden">
        {/* Họa tiết caro sọc hồng trang trí bên phải */}
        <div
          className="absolute right-0 top-0 bottom-0 w-36 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, var(--color-brand) 0, var(--color-brand) 2px, transparent 0, transparent 8px)',
          }}
        />

        {/* Nội dung bên trái */}
        <div className="flex-1 min-w-0 z-10 pr-2">
          <div className="text-subheading font-black text-text leading-tight">
            Giới thiệu Loa nhận <br />
            tiền mặt{' '}
            <span className="bg-brand text-white px-1.5 py-0.5 rounded-md inline-block">
              từ 150k
            </span>
          </div>

          <div className="text-caption font-bold text-text leading-snug mt-1.5">
            Bạn bè giảm{' '}
            <span className="bg-brand text-white px-1.5 py-0.5 rounded-md inline-block">
              nửa giá
            </span>{' '}
            khi mua
          </div>

          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-brand bg-surface text-micro font-medium text-brand self-start mt-2 shadow-2xs">
            <IconSpeakerPink size={12} />
            <span>Loa Thông Báo Chuyển Khoản</span>
          </div>
        </div>

        {/* Minh hoạ SVG cái loa hồng + 2 sticker */}
        <div className="w-32 h-28 shrink-0 z-10 flex items-center justify-center relative">
          <svg viewBox="0 0 130 110" className="w-full h-full" fill="none" aria-hidden="true">
            {/* Thân Loa / Chân đế QR màu hồng */}
            <rect x="42" y="20" width="46" height="66" rx="8" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="2" />
            {/* Màn hình QR trắng trên loa */}
            <rect x="49" y="32" width="32" height="32" rx="4" fill="var(--color-surface)" />
            {/* Lưới QR mini giả lập */}
            <rect x="53" y="36" width="8" height="8" rx="1" fill="var(--color-brand-strong)" />
            <rect x="69" y="36" width="8" height="8" rx="1" fill="var(--color-brand-strong)" />
            <rect x="53" y="52" width="8" height="8" rx="1" fill="var(--color-brand-strong)" />
            <rect x="65" y="48" width="12" height="12" rx="1" fill="var(--color-brand-strong)" opacity="0.8" />

            {/* Đáy loa */}
            <rect x="36" y="80" width="58" height="14" rx="4" fill="var(--color-brand-strong)" />
            <circle cx="65" cy="87" r="3" fill="var(--color-surface)" />

            {/* Sticker 1: +150k ở trên */}
            <g transform="translate(68, 4)">
              <rect width="58" height="20" rx="6" fill="var(--color-surface)" stroke="var(--color-success)" strokeWidth="1.2" />
              <text x="6" y="9" fill="var(--color-text-muted)" fontSize="7" fontWeight="500">Giới thiệu mua loa</text>
              <text x="12" y="17" fill="var(--color-success)" fontSize="9" fontWeight="bold">+150k</text>
            </g>

            {/* Sticker 2: -50% ở bên trái */}
            <g transform="translate(4, 38)">
              <rect width="48" height="20" rx="6" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="1.2" />
              <text x="6" y="9" fill="var(--color-text-muted)" fontSize="7" fontWeight="500">Bạn bè mua</text>
              <text x="10" y="17" fill="var(--color-brand)" fontSize="9" fontWeight="bold">-50%</text>
            </g>

            {/* Hình khối bàn tay nâng đỡ tối giản */}
            <path d="M26 95 Q45 88 52 92" stroke="var(--color-partner-orange)" strokeWidth="4" strokeLinecap="round" />
            <path d="M104 95 Q85 88 78 92" stroke="var(--color-partner-orange)" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Nửa dưới trắng */}
      <div className="w-full bg-surface p-3.5 flex items-center justify-between border-t border-border/40">
        <div className="flex flex-col">
          <span className="text-body font-bold text-text leading-tight">
            Nhận 150K liền tay!
          </span>
          <span className="text-caption text-text-muted mt-0.5">
            Khi giới thiệu Loa
          </span>
        </div>

        <button
          type="button"
          onClick={onReferClick}
          className="px-5 py-2 rounded-full bg-brand text-white font-bold text-caption cursor-pointer hover:opacity-90 transition-opacity active:scale-95 shadow-xs whitespace-nowrap"
        >
          Giới thiệu ngay
        </button>
      </div>
    </div>
  );
}

export default SpeakerReferralBanner;
