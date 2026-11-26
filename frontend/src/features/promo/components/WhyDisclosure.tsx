import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ToolName } from '@/contracts';
import { getToolDisplayName } from '@/contracts';

export interface WhyDisclosureProps {
  /** Nhãn nút, mặc định "Vì sao?" */
  label?: string;
  /** Danh sách căn cứ (số liệu / giả định) */
  reasons: string[];
  /** Tool đã dùng để ra kết quả — hiển thị nhãn từ contracts/tool-labels */
  tools?: ToolName[];
  defaultOpen?: boolean;
  className?: string;
}

/** Phần thu gọn "Vì sao?" / "Căn cứ": số liệu + tên tool đã dùng. */
export function WhyDisclosure({
  label = 'Vì sao?',
  reasons,
  tools = [],
  defaultOpen = false,
  className,
}: WhyDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn('border-t border-border/50 pt-3', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between min-h-9 cursor-pointer text-left"
      >
        <span className="text-body font-semibold text-link">{label}</span>
        <ChevronDown
          className={cn('w-4 h-4 text-text-subtle transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div className="mt-2 flex flex-col gap-2">
          <ul className="flex flex-col gap-1.5">
            {reasons.map((reason) => (
              <li key={reason} className="flex gap-2 text-body text-text leading-snug">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-text-subtle shrink-0" aria-hidden />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          {tools.length > 0 && (
            <p className="text-caption text-text-muted">
              Nguồn: {tools.map((t) => getToolDisplayName(t)).join(' · ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
