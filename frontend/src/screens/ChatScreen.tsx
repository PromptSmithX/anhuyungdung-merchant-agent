import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { History, ShoppingCart, X } from 'lucide-react';
import { ActionCapsule } from '@/patterns/ActionCapsule';
import { MobileFrame } from '@/patterns/MobileFrame';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { Chip } from '@/ui/Chip';
import { ErrorState } from '@/ui/ErrorState';
import { IconArrowBack } from '@/ui/icons';
import {
  CHAT_MERCHANT_PLACEHOLDER,
  ChatWelcome,
  Composer,
  HistoryPanel,
  MessageList,
  decodeMoniEntryContext,
  formatFullLocalDate,
  getEntryContextChipLabel,
  getEntryContextDefaultQuestion,
  useMoniChat,
  type MoniDataSource,
  type MoniEntryContext,
} from '@/features/chat';

export interface ChatScreenProps {
  dataSource?: MoniDataSource;
}

export function ChatScreen({ dataSource }: ChatScreenProps = {}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    items,
    status,
    session,
    historyError,
    conversations,
    conversationsLoading,
    conversationsError,
    send,
    retry,
    stop,
    newConversation,
    loadConversations,
    selectConversation,
  } = useMoniChat({ dataSource });

  const [historyOpen, setHistoryOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [pendingEntryContext, setPendingEntryContext] = useState<MoniEntryContext | undefined>(
    undefined
  );

  const ctxParam = searchParams.get('ctx');
  const qParam = searchParams.get('q');
  const lastParamsKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${ctxParam ?? ''}|${qParam ?? ''}`;
    if (lastParamsKeyRef.current === key) return;
    lastParamsKeyRef.current = key;

    const decoded = decodeMoniEntryContext(ctxParam);
    const trimmedQ = qParam?.trim() ?? '';

    if (decoded) {
      setPendingEntryContext(decoded);
      setDraftText(trimmedQ || getEntryContextDefaultQuestion(decoded));
    } else {
      setPendingEntryContext(undefined);
      if (trimmedQ) {
        setDraftText(trimmedQ);
      }
    }
  }, [ctxParam, qParam]);

  const handleClose = () => {
    const historyState = window.history.state as { idx?: number } | null;
    const hasHistory =
      typeof historyState?.idx === 'number'
        ? historyState.idx > 0
        : location.key !== 'default' && window.history.length > 1;
    if (hasHistory) {
      navigate(-1);
    } else {
      navigate('/doi-tac/tong-quan');
    }
  };

  const handleOpenHistory = () => {
    setHistoryOpen(true);
    void loadConversations();
  };

  const handleSend = (text: string) => {
    const ctxToAttach = pendingEntryContext;
    setPendingEntryContext(undefined);
    setDraftText('');
    void send(text, ctxToAttach);
  };

  const storeName = session?.merchant.displayName ?? CHAT_MERCHANT_PLACEHOLDER.storeName;
  const snapshotDate = formatFullLocalDate(session?.snapshot.referenceLocalDate);
  const snapshotCaption =
    session?.snapshot.label ??
    (snapshotDate ? `Dữ liệu mô phỏng · đến ${snapshotDate}` : 'Dữ liệu mô phỏng');

  const isBusy = status === 'sending' || status === 'loading-history';
  const showEmptyState =
    items.length === 0 && !historyError && status !== 'loading-history' && status !== 'sending';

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
              {CHAT_MERCHANT_PLACEHOLDER.name}
            </span>
            <span className="text-caption text-text-muted truncate">
              {CHAT_MERCHANT_PLACEHOLDER.role}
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
        {/* Drag Handle & Sheet Header */}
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

            <h1 className="text-title font-bold text-text text-center truncate">
              Chat với Moni AI
            </h1>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="w-8 h-8 rounded-full flex items-center justify-center text-text hover:bg-bg cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex justify-center">
            <SimulatedDataBadge label={snapshotCaption} dotColor="brand" />
          </div>
        </div>

        {/* Scrollable Conversation Thread */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col scroll-smooth">
          {historyError && items.length === 0 ? (
            <ErrorState
              title="Không tải được lịch sử trò chuyện"
              message={historyError}
              onRetry={newConversation}
              retryText="Bắt đầu cuộc trò chuyện mới"
            />
          ) : showEmptyState ? (
            <div className="flex-1 flex flex-col justify-center">
              <ChatWelcome
                variant="moni"
                storeName={storeName}
                onSelect={handleSend}
                disabled={isBusy}
              />
            </div>
          ) : (
            <MessageList
              items={items}
              thinking={status === 'sending'}
              loadingHistory={status === 'loading-history'}
              onRetry={retry}
              onStop={stop}
            />
          )}
        </div>

        {/* Context Bridge Chip */}
        {pendingEntryContext && (
          <div className="shrink-0 px-4 py-2 bg-surface/80 border-t border-border/60 flex items-center gap-2">
            <Chip
              variant="brand"
              onDelete={() => setPendingEntryContext(undefined)}
              aria-label={`Ngữ cảnh: ${getEntryContextChipLabel(pendingEntryContext)}`}
            >
              {getEntryContextChipLabel(pendingEntryContext)}
            </Chip>
          </div>
        )}

        {/* Fixed Composer */}
        <Composer
          variant="moni"
          value={draftText}
          onChange={setDraftText}
          onSend={handleSend}
          onStop={stop}
          sending={status === 'sending'}
          disabled={status === 'loading-history'}
        />

        {/* History Drawer */}
        <HistoryPanel
          open={historyOpen}
          conversations={conversations}
          loading={conversationsLoading}
          error={conversationsError}
          onRetry={loadConversations}
          onSelect={selectConversation}
          onNewConversation={() => {
            newConversation();
            setDraftText('');
          }}
          onClose={() => setHistoryOpen(false)}
        />
      </section>
    </MobileFrame>
  );
}

export default ChatScreen;
