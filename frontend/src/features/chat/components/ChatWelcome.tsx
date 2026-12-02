import { Users, Tag, TrendingUp } from 'lucide-react';
import { AgentAvatar } from './AgentAvatar';
import { SuggestionChips } from './SuggestionChips';
import { DEFAULT_SUGGESTIONS, MONI_SUGGESTIONS } from '../constants';

export interface ChatWelcomeProps {
  storeName?: string;
  variant?: 'default' | 'moni';
  message?: string;
  suggestions?: readonly string[];
  onSelect?: (text: string) => void;
  disabled?: boolean;
}

const CAPABILITIES = [
  {
    icon: <Users className="w-4 h-4 text-brand" />,
    title: 'Khách hàng',
    desc: 'Phát hiện khách VIP có nguy cơ rời bỏ',
  },
  {
    icon: <Tag className="w-4 h-4 text-accent" />,
    title: 'Khuyến mãi',
    desc: 'Mô phỏng lời/lỗ trước khi chạy ưu đãi',
  },
  {
    icon: <TrendingUp className="w-4 h-4 text-success" />,
    title: 'Doanh thu',
    desc: 'Theo dõi KPI & dự báo tuần sau',
  },
];

export function ChatWelcome({
  storeName,
  variant = 'default',
  message,
  suggestions,
  onSelect,
  disabled,
}: ChatWelcomeProps) {
  if (variant === 'moni') {
    const resolvedSuggestions = suggestions ?? MONI_SUGGESTIONS;
    const resolvedMessage =
      message ?? 'Chào chị! Hôm nay chị muốn Moni xem giúp điều gì về cửa hàng?';

    return (
      <div className="flex flex-col items-center text-center px-4 py-6 gap-4">
        <AgentAvatar variant="moni" size="lg" expression="wink" />
        <div className="flex flex-col gap-1.5 max-w-sm">
          <h2 className="text-subheading font-bold text-text">Xin chào! Moni sẵn sàng hỗ trợ</h2>
          <p className="text-body text-text-muted leading-relaxed">{resolvedMessage}</p>
        </div>

        {resolvedSuggestions.length > 0 && (
          <div className="w-full max-w-sm flex flex-col gap-2 mt-1">
            <span className="text-caption font-semibold text-text-muted text-left px-1">
              Gợi ý câu hỏi nhanh:
            </span>
            <div className="flex flex-col gap-2">
              {resolvedSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect?.(suggestion)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg bg-surface border border-border shadow-xs text-body text-text hover:border-brand-border hover:bg-brand-soft/60 transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center px-4 pt-6 pb-2 gap-4">
      <AgentAvatar size="lg" />
      <div className="flex flex-col gap-1 max-w-sm">
        <h2 className="text-subheading font-bold text-text">Xin chào, mình là Trợ lý AI</h2>
        <p className="text-caption text-text-muted leading-relaxed">
          {storeName ? (
            <>
              Đồng hành cùng <span className="font-semibold text-text">{storeName}</span>.{' '}
            </>
          ) : (
            'Đồng hành cùng cửa hàng của chị. '
          )}
          Hỏi mình bất cứ điều gì về tình hình kinh doanh, mình sẽ phân tích và hiển thị thẻ trực
          quan.
        </p>
      </div>

      {/* 3 Thẻ tính năng nổi bật */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-sm text-left">
        {CAPABILITIES.map((cap) => (
          <div
            key={cap.title}
            className="bg-surface rounded-md border border-border/70 p-2.5 shadow-xs flex flex-col gap-1"
          >
            <div className="w-6 h-6 rounded-full bg-bg flex items-center justify-center shrink-0">
              {cap.icon}
            </div>
            <p className="text-caption font-bold text-text mt-1">{cap.title}</p>
            <p className="text-caption text-text-muted leading-tight line-clamp-2">{cap.desc}</p>
          </div>
        ))}
      </div>

      {/* Khối gợi ý câu hỏi */}
      <div className="w-full max-w-sm flex flex-col gap-1.5 mt-2">
        <p className="text-caption font-semibold text-text-muted text-left px-1">
          Gợi ý câu hỏi nhanh:
        </p>
        <SuggestionChips
          suggestions={DEFAULT_SUGGESTIONS}
          onSelect={onSelect}
          disabled={disabled}
          className="px-0 py-1"
        />
      </div>
    </div>
  );
}
