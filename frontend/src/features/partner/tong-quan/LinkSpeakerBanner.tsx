import { cn } from '@/lib/utils';
import { IconSpeakerYellow } from '@/ui/icons/partner/OverviewIcons';

export interface LinkSpeakerBannerProps {
  onLink?: () => void;
  className?: string;
}

export function LinkSpeakerBanner({ onLink, className }: LinkSpeakerBannerProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onLink}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onLink?.();
        }
      }}
      className={cn(
        'w-full bg-partner-yellow-banner border border-partner-yellow-border rounded-2xl p-3 shadow-xs flex items-center gap-3 select-none cursor-pointer hover:border-brand/40 transition-colors',
        className
      )}
    >
      {/* Icon chuông vàng lớn hơn trong ô trắng ~40pt */}
      <div className="w-10 h-10 rounded-xl bg-surface shadow-xs flex items-center justify-center shrink-0">
        <IconSpeakerYellow size={28} />
      </div>

      {/* Nội dung banner */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Tiêu đề ~16-17 semibold 1 dòng + badge "Mới" sát mép phải */}
        <div className="flex items-center justify-between gap-1">
          <h4 className="text-title font-semibold text-text leading-snug tracking-tight truncate">
            Liên kết Loa với tài khoản kinh doanh
          </h4>
          <span className="shrink-0 bg-accent text-white text-micro font-bold px-1.5 py-0.5 rounded-full leading-none shadow-xs">
            Mới
          </span>
        </div>

        <p className="text-label text-text-muted mt-0.5 leading-snug">
          Loa MoMo của bạn có thể liên kết với mọi tài khoản Ngân hàng Hộ kinh doanh.
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLink?.();
          }}
          className="self-end mt-1 flex items-center gap-0.5 text-label font-bold text-brand hover:opacity-80 cursor-pointer transition-opacity"
        >
          <span>Liên kết</span>
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}

export default LinkSpeakerBanner;
