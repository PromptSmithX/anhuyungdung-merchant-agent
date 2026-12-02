import { useCallback, useEffect, useRef, useState } from 'react';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import type {
  ChatStep,
  ChatTurn,
  ConversationListResponse,
  EntryContext,
  SessionResponse,
} from '@/contracts';
import { CONVERSATION_STORAGE_KEY } from '../constants';
import {
  createInitialLiveState,
  extractRetryableError,
  generateClientRequestId,
  isNotFoundError,
  mapHistoryToItems,
  reduceLiveEvent,
} from './chatHelpers';

export type MoniUserItem = {
  kind: 'user';
  id: string;
  text: string;
  clientRequestId: string;
  entryContext?: EntryContext;
  state: 'pending' | 'sent' | 'failed';
  errorMessage?: string;
  retryable?: boolean;
};

export type MoniAssistantItem = {
  kind: 'assistant';
  id: string;
  turn: ChatTurn;
  /** True only for a turn received live in this session; false for history replay. */
  isFresh: boolean;
  /** True when answerText was already streamed via answer_delta events. */
  wasStreamed?: boolean;
  /** Real wall-clock duration (ms) measured for a turn received live in this session. */
  elapsedMs?: number;
};

export interface MoniLiveState {
  steps: ChatStep[];
  checking: boolean;
  text: string;
}

export type MoniErrorItem = {
  kind: 'error';
  id: string;
  message: string;
  retryable: false;
  clientRequestId?: string;
};

export type MoniChatItem = MoniUserItem | MoniAssistantItem | MoniErrorItem;

export type MoniChatStatus = 'idle' | 'sending' | 'loading-history';

export type ConversationSummary = ConversationListResponse['items'][number];

