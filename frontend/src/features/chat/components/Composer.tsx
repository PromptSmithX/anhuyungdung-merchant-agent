import { useState, type RefObject } from 'react';
import { ArrowUp, Menu, SendHorizontal, Square } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MONI_SUGGESTIONS } from '../constants';

export interface ComposerProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  streaming?: boolean;
  sending?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'moni';
  value?: string;
  onChange?: (value: string) => void;
  suggestions?: readonly string[];
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}

export function Composer({
  onSend,
  onStop,
  streaming = false,
  sending = false,
  disabled = false,
  variant = 'default',
  value: controlledValue,
  onChange,
  suggestions = MONI_SUGGESTIONS,
  placeholder,
  inputRef,
  className,
}: ComposerProps) {
  const [internalValue, setInternalValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;
  const setValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  const isBusy = streaming || sending || disabled;
  const canSend = value.trim().length > 0 && !isBusy;

  const submit = () => {
    if (!canSend) return;
    const text = value.trim();
    onSend(text);
    setValue('');
    setMenuOpen(false);
  };

  const resolvedPlaceholder =
    placeholder ??
    (variant === 'moni' ? 'Hỏi Moni về cửa hàng...' : 'Hỏi trợ lý về cửa hàng của bạn…');

  if (variant === 'moni') {
    return (
      <div className={cn('relative w-full shrink-0', className)}>
        {menuOpen && (
          <div
            className="mx-4 mb-2 p-2 bg-surface rounded-lg border border-border shadow-card flex flex-col gap-1"
            role="menu"
            aria-label="Gợi ý câu hỏi nhanh"
          >
            <span className="px-2 py-1 text-caption font-semibold text-text-muted">
              Gợi ý câu hỏi
            </span>
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                role="menuitem"
                disabled={isBusy}
                onClick={() => {
                  if (isBusy) return;
                  const text = item.trim();
                  if (!text) return;
                  onSend(text);
                  setValue('');
                  setMenuOpen(false);
                }}
                className="text-left px-2.5 py-2 rounded-md text-body text-text hover:bg-brand-soft hover:text-brand transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {item}
              </button>
            ))}
          </div>
        )}

        <form
          className="w-full bg-brand-soft/60 border-t border-border px-4 pt-2.5 pb-safe"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="flex items-center gap-2 pb-3">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              disabled={isBusy}
              aria-label="Mở gợi ý"
              aria-expanded={menuOpen}
              className="w-11 h-11 shrink-0 rounded-full bg-surface border border-border shadow-xs flex items-center justify-center text-text cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex-1 min-w-0 h-11 bg-surface rounded-full px-4 shadow-xs border border-border flex items-center focus-within:border-brand-border transition-colors">
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={resolvedPlaceholder}
                aria-label="Hỏi Moni về cửa hàng"
                enterKeyHint="send"
                disabled={disabled}
                className="w-full min-w-0 bg-transparent border-none p-0 text-body text-text placeholder:text-text-muted outline-none disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={!canSend}
              aria-label="Gửi câu hỏi"
              className="w-11 h-11 shrink-0 rounded-full bg-brand text-brand-fg shadow-xs flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:opacity-80 transition-opacity"
            >
              <SendHorizontal className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <form
      className={cn(
        'w-full bg-surface/95 backdrop-blur-xs border-t border-border/80 shadow-sheet px-4 pt-3 pb-safe',
        className
      )}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center gap-2 pb-3">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={resolvedPlaceholder}
          aria-label="Nhập câu hỏi"
          enterKeyHint="send"
          className="flex-1 min-w-0 h-11 rounded-full bg-surface border border-border px-4 text-body text-text placeholder:text-text-muted outline-none focus:border-brand-border transition-colors"
        />
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Dừng"
            className="w-11 h-11 shrink-0 rounded-full bg-text text-surface flex items-center justify-center cursor-pointer active:opacity-80"
          >
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Gửi"
            className="w-11 h-11 shrink-0 rounded-full bg-brand text-brand-fg flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:opacity-80 transition-opacity"
          >
            <ArrowUp className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
