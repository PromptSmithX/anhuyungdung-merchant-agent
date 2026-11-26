import { cn } from '@/lib/utils';
import { IconHeadsetSupport, IconHeaderHome } from '@/ui/icons';

export interface ActionCapsuleProps {
  className?: string;
  /** glass: pill trắng mờ (header sub trên nền hồng); plain: không nền (header trắng khi cuộn). */
  tone?: 'glass' | 'plain';
  onSupportClick?: () => void;
  onHomeClick?: () => void;
  supportAriaLabel?: string;
  homeAriaLabel?: string;
}

/**
 * ActionCapsule: pill hành động nhanh bên phải AppHeader (sub/plain).
 * Đo từ nap_rut_1: ~70 × 36pt, nền trắng mờ ~70%, không viền: headset | vạch dọc mảnh | home.
 */
export function ActionCapsule({
  className,
  tone = 'glass',
  onSupportClick,
  onHomeClick,
  supportAriaLabel = 'Hỗ trợ khách hàng',
  homeAriaLabel = 'Về trang chủ',
}: ActionCapsuleProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center h-9 w-capsule px-2.5 rounded-full select-none shrink-0',
        tone === 'glass' && 'bg-surface/70',
        className
      )}
      role="group"
      aria-label="Thao tác nhanh ứng dụng"
    >
      <button
        type="button"
        onClick={onSupportClick}
        aria-label={supportAriaLabel}
        className="w-5 h-9 flex items-center justify-center text-text cursor-pointer"
      >
        <IconHeadsetSupport size={20} />
      </button>

      <span className="w-px h-4.5 bg-text-subtle/50 mx-2" aria-hidden="true" />

      <button
        type="button"
        onClick={onHomeClick}
        aria-label={homeAriaLabel}
        className="w-5 h-9 flex items-center justify-center text-text cursor-pointer"
      >
        <IconHeaderHome size={20} />
      </button>
    </div>
  );
}
