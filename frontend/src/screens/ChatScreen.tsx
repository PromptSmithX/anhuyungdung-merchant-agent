import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { History, ShoppingCart, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ActionCapsule } from '@/patterns/ActionCapsule';
import { MobileFrame } from '@/patterns/MobileFrame';
import { ErrorState } from '@/ui/ErrorState';
import { IconArrowBack } from '@/ui/icons';
import { MOCK_MERCHANT } from '@/features/partner';
import {
  AgentAvatar,
  ChatBubble,
  ChatWelcome,
  Composer,
  FinancePerksIntroCard,
  HistoryPanel,
  HkdLinkGuideCard,
  MessageList,
  decodeMoniEntryContext,
  formatFullLocalDate,
  formatGoldenHourLabel,
  getTopicConfig,
  pickFollowUpSuggestions,
  pickGreetingSuggestions,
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
  finance_perks: '',
  hkd_link: '',
  account_guide: '',
};

export function ChatScreen({ dataSource }: ChatScreenProps = {}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const ctxParam = searchParams.get('ctx');
  const qParam = searchParams.get('q');
  const entryKey = location.key || 'default';

  const initialTopic = useMemo(() => resolveChatTopic(searchParams), [searchParams]);
  const urlCtx = useMemo(() => decodeMoniEntryContext(ctxParam), [ctxParam]);

  const activeTopic = initialTopic;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draftByTopic, setDraftByTopic] = useState<Record<ChatTopic, string>>(INITIAL_DRAFTS);

  const prevEntryKeyRef = useRef(entryKey);
  useEffect(() => {
    if (prevEntryKeyRef.current !== entryKey) {
      prevEntryKeyRef.current = entryKey;
      setDraftByTopic(INITIAL_DRAFTS);
      setHistoryOpen(false);
    }
  }, [entryKey]);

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
    entryKey,
  });

  useEffect(() => {
    activateTopic(activeTopic);
  }, [activateTopic, activeTopic]);

  const goldenHourCtx =
    initialTopic === 'golden_hour' ||
    urlCtx?.source === 'overview' ||
    urlCtx?.source === 'growth'
      ? urlCtx
      : null;
  const goldenHourLabel = formatGoldenHourLabel(goldenHourCtx);

  const activeConfig = getTopicConfig(activeTopic, goldenHourLabel);
  const activeState = byTopic[activeTopic];
  const showGreeting =
    activeState.items.length === 0 &&
    activeState.status !== 'loading-history' &&
    !activeState.historyError &&
    !activeConfig.staticIntro;
  const greetingSuggestions = pickGreetingSuggestions(activeConfig);
  const hasAssistantTurn = activeState.items.some((item) => item.kind === 'assistant');
  const suggestions = pickFollowUpSuggestions(activeState.items, activeConfig.suggestions);
  const showSuggestions =
    (hasAssistantTurn || Boolean(activeConfig.staticIntro)) &&
    activeState.status !== 'loading-history' &&
    suggestions.length > 0;
  const composerSuggestions = showGreeting
    ? greetingSuggestions
    : suggestions.map((s) => s.text);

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

  const snapshotDate = formatFullLocalDate(session?.snapshot?.referenceLocalDate);
  const rawSnapshotLabel = session?.snapshot?.label;
  const snapshotCaption = rawSnapshotLabel
    ? /mô phỏng|giả lập|minh hoạ|demo/i.test(rawSnapshotLabel)
      ? rawSnapshotLabel.includes('đến')
        ? rawSnapshotLabel.replace(/^.*?(đến\s+)/i, 'Cập nhật $1')
        : snapshotDate
          ? `Cập nhật đến ${snapshotDate}`
          : null
      : rawSnapshotLabel
    : snapshotDate
      ? `Cập nhật đến ${snapshotDate}`
      : null;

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
        {/* Grab Handle & Sheet Header */}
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
        </div>

        <section
          key={activeTopic}
          aria-label="Cuộc trò chuyện với Moni"
          className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden px-4 flex flex-col"
        >
          {activeState.historyError && activeState.items.length === 0 ? (
            <div className="py-4">
              <ErrorState
                title="Không tải được lịch sử trò chuyện"
                message={activeState.historyError}
                onRetry={() => retryLoadHistory(activeTopic)}
                retryText="Thử lại"
              />
            </div>
          ) : showGreeting ? (
            <div className="my-auto py-2">
              <ChatWelcome
                variant="moni"
                message={activeConfig.greeting}
                suggestions={greetingSuggestions}
                onSelect={(text) => void send(activeTopic, text)}
                disabled={activeState.status === 'sending'}
              />
            </div>
          ) : (
            <>
              {activeConfig.staticIntro && (
                <div className="pt-4 flex flex-col gap-3">
                  <ChatBubble role="user" variant="moni">
                    {activeConfig.starterQuestion}
                  </ChatBubble>

                  <div className="flex items-center gap-2">
                    <AgentAvatar variant="moni" size="xs" />
                    <span className="text-caption font-medium text-text-muted truncate">
                      {activeConfig.agentLabel}
                    </span>
                  </div>

                  {activeConfig.staticIntro === 'finance_perks' ? (
                    <FinancePerksIntroCard onNavigate={(path) => navigate(path)} />
                  ) : (
                    <HkdLinkGuideCard onNavigate={(path) => navigate(path)} />
                  )}
                </div>
              )}

              <MessageList
                items={activeState.items}
                agentLabel={activeConfig.agentLabel}
                thinking={activeState.status === 'sending'}
                live={activeState.live}
                loadingHistory={activeState.status === 'loading-history'}
                className={cn(
                  'px-0',
                  activeConfig.staticIntro &&
                    activeState.items.length === 0 &&
                    activeState.status === 'idle'
                    ? 'py-1.5'
                    : 'py-4'
                )}
                onRetry={(clientRequestId) => void retry(activeTopic, clientRequestId)}
                onStop={() => void stop(activeTopic)}
              />

              {showSuggestions && (
                <div className="pb-3 flex flex-col gap-1.5">
                  <span className="text-caption font-semibold text-text-muted">
                    Gợi ý hỏi tiếp
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.text}
                        type="button"
                        disabled={activeState.status === 'sending'}
                        onClick={() => void send(activeTopic, suggestion.text)}
                        className="suggest-chip text-left px-3 py-1 rounded-full bg-surface border border-brand-border/40 text-brand text-caption font-semibold hover:bg-brand-soft transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {suggestion.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeState.items.length > 0 && snapshotCaption && (
                <div className="pb-3 flex justify-center">
                  <span className="text-caption text-text-muted">{snapshotCaption}</span>
                </div>
              )}
            </>
          )}
        </section>

        {/* Fixed Composer */}
        <Composer
          variant="moni"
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
          suggestions={composerSuggestions}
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
