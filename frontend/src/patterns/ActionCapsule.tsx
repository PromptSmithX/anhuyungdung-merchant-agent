import { cn } from '@/lib/utils';
import { IconHeadsetSupport, IconHeaderHome } from '@/ui/icons';

export interface ActionCapsuleProps {
  className?: string;
  onSupportClick?: () => void;
  onHomeClick?: () => void;
  supportAriaLabel?: string;
  homeAriaLabel?: string;
}

/**
 * ActionCapsule: Hộp con nhộng hành động nhanh bên phải của AppHeader (sub)
 * Kích thước chuẩn: ~65 × 28 pt, bo góc rounded-full, nền trắng bán trong suốt, viền subtle
 * Bên trong chia 2 nút: Tai nghe hỗ trợ CSKH | Divider dọc | Nút Home
 */
export function ActionCapsule({
  className,
  onSupportClick,
  onHomeClick,
  supportAriaLabel = 'Hỗ trợ khách hàng',
  homeAriaLabel = 'Về trang chủ',
}: ActionCapsuleProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center justify-between h-7 px-1.5 rounded-full',
        'bg-surface/90 backdrop-blur-xs border border-border shadow-xs select-none shrink-0',
        className
      )}
      role="group"
      aria-label="Thao tác nhanh ứng dụng"
    >
      {/* Support button */}
      <button
        type="button"
        onClick={onSupportClick}
        aria-label={supportAriaLabel}
        className="w-6 h-6 flex items-center justify-center rounded-full text-text hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer"
      >
        <IconHeadsetSupport size={15} />
      </button>

      {/* Vertical divider */}
      <span className="w-px h-3.5 bg-border mx-0.5" aria-hidden="true" />

      {/* Home button */}
      <button
        type="button"
        onClick={onHomeClick}
        aria-label={homeAriaLabel}
        className="w-6 h-6 flex items-center justify-center rounded-full text-text hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer"
      >
        <IconHeaderHome size={15} />
      </button>
    </div>
  );
}
