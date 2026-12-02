import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { History, ShoppingCart, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ActionCapsule } from '@/patterns/ActionCapsule';
import { MobileFrame } from '@/patterns/MobileFrame';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { ErrorState } from '@/ui/ErrorState';
import { IconArrowBack } from '@/ui/icons';
import { MOCK_MERCHANT } from '@/features/partner';
import {
  CHAT_TOPICS,
  Composer,
  HistoryPanel,
  MessageList,
  decodeMoniEntryContext,
  formatFullLocalDate,
  formatGoldenHourLabel,
  getTopicConfig,
  resolveChatTopic,
  useTopicChats,
  type ChatTopic,
  type MoniDataSource,
} from '@/features/chat';

export interface ChatScreenProps {
  dataSource?: MoniDataSource;
}

const INITIAL_DRAFTS: Record<ChatTopic, string> = {
  golden_hour: '',
  weekly_report: '',
  simulation: '',
  heatmap: '',
  customers: '',
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ChatScreen({ dataSource }: ChatScreenProps = {}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const ctxParam = searchParams.get('ctx');
  const qParam = searchParams.get('q');
  const searchKey = searchParams.toString();

  const initialTopic = useMemo(() => resolveChatTopic(searchParams), [searchParams]);
  const urlCtx = useMemo(() => decodeMoniEntryContext(ctxParam), [ctxParam]);

  const [activeTopic, setActiveTopic] = useState<ChatTopic>(initialTopic);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draftByTopic, setDraftByTopic] = useState<Record<ChatTopic, string>>(INITIAL_DRAFTS);

  const prevSearchRef = useRef(searchKey);
  useEffect(() => {
    if (prevSearchRef.current !== searchKey) {
      prevSearchRef.current = searchKey;
      setActiveTopic(resolveChatTopic(searchParams));
    }
  }, [searchKey, searchParams]);

  const {
    byTopic,
    session,
    conversations,
    conversationsLoading,
    conversationsError,
    activateTopic,
    send,
    retry,
    stop,
    newConversation,
    loadConversations,
    selectConversation,
    retryLoadHistory,
  } = useTopicChats({
    dataSource,
    initialTopic,
    urlCtx,
    urlQuestion: qParam,
  });

  useEffect(() => {
    activateTopic(activeTopic);
  }, [activateTopic, activeTopic]);

  const chipRefs = useRef<Partial<Record<ChatTopic, HTMLButtonElement | null>>>({});
  const hasMountedRef = useRef(false);
  useEffect(() => {
    const scrollChip = (behavior: ScrollBehavior) => {
      const chip = chipRefs.current[activeTopic];
      chip?.scrollIntoView?.({
        behavior,
        inline: 'nearest',
        block: 'nearest',
      });
    };

    scrollChip(!hasMountedRef.current || prefersReducedMotion() ? 'auto' : 'smooth');
    hasMountedRef.current = true;

    let cancelled = false;
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (fonts && fonts.status !== 'loaded' && fonts.ready) {
      void fonts.ready.then(() => {
        if (!cancelled) {
          scrollChip('auto');
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [activeTopic]);

  const composerInputRef = useRef<HTMLInputElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const goldenHourCtx =
    initialTopic === 'golden_hour' ||
    urlCtx?.source === 'overview' ||
    urlCtx?.source === 'growth'
      ? urlCtx
      : null;
  const goldenHourLabel = formatGoldenHourLabel(goldenHourCtx);

  const topicConfigs = useMemo(
    () => CHAT_TOPICS.map((topic) => getTopicConfig(topic, goldenHourLabel)),
    [goldenHourLabel]
  );

  const activeIndex = CHAT_TOPICS.indexOf(activeTopic);
  const activeConfig = topicConfigs[activeIndex] ?? topicConfigs[0];
  const activeState = byTopic[activeTopic];

  const handleClose = () => {
    const historyState = window.history.state as { idx?: number } | null;
    const hasHistory =
      typeof historyState?.idx === 'number'
        ? historyState.idx > 0
        : location.key !== 'default' && window.history.length > 1;
    if (hasHistory) {
      navigate(-1);
    } else {
      navigate(activeTopic === 'golden_hour' ? '/doi-tac/tong-quan' : '/doi-tac/so-thu-chi');
    }
  };

  const handleOpenHistory = () => {
    setHistoryOpen(true);
    void loadConversations();
  };

  const fillComposerForTopic = (topic: ChatTopic, text: string) => {
    setDraftByTopic((prev) => ({ ...prev, [topic]: text }));
    composerInputRef.current?.focus();
  };

  const handleJumpToSimulation = (text: string) => {
    setActiveTopic('simulation');
    setDraftByTopic((prev) => ({ ...prev, simulation: text }));
    composerInputRef.current?.focus();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select')) {
      swipeStartRef.current = null;
      return;
    }
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && activeIndex < CHAT_TOPICS.length - 1) {
        setActiveTopic(CHAT_TOPICS[activeIndex + 1]);
      } else if (dx > 0 && activeIndex > 0) {
        setActiveTopic(CHAT_TOPICS[activeIndex - 1]);
      }
    }
  };

  const handlePointerCancel = () => {
    swipeStartRef.current = null;
  };

  const snapshotDate = formatFullLocalDate(session?.snapshot?.referenceLocalDate);
  const snapshotCaption =
    session?.snapshot?.label ??
    (snapshotDate ? `Dữ liệu mô phỏng · đến ${snapshotDate}` : 'Dữ liệu mô phỏng');

  return (
    <MobileFrame contentClassName="p-0 overflow-hidden flex flex-col bg-border/60">
      {/* Dimmed background merchant header */}
      <header className="shrink-0 px-4 py-2.5 flex items-center justify-between gap-2 opacity-60 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Quay lại"
            className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text shrink-0 cursor-pointer"
          >
            <IconArrowBack size={16} />
          </button>
          <div
            className="w-9 h-9 rounded-full bg-brand-soft flex items-center justify-center text-brand shrink-0"
            aria-hidden="true"
          >
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-body font-bold text-text uppercase truncate">
              {MOCK_MERCHANT.name}
            </span>
            <span className="text-caption text-text-muted truncate">
              {MOCK_MERCHANT.role}
            </span>
          </div>
        </div>

        <ActionCapsule
          tone="plain"
          className="bg-surface rounded-full"
          onHomeClick={() => navigate('/')}
        />
      </header>

      {/* Bottom Sheet Modal */}
      <section className="flex-1 min-h-0 relative flex flex-col bg-gradient-to-b from-surface via-surface to-brand-soft rounded-t-xl shadow-sheet overflow-hidden">
        {/* Grab Handle, Sheet Header & 5-Topic Chip Bar */}
        <div className="shrink-0 px-4 pt-2 pb-3 border-b border-border bg-surface flex flex-col gap-2">
          <div className="w-10 h-1 rounded-full bg-border mx-auto" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleOpenHistory}
              aria-label="Lịch sử trò chuyện"
              className="w-8 h-8 rounded-full flex items-center justify-center text-text hover:bg-bg cursor-pointer shrink-0"
            >
              <History className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center gap-1 min-w-0">
              <h1 className="text-title font-bold text-text text-center truncate">
                Chat với Moni AI
              </h1>
              <div className="flex items-center gap-1.5" aria-label="Chuyển chủ đề nhanh">
                {topicConfigs.map((cfg, idx) => {
                  const isActive = cfg.topic === activeTopic;
                  return (
                    <button
                      key={cfg.topic}
                      type="button"
                      data-dot={idx}
                      aria-label={`Chủ đề ${idx + 1}: ${cfg.chipLabel}`}
                      onClick={() => setActiveTopic(cfg.topic)}
                      className={cn(
                        'chat-dot h-1.5 rounded-full transition-all duration-200 motion-reduce:transition-none cursor-pointer',
                        isActive ? 'w-4 bg-brand' : 'w-1.5 bg-border hover:bg-text-muted/40'
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="w-8 h-8 rounded-full flex items-center justify-center text-text hover:bg-bg cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Horizontally Scrollable 5-Topic Switcher Chips */}
          <div
            id="topic-chip-bar"
            role="tablist"
            aria-label="Ngữ cảnh hội thoại Moni AI"
            className="-mx-4 px-4 scroll-px-4 flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1"
          >
            {topicConfigs.map((cfg) => {
              const isActive = cfg.topic === activeTopic;
              return (
                <button
                  key={cfg.topic}
                  ref={(el) => {
                    chipRefs.current[cfg.topic] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTopic(cfg.topic)}
                  className={cn(
                    'topic-tab-btn px-3 py-1 rounded-full text-caption font-semibold shrink-0 transition-colors motion-reduce:transition-none cursor-pointer',
                    isActive
                      ? 'bg-brand text-brand-fg'
                      : 'bg-bg border border-border text-text-muted hover:text-text'
                  )}
                >
                  {cfg.chipLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal 5-Slide Swipeable Conversation Viewport */}
        <div
          id="chat-swipe-viewport"
          data-testid="chat-swipe-viewport"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="flex-1 min-h-0 overflow-clip relative touch-pan-y"
        >
          <div
            id="chat-swipe-track"
            data-testid="chat-swipe-track"
            className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{
              width: `${topicConfigs.length * 100}%`,
              transform: `translateX(-${(activeIndex * 100) / topicConfigs.length}%)`,
            }}
          >
            {topicConfigs.map((cfg) => {
              const isActive = cfg.topic === activeTopic;
              const topicState = byTopic[cfg.topic];
              const hasAssistantTurn = topicState.items.some((it) => it.kind === 'assistant');

              return (
                <section
                  key={cfg.topic}
                  role="tabpanel"
                  aria-label={cfg.chipLabel}
                  aria-hidden={!isActive}
                  className="shrink-0 h-full overflow-y-auto overflow-x-hidden px-4 flex flex-col scroll-smooth motion-reduce:scroll-auto"
                  style={{ width: `${100 / topicConfigs.length}%` }}
                >
                  {topicState.historyError && topicState.items.length === 0 ? (
                    <div className="py-4">
                      <ErrorState
                        title="Không tải được lịch sử trò chuyện"
                        message={topicState.historyError}
                        onRetry={() => retryLoadHistory(cfg.topic)}
                        retryText="Thử lại"
                      />
                    </div>
                  ) : (
                    <>
                      <MessageList
                        items={topicState.items}
                        agentLabel={cfg.agentLabel}
                        thinking={topicState.status === 'sending'}
                        loadingHistory={topicState.status === 'loading-history'}
                        autoScroll={isActive}
                        className="px-0 py-4"
                        onRetry={(clientRequestId) => void retry(cfg.topic, clientRequestId)}
                        onStop={() => void stop(cfg.topic)}
                      />

                      {hasAssistantTurn && topicState.status === 'idle' && (
                        <div className="pb-3 flex flex-col gap-1.5">
                          <span className="text-caption font-semibold text-text-muted">
                            Gợi ý hỏi tiếp
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {cfg.suggestions.map((suggestion) => {
                              if (suggestion.jumpToTopic) {
                                return (
                                  <button
                                    key={suggestion.text}
                                    type="button"
                                    onClick={() => handleJumpToSimulation(suggestion.text)}
                                    className="jump-slide-btn text-left px-3 py-1 rounded-full bg-brand-soft border border-brand text-brand text-caption font-semibold hover:bg-brand hover:text-brand-fg transition-colors motion-reduce:transition-none cursor-pointer"
                                  >
                                    {suggestion.text}
                                  </button>
                                );
                              }

                              return (
                                <button
                                  key={suggestion.text}
                                  type="button"
                                  onClick={() => fillComposerForTopic(cfg.topic, suggestion.text)}
                                  className="suggest-chip text-left px-3 py-1 rounded-full bg-surface border border-brand-border/40 text-brand text-caption font-semibold hover:bg-brand-soft transition-colors motion-reduce:transition-none cursor-pointer"
                                >
                                  {suggestion.text}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {topicState.items.length > 0 && (
                        <div className="pb-3 flex justify-center">
                          <SimulatedDataBadge label={snapshotCaption} dotColor="brand" />
                        </div>
                      )}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        {/* Fixed Composer */}
        <Composer
          variant="moni"
          inputRef={composerInputRef}
          value={draftByTopic[activeTopic]}
          onChange={(val) =>
            setDraftByTopic((prev) => ({
              ...prev,
              [activeTopic]: val,
            }))
          }
          onSend={(text) => {
            setDraftByTopic((prev) => ({
              ...prev,
              [activeTopic]: '',
            }));
            void send(activeTopic, text);
          }}
          onStop={() => void stop(activeTopic)}
          sending={activeState.status === 'sending'}
          disabled={activeState.status === 'loading-history'}
          suggestions={activeConfig.suggestions.map((s) => s.text)}
        />

        {/* History Drawer */}
        <HistoryPanel
          open={historyOpen}
          conversations={conversations}
          loading={conversationsLoading}
          error={conversationsError}
          onRetry={loadConversations}
          onSelect={(convId) => void selectConversation(activeTopic, convId)}
          onNewConversation={() => {
            newConversation(activeTopic);
            setDraftByTopic((prev) => ({
              ...prev,
              [activeTopic]: '',
            }));
          }}
          onClose={() => setHistoryOpen(false)}
        />
      </section>
    </MobileFrame>
  );
}

export default ChatScreen;
