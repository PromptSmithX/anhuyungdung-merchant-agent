import type { ReactNode } from 'react';
import { ArrowRight, BadgeCheck, Wallet, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/Button';

export interface FinancePerksIntroCardProps {
  onNavigate?: (path: string) => void;
  className?: string;
}

interface PerkItem {
  id: string;
  icon: ReactNode;
  iconBoxClass: string;
  title: string;
  badge?: { label: string; className: string };
  description: string;
}

const PERK_ITEMS: readonly PerkItem[] = [
  {
    id: 'fast-loan',
    icon: <Zap className="w-5 h-5" aria-hidden="true" />,
    iconBoxClass: 'bg-brand-soft text-brand',
    title: 'Vay Nhanh Kinh Doanh',
    badge: {
      label: 'Tới 100Tr',
      className: 'bg-partner-teal/15 text-partner-teal',
    },
    description:
      'Giải ngân trong 3 phút dựa trên dòng tiền QR MoMo, không cần tài sản đảm bảo, lãi suất ưu đãi từ 1,2%/tháng.',
  },
  {
    id: 'paylater',
    icon: <Wallet className="w-5 h-5" aria-hidden="true" />,
    iconBoxClass: 'bg-partner-gold-soft text-partner-gold',
    title: 'Ví Trả Sau Cửa Hàng',
    badge: {
      label: 'Miễn lãi 45 ngày',
      className: 'bg-brand-soft text-brand',
    },
    description:
      'Hạn mức dự phòng đến 20 triệu để xoay vòng vốn nhập hàng, thanh toán điện nước & nhà cung cấp.',
  },
  {
    id: 'auto-limit',
    icon: <BadgeCheck className="w-5 h-5" aria-hidden="true" />,
    iconBoxClass: 'bg-bg text-text',
    title: 'Nâng hạng hạn mức tự động',
    description:
      'Duy trì nhận thanh toán MoMo đều ≥ 15 ngày/tháng và liên kết TK Hộ Kinh Doanh để được duyệt hạn mức cao hơn.',
  },
];

/** Static intro card for the ep06 "Đặc quyền tài chính" chat topic. */
export function FinancePerksIntroCard({ onNavigate, className }: FinancePerksIntroCardProps) {
  return (
    <div className={cn('w-full flex flex-col gap-3', className)}>
      <p className="text-body text-text leading-relaxed">
        Chào chị! Với doanh thu đều đặn qua MoMo, cửa hàng của chị đang mở khóa{' '}
        <strong>3 đặc quyền tài chính riêng</strong> dưới đây:
      </p>

      <article
        aria-label="Đặc quyền tài chính cửa hàng"
        className="w-full bg-surface rounded-lg p-4 border border-border shadow-card flex flex-col gap-3 text-text"
      >
        {PERK_ITEMS.map((item, idx) => (
          <div key={item.id} className="flex flex-col gap-3">
            {idx > 0 && <div className="h-px bg-border" />}
            <div className="flex items-start gap-2.5">
              <div
                className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                  item.iconBoxClass
                )}
              >
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-body font-bold text-text">{item.title}</h2>
                  {item.badge && (
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-caption font-semibold shrink-0',
                        item.badge.className
                      )}
                    >
                      {item.badge.label}
                    </span>
                  )}
                </div>
                <p className="text-caption text-text-muted mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          </div>
        ))}

        <p className="border-t border-border pt-2.5 text-caption text-text-muted">
          Thông tin minh hoạ, không phải đề nghị cho vay
        </p>
      </article>

      <Button
        type="button"
        variant="primary"
        size="lg"
        shape="pill"
        onClick={() => onNavigate?.('/doi-tac/tai-chinh')}
        className="gap-1.5 text-body cursor-pointer"
      >
        <span>Xem mô phỏng tiền vay ngay</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </Button>
    </div>
  );
}
