import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface RewardStickerProps {
  onClick?: () => void;
  onClose?: () => void;
  className?: string;
}

/** RewardSticker (nhan_tien/0): sticker nổi "Săn thưởng 1 triệu Xu" có nút đóng. Đặt absolute trong khung. */
export function RewardSticker({ onClick, onClose, className }: RewardStickerProps) {
  return (
    <div className={cn('absolute z-20 w-22.5 h-22 select-none', className)}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Săn thưởng 1 triệu Xu"
        className="w-full h-full rounded-md bg-surface border-2 border-brand overflow-hidden flex flex-col items-center cursor-pointer shadow-card"
      >
        <span className="mt-1 text-body font-bold text-text leading-4 tracking-tight">Săn thưởng</span>
        <span className="px-1 text-body font-bold text-white leading-4 bg-brand/80 rounded-xs">1 triệu Xu</span>
        <svg viewBox="0 0 80 48" className="w-full flex-1" aria-hidden="true">
          <rect x="0" y="22" width="80" height="26" className="fill-sky-200" />
          <path d="M14 30 L40 22 L66 30 L66 46 L14 46 Z" className="fill-pink-400" />
          <path d="M14 30 L40 38 L66 30" className="fill-none stroke-pink-200" strokeWidth="2" />
          <circle cx="30" cy="22" r="6" className="fill-amber-400" />
          <circle cx="44" cy="18" r="7" className="fill-amber-300" />
          <circle cx="56" cy="24" r="5" className="fill-amber-400" />
          <rect x="60" y="14" width="10" height="10" rx="2" className="fill-sky-400" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng"
        className="absolute -top-2 -right-2 w-5.5 h-5.5 rounded-full bg-text/85 text-white flex items-center justify-center cursor-pointer"
      >
        <X size={13} strokeWidth={3} />
      </button>
    </div>
  );
}

export default RewardSticker;
