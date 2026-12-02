import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FinanceProductItem } from './data';
import {
  FinanceHandMoneyIcon,
  FinanceWalletIcon,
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
        return <FinanceHandMoneyIcon size={44} className="shrink-0" />;
      case 'vi-tra-sau':
        return <FinanceWalletIcon size={44} className="shrink-0" />;
      default:
        return null;
    }
  };

  return (
    <article
      className={cn(
        'w-full bg-surface rounded-lg border shadow-card p-4 flex flex-col justify-between gap-3 select-none',
        product.cardBorderClass,
        className
      )}
    >
      <div className="flex flex-col gap-3">
        {/* Header hàng trên: Tiêu đề + mô tả bên trái, Icon minh hoạ bên phải */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h2 className={cn('text-heading font-bold leading-tight truncate', product.titleColorClass)}>
              {product.title}
            </h2>
            <p className="text-caption text-text-muted mt-0.5 leading-snug">
              {product.subtitle}
            </p>
          </div>
          <div className="shrink-0">{renderIllustration()}</div>
        </div>

        {/* Hộp thông số số liệu */}
        <div
          className={cn(
            'rounded-md p-3 flex flex-col gap-1.5',
            product.highlightBoxBgClass
          )}
        >
          {product.highlights.map((row, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2">
              <span className="text-caption text-text-muted">{row.label}</span>
              <div className="flex items-baseline gap-1">
                {row.prefix && (
                  <span className="text-caption text-text-muted">{row.prefix}</span>
                )}
                <span className={cn('text-body font-bold tabular', product.valueColorClass)}>
                  {row.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Quyền lợi nổi bật */}
        <div className="flex flex-col gap-1.5">
          <h3 className="text-body font-bold text-text">Quyền lợi nổi bật</h3>
          <ul className="space-y-1.5">
            {product.benefits.map((benefit, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2">
                <FinanceCheckPinkIcon size={16} className="shrink-0 mt-0.5 text-brand" />
                <span className="text-caption text-text leading-snug">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Nút Xem chi tiết */}
      <button
        type="button"
        onClick={() => onDetailClick?.(product)}
        className="w-full py-2 px-3 rounded-full border border-brand text-brand text-caption font-semibold flex items-center justify-center gap-1 transition-colors hover:bg-brand-soft cursor-pointer"
      >
        <span>{product.ctaLabel}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </article>
  );
}

export default FinanceProductCard;
