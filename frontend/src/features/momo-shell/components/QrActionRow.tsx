import { cn } from '@/lib/utils';
import { IconQrDownload, IconQrSettings, IconQrShare } from '@/ui/icons';

export interface QrActionRowProps {
  onDownload?: () => void;
  onCustomize?: () => void;
  onShare?: () => void;
  className?: string;
}

/** QrActionRow (nhan_tien/1): 3 nút Tải xuống | Tuỳ chỉnh | Chia sẻ, nền trắng, vạch dọc mảnh. */
export function QrActionRow({ onDownload, onCustomize, onShare, className }: QrActionRowProps) {
  const items = [
    { id: 'download', label: 'Tải xuống', icon: <IconQrDownload size={16} />, onClick: onDownload },
    { id: 'customize', label: 'Tuỳ chỉnh', icon: <IconQrSettings size={16} />, onClick: onCustomize },
    { id: 'share', label: 'Chia sẻ', icon: <IconQrShare size={16} />, onClick: onShare },
  ];

  return (
    <div
      role="group"
      aria-label="Thao tác với mã QR"
      className={cn('w-full h-11 bg-surface rounded-md flex items-stretch select-none', className)}
    >
      {items.map((item, idx) => (
        <div key={item.id} className="flex-1 flex items-center">
          {idx > 0 && <span className="w-px h-5 bg-border" aria-hidden="true" />}
          <button
            type="button"
            onClick={item.onClick}
            className="flex-1 h-full flex items-center justify-center gap-2 text-label font-semibold text-text cursor-pointer"
          >
            <span className="shrink-0 text-text">{item.icon}</span>
            {item.label}
          </button>
        </div>
      ))}
    </div>
  );
}

export default QrActionRow;
