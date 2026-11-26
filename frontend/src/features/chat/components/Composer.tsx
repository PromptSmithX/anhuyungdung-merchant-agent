import { useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ComposerProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  streaming?: boolean;
  placeholder?: string;
  className?: string;
}

export function Composer({
  onSend,
  onStop,
  streaming = false,
  placeholder = 'Hỏi trợ lý về cửa hàng của bạn…',
  className,
}: ComposerProps) {
  const [value, setValue] = useState('');
  const canSend = value.trim().length > 0 && !streaming;

  const submit = () => {
    if (!canSend) return;
    onSend(value.trim());
    setValue('');
  };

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
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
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
