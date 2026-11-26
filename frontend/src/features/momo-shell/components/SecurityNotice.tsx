import { cn } from '@/lib/utils';
import {
  IconShieldSecurity,
  IconPciDss,
  IconSslGlobalSign,
} from '@/ui/icons';

export interface SecurityNoticeProps {
  onLearnMore?: () => void;
  className?: string;
}

/**
 * SecurityNotice: Thẻ cam kết an toàn & bảo mật MoMo
 * - Nền xanh-xám rất nhạt (không phải card trắng)
 * - Khiên 3D hồng TO ~60pt bên trái
 * - Chữ "An toàn tài sản & Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo."
 * - "Tìm hiểu thêm ›" hồng
 * - Logo PCI DSS + SSL secure GlobalSign to rõ bên phải dưới
 */
export function SecurityNotice({ onLearnMore, className }: SecurityNoticeProps) {
  return (
    <div
      role="region"
      aria-label="Cam kết bảo mật an toàn MoMo"
      className={cn(
        'w-full bg-border/35 rounded-lg border border-border/80 p-3.5 select-none transition-shadow hover:shadow-card',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {/* Khiên 3D hồng TO ~60pt bên trái */}
        <div className="shrink-0 w-15 h-15 flex items-center justify-center">
          <IconShieldSecurity size={56} className="text-brand drop-shadow-sm" />
        </div>

        {/* Nội dung cam kết */}
        <div className="flex-1 min-w-0">
          <p className="text-caption font-medium text-text leading-snug">
            An toàn tài sản &amp; Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo.
          </p>

          <div className="mt-2 flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={onLearnMore}
              className="text-caption font-bold text-brand hover:underline cursor-pointer flex items-center gap-0.5 outline-none"
            >
              <span>Tìm hiểu thêm</span>
              <span aria-hidden="true">›</span>
            </button>

            {/* Logo PCI DSS + SSL secure GlobalSign to rõ bên phải */}
            <div className="flex items-center gap-2.5 shrink-0 opacity-95">
              <IconPciDss className="h-5 w-auto" />
              <IconSslGlobalSign className="h-5 w-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityNotice;
