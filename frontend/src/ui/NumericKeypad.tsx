import { cn } from '@/lib/utils';
import { Delete } from 'lucide-react';

export interface NumericKeypadProps {
  onKeyPress: (char: string) => void;
  onDelete: () => void;
  onClear?: () => void;
  className?: string;
  /** Class thêm cho từng phím (vd chiều cao phím kiểu iOS). */
  keyClassName?: string;
  /** ios: chữ số 28pt nét mảnh như bàn phím iOS (nap_rut_1). */
  variant?: 'default' | 'ios';
  disabled?: boolean;
}

interface KeyDef {
  key: string;
  sub?: string;
}

const KEYS: KeyDef[] = [
  { key: '1', sub: '' },
  { key: '2', sub: 'ABC' },
  { key: '3', sub: 'DEF' },
  { key: '4', sub: 'GHI' },
  { key: '5', sub: 'JKL' },
  { key: '6', sub: 'MNO' },
  { key: '7', sub: 'PQRS' },
  { key: '8', sub: 'TUV' },
  { key: '9', sub: 'WXYZ' },
];

export function NumericKeypad({
  onKeyPress,
  onDelete,
  className,
  keyClassName,
  variant = 'default',
  disabled = false,
}: NumericKeypadProps) {
  const digitClass =
    variant === 'ios'
      ? 'text-heading font-light leading-none'
      : 'text-heading font-normal leading-none';

  return (
    <div
      className={cn(
        'w-full bg-keypad-bg p-1.5 grid grid-cols-3 gap-1.5 select-none',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
      aria-label="Bàn phím số"
    >
      {KEYS.map(({ key, sub }) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => onKeyPress(key)}
          className={cn('h-12 rounded-sm bg-surface text-text shadow-xs border-b border-black/25 flex flex-col items-center justify-center transition-colors active:bg-neutral-200 cursor-pointer focus:outline-none', keyClassName)}
        >
          <span className={digitClass}>{key}</span>
          {sub ? (
            <span className="text-xs font-bold text-text tracking-widest mt-0.5 leading-none">
              {sub}
            </span>
          ) : (
            <span className="text-xs mt-0.5 leading-none invisible" aria-hidden="true">
              A
            </span>
          )}
        </button>
      ))}

      {/* Bottom row: comma (no bg), 0, backspace (no bg) */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onKeyPress(',')}
        className={cn('h-12 bg-transparent text-text flex items-center justify-center font-normal text-heading active:opacity-60 cursor-pointer focus:outline-none', keyClassName)}
        aria-label="Dấu phẩy"
      >
        ,
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onKeyPress('0')}
        className={cn('h-12 rounded-sm bg-surface text-text shadow-xs border-b border-black/25 flex flex-col items-center justify-center transition-colors active:bg-neutral-200 cursor-pointer focus:outline-none', keyClassName)}
      >
        <span className={digitClass}>0</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={onDelete}
        className={cn('h-12 bg-transparent text-text flex items-center justify-center active:opacity-60 cursor-pointer focus:outline-none', keyClassName)}
        aria-label="Xoá ký tự"
      >
        <Delete className="w-6 h-6 text-text" />
      </button>
    </div>
  );
}
