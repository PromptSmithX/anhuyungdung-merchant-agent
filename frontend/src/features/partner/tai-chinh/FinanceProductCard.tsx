import { cn } from '@/lib/utils';
import type { FinanceProductItem } from './data';
import {
  FinanceHandMoneyIcon,
  FinanceWalletIcon,
  FinanceLuckyBagIcon,
  FinanceCheckPinkIcon,
} from '@/ui/icons/partner/FinanceIcons';

export interface FinanceProductCardProps {
  product: FinanceProductItem;
  onDetailClick?: (product: FinanceProductItem) => void;
  className?: string;
}

export function FinanceProductCard({
  product,
  onDetailClick,
  className,
}: FinanceProductCardProps) {
  const renderIllustration = () => {
    switch (product.id) {
      case 'vay-nhanh':
        return <FinanceHandMoneyIcon size={58} className="shrink-0" />;
      case 'vi-tra-sau':
        return <FinanceWalletIcon size={58} className="shrink-0" />;
      case 'sinh-loi':
        return <FinanceLuckyBagIcon size={58} className="shrink-0" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border shadow-card p-3.5 flex flex-col justify-between select-none',
        product.cardBorderClass,
        className
      )}
    >
      <div>
        {/* Header hàng trên: Tiêu đề + mô tả bên trái, Icon minh hoạ bên phải */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                'font-bold tracking-tight truncate leading-tight',
                product.titleColorClass
              )}
              style={{ fontSize: 22 }}
            >
              {product.title}
            </h3>
            <p
              className="font-normal text-text-muted mt-1 leading-snug"
              style={{ fontSize: 16 }}
            >
              {product.subtitle}
            </p>
          </div>
          <div className="shrink-0 pl-1">{renderIllustration()}</div>
        </div>

        {/* Hộp thông số số liệu không viền có vạch kẻ mảnh, bo 12 */}
        <div
          className={cn(
            'mt-3.5 rounded-md p-3 flex flex-col divide-y divide-border/40',
            product.highlightBoxBgClass
          )}
        >
          {product.highlights.map((row, idx) => (
            <div
              key={idx}
              className={cn(
                'flex items-center justify-between',
                idx > 0 && 'pt-2.5',
                idx < product.highlights.length - 1 && 'pb-2.5'
              )}
            >
              <span className="font-normal text-text-muted" style={{ fontSize: 15 }}>
                {row.label}
              </span>
              {row.multiline ? (
                <div className="flex flex-col items-end">
                  {row.prefix && (
                    <span className="text-text-muted leading-tight" style={{ fontSize: 15 }}>
                      {row.prefix}
                    </span>
                  )}
                  <span
                    className={cn('font-bold leading-tight', product.valueColorClass)}
                    style={{ fontSize: 18 }}
                  >
                    {row.value}
                  </span>
                </div>
              ) : (
                <div className="flex items-baseline gap-1">
                  {row.prefix && (
                    <span className="text-text-muted" style={{ fontSize: 15 }}>
                      {row.prefix}
                    </span>
                  )}
                  <span
                    className={cn('font-bold leading-tight', product.valueColorClass)}
                    style={{ fontSize: 18 }}
                  >
                    {row.value}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Quyền lợi nổi bật */}
        <div className="mt-3.5">
          <h4 className="font-bold text-text" style={{ fontSize: 17 }}>
            Quyền lợi nổi bật
          </h4>
          <ul className="mt-2.5 space-y-2">
            {product.benefits.map((benefit, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2">
                <FinanceCheckPinkIcon size={18} className="shrink-0 mt-0.5 text-brand" />
                <span
                  className="font-normal text-text leading-snug"
                  style={{ fontSize: 16 }}
                >
                  {benefit}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Nút Xem chi tiết ghim ở đáy */}
      <div className="mt-5 pt-1">
        <button
          type="button"
          onClick={() => onDetailClick?.(product)}
          className="w-full py-2.5 px-3 rounded-md border border-brand text-brand font-semibold flex items-center justify-center gap-1 transition-all active:scale-98 active:bg-brand-surface cursor-pointer"
          style={{ fontSize: 17 }}
        >
          {product.ctaLabel}
        </button>
      </div>
    </div>
  );
}

export default FinanceProductCard;
