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
    <div className={cn('w-full px-4 pt-4 select-none', className)}>
      <div className="w-full bg-surface rounded-2xl p-3.5 border border-border/60 shadow-card flex flex-col gap-3">
        {/* Hàng nhập câu hỏi: Mascot + Ô nhập + Icon máy bay giấy */}
        <div className="flex items-center gap-2.5">
          <div className="shrink-0 flex items-center justify-center">
            <IconAiMascot size={36} />
          </div>

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 bg-transparent text-text placeholder:text-text-subtle text-body outline-none"
          />

          <button
            type="button"
            onClick={handleSend}
            aria-label="Gửi câu hỏi"
            className="shrink-0 p-1 cursor-pointer active:scale-90 transition-transform text-brand"
          >
            <IconPaperPlanePink size={22} />
          </button>
        </div>

        {/* Hàng chip gợi ý cuộn ngang */}
        <div className="relative w-full">
          <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none pb-0.5">
            {AI_SUGGESTION_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => onSelectSuggestion?.(chip)}
                className="shrink-0 bg-brand-soft border border-brand-border/20 rounded-2xl p-2.5 px-3.5 text-left text-caption text-text leading-tight active:scale-95 transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-1 text-text-muted">
                  {chip.hasBulb && <IconLightbulbGold size={15} className="shrink-0" />}
                  <span>{chip.line1}</span>
                </div>
                <div className="mt-0.5">
                  <span
                    dangerouslySetInnerHTML={{
                      __html: chip.line2Bold.replace(
                        /(hôm nay|chủ cửa hàng|tháng 10\/2026)/g,
                        '<strong>$1</strong>'
                      ),
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
          {/* Lớp mờ mép phải */}
          <div
            className="pointer-events-none absolute top-0 right-0 bottom-0 w-6 bg-gradient-to-l from-surface to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

export default AskAiBox;
