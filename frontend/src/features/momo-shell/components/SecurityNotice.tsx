import { cn } from '@/lib/utils';
import {
  IconShieldSecurity,
  IconPciDss,
  IconSslGlobalSign,
} from '@/ui/icons';

export interface SecurityNoticeProps {
  onLearnMore?: () => void;
  className?: string;
  /** large: kiểu màn Nạp/Rút (nap_rut) — chữ 14pt, khiên 56pt, nền xanh-xám nhạt không viền. */
  variant?: 'default' | 'large';
}

/**
 * SecurityNotice: Thẻ cam kết an toàn & bảo mật MoMo
 * - Nền xanh-xám rất nhạt (không phải card trắng)
 * - Khiên 3D hồng TO ~60pt bên trái
 * - Chữ "An toàn tài sản & Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo."
 * - "Tìm hiểu thêm ›" hồng
 * - Logo PCI DSS + SSL secure GlobalSign to rõ bên phải dưới
 */
export function SecurityNotice({ onLearnMore, className, variant = 'default' }: SecurityNoticeProps) {
  const large = variant === 'large';
  return (
    <div
      role="region"
      aria-label="Cam kết bảo mật an toàn MoMo"
      className={cn(
        'w-full rounded-lg select-none transition-shadow hover:shadow-card',
        large
          ? 'bg-border/25 p-3 pr-3'
          : 'bg-border/35 border border-border/80 p-3.5',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {/* Khiên 3D hồng TO ~60pt bên trái */}
        <div
          className={cn(
            'shrink-0 flex items-center justify-center',
            large ? 'w-18 h-18' : 'w-15 h-15'
          )}
        >
          <IconShieldSecurity
            size={large ? 72 : 56}
            variant={large ? 'soft' : undefined}
            className="text-brand drop-shadow-sm"
          />
        </div>

        {/* Nội dung cam kết */}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'text-text leading-snug',
              large ? 'text-body font-normal tracking-tight' : 'text-caption font-medium'
            )}
          >
            An toàn tài sản &amp; Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo.
          </p>

          <div className="mt-2 flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={onLearnMore}
              className={cn(
                'font-bold text-brand hover:underline cursor-pointer flex items-center gap-0.5 outline-none',
                large ? 'text-body font-semibold' : 'text-caption'
              )}
            >
              <span>Tìm hiểu thêm</span>
              <span aria-hidden="true">›</span>
            </button>

            {/* Logo PCI DSS + SSL secure GlobalSign to rõ bên phải */}
            <div
              className={cn(
                'flex items-center shrink-0 opacity-95 ml-auto',
                large ? 'gap-1' : 'gap-2.5'
              )}
            >
              <IconPciDss className={large ? 'h-6 w-auto' : 'h-5 w-auto'} />
              <IconSslGlobalSign className={large ? 'h-6 w-auto' : 'h-5 w-auto'} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityNotice;
