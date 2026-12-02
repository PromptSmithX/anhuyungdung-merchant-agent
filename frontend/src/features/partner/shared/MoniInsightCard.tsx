import { useEffect, useMemo, useRef, useState } from 'react';
import type { Insight } from '@/contracts';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/ui';
import { IconMoniSparkle, IconSend } from '@/ui/icons';
import { hasPlayedInsightKey, markInsightKeyPlayed } from './playedInsightKeys';

export interface MoniInsightCardProps {
  insight: Insight | null;
  loading?: boolean;
  fetching?: boolean;
  error?: string | null;
  onCta: (insight: Insight) => void;
  variant?: 'overview' | 'inline';
  highlighted?: boolean;
  className?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function renderSlicedSegments(
  segments: Insight['segments'],
  maxChars: number
) {
  let remaining = maxChars;
  return segments.map((seg, idx) => {
    if (remaining <= 0) return null;
    const text = seg.text.slice(0, remaining);
    remaining -= text.length;
    if (!text) return null;
    return seg.bold ? (
      <strong key={idx} className="font-semibold text-text">
        {text}
      </strong>
    ) : (
      <span key={idx}>{text}</span>
    );
  });
}

function getCharAt(segments: Insight['segments'], index: number): string {
  let offset = 0;
  for (const seg of segments) {
    if (index < offset + seg.text.length) {
      return seg.text[index - offset] ?? '';
    }
    offset += seg.text.length;
  }
  return '';
}

export function MoniInsightCard({
  insight,
  loading = false,
  fetching = false,
  error = null,
  onCta,
  variant = 'overview',
  highlighted = false,
  className,
}: MoniInsightCardProps) {
  const totalChars = useMemo(
    () => (insight ? insight.segments.reduce((sum, s) => sum + s.text.length, 0) : 0),
    [insight]
  );

  const insightKey = insight?.insightKey ?? null;

  const shouldStartFull = useMemo(() => {
    if (!insightKey) return true;
    return prefersReducedMotion() || hasPlayedInsightKey(insightKey);
  }, [insightKey]);

  const [visibleChars, setVisibleChars] = useState<number>(() =>
    shouldStartFull ? totalChars : 0
  );
  const skippedKeyRef = useRef<string | null>(null);

  // Chạy hiệu ứng gõ chữ từng ký tự (~28ms/ký tự, ~160ms nghỉ sau '.' hoặc '!')
  useEffect(() => {
    if (!insight || !insightKey) return;
    if (prefersReducedMotion() || hasPlayedInsightKey(insightKey)) {
      setVisibleChars(totalChars);
      markInsightKeyPlayed(insightKey);
      return;
    }

    skippedKeyRef.current = null;
    setVisibleChars(0);

    let current = 0;
    let timerId: number | undefined;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled || current >= totalChars || skippedKeyRef.current === insightKey) return;
      const prevChar = current > 0 ? getCharAt(insight.segments, current - 1) : '';
      const delayMs = prevChar === '.' || prevChar === '!' ? 160 : 28;
      timerId = window.setTimeout(() => {
        if (cancelled || skippedKeyRef.current === insightKey) return;
        current += 1;
        setVisibleChars((prev) => (prev >= totalChars ? prev : current));
        if (current >= totalChars) {
          markInsightKeyPlayed(insightKey);
        } else {
          scheduleNext();
        }
      }, delayMs);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [insight, insightKey, totalChars]);

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Đang tải nhận xét từ Moni"
        className={cn(
          'w-full bg-surface bg-gradient-to-r from-surface via-surface to-brand-soft rounded-2xl p-3.5 shadow-card border-2 border-brand/25 flex items-start gap-3',
          className
        )}
      >
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <Skeleton variant="text" className="h-3.5 w-full" />
          <Skeleton variant="text" className="h-3.5 w-11/12" />
          <Skeleton variant="text" className="h-3.5 w-2/3" />
          <Skeleton variant="text" className="h-3.5 w-36 mt-1" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={cn(
          'w-full bg-surface rounded-2xl p-3.5 shadow-card border border-danger/30 flex items-center gap-3',
          className
        )}
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand via-partner-purple to-link text-brand-fg flex items-center justify-center shrink-0 opacity-75">
          <IconMoniSparkle size={20} />
        </div>
        <p className="text-caption text-danger leading-snug flex-1">{error}</p>
      </div>
    );
  }

  if (!insight) {
    return null;
  }

  const isTyping = visibleChars < totalChars;

  const handleSkip = () => {
    if (!isTyping) return;
    skippedKeyRef.current = insight.insightKey;
    setVisibleChars(totalChars);
    markInsightKeyPlayed(insight.insightKey);
  };

  const handleCardClick = () => {
    if (fetching) return;
    if (isTyping) {
      handleSkip();
      return;
    }
    onCta(insight);
  };

  const isLimited = insight.tone === 'limited';

  return (
    <article
      data-testid="moni-insight-card"
      data-tone={insight.tone}
      data-highlighted={highlighted ? 'true' : undefined}
      aria-busy={fetching || undefined}
      onClick={handleCardClick}
      className={cn(
        'w-full rounded-2xl p-3.5 shadow-card transition-colors select-none cursor-pointer',
        fetching && 'opacity-50 pointer-events-none',
        isLimited
          ? 'bg-surface border-2 border-warning/40 ring-1 ring-warning/20 hover:border-warning'
          : 'bg-surface bg-gradient-to-r from-surface via-surface to-brand-soft border-2 border-brand/40 ring-1 ring-brand-soft hover:border-brand',
        highlighted && 'ring-4 ring-brand/30 border-brand animate-pulse motion-reduce:animate-none',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar Moni 40px gradient hồng -> tím -> xanh, phát sáng dịu khi đang gõ */}
        <div className="relative w-10 h-10 shrink-0">
          {isTyping && (
            <span
              aria-hidden="true"
              style={{ animationDuration: '2.4s' }}
              className="absolute inset-0 rounded-full ring-4 ring-brand/25 animate-pulse motion-reduce:hidden"
            />
          )}
          <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-brand via-partner-purple to-link text-brand-fg flex items-center justify-center shadow-xs">
            <IconMoniSparkle size={20} />
          </div>
        </div>

        {/* Nội dung có lớp ẩn giữ chiều cao cố định, không giật layout */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div
            className="grid"
            onClick={(e) => {
              if (isTyping) {
                e.stopPropagation();
                handleSkip();
              }
            }}
          >
            <p
              aria-hidden="true"
              className="col-start-1 row-start-1 invisible text-label text-text leading-relaxed text-pretty tabular"
            >
              {renderSlicedSegments(insight.segments, totalChars)}
            </p>
            <p
              data-testid="moni-insight-text"
              className="col-start-1 row-start-1 text-label text-text leading-relaxed text-pretty tabular"
            >
              {renderSlicedSegments(insight.segments, visibleChars)}
            </p>
          </div>

          {!isTyping && (
            <button
              type="button"
              disabled={fetching}
              onClick={(e) => {
                e.stopPropagation();
                onCta(insight);
              }}
              className="self-start inline-flex items-center gap-1 text-label font-semibold text-brand hover:opacity-80 cursor-pointer transition-opacity"
            >
              <span>{`${insight.ctaLabel} →`}</span>
            </button>
          )}
        </div>

        {variant === 'overview' && (
          <IconSend size={18} className="text-brand shrink-0 mt-0.5" />
        )}
      </div>
    </article>
  );
}

export default MoniInsightCard;
