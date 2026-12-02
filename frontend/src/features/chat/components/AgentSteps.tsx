import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Check,
  ChevronDown,
  Loader2,
  Search,
  Users,
} from 'lucide-react';
import type { AgentToolName, ChatStep } from '@/contracts';
import { cn } from '@/lib/utils';

export interface AgentStepsProps {
  mode: 'live' | 'folded';
  steps: ChatStep[];
  checking?: boolean;
  hasText?: boolean;
  elapsedMs?: number;
  defaultOpen?: boolean;
  className?: string;
}

function ToolStepIcon({ toolName }: { toolName: AgentToolName }) {
  const iconClass = 'w-3.5 h-3.5 mt-0.5 shrink-0 text-text-muted';
  switch (toolName) {
    case 'get_kpis':
      return <BarChart3 className={iconClass} aria-hidden="true" />;
    case 'detect_anomaly':
      return <Search className={iconClass} aria-hidden="true" />;
    case 'customers_at_risk':
      return <Users className={iconClass} aria-hidden="true" />;
    case 'simulate_promo':
      return <Calculator className={iconClass} aria-hidden="true" />;
    case 'read_store_guide':
      return <BookOpen className={iconClass} aria-hidden="true" />;
  }
}

function formatElapsedSeconds(ms?: number): string | null {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return null;
  const seconds = ms / 1000;
  if (seconds >= 9.95) {
    return `${Math.round(seconds)} giây`;
  }
  const rounded = Math.round(seconds * 10) / 10;
  if (rounded <= 0) return null;
  const formatted = rounded.toLocaleString('vi-VN', { maximumFractionDigits: 1 }).replace('.', ',');
  return `${formatted} giây`;
}

function AgentStepRow({ step }: { step: ChatStep }) {
  return (
    <div className="moni-step-enter flex items-start gap-2 py-0.5 text-caption">
      <ToolStepIcon toolName={step.toolName} />
      <div className="flex-1 min-w-0 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span
          className={cn(
            'font-medium leading-snug',
            step.status === 'failed' ? 'text-text-muted' : 'text-text'
          )}
        >
          {step.label}
        </span>
        {step.status === 'done' && step.detail && (
          <span className="text-text-muted leading-snug">{step.detail}</span>
        )}
        {step.status === 'failed' && (
          <span className="text-text-muted leading-snug">chưa lấy được</span>
        )}
      </div>
      <span className="shrink-0 mt-0.5 flex items-center">
        {step.status === 'running' && (
          <Loader2
            className="w-3.5 h-3.5 text-brand animate-spin motion-reduce:animate-none"
            aria-label="Đang xử lý"
          />
        )}
        {step.status === 'done' && (
          <Check className="w-3.5 h-3.5 text-success" aria-label="Đã xong" />
        )}
      </span>
    </div>
  );
}

function LivePhaseRow({ text }: { text: string }) {
  return (
    <div className="moni-step-enter flex items-center gap-2 py-0.5 text-caption text-text-muted">
      <Loader2
        className="w-3.5 h-3.5 shrink-0 text-brand animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span>{text}</span>
    </div>
  );
}

/**
 * Hiển thị các bước Moni đang thực hiện (chế độ live) hoặc tóm tắt thu gọn phía trên câu trả lời (chế độ folded).
 */
export function AgentSteps({
  mode,
  steps,
  checking = false,
  hasText = false,
  elapsedMs,
  defaultOpen = false,
  className,
}: AgentStepsProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (mode === 'live') {
    if (steps.length === 0 && !checking) {
      if (hasText) return null;
      return (
        <div
          className={cn(
            'rounded-md bg-brand-soft/60 border border-border px-3 py-2 text-caption',
            className
          )}
        >
          <LivePhaseRow text="Moni đang phân tích…" />
        </div>
      );
    }

    const hasRunningStep = steps.some((step) => step.status === 'running');
    const phaseLabel = hasText
      ? null
      : checking
        ? 'Moni đang kiểm tra lại số liệu…'
        : steps.length > 0 && !hasRunningStep
          ? 'Moni đang soạn câu trả lời…'
          : null;

    return (
      <div
        className={cn(
          'flex flex-col gap-1 rounded-md bg-brand-soft/60 border border-border px-3 py-2 text-caption',
          className
        )}
      >
        {steps.map((step) => (
          <AgentStepRow key={step.stepId} step={step} />
        ))}
        {phaseLabel && <LivePhaseRow text={phaseLabel} />}
      </div>
    );
  }

  if (steps.length === 0) return null;

  const durationText = formatElapsedSeconds(elapsedMs);
  const summaryText = durationText
    ? `Moni đã dùng ${steps.length} công cụ · ${durationText}`
    : `Moni đã dùng ${steps.length} công cụ`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-surface border border-border text-caption font-medium text-text-muted hover:bg-brand-soft/60 hover:text-text transition-colors motion-reduce:transition-none cursor-pointer"
      >
        <span>{summaryText}</span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 shrink-0 transition-transform motion-reduce:transition-none',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="flex flex-col gap-1 rounded-md bg-surface border border-border px-3 py-2 text-caption">
          {steps.map((step) => (
            <AgentStepRow key={step.stepId} step={step} />
          ))}
        </div>
      )}
    </div>
  );
}
