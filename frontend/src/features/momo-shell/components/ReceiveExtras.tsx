import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Receipt, Users, Globe, Link2, VolumeX } from 'lucide-react';
import { RECEIVE_UTILITIES } from '../receiveMoney';

const UTILITY_ICONS: Record<string, ReactNode> = {
  split: <Receipt size={26} strokeWidth={1.6} className="text-brand" />,
  group: <Users size={26} strokeWidth={1.6} className="text-brand" />,
  abroad: <Globe size={26} strokeWidth={1.6} className="text-teal-500" />,
  link: <Link2 size={26} strokeWidth={1.6} className="text-brand" />,
};

/** ReceiveUtilities (nhan_tien/2): "Tiện ích khác": 4 cột icon + nhãn. */
export function ReceiveUtilities({
  onSelect,
  className,
}: {
  onSelect?: (id: string, label: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('w-full grid grid-cols-4 gap-0 select-none', className)}>
      {RECEIVE_UTILITIES.map((u) => (
        <button
          key={u.id}
          type="button"
          onClick={() => onSelect?.(u.id, u.label)}
          className="flex flex-col items-center gap-1.5 px-1 cursor-pointer"
        >
          <span className="w-10 h-8 flex items-center justify-center">{UTILITY_ICONS[u.id]}</span>
          <span className="text-body text-text text-center leading-4">{u.label}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * ReceiveVideoCard (nhan_tien/2): thẻ video "Dành riêng cho bạn": khung phim hồng + mô hình điện thoại
 * minh hoạ, đồng hồ 0:09, nút tắt tiếng; dưới là tiêu đề, mô tả và nút "Tạo Quỹ ngay".
 */
export function ReceiveVideoCard({
  title,
  subtitle,
  ctaLabel,
  onCta,
  className,
}: {
  title: string;
  subtitle: string;
  ctaLabel: string;
  onCta?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('w-full rounded-md bg-surface shadow-card overflow-hidden select-none', className)}>
      <div className="relative h-53.75 border-x-4 border-black bg-linear-to-b from-pink-300 to-pink-200 overflow-hidden">
        {/* Mô hình điện thoại nghiêng (minh hoạ tự vẽ) */}
        <svg viewBox="0 0 200 215" className="absolute left-1/2 -translate-x-1/2 top-0 h-full" aria-hidden="true">
          <g transform="rotate(-8 100 120)">
            <rect x="62" y="0" width="86" height="190" rx="12" className="fill-white/80" />
            <rect x="68" y="6" width="74" height="26" rx="3" className="fill-lime-200" />
            <rect x="68" y="38" width="74" height="106" rx="3" className="fill-neutral-200" />
            <rect x="72" y="48" width="14" height="8" rx="2" className="fill-neutral-300" />
            <rect x="92" y="48" width="14" height="8" rx="2" className="fill-neutral-300" />
            <rect x="112" y="48" width="14" height="8" rx="2" className="fill-neutral-300" />
            <rect x="72" y="64" width="54" height="8" rx="2" className="fill-neutral-300" />
            <circle cx="105" cy="162" r="9" className="fill-pink-500" />
            <circle cx="105" cy="100" r="16" className="fill-white/60" />
            <path d="M100 92 L113 100 L100 108 Z" className="fill-white" />
          </g>
        </svg>
        <span className="absolute left-3 bottom-3 w-6.5 h-6.5 rounded-full border-2 border-white bg-black/20 text-white text-micro font-medium flex items-center justify-center tabular">
          0:09
        </span>
        <span className="absolute left-10.5 bottom-3 w-6.5 h-6.5 rounded-full bg-black/35 text-white flex items-center justify-center">
          <VolumeX size={14} />
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 px-3 py-2">
        <div className="min-w-0">
          <p className="text-title font-medium text-text leading-6 truncate">{title}</p>
          <p className="text-body text-text-muted leading-5 truncate">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onCta}
          className="shrink-0 h-7 px-3.5 rounded-md bg-brand text-white text-body font-semibold cursor-pointer"
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
