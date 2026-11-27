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
      {/* Thẻ doanh thu chính: viền cam-hồng nhạt, nền trắng */}
      <div className="w-full bg-surface border border-partner-peach-border rounded-2xl px-4 pt-3.5 pb-3 shadow-card flex flex-col gap-2">
        {/* Hàng 1: Doanh thu hôm nay + mắt + pill Ví Trả Sau + chuông */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-banner-sub font-bold text-text whitespace-nowrap">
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
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-soft border border-brand-border cursor-pointer text-left hover:opacity-90 transition-opacity"
            >
              {/* Mini card icon */}
              <div className="w-3.5 h-2.5 rounded-xs border border-brand bg-brand-soft flex flex-col justify-between p-0.5 shrink-0">
                <span className="w-full h-0.5 bg-brand rounded-xs" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-micro font-medium text-brand">Chấp nhận</span>
                <span className="text-micro font-bold text-brand">Ví Trả Sau</span>
              </div>
              <IconVerifiedPink size={11} className="shrink-0" />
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

        {/* Hàng 2: "0đ" | vạch dọc | "0 giao dịch" - sát tiêu đề (~8pt) */}
        <div className="flex items-center gap-3 mt-0.5">
          <div className="flex-1 min-w-0">
            <span
              data-testid="revenue-today-amount"
              className="text-amount font-bold text-text truncate block tracking-tight leading-none"
            >
              {isHidden ? '******' : formatCurrency(amount)}
            </span>
          </div>

          <div className="w-px h-6 bg-border/80 shrink-0" />

          <div className="flex-1 min-w-0 flex items-baseline gap-1">
            <span className="text-amount font-bold text-text tracking-tight leading-none">
              {isHidden ? '***' : transactionCount}
            </span>
            <span className="text-body text-text-muted whitespace-nowrap">giao dịch</span>
          </div>
        </div>

        {/* Hàng 3: dải nền kem cam rất nhạt: icon túi đỏ nhỏ + 50k+ chủ cửa hàng... */}
        <div className="w-full rounded-xl bg-partner-peach-soft px-2.5 py-1.5 flex items-center justify-between gap-1.5 mt-0.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <IconPouchRed size={16} className="shrink-0" />
            <p className="text-pill text-text leading-tight">
              <span className="font-bold text-partner-red">50k+</span> chủ cửa hàng đã bật sinh lời từ doanh thu
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreProfit}
            className="text-pill font-bold text-brand hover:opacity-80 cursor-pointer shrink-0 whitespace-nowrap"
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

      {/* Tab "Dòng tiền của bạn ⌄": hình thang rộng gần bằng thẻ (thụt ~20pt mỗi bên, vát chéo 2 bên), nền trắng nối liền đáy thẻ */}
      <div className="w-trapezoid-tab h-7 relative -mt-px flex items-center justify-center">
        <svg
          viewBox="0 0 100 24"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Nền trắng che viền đáy thẻ, nối liền thân thẻ */}
          <path
            d="M 0 0 L 5 19 Q 7 24 12 24 L 88 24 Q 93 24 95 19 L 100 0 Z"
            fill="var(--color-surface)"
            stroke="none"
          />
          {/* Viền cam-hồng nối liền không vẽ cạnh trên */}
          <path
            d="M 0 0 L 5 19 Q 7 24 12 24 L 88 24 Q 93 24 95 19 L 100 0"
            fill="none"
            stroke="var(--color-partner-peach-border)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>

        <button
          type="button"
          onClick={() => setIsCashflowExpanded((prev) => !prev)}
          className="relative z-10 w-full h-full flex items-center justify-center gap-1 text-label font-medium text-brand hover:text-brand-strong cursor-pointer transition-all active:scale-98"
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
    </div>
  );
}

export default RevenueTodayCard;
