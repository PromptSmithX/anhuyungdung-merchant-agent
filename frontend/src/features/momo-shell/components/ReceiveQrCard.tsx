import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import {
  IconMomoLogo,
  IconVietQrLogo,
  IconNapasLogo,
  IconEye,
  IconEyeOff,
} from '@/ui/icons';
import { buildFakeQrPath, FAKE_QR_MODULES } from '../receiveMoney';
import { QrActionRow, type QrActionRowProps } from './QrActionRow';

export interface ReceiveQrCardProps {
  ownerName: string;
  maskedAccount: string;
  fullAccount: string;
  initials: string;
  /** Số tiền đã thêm vào QR (0/undefined = chưa thêm) */
  amount?: number;
  showAccount: boolean;
  onToggleAccount: () => void;
  onAddAmount: () => void;
  onClearAmount?: () => void;
  onDownload?: QrActionRowProps['onDownload'];
  onCustomize?: QrActionRowProps['onCustomize'];
  onShare?: QrActionRowProps['onShare'];
  className?: string;
}

/** Mã QR GIẢ LẬP (SVG tự sinh, có 3 ô định vị góc) + avatar chữ viết tắt ở giữa. */
export function FakeQr({ initials, className }: { initials: string; className?: string }) {
  const path = useMemo(() => buildFakeQrPath(), []);
  return (
    <div className={cn('relative w-44 h-44 shrink-0', className)} role="img" aria-label="Mã QR nhận tiền">
      <svg
        viewBox={`0 0 ${FAKE_QR_MODULES} ${FAKE_QR_MODULES}`}
        className="w-full h-full text-text"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path d={path} fill="currentColor" />
      </svg>
      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-brand-soft ring-4 ring-surface flex items-center justify-center text-body text-brand font-normal">
        {initials}
      </span>
    </div>
  );
}

/**
 * ReceiveQrCard (nhan_tien/0..1): khối hồng nhạt chứa tên + STK ẩn (mắt), thẻ QR trắng
 * (logo MoMo | VietQR | napas 247, QR giả, link "+ Thêm số tiền") và hàng Tải xuống | Tuỳ chỉnh | Chia sẻ.
 */
export function ReceiveQrCard({
  ownerName,
  maskedAccount,
  fullAccount,
  initials,
  amount,
  showAccount,
  onToggleAccount,
  onAddAmount,
  onClearAmount,
  onDownload,
  onCustomize,
  onShare,
  className,
}: ReceiveQrCardProps) {
  const hasAmount = Boolean(amount && amount > 0);

  return (
    <div
      className={cn(
        'w-full rounded-md bg-brand-surface px-3 pt-6 pb-4 flex flex-col items-center select-none',
        className
      )}
    >
      <h3 className="text-title font-medium text-text leading-6 uppercase text-center">
        {ownerName}
      </h3>
      <div className="flex items-center gap-1.5 text-label text-text leading-4.5">
        <span className="tabular">STK: {showAccount ? fullAccount : maskedAccount}</span>
        <button
          type="button"
          onClick={onToggleAccount}
          aria-label={showAccount ? 'Ẩn số tài khoản' : 'Hiện số tài khoản'}
          className="w-5 h-5 flex items-center justify-center text-text cursor-pointer"
        >
          {showAccount ? <IconEye size={18} /> : <IconEyeOff size={18} />}
        </button>
      </div>

      {/* Thẻ QR trắng */}
      <div className="mt-4.5 w-63.5 bg-surface rounded-lg overflow-hidden flex flex-col items-center">
        <div className="h-17 pt-2.5 w-full flex items-center justify-center gap-4">
          <IconMomoLogo size={35} variant="wordmark" className="text-brand-strong" />
          <span className="w-px h-6 bg-border" aria-hidden="true" />
          <IconVietQrLogo width={55} height={20} />
          <span className="w-px h-6 bg-border" aria-hidden="true" />
          <IconNapasLogo width={77} height={27} />
        </div>

        <FakeQr initials={initials} className="mt-1" />

        <div className="mt-6 w-full border-t border-border/70 h-11.5 flex items-center justify-center gap-2">
          {hasAmount ? (
            <>
              <span className="text-title font-semibold text-text tabular">
                {formatCurrency(amount ?? 0)}
              </span>
              <button
                type="button"
                onClick={onClearAmount}
                className="text-body font-semibold text-link cursor-pointer"
              >
                Xoá
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onAddAmount}
              className="text-search font-semibold text-link cursor-pointer flex items-center gap-1.5"
            >
              <span className="text-heading font-light leading-none">+</span>
              Thêm số tiền
            </button>
          )}
        </div>
      </div>

      <QrActionRow
        className="mt-3.5"
        onDownload={onDownload}
        onCustomize={onCustomize}
        onShare={onShare}
      />
    </div>
  );
}

export default ReceiveQrCard;
