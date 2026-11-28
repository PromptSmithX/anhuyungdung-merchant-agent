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
        'w-full bg-surface border border-border/80 rounded-2xl shadow-card overflow-hidden select-none flex flex-col',
        className
      )}
    >
      {/* Nửa trên cao ~230pt (như ảnh gốc), nền hồng nhạt */}
      <div className="w-full bg-brand-surface relative px-4 pt-4 pb-3 flex items-stretch justify-between overflow-hidden h-banner-hero">
        {/* Họa tiết caro sọc hồng trang trí bên phải */}
        <div
          className="absolute right-0 top-0 bottom-0 w-44 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, var(--color-brand) 0, var(--color-brand) 2px, transparent 0, transparent 8px)',
          }}
        />

        {/* Nội dung bên trái */}
        <div className="flex-1 min-w-0 z-10 pr-1 flex flex-col justify-between py-0.5">
          <div>
            {/* Tiêu đề ~22 bold: dòng 1 "Giới thiệu Loa nhận", dòng 2 "tiền mặt từ 150k" */}
            <h3 className="text-banner-title font-bold text-text leading-tight tracking-tight">
              <span className="whitespace-nowrap">Giới thiệu Loa nhận</span> <br />
              <span className="whitespace-nowrap">
                tiền mặt{' '}
                <span className="bg-brand text-brand-fg px-1.5 py-0.5 rounded-md inline-block">
                  từ 150k
                </span>
              </span>
            </h3>

            {/* "Bạn bè giảm nửa giá / khi mua" xuống dòng như ảnh */}
            <div className="text-search font-bold text-text leading-snug mt-2.5">
              Bạn bè giảm{' '}
              <span className="bg-brand text-brand-fg px-1.5 py-0.5 rounded-md inline-block">
                nửa giá
              </span>{' '}
              <br />
              khi mua
            </div>
          </div>

          {/* Nhãn "Loa Thông Báo Chuyển Khoản" nằm sát đáy trái dạng tag vuông bo nhỏ 2 dòng */}
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-brand-border/40 bg-surface text-micro font-medium text-text self-start mt-4 shadow-2xs">
            <IconSpeakerPink size={14} className="shrink-0 text-brand" />
            <div className="flex flex-col leading-tight">
              <span>Loa Thông Báo</span>
              <span>Chuyển Khoản</span>
            </div>
          </div>
        </div>

        {/* Minh hoạ loa/QR chiếm nửa phải và cao gần hết khối (~210pt) */}
        <div className="w-44 h-52 shrink-0 z-10 flex items-center justify-center relative">
          <svg viewBox="0 0 170 215" className="w-full h-full" fill="none" aria-hidden="true">
            {/* Background halo */}
            <circle cx="110" cy="115" r="72" fill="var(--color-brand-soft)" fillOpacity="0.8" />

            {/* Người / Chủ tiệm nền sau */}
            {/* Tóc */}
            <path d="M96 28 C96 16 138 16 138 28 C138 38 135 44 132 48 C122 50 106 50 100 48 Z" fill="var(--color-text)" />
            {/* Khuôn mặt tươi cười */}
            <circle cx="117" cy="38" r="14" fill="var(--color-partner-cream)" />
            {/* Mắt & Miệng cười */}
            <path d="M109 36 Q112 34 115 36" stroke="var(--color-text)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M120 36 Q123 34 126 36" stroke="var(--color-text)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M113 43 Q117 47 121 43" stroke="var(--color-brand)" strokeWidth="1.5" strokeLinecap="round" />
            {/* Áo xanh navy tiệm */}
            <path d="M96 52 L138 52 L146 100 L88 100 Z" fill="var(--color-brand-strong)" />

            {/* Khối Loa MoMo màu hồng ở trung tâm */}
            <g transform="translate(68, 62)">
              {/* Thân loa hồng bo tròn góc */}
              <rect x="0" y="0" width="76" height="108" rx="14" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="2.5" />
              {/* Đỉnh viền cong loa */}
              <path d="M12 0 Q38 6 64 0" stroke="var(--color-brand-strong)" strokeWidth="2" />
              
              {/* Màn hình QR vuông trắng lớn ở giữa */}
              <rect x="9" y="16" width="58" height="58" rx="8" fill="var(--color-surface)" />
              
              {/* Mã QR giả lập chi tiết */}
              {/* 3 góc định vị QR */}
              <rect x="15" y="22" width="13" height="13" rx="2" fill="var(--color-brand)" />
              <rect x="18" y="25" width="7" height="7" rx="1" fill="var(--color-surface)" />
              <rect x="20" y="27" width="3" height="3" fill="var(--color-brand)" />

              <rect x="48" y="22" width="13" height="13" rx="2" fill="var(--color-brand)" />
              <rect x="51" y="25" width="7" height="7" rx="1" fill="var(--color-surface)" />
              <rect x="53" y="27" width="3" height="3" fill="var(--color-brand)" />

              <rect x="15" y="55" width="13" height="13" rx="2" fill="var(--color-brand)" />
              <rect x="18" y="58" width="7" height="7" rx="1" fill="var(--color-surface)" />
              <rect x="20" y="60" width="3" height="3" fill="var(--color-brand)" />

              {/* Lưới điểm QR */}
              <rect x="33" y="24" width="4" height="4" fill="var(--color-brand-strong)" />
              <rect x="39" y="28" width="4" height="4" fill="var(--color-brand-strong)" />
              <rect x="33" y="34" width="6" height="4" fill="var(--color-brand)" />
              <rect x="43" y="38" width="4" height="4" fill="var(--color-brand-strong)" />
              <rect x="33" y="44" width="4" height="6" fill="var(--color-brand)" />
              <rect x="41" y="48" width="8" height="4" fill="var(--color-brand-strong)" />
              <rect x="53" y="42" width="4" height="6" fill="var(--color-brand)" />
              <rect x="33" y="56" width="6" height="6" fill="var(--color-brand)" />
              <rect x="43" y="58" width="5" height="5" fill="var(--color-brand-strong)" />

              {/* Dải chân đế gắn logo Ví Trả Sau */}
              <rect x="12" y="82" width="52" height="15" rx="4" fill="var(--color-brand-strong)" />
              <text x="18" y="93" fill="var(--color-surface)" fontSize="7.5" fontWeight="bold">Ví Trả Sau</text>

              {/* Đèn báo tín hiệu tròn */}
              <circle cx="38" cy="103" r="2" fill="var(--color-surface)" />
            </g>

            {/* Đôi bàn tay nâng đỡ loa hai bên */}
            <path d="M52 152 C56 132 68 138 72 150 C68 160 58 162 52 152 Z" fill="var(--color-partner-cream)" />
            <path d="M152 138 C144 146 136 150 138 160 C146 162 156 152 152 138 Z" fill="var(--color-partner-cream)" />

            {/* Sticker 1: +150k ở góc trên phải */}
            <g transform="translate(104, 6)">
              <rect width="64" height="24" rx="7" fill="var(--color-surface)" stroke="var(--color-success)" strokeWidth="1.4" />
              <text x="6" y="10" fill="var(--color-text-muted)" fontSize="7" fontWeight="500">Giới thiệu mua loa</text>
              <text x="14" y="20" fill="var(--color-success)" fontSize="10.5" fontWeight="bold">+150k</text>
            </g>

            {/* Sticker 2: -50% ở cạnh trái thân loa */}
            <g transform="translate(6, 75)">
              <rect width="52" height="24" rx="7" fill="var(--color-surface)" stroke="var(--color-brand)" strokeWidth="1.4" />
              <text x="7" y="10" fill="var(--color-text-muted)" fontSize="7" fontWeight="500">Bạn bè mua</text>
              <text x="10" y="20" fill="var(--color-brand)" fontSize="10.5" fontWeight="bold">-50%</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Nửa dưới trắng */}
      <div className="w-full bg-surface p-3.5 flex items-center justify-between border-t border-border/40">
        <div className="flex flex-col">
          <span className="text-title font-bold text-text leading-tight">
            Nhận 150K liền tay!
          </span>
          <span className="text-label text-text-muted mt-0.5">
            Khi giới thiệu Loa
          </span>
        </div>

        <button
          type="button"
          onClick={onReferClick}
          className="px-5 py-2.5 rounded-full bg-brand text-brand-fg font-bold text-label cursor-pointer hover:opacity-90 transition-opacity active:scale-95 shadow-xs whitespace-nowrap"
        >
          Giới thiệu ngay
        </button>
      </div>
    </div>
  );
}

export default SpeakerReferralBanner;
