import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconHeadsetSupport } from '@/ui/icons/IconHeadsetSupport';
import { AccountCartAvatar } from '@/ui/icons/partner/AccountIcons';
import type { MerchantProfile } from '../shell/merchant';

export interface PartnerProfileCardProps {
  merchant: MerchantProfile;
  onProfileClick?: () => void;
  onWithdrawalLimitClick?: () => void;
  onHotlineClick?: () => void;
  className?: string;
}

/**
 * Thẻ hồ sơ thương nhân trong tab "Tài khoản":
 * - Avatar vuông bo 8 (xe hàng nhiều màu trên nền kem)
 * - Tên IN HOA (từ merchant mock) + "Chủ cửa hàng" xám + chevron › xám
 * - Các hàng thông tin: Mã đối tác, Số ví nhận tiền, Hạn mức rút tiền miễn phí, Trạng thái KYB "Đã duyệt"
 * - Hàng hỗ trợ nền xám bo 12: icon headset + hotline màu partner-link-blue
 */
export function PartnerProfileCard({
  merchant,
  onProfileClick,
  onWithdrawalLimitClick,
  onHotlineClick,
  className,
}: PartnerProfileCardProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl shadow-card p-3.5 flex flex-col gap-2.5 select-none',
        className
      )}
    >
      {/* Header hàng đầu: Avatar + Tên + Role + Chevron */}
      <div
        role="button"
        tabIndex={0}
        onClick={onProfileClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onProfileClick?.();
          }
        }}
        className="flex items-center justify-between gap-3 cursor-pointer pb-1 transition-colors hover:bg-black/[0.01] active:opacity-80"
        aria-label={`Hồ sơ ${merchant.name}`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <AccountCartAvatar />
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-subheading font-medium text-text uppercase leading-normal truncate py-0.5">
              {merchant.name}
            </span>
            <span className="text-search text-text-muted mt-0.5">
              {merchant.role}
            </span>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-text-subtle shrink-0" aria-hidden="true" />
      </div>

      {/* Các hàng thông tin chi tiết */}
      <div className="flex flex-col pt-0.5">
        {/* Mã đối tác */}
        <div className="flex items-center justify-between gap-2 py-2">
          <span className="text-title text-text-muted shrink-0">Mã đối tác</span>
          <span className="text-title text-text font-medium tabular text-right truncate">
            {merchant.partnerCode}
          </span>
        </div>

        {/* Số ví nhận tiền */}
        <div className="flex items-center justify-between gap-2 py-2">
          <span className="text-title text-text-muted shrink-0">Số ví nhận tiền</span>
          <span className="text-title text-text font-medium tabular text-right truncate">
            {merchant.walletNumber}
          </span>
        </div>

        {/* Hạn mức rút tiền miễn phí (nhãn 2 dòng chiếm ~55% chiều ngang, giá trị xanh dương + chevron) */}
        <div
          role="button"
          tabIndex={0}
          onClick={onWithdrawalLimitClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onWithdrawalLimitClick?.();
            }
          }}
          className="flex items-center justify-between gap-2 py-2 cursor-pointer transition-opacity active:opacity-75"
          aria-label="Hạn mức rút tiền miễn phí"
        >
          <span className="text-title text-text-muted leading-tight shrink-0">
            Hạn mức rút tiền miễn<br />phí
          </span>
          <div className="flex items-center gap-0.5 text-title font-semibold text-partner-link-blue tabular">
            <span>{formatCurrency(merchant.withdrawalLimit)}</span>
            <ChevronRight className="w-4 h-4 text-partner-link-blue shrink-0" strokeWidth={2.5} aria-hidden="true" />
          </div>
        </div>

        {/* Trạng thái KYB */}
        <div className="flex items-center justify-between gap-2 py-2">
          <span className="text-title text-text-muted shrink-0">Trạng thái KYB</span>
          <span className="text-title text-success font-semibold text-right">
            {merchant.kybStatus}
          </span>
        </div>
      </div>

      {/* Hàng hỗ trợ nền xám rất nhạt bo 12 */}
      <div
        role="button"
        tabIndex={0}
        onClick={onHotlineClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onHotlineClick?.();
          }
        }}
        className="rounded-xl bg-bg px-3.5 py-3 flex items-center gap-2.5 mt-1 cursor-pointer transition-colors hover:bg-black/[0.02] active:opacity-80"
      >
        <IconHeadsetSupport size={22} className="text-text-muted shrink-0" />
        <p className="text-title text-text-muted leading-snug">
          Số điện thoại hỗ trợ:{' '}
          <span className="font-semibold text-partner-link-blue tabular">
            {merchant.supportHotline}
          </span>
        </p>
      </div>
    </div>
  );
}
