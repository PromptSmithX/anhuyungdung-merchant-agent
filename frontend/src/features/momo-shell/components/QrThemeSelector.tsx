import { cn } from '@/lib/utils';
import { Check, Images } from 'lucide-react';
import type { QrThemeOption } from '../receiveMoney';

export interface QrThemeSelectorProps {
  themes: QrThemeOption[];
  activeId: string;
  onSelect: (id: string) => void;
  onShowAll?: () => void;
  className?: string;
}

/** Thumbnail minh hoạ tự vẽ (không dùng ảnh thật) cho từng chủ đề QR. */
function ThemeArt({ id }: { id: string }) {
  switch (id) {
    case 'pouch':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect width="48" height="48" className="fill-amber-200" />
          <path d="M16 20 L32 20 L38 40 L10 40 Z" className="fill-red-600" />
          <rect x="17" y="16" width="14" height="5" rx="2" className="fill-red-800" />
          <circle cx="24" cy="30" r="4" className="fill-amber-300" />
          <circle cx="15" cy="12" r="2.5" className="fill-amber-400" />
          <circle cx="33" cy="9" r="2" className="fill-amber-400" />
        </svg>
      );
    case 'plant':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect width="48" height="48" className="fill-lime-300" />
          <path d="M24 34 C14 28 10 16 16 10 C20 14 24 22 24 34Z" className="fill-green-700" />
          <path d="M24 34 C34 28 38 16 32 10 C28 14 24 22 24 34Z" className="fill-green-600" />
          <path d="M24 34 C20 24 22 12 24 6 C27 12 28 24 24 34Z" className="fill-green-800" />
          <path d="M14 34 H34 L31 43 H17 Z" className="fill-amber-500" />
        </svg>
      );
    case 'koi':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect width="48" height="48" className="fill-sky-300" />
          <ellipse cx="15" cy="26" rx="4.5" ry="12" className="fill-orange-100" />
          <circle cx="15" cy="20" r="3" className="fill-orange-500" />
          <ellipse cx="33" cy="24" rx="4.5" ry="13" className="fill-orange-100" />
          <circle cx="33" cy="30" r="3" className="fill-orange-500" />
        </svg>
      );
    case 'lion':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect width="48" height="48" className="fill-rose-400" />
          <path d="M10 36 H38 L34 28 H14 Z" className="fill-teal-100" />
          <circle cx="24" cy="20" r="9" className="fill-teal-200" />
          <circle cx="20.5" cy="18.5" r="1.6" className="fill-rose-800" />
          <circle cx="27.5" cy="18.5" r="1.6" className="fill-rose-800" />
          <path d="M20 24 Q24 27 28 24" className="stroke-rose-800 fill-none" strokeWidth="1.5" />
        </svg>
      );
    default:
      return null;
  }
}

/** QrThemeSelector (nhan_tien/1..2): hàng cuộn ngang "Tất cả" | vạch | các chủ đề QR (đang chọn viền hồng + dấu ✓). */
export function QrThemeSelector({
  themes,
  activeId,
  onSelect,
  onShowAll,
  className,
}: QrThemeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Chủ đề mã QR"
      className={cn(
        'w-full flex items-center overflow-x-auto scrollbar-none px-3 py-1 select-none',
        className
      )}
    >
      <button
        type="button"
        onClick={onShowAll}
        className="shrink-0 w-13 h-13 rounded-md bg-surface border border-border/70 shadow-card flex flex-col items-center justify-center gap-0.5 text-brand cursor-pointer"
      >
        <Images size={20} strokeWidth={1.8} />
        <span className="text-caption font-semibold leading-4">Tất cả</span>
      </button>

      <span className="shrink-0 w-px h-10 bg-border mx-3.5" aria-hidden="true" />

      <div className="flex items-center gap-4">
        {themes.map((t) => {
          const active = t.id === activeId;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={t.label}
              onClick={() => onSelect(t.id)}
              className="relative shrink-0 w-12 h-12 cursor-pointer"
            >
              <span
                className={cn(
                  'block w-full h-full rounded-md overflow-hidden',
                  t.id === 'default' && 'bg-brand-surface'
                )}
              >
                <ThemeArt id={t.id} />
              </span>
              {active && (
                <>
                  <span
                    className="absolute -inset-0.75 rounded-md border-2 border-brand pointer-events-none"
                    aria-hidden="true"
                  />
                  <span className="absolute -top-0.75 -right-0.75 w-4.5 h-4.5 rounded-bl-md rounded-tr-md bg-brand text-white flex items-center justify-center">
                    <Check size={12} strokeWidth={3.5} />
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default QrThemeSelector;