function readStoredConversationId(): string | null {
  try {
    return sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredConversationId(conversationId: string): void {
  try {
    sessionStorage.setItem(CONVERSATION_STORAGE_KEY, conversationId);
  } catch {
    // Ignore storage access errors (private browsing / restricted storage)
  }
}

function removeStoredConversationId(): void {
  try {
    sessionStorage.removeItem(CONVERSATION_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export interface UseMoniChatOptions {
  dataSource?: DataSource;
}

export function useMoniChat(options?: UseMoniChatOptions) {
  const ds = options?.dataSource ?? defaultDataSource;

  const initialStoredId = useRef<string | null>(readStoredConversationId());
  const [items, setItems] = useState<MoniChatItem[]>([]);
  const [status, setStatus] = useState<MoniChatStatus>(() =>
    initialStoredId.current ? 'loading-history' : 'idle'
  );
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [live, setLive] = useState<MoniLiveState | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState<string | null>(null);

  const itemsRef = useRef<MoniChatItem[]>(items);
  const conversationIdRef = useRef<string | null>(initialStoredId.current);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const initPromiseRef = useRef<Promise<{
    session: SessionResponse | null;
    historyItems: MoniChatItem[] | null;
    clearedPointer: boolean;
    error: string | null;
  }> | null>(null);
  const initDsRef = useRef<DataSource | null>(null);

  const updateItems = useCallback((updater: (prev: MoniChatItem[]) => MoniChatItem[]) => {
    const next = updater(itemsRef.current);
    itemsRef.current = next;
    setItems(next);
  }, []);

  const clearConversationPointer = useCallback(() => {
    conversationIdRef.current = null;
    removeStoredConversationId();
  }, []);

  // Ensure session once on mount and replay history if pointer exists (StrictMode-safe).
  useEffect(() => {
    let active = true;

    if (!initPromiseRef.current || initDsRef.current !== ds) {
      initDsRef.current = ds;
      const storedId = readStoredConversationId();
      conversationIdRef.current = storedId;

      initPromiseRef.current = (async () => {
        let resolvedSession: SessionResponse | null = null;
        try {
          resolvedSession = await ds.createSession();
        } catch {
          // Session error will surface cleanly if user sends or retries
        }

        if (!storedId) {
          return {
            session: resolvedSession,
            historyItems: null,
            clearedPointer: false,
            error: null,
          };
        }

        try {
          const history = await ds.getMessages(storedId);
          return {
            session: resolvedSession,
            historyItems: mapHistoryToItems(history.messages, history.conversationId),
            clearedPointer: false,
            error: null,
          };
        } catch (err) {
          if (isNotFoundError(err)) {
            removeStoredConversationId();
            conversationIdRef.current = null;
            return {
              session: resolvedSession,
              historyItems: [],
              clearedPointer: true,
              error: null,
            };
          }
          return {
            session: resolvedSession,
            historyItems: null,
            clearedPointer: false,
            error: err instanceof Error ? err.message : 'Không thể tải lịch sử trò chuyện.',
          };
        }
      })();
    }

    initPromiseRef.current.then((res) => {
      if (!active) return;
      if (res.session) setSession(res.session);
      if (res.historyItems !== null) {
        itemsRef.current = res.historyItems;
        setItems(res.historyItems);
      }
      setHistoryError(res.error);
      setStatus((prev) => (prev === 'loading-history' ? 'idle' : prev));
    });

    return () => {
      active = false;
    };
  }, [ds]);

  const ensureSession = useCallback(async () => {
    if (initPromiseRef.current) {
      const res = await initPromiseRef.current;
      if (res.session) {
        setSession(res.session);
        return;
      }
    }
    const createdSession = await ds.createSession();
    setSession(createdSession);
  }, [ds]);

  const executeTurn = useCallback(
    async (params: { clientRequestId: string; text: string; entryContext?: EntryContext }) => {
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await ensureSession();
        if (controller.signal.aborted) return;

        if (!conversationIdRef.current) {
          const created = await ds.createConversation(params.entryContext);
          if (controller.signal.aborted) return;
          conversationIdRef.current = created.conversationId;
          writeStoredConversationId(created.conversationId);
        }

        const convId = conversationIdRef.current;
        let streamedAnyDelta = false;
        let streamStartedAt = Date.now();
        let finalElapsedMs: number | undefined;
        setLive(createInitialLiveState());

        const turn = await ds.sendTurnStream(
          convId,
          {
            clientRequestId: params.clientRequestId,
            text: params.text,
            ...(params.entryContext ? { entryContext: params.entryContext } : {}),
          },
          (event) => {
            if (controller.signal.aborted) return;
            if (event.type === 'turn_started') {
              streamStartedAt = Date.now();
            } else if (event.type === 'answer_delta') {
              streamedAnyDelta = true;
            } else if (event.type === 'final') {
              finalElapsedMs = Math.max(0, Date.now() - streamStartedAt);
            }
            setLive((prev) => reduceLiveEvent(prev, event));
          },
          controller.signal
        );

        if (controller.signal.aborted) return;
        const elapsedMs = finalElapsedMs ?? Math.max(0, Date.now() - streamStartedAt);
        setLive(null);

        if (turn.persisted === false) {
          updateItems((prev) =>
            prev.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? {
                    ...it,
                    state: 'failed',
                    retryable: true,
                    errorMessage: turn.answerText || 'Tin nhắn chưa được lưu. Vui lòng thử lại.',
                  }
                : it
            )
          );
          return;
        }

        updateItems((prev) => {
          const updated = prev.map((it) =>
            it.kind === 'user' && it.clientRequestId === params.clientRequestId
              ? { ...it, state: 'sent' as const, errorMessage: undefined, retryable: undefined }
              : it
          );
          const assistantId = turn.assistantMessageId ?? `assistant-${params.clientRequestId}`;
          return [
            ...updated,
            {
              kind: 'assistant',
              id: assistantId,
              turn,
              isFresh: true,
              wasStreamed: streamedAnyDelta,
              elapsedMs,
            },
          ];
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        setLive(null);

        const { message, retryable } = extractRetryableError(err);

        if (retryable) {
          updateItems((prev) =>
            prev.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? { ...it, state: 'failed', retryable: true, errorMessage: message }
                : it
            )
          );
        } else {
          updateItems((prev) => [
            ...prev.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? { ...it, state: 'sent' as const }
                : it
            ),
            {
              kind: 'error',
              id: `err-${params.clientRequestId}`,
              message,
              retryable: false,
              clientRequestId: params.clientRequestId,
            },
          ]);
        }
      } finally {
        if (abortRef.current === controller && !controller.signal.aborted) {
          abortRef.current = null;
          inFlightRef.current = false;
          setLive(null);
          setStatus('idle');
        }
      }
    },
    [ds, ensureSession, updateItems]
  );

  const send = useCallback(
    async (text: string, entryContext?: EntryContext) => {
      const trimmed = text.trim();
      if (!trimmed || inFlightRef.current || status === 'loading-history') return;

      inFlightRef.current = true;
      setStatus('sending');
      setHistoryError(null);

      const clientRequestId = generateClientRequestId();
      updateItems((prev) => [
        ...prev,
        {
          kind: 'user',
          id: clientRequestId,
          text: trimmed,
          clientRequestId,
          entryContext,
          state: 'pending',
        },
      ]);

      await executeTurn({ clientRequestId, text: trimmed, entryContext });
    },
    [executeTurn, status, updateItems]
  );

  const retry = useCallback(
    async (clientRequestId?: string) => {
      if (inFlightRef.current || status === 'loading-history') return;

      const failedUser = clientRequestId
        ? itemsRef.current.find(
            (it): it is MoniUserItem =>
              it.kind === 'user' && it.clientRequestId === clientRequestId && it.state === 'failed'
          )
        : [...itemsRef.current]
            .reverse()
            .find((it): it is MoniUserItem => it.kind === 'user' && it.state === 'failed');

      if (!failedUser) return;

      inFlightRef.current = true;
      setStatus('sending');

      updateItems((prev) =>
        prev.map((it) =>
          it.kind === 'user' && it.clientRequestId === failedUser.clientRequestId
            ? { ...it, state: 'pending', errorMessage: undefined }
            : it
        )
      );

      await executeTurn({
        clientRequestId: failedUser.clientRequestId,
        text: failedUser.text,
        entryContext: failedUser.entryContext,
      });
    },
    [executeTurn, status, updateItems]
  );

  const stop = useCallback(async () => {
    const controller = abortRef.current;
    if (!controller) return;
    controller.abort();
    abortRef.current = null;
    setLive(null);

    const convId = conversationIdRef.current;
    if (!convId) {
      inFlightRef.current = false;
      setStatus('idle');
      return;
    }

    setStatus('loading-history');
    try {
      const history = await ds.getMessages(convId);
      const mapped = mapHistoryToItems(history.messages, history.conversationId);
      itemsRef.current = mapped;
      setItems(mapped);
      setHistoryError(null);
    } catch (err) {
      if (isNotFoundError(err)) {
        clearConversationPointer();
        itemsRef.current = [];
        setItems([]);
      } else {
        setHistoryError(
          err instanceof Error ? err.message : 'Không thể đồng bộ lại lịch sử trò chuyện.'
        );
      }
    } finally {
      inFlightRef.current = false;
      setStatus('idle');
    }
  }, [clearConversationPointer, ds]);

  const newConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    clearConversationPointer();
    itemsRef.current = [];
    setItems([]);
    setLive(null);
    setHistoryError(null);
    setStatus('idle');
  }, [clearConversationPointer]);

  const loadConversations = useCallback(async () => {
    setConversationsLoading(true);
    setConversationsError(null);
    try {
      await ensureSession();
      const res = await ds.listConversations();
      setConversations(res.items);
    } catch (err) {
      setConversationsError(
        err instanceof Error ? err.message : 'Không thể tải danh sách cuộc trò chuyện.'
      );
    } finally {
      setConversationsLoading(false);
    }
  }, [ds, ensureSession]);

  const selectConversation = useCallback(
    async (targetConversationId: string) => {
      if (inFlightRef.current) {
        abortRef.current?.abort();
        abortRef.current = null;
        inFlightRef.current = false;
      }

      setLive(null);
      setStatus('loading-history');
      setHistoryError(null);

      try {
        const history = await ds.getMessages(targetConversationId);
        conversationIdRef.current = history.conversationId;
        writeStoredConversationId(history.conversationId);
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        itemsRef.current = mapped;
        setItems(mapped);
      } catch (err) {
        if (isNotFoundError(err)) {
          if (conversationIdRef.current === targetConversationId) {
            clearConversationPointer();
          }
          itemsRef.current = [];
          setItems([]);
        }
        setHistoryError(err instanceof Error ? err.message : 'Không thể tải cuộc trò chuyện.');
      } finally {
        setStatus('idle');
      }
    },
    [clearConversationPointer, ds]
  );

  return {
    items,
    status,
    live,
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
  };
}
