import { useEffect, useRef } from 'react';
import type { ChatTurn } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/Button';
import { Skeleton } from '@/ui/Skeleton';
import type { ChatItem } from '../hooks/useChatStream';
import type { MoniAssistantItem, MoniChatItem, MoniLiveState } from '../hooks/useMoniChat';
import { useTypingReveal } from '../hooks/useTypingReveal';
import { PromoScenarioCard } from '../cards/PromoScenarioCard';
import { UiCardSlot } from '../cards/UiCardSlot';
import { dedupeUiCards } from '../cards/dedupeUiCards';
import { AgentAvatar } from './AgentAvatar';
import { AgentSteps } from './AgentSteps';
import { ChatBubble } from './ChatBubble';
import { MarkdownText } from './MarkdownText';
import { ToolCallIndicator } from './ToolCallIndicator';
import { ToolResultSlot } from './ToolResultSlot';

export interface MessageListProps {
  items: Array<ChatItem | MoniChatItem>;
  agentLabel?: string;
  onRetry?: (clientRequestId?: string) => void;
  onStop?: () => void;
  thinking?: boolean;
  live?: MoniLiveState | null;
  loadingHistory?: boolean;
  autoScroll?: boolean;
  className?: string;
}

type AssumptionEntry = ChatTurn['assumptions'][number];

function formatAssumptionValue(entry: AssumptionEntry): string | null {
  if (entry.value === null) return null;
  if (typeof entry.value === 'string') return entry.value;
  switch (entry.unit) {
    case 'vnd':
      return formatCurrency(entry.value);
    case 'rate':
      return formatPercent(entry.value * 100);
    case 'days':
      return `${formatNumber(entry.value)} ngày`;
    case 'customers':
      return `${formatNumber(entry.value)} khách`;
    case 'count':
      return `${formatNumber(entry.value, 1)} lượt/ngày`;
    default:
      return `${formatNumber(entry.value, 1)}${entry.unit ? ` ${entry.unit}` : ''}`;
  }
}

function MoniAssistantTurn({
  item,
  agentLabel,
}: {
  item: MoniAssistantItem;
  agentLabel?: string;
}) {
  const { turn, isFresh, wasStreamed } = item;
  const { displayedText, isRevealing, skip } = useTypingReveal(
    turn.answerText,
    isFresh && !wasStreamed
  );
  const label = agentLabel || turn.uiCards[0]?.title || 'Moni';
  const visibleCards = dedupeUiCards(turn.uiCards);

  const renderedScenarioIds = new Set(
    visibleCards
      .filter((c): c is Extract<(typeof visibleCards)[number], { kind: 'promo_scenario' }> => c.kind === 'promo_scenario')
      .map((c) => c.result.scenario.scenarioId)
  );
  const extraSnapshots = turn.scenarioSnapshots.filter(
    (s) => !renderedScenarioIds.has(s.scenario.scenarioId)
  );

  return (
    <div className="flex flex-col gap-3 min-w-0">
      <div className="flex items-center gap-2">
        <AgentAvatar variant="moni" size="xs" />
        <span className="text-caption font-medium text-text-muted truncate">{label}</span>
      </div>

      <AgentSteps mode="folded" steps={turn.steps} elapsedMs={item.elapsedMs} />

      {displayedText && (
        <div
          onClick={isRevealing ? skip : undefined}
          role={isRevealing ? 'button' : undefined}
          tabIndex={isRevealing ? 0 : undefined}
          onKeyDown={
            isRevealing
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    skip();
                  }
                }
              : undefined
          }
          aria-label={isRevealing ? 'Chạm để hiển thị toàn bộ câu trả lời' : undefined}
          className={cn(isRevealing && 'cursor-pointer')}
        >
          <MarkdownText content={displayedText} className="text-body text-text" />
        </div>
      )}

      {visibleCards.map((card, idx) => (
        <UiCardSlot key={`${card.evidenceId}-${idx}`} card={card} />
      ))}

      {extraSnapshots.map((snapshot) => (
        <PromoScenarioCard key={snapshot.scenario.scenarioId} result={snapshot} />
      ))}

      {turn.assumptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {turn.assumptions.map((assumption, idx) => {
            const valText = formatAssumptionValue(assumption);
            return (
              <span
                key={`${assumption.parameter}-${idx}`}
                className="inline-flex items-center px-2.5 py-1 rounded-full bg-warning/10 border border-warning/30 text-caption text-text"
              >
                Giả định: {assumption.rationale}
                {valText !== null ? ` (${valText})` : ''}
              </span>
            );
          })}
        </div>
      )}

      {turn.limitations.length > 0 && (
        <ul className="flex flex-col gap-1 pl-4 list-disc text-caption text-text-muted">
          {turn.limitations.map((lim, idx) => (
            <li key={idx}>{lim}</li>
          ))}
        </ul>
      )}

      {turn.followUpQuestion && !turn.answerText.trim().endsWith(turn.followUpQuestion.trim()) && (
        <div className="border-t border-border pt-3">
          <p className="text-body text-text leading-relaxed">{turn.followUpQuestion}</p>
        </div>
      )}
    </div>
  );
}

