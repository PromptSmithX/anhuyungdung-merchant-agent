import { useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import {
  IconAiMascot,
  IconPaperPlanePink,
  IconLightbulbGold,
} from '@/ui/icons/partner/LedgerIcons';
import { AI_SUGGESTION_CHIPS, type LedgerPeriod, type AiSuggestionItem } from './data';

export interface AskAiBoxProps {
  period: LedgerPeriod;
  onAskAi?: (question: string) => void;
  onSelectSuggestion?: (item: AiSuggestionItem) => void;
  className?: string;
}

/**
 * Khung hỏi AI (thẻ trắng viền xám nhạt bo 20):
 * - Mascot tròn gradient hồng-xanh có 2 mắt + sao lấp lánh (SVG)
 * - Input placeholder xám tuỳ theo khoảng thời gian
 * - Icon gửi máy bay giấy hồng
 * - Hàng chip gợi ý cuộn ngang (nền hồng rất nhạt bo 16, 2 dòng, phần chữ đậm)
 */
export function AskAiBox({
  period,
  onAskAi,
  onSelectSuggestion,
  className,
}: AskAiBoxProps) {
  const [question, setQuestion] = useState('');

  const placeholder =
    period === 'today'
      ? 'Hỏi doanh thu theo giờ, ngày, tuần,...'
      : 'Phân tích tình hình kinh doanh';

  const handleSend = () => {
    onAskAi?.(question.trim() || placeholder);
    setQuestion('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl p-3 border border-border/80 flex flex-col gap-3 select-none',
        className
      )}
    >
      {/* Hàng nhập câu hỏi: Mascot to ~40pt + Ô nhập placeholder ~15 + Icon máy bay giấy */}
      <div className="flex items-center gap-2.5">
        <div className="shrink-0 flex items-center justify-center">
          <IconAiMascot size={40} />
        </div>

        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-transparent text-text placeholder:text-text-subtle text-search outline-none"
        />

        <button
          type="button"
          onClick={handleSend}
          aria-label="Gửi câu hỏi"
          className="shrink-0 p-1 cursor-pointer active:scale-90 transition-transform text-brand"
        >
          <IconPaperPlanePink size={24} />
        </button>
      </div>

      {/* Hàng chip gợi ý cuộn ngang: không viền, nền hồng rất nhạt, bo 16, chữ ~14 (phần đậm bold), chip rộng ~130pt (w-32=128), padding ~12 (p-3) */}
      <div className="relative w-full">
        <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none pb-0.5">
          {AI_SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onSelectSuggestion?.(chip)}
              className="shrink-0 w-32 h-17 bg-brand-soft rounded-2xl p-3 flex flex-col justify-center text-left text-body text-text leading-snug active:scale-95 transition-transform cursor-pointer border-none shadow-none"
            >
              <div className="flex items-center gap-1 text-text-muted text-body leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                {chip.hasBulb && <IconLightbulbGold size={15} className="shrink-0 text-amber-500" />}
                <span className="truncate">{chip.line1}</span>
              </div>
              <div className="mt-0.5 text-body text-text leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                <span
                  dangerouslySetInnerHTML={{
                    __html: chip.line2Bold.replace(
                      /(hôm nay|chủ cửa hàng|tháng 10\/2026)/g,
                      '<strong class="font-bold text-text">$1</strong>'
                    ),
                  }}
                />
              </div>
            </button>
          ))}
        </div>
        {/* Lớp mờ mép phải */}
        <div
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-surface to-transparent"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default AskAiBox;
