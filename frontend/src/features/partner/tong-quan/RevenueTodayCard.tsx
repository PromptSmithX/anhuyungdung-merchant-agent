import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconEye, IconEyeOff } from '@/ui/icons';
import {
  IconBellPink,
  IconPouchRed,
  IconVerifiedPink,
} from '@/ui/icons/partner/OverviewIcons';

export interface RevenueTodayCardProps {
  amount?: number;
  transactionCount?: number;
  cashflowIn?: number;
  cashflowOut?: number;
  balance?: number;
  onExploreProfit?: () => void;
  onNotificationClick?: () => void;
  onPayLaterClick?: () => void;
  className?: string;
}

export function RevenueTodayCard({
  amount = 0,
  transactionCount = 0,
  cashflowIn = 0,
  cashflowOut = 0,
  balance = 0,
  onExploreProfit,
  onNotificationClick,
  onPayLaterClick,
  className,
}: RevenueTodayCardProps) {
  const [isHidden, setIsHidden] = useState(false);
  const [isCashflowExpanded, setIsCashflowExpanded] = useState(false);

  return (
    <div className={cn('relative flex flex-col items-center select-none', className)}>
      {/* Thẻ doanh thu chính */}
      <div className="w-full bg-surface border border-partner-gold-soft rounded-2xl p-4 shadow-card flex flex-col gap-3">
        {/* Hàng 1: Doanh thu hôm nay + mắt + pill Ví Trả Sau + chuông */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-title font-bold text-text whitespace-nowrap">
              Doanh thu hôm nay
            </span>
            <button
              type="button"
              onClick={() => setIsHidden((prev) => !prev)}
              aria-label={isHidden ? 'Hiện doanh thu' : 'Ẩn doanh thu'}
              className="text-text-muted hover:text-text cursor-pointer p-0.5 rounded transition-colors"
            >
              {isHidden ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Pill "Chấp nhận Ví Trả Sau" */}
            <button
              type="button"
              onClick={onPayLaterClick}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-surface border border-brand-border/40 cursor-pointer text-left hover:opacity-90 transition-opacity"
            >
              {/* Mini card icon */}
              <div className="w-4 h-3 rounded-xs border border-brand bg-brand-soft flex flex-col justify-between p-0.5 shrink-0">
                <span className="w-full h-0.5 bg-brand rounded-xs" />
                <span className="w-2 h-0.5 bg-brand-strong rounded-xs" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-micro font-medium text-brand">Chấp nhận</span>
                <span className="text-micro font-bold text-brand">Ví Trả Sau</span>
              </div>
              <IconVerifiedPink size={12} className="shrink-0" />
            </button>

            {/* Chuông hồng */}
            <button
              type="button"
              onClick={onNotificationClick}
              aria-label="Thông báo"
              className="p-1 rounded-full text-brand hover:bg-brand-soft cursor-pointer transition-colors"
            >
              <IconBellPink size={20} />
            </button>
          </div>
        </div>

        {/* Hàng 2: "0đ" rất to đậm bên trái | vạch dọc | "0 giao dịch" */}
        <div className="flex items-center gap-4 py-1">
          <div className="flex-1 min-w-0">
            <span
              data-testid="revenue-today-amount"
              className="text-display font-bold text-text truncate block tracking-tight"
            >
              {isHidden ? '******' : formatCurrency(amount)}
            </span>
          </div>

          <div className="w-px h-8 bg-border shrink-0" />

          <div className="flex-1 min-w-0 flex items-baseline gap-1">
            <span className="text-display font-bold text-text tracking-tight">
              {isHidden ? '***' : transactionCount}
            </span>
            <span className="text-body text-text-muted whitespace-nowrap">giao dịch</span>
          </div>
        </div>

        {/* Hàng 3: dải nền kem bo full: icon túi đỏ nhỏ + 50k+ chủ cửa hàng... */}
        <div className="w-full rounded-xl bg-partner-cream px-2.5 py-1.5 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <IconPouchRed size={16} className="shrink-0" />
            <p className="text-micro text-text leading-tight">
              <span className="font-bold text-partner-red">50k+</span> chủ cửa hàng đã bật sinh lời từ doanh thu
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreProfit}
            className="text-micro font-bold text-brand hover:opacity-80 cursor-pointer shrink-0 whitespace-nowrap"
          >
            Khám phá
          </button>
        </div>

        {/* Mock panel dòng tiền khi mở rộng */}
        {isCashflowExpanded && (
          <div className="w-full pt-3 mt-1 border-t border-border grid grid-cols-3 gap-2 text-center animate-fade-in">
            <div className="flex flex-col">
              <span className="text-caption text-text-muted">Tiền vào</span>
              <span className="text-body font-bold text-success mt-0.5">
                {formatCurrency(cashflowIn)}
              </span>
            </div>
            <div className="flex flex-col border-x border-border">
              <span className="text-caption text-text-muted">Tiền ra</span>
              <span className="text-body font-bold text-danger mt-0.5">
                {formatCurrency(cashflowOut)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-caption text-text-muted">Số dư</span>
              <span className="text-body font-bold text-text mt-0.5">
                {formatCurrency(balance)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tab "Dòng tiền của bạn ⌄" dính đáy thẻ */}
      <button
        type="button"
        onClick={() => setIsCashflowExpanded((prev) => !prev)}
        className="px-5 py-1.5 -mt-px bg-surface border-x border-b border-partner-gold-soft rounded-b-xl shadow-xs text-caption font-medium text-brand hover:text-brand-strong flex items-center gap-1 cursor-pointer transition-all active:scale-98"
      >
        <span>Dòng tiền của bạn</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn('w-3.5 h-3.5 transition-transform duration-200', isCashflowExpanded && 'rotate-180')}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}

export default RevenueTodayCard;
