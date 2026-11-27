import { cn } from '@/lib/utils';
import { IconSpeakerYellow } from '@/ui/icons/partner/OverviewIcons';

export interface LinkSpeakerBannerProps {
  onLink?: () => void;
  className?: string;
}

export function LinkSpeakerBanner({ onLink, className }: LinkSpeakerBannerProps) {
  return (
    <div
      className={cn(
        'w-full bg-partner-cream border border-amber-200 rounded-2xl p-3.5 shadow-xs flex items-start gap-3 select-none',
        className
      )}
    >
      {/* Icon chuông vàng trong ô vuông trắng */}
      <div className="w-11 h-11 rounded-xl bg-surface border border-amber-100 shadow-xs flex items-center justify-center shrink-0 mt-0.5">
        <IconSpeakerYellow size={26} />
      </div>

      {/* Nội dung banner */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center flex-wrap gap-1.5">
          <h4 className="text-body font-bold text-text leading-snug">
            Liên kết Loa với tài khoản kinh doanh
          </h4>
          <span className="bg-accent text-white text-micro font-bold px-1.5 py-0.5 rounded-full leading-none shadow-xs">
            Mới
          </span>
        </div>

        <p className="text-caption text-text-muted mt-1 leading-snug">
          Loa MoMo của bạn có thể liên kết với mọi tài khoản Ngân hàng Hộ kinh doanh.
        </p>

        <button
          type="button"
          onClick={onLink}
          className="self-end mt-2 flex items-center gap-0.5 text-caption font-bold text-brand hover:opacity-80 cursor-pointer transition-opacity"
        >
          <span>Liên kết</span>
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}

export default LinkSpeakerBanner;
