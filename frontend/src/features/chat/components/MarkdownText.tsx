import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface MarkdownTextProps {
  content: string;
  className?: string;
}

/**
 * Xử lý inline markdown an toàn (không dùng dangerouslySetInnerHTML):
 * - **đậm** -> <strong>
 * - Dấu ** chưa đóng trong lúc streaming sẽ hiển thị chữ thường cho tới khi đóng
 * - Xử lý typo dấu sao thừa như ***chữ**
 */
function renderInline(text: string): ReactNode[] {
  // Bắt chuỗi có đủ cặp **...** hoặc ***...***
  const parts = text.split(/(\*{2,3}[^*]+\*{2,3})/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.replace(/^\*+|\*+$/g, '');
      return (
        <strong key={idx} className="font-semibold text-text">
          {inner}
        </strong>
      );
    }
    return part;
  });
}

/**
 * MarkdownText: Renderer markdown tối giản, an toàn cho tin nhắn của agent:
 * - Định dạng **in đậm**
 * - Xuống dòng tự nhiên
 * - Danh sách bullet `- ` hoặc `* ` có thụt lề và chấm tròn hồng MoMo
 */
export function MarkdownText({ content, className }: MarkdownTextProps) {
  if (!content) return null;

  const lines = content.replace(/\r\n/g, '\n').split('\n');

  return (
    <div className={cn('flex flex-col gap-1 text-body text-text', className)}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // 1. Dòng rỗng -> khoảng đệm giữa các đoạn
        if (!trimmed) {
          // Bỏ qua dòng rỗng ở đầu hoặc cuối
          if (idx === 0 || idx === lines.length - 1) return null;
          return <div key={idx} className="h-1.5" aria-hidden="true" />;
        }

        // 2. Dòng danh sách bullet (- hoặc *)
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const itemText = trimmed.slice(2).trim();
          return (
            <div key={idx} className="flex items-start gap-2 pl-1 py-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-brand shrink-0 mt-2"
                aria-hidden="true"
              />
              <span className="flex-1 min-w-0 leading-relaxed">{renderInline(itemText)}</span>
            </div>
          );
        }

        // 3. Đoạn văn bản thông thường
        return (
          <p key={idx} className="leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}
