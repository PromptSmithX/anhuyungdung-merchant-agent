import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { getToolDisplayName, type ToolName } from '@/contracts';
import { cn } from '@/lib/utils';

export interface WhyDisclosureProps {
  /** Các căn cứ (câu chữ lấy từ dữ liệu tool). */
  reasons: string[];
  /** Tool đã dùng để có số liệu này. */
  tools: ToolName[];
  className?: string;
}

/** Phần thu gọn "Vì sao?": căn cứ số liệu + tên tool đã dùng. */
export function WhyDisclosure({ reasons, tools, className }: WhyDisclosureProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 min-h-8 text-caption font-semibold text-link cursor-pointer"
      >
        Vì sao?
        <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div id={id} className="mt-1 rounded-md bg-bg px-3 py-2 text-caption text-text-muted">
          <ul className="list-disc pl-4 space-y-0.5">
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-1.5">
            Căn cứ từ: {tools.map((t) => getToolDisplayName(t)).join(', ')}
          </p>
        </div>
      )}
    </div>
  );
}
