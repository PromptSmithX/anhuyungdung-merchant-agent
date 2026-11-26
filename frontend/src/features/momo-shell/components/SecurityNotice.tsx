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
 * Chuẩn số đo theo Spec MoMo (ảnh home_3, nap_rut_1):
 * - Chiều cao ~90pt (180-182px), rộng ~376pt
 * - Bo góc 12pt (rounded-md), nền trắng, viền border
 * - Khiên bảo mật 3D viền hồng trái (38×30pt)
 * - 2 dòng cam kết + link "Tìm hiểu thêm ›" (chữ hồng brand)
 * - Logo chứng chỉ chuẩn quốc tế: PCI DSS & SSL GlobalSign
 */
export function SecurityNotice({ onLearnMore, className }: SecurityNoticeProps) {
  return (
    <div
      role="region"
      aria-label="Cam kết bảo mật an toàn MoMo"
      className={cn(
        'w-full bg-surface rounded-md border border-border/80 shadow-xs p-3.5 select-none transition-shadow hover:shadow-card',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Khiên 3D */}
        <div className="shrink-0 mt-0.5">
          <IconShieldSecurity size={36} className="text-brand" />
        </div>

        {/* Nội dung cam kết */}
        <div className="flex-1 min-w-0">
          <h4 className="text-caption font-bold text-text leading-snug">
            Bảo chứng an toàn theo chuẩn quốc tế
          </h4>
          <p className="mt-0.5 text-micro text-text-muted leading-tight">
            Bảo mật đa tầng với chuẩn bảo mật thanh toán PCI DSS & chứng chỉ mã hóa SSL toàn cầu.
          </p>

          <div className="mt-1.5 flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={onLearnMore}
              className="text-caption font-bold text-brand hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <span>Tìm hiểu thêm</span>
              <span aria-hidden="true">›</span>
            </button>

            {/* Logo PCI DSS & SSL GlobalSign */}
            <div className="flex items-center gap-2.5 shrink-0 opacity-90">
              <IconPciDss className="h-4 w-auto" />
              <IconSslGlobalSign className="h-4 w-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityNotice;