export function MessageList({
  items,
  agentLabel,
  onRetry,
  onStop,
  thinking,
  live,
  loadingHistory,
  autoScroll = true,
  className,
}: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const previousContentRef = useRef<{
    items: typeof items;
    thinking: typeof thinking;
    live: typeof live;
  } | null>(null);

  useEffect(() => {
    const previous = previousContentRef.current;
    previousContentRef.current = { items, thinking, live };
    // Reactivating a topic must preserve where the merchant was reading.
    if (
      !autoScroll ||
      (previous?.items === items && previous.thinking === thinking && previous.live === live) ||
      (items.length === 0 && !thinking && !live)
    ) return;
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView?.({
      block: 'end',
      inline: 'nearest',
      behavior: reduced || live?.text ? 'auto' : 'smooth',
    });
  }, [autoScroll, items, thinking, live]);

  if (loadingHistory && items.length === 0) {
    return (
      <div className={cn('flex flex-col gap-4 px-4 py-4', className)} aria-busy="true">
        <div className="flex justify-end">
          <Skeleton width={200} height={40} className="rounded-xl" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Skeleton variant="circular" width={28} height={28} />
            <Skeleton variant="text" width={120} height={14} />
          </div>
          <Skeleton variant="text" height={18} />
          <Skeleton height={96} className="rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-5 px-4 py-4', className)} aria-live="polite">
      {items.map((it) => {
        switch (it.kind) {
          case 'user': {
            if ('state' in it) {
              return (
                <div key={it.id} className="flex flex-col gap-1.5">
                  <ChatBubble role="user" variant="moni">
                    {it.text}
                  </ChatBubble>
                  {it.state === 'pending' && (
                    <span className="self-end text-caption text-text-muted">Đang gửi…</span>
                  )}
                  {it.state === 'failed' && (
                    <div className="self-end flex flex-col items-end gap-1.5 pl-12">
                      <span className="text-caption text-danger text-right">
                        {it.errorMessage || 'Chưa gửi được tin nhắn.'}
                      </span>
                      {onRetry && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onRetry(it.clientRequestId)}
                        >
                          Thử lại
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <ChatBubble key={it.id} role="user">
                {it.text}
              </ChatBubble>
            );
          }

          case 'assistant':
            return <MoniAssistantTurn key={it.id} item={it} agentLabel={agentLabel} />;

          case 'agent':
            return (
              <ChatBubble key={it.id} role="agent" streaming={it.streaming}>
                <MarkdownText content={it.text} />
              </ChatBubble>
            );

          case 'tool':
            return it.status === 'running' ? (
              <ToolCallIndicator key={it.id} name={it.name} status="running" />
            ) : (
              <div key={it.id} className="flex flex-col gap-2">
                <ToolCallIndicator name={it.name} status="done" />
                <ToolResultSlot name={it.name} data={it.data} compact />
              </div>
            );

          case 'error':
            if ('retryable' in it && it.retryable === false) {
              return (
                <div
                  key={it.id}
                  role="alert"
                  className="bg-danger/10 border border-danger/30 rounded-lg px-4 py-3 text-body text-danger"
                >
                  {it.message}
                </div>
              );
            }
            return (
              <ChatBubble key={it.id} role="agent">
                <span className="text-danger font-medium">{it.message}</span>
                {onRetry && (
                  <div className="mt-2">
                    <Button variant="secondary" size="sm" onClick={() => onRetry()}>
                      Thử lại
                    </Button>
                  </div>
                )}
              </ChatBubble>
            );
        }
      })}

      {thinking &&
        (live?.text ? (
          <div className="flex flex-col gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AgentAvatar variant="moni" size="xs" expression="thinking" />
                <span className="text-caption font-medium text-text-muted truncate">
                  {agentLabel || 'Moni'}
                </span>
              </div>
              {onStop && (
                <Button type="button" variant="secondary" size="sm" onClick={onStop}>
                  Dừng
                </Button>
              )}
            </div>
            <AgentSteps mode="folded" steps={live.steps} />
            <MarkdownText content={live.text} streaming className="text-body text-text" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AgentAvatar variant="moni" size="xs" expression="thinking" />
                <span className="text-caption font-medium text-text-muted truncate">
                  {agentLabel || 'Moni'}
                </span>
              </div>
              {onStop && (
                <Button type="button" variant="secondary" size="sm" onClick={onStop}>
                  Dừng
                </Button>
              )}
            </div>
            <AgentSteps
              mode="live"
              steps={live?.steps ?? []}
              checking={live?.checking ?? false}
              hasText={Boolean(live?.text)}
            />
          </div>
        ))}

      <div ref={endRef} />
    </div>
  );
}
