import { useCallback, useEffect, useRef, useState } from 'react';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import {
  CHAT_TOPICS,
  type ChatTopic,
  type EntryContext,
  type SessionResponse,
} from '@/contracts';
import {
  TOPIC_CONVERSATIONS_STORAGE_KEY,
  formatGoldenHourLabel,
  getTopicConfig,
} from '../constants';
import {
  extractRetryableError,
  generateClientRequestId,
  isNotFoundError,
  mapHistoryToItems,
} from './chatHelpers';
import type {
  ConversationSummary,
  MoniChatItem,
  MoniChatStatus,
  MoniUserItem,
} from './useMoniChat';

export interface TopicChatState {
  items: MoniChatItem[];
  status: MoniChatStatus;
  historyError: string | null;
  conversationId: string | null;
}

export type TopicChatsMap = Record<ChatTopic, TopicChatState>;

export interface UseTopicChatsOptions {
  dataSource?: DataSource;
  initialTopic: ChatTopic;
  urlCtx?: EntryContext | null;
  urlQuestion?: string | null;
}

type TopicConversationCache = Partial<Record<ChatTopic, string>>;

function readTopicCache(): TopicConversationCache {
  try {
    const raw = sessionStorage.getItem(TOPIC_CONVERSATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: TopicConversationCache = {};
    for (const topic of CHAT_TOPICS) {
      const val = (parsed as Record<string, unknown>)[topic];
      if (typeof val === 'string' && val.trim().length > 0) {
        out[topic] = val;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeTopicCacheId(topic: ChatTopic, conversationId: string): void {
  try {
    const next = { ...readTopicCache(), [topic]: conversationId };
    sessionStorage.setItem(TOPIC_CONVERSATIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

function removeTopicCacheId(topic: ChatTopic): void {
  try {
    const next = { ...readTopicCache() };
    delete next[topic];
    if (Object.keys(next).length === 0) {
      sessionStorage.removeItem(TOPIC_CONVERSATIONS_STORAGE_KEY);
    } else {
      sessionStorage.setItem(TOPIC_CONVERSATIONS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors
  }
}

function createInitialTopicMap(cache: TopicConversationCache): TopicChatsMap {
  const entries = CHAT_TOPICS.map((topic) => [
    topic,
    {
      items: [],
      status: 'idle' as MoniChatStatus,
      historyError: null,
      conversationId: cache[topic] ?? null,
    },
  ]);
  return Object.fromEntries(entries) as TopicChatsMap;
}

export function useTopicChats({
  dataSource,
  initialTopic,
  urlCtx = null,
  urlQuestion = null,
}: UseTopicChatsOptions) {
  const ds = dataSource ?? defaultDataSource;

  const initialCacheRef = useRef<TopicConversationCache | null>(null);
  if (!initialCacheRef.current) {
    initialCacheRef.current = readTopicCache();
  }

  const [byTopic, setByTopic] = useState<TopicChatsMap>(() =>
    createInitialTopicMap(initialCacheRef.current ?? {})
  );
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState<string | null>(null);

  const byTopicRef = useRef<TopicChatsMap>(byTopic);
  const conversationIdRef = useRef<Record<ChatTopic, string | null>>({
    golden_hour: initialCacheRef.current.golden_hour ?? null,
    weekly_report: initialCacheRef.current.weekly_report ?? null,
    simulation: initialCacheRef.current.simulation ?? null,
    heatmap: initialCacheRef.current.heatmap ?? null,
    customers: initialCacheRef.current.customers ?? null,
    finance_perks: initialCacheRef.current.finance_perks ?? null,
    hkd_link: initialCacheRef.current.hkd_link ?? null,
  });
  const abortRef = useRef<Partial<Record<ChatTopic, AbortController>>>({});
  const inFlightRef = useRef<Partial<Record<ChatTopic, boolean>>>({});
  const activatedTopicsRef = useRef<Set<ChatTopic>>(new Set());
  const sessionPromiseRef = useRef<Promise<SessionResponse | null> | null>(null);
  const sessionDsRef = useRef<DataSource | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const updateTopicState = useCallback(
    (topic: ChatTopic, updater: (prev: TopicChatState) => TopicChatState) => {
      const prevTopic = byTopicRef.current[topic];
      const nextTopic = updater(prevTopic);
      const nextMap = { ...byTopicRef.current, [topic]: nextTopic };
      byTopicRef.current = nextMap;
      if (mountedRef.current) {
        setByTopic(nextMap);
      }
    },
    []
  );

  const ensureSession = useCallback(async (): Promise<SessionResponse | null> => {
    if (!sessionPromiseRef.current || sessionDsRef.current !== ds) {
      sessionDsRef.current = ds;
      sessionPromiseRef.current = ds
        .createSession()
        .then((res) => {
          if (mountedRef.current) setSession(res);
          return res;
        })
        .catch(() => null);
    }
    const existing = await sessionPromiseRef.current;
    if (existing) return existing;

    // Retry createSession on explicit follow-up if initial mount attempt failed
    const fresh = await ds.createSession();
    if (mountedRef.current) setSession(fresh);
    sessionPromiseRef.current = Promise.resolve(fresh);
    return fresh;
  }, [ds]);

  useEffect(() => {
    void ensureSession();
  }, [ensureSession]);

  const executeTurn = useCallback(
    async (
      topic: ChatTopic,
      params: {
        clientRequestId: string;
        text: string;
        entryContext?: EntryContext;
        resolveDefaultContext?: (artifactVersion: string) => EntryContext;
      }
    ) => {
      const controller = new AbortController();
      abortRef.current[topic] = controller;

      try {
        const resolvedSession = await ensureSession();
        if (controller.signal.aborted) return;

        const artifactVersion = resolvedSession?.snapshot?.artifactVersion;
        const effectiveEntryContext =
          params.entryContext ??
          (artifactVersion ? params.resolveDefaultContext?.(artifactVersion) : undefined);

        if (effectiveEntryContext) {
          // Persist resolved entryContext onto the pending user bubble so Retry preserves it.
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: prev.items.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? { ...it, entryContext: effectiveEntryContext }
                : it
            ),
          }));
        }

        if (!conversationIdRef.current[topic]) {
          const created = await ds.createConversation(effectiveEntryContext);
          if (controller.signal.aborted) return;
          conversationIdRef.current[topic] = created.conversationId;
        }

        const convId = conversationIdRef.current[topic]!;
        const turn = await ds.sendTurn(
          convId,
          {
            clientRequestId: params.clientRequestId,
            text: params.text,
            ...(effectiveEntryContext ? { entryContext: effectiveEntryContext } : {}),
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        if (turn.persisted === false) {
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: prev.items.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? {
                    ...it,
                    state: 'failed',
                    retryable: true,
                    errorMessage: turn.answerText || 'Tin nhắn chưa được lưu. Vui lòng thử lại.',
                  }
                : it
            ),
          }));
          return;
        }

        writeTopicCacheId(topic, convId);
        updateTopicState(topic, (prev) => {
          const updated = prev.items.map((it) =>
            it.kind === 'user' && it.clientRequestId === params.clientRequestId
              ? { ...it, state: 'sent' as const, errorMessage: undefined, retryable: undefined }
              : it
          );
          const assistantId = turn.assistantMessageId
            ? `${turn.assistantMessageId}-${params.clientRequestId}`
            : `assistant-${params.clientRequestId}`;
          return {
            ...prev,
            conversationId: convId,
            items: [
              ...updated,
              {
                kind: 'assistant',
                id: assistantId,
                turn,
                isFresh: true,
              },
            ],
          };
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        const { message, retryable } = extractRetryableError(err);

        if (retryable) {
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: prev.items.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? { ...it, state: 'failed', retryable: true, errorMessage: message }
                : it
            ),
          }));
        } else {
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: [
              ...prev.items.map((it) =>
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
            ],
          }));
        }
      } finally {
        if (abortRef.current[topic] === controller && !controller.signal.aborted) {
          delete abortRef.current[topic];
          inFlightRef.current[topic] = false;
          updateTopicState(topic, (prev) => ({ ...prev, status: 'idle' }));
        }
      }
    },
    [ds, ensureSession, updateTopicState]
  );

  const loadTopicFromCache = useCallback(
    async (topic: ChatTopic, convId: string) => {
      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'loading-history',
        historyError: null,
        conversationId: convId,
      }));

      await ensureSession();

      try {
        const history = await ds.getMessages(convId);
        conversationIdRef.current[topic] = history.conversationId;
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        updateTopicState(topic, (prev) => ({
          ...prev,
          items: mapped,
          status: 'idle',
          historyError: null,
          conversationId: history.conversationId,
        }));
      } catch (err) {
        if (isNotFoundError(err)) {
          removeTopicCacheId(topic);
          conversationIdRef.current[topic] = null;
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: [],
            status: 'idle',
            historyError: null,
            conversationId: null,
          }));
          return;
        }
        updateTopicState(topic, (prev) => ({
          ...prev,
          status: 'idle',
          historyError: err instanceof Error ? err.message : 'Không thể tải lịch sử trò chuyện.',
        }));
      }
    },
    [ds, ensureSession, updateTopicState]
  );

  const activateTopic = useCallback(
    (topic: ChatTopic) => {
      if (activatedTopicsRef.current.has(topic)) return;

      const cachedId = readTopicCache()[topic] ?? conversationIdRef.current[topic];
      if (cachedId) {
        activatedTopicsRef.current.add(topic);
        void loadTopicFromCache(topic, cachedId);
        return;
      }

      if (inFlightRef.current[topic]) return;

      const isUrlTopic = topic === initialTopic;
      const goldenHourCtx =
        initialTopic === 'golden_hour' ||
        urlCtx?.source === 'overview' ||
        urlCtx?.source === 'growth'
          ? urlCtx
          : null;
      const config = getTopicConfig(topic, formatGoldenHourLabel(goldenHourCtx));
      if (config.staticIntro) {
        activatedTopicsRef.current.add(topic);
        return;
      }

      const trimmedQ = urlQuestion?.trim() ?? '';
      if (!isUrlTopic || !trimmedQ) {
        return;
      }

      activatedTopicsRef.current.add(topic);
      inFlightRef.current[topic] = true;
      const clientRequestId = generateClientRequestId();

      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'sending',
        historyError: null,
        items: [
          ...prev.items,
          {
            kind: 'user',
            id: clientRequestId,
            text: trimmedQ,
            clientRequestId,
            entryContext: urlCtx ?? undefined,
            state: 'pending',
          },
        ],
      }));

      void executeTurn(topic, {
        clientRequestId,
        text: trimmedQ,
        entryContext: urlCtx ?? undefined,
        resolveDefaultContext: (artifactVersion) => ({
          source: config.defaultSource,
          artifactVersion,
        }),
      });
    },
    [executeTurn, initialTopic, loadTopicFromCache, updateTopicState, urlCtx, urlQuestion]
  );

  const send = useCallback(
    async (topic: ChatTopic, text: string) => {
      const trimmed = text.trim();
      const current = byTopicRef.current[topic];
      if (!trimmed || inFlightRef.current[topic] || current.status === 'loading-history') return;

      activatedTopicsRef.current.add(topic);
      inFlightRef.current[topic] = true;

      const isFirstTurn = !conversationIdRef.current[topic] && current.items.length === 0;
      const initialEntryContext =
        isFirstTurn && topic === initialTopic && urlCtx ? urlCtx : undefined;
      const config = getTopicConfig(topic);

      const clientRequestId = generateClientRequestId();
      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'sending',
        historyError: null,
        items: [
          ...prev.items,
          {
            kind: 'user',
            id: clientRequestId,
            text: trimmed,
            clientRequestId,
            entryContext: initialEntryContext,
            state: 'pending',
          },
        ],
      }));

      await executeTurn(topic, {
        clientRequestId,
        text: trimmed,
        entryContext: initialEntryContext,
        resolveDefaultContext: !conversationIdRef.current[topic]
          ? (artifactVersion) => ({ source: config.defaultSource, artifactVersion })
          : undefined,
      });
    },
    [executeTurn, initialTopic, updateTopicState, urlCtx]
  );

  const retry = useCallback(
    async (topic: ChatTopic, clientRequestId?: string) => {
      const current = byTopicRef.current[topic];
      if (inFlightRef.current[topic] || current.status === 'loading-history') return;

      const failedUser = clientRequestId
        ? current.items.find(
            (it): it is MoniUserItem =>
              it.kind === 'user' && it.clientRequestId === clientRequestId && it.state === 'failed'
          )
        : [...current.items]
            .reverse()
            .find((it): it is MoniUserItem => it.kind === 'user' && it.state === 'failed');

      if (!failedUser) return;

      inFlightRef.current[topic] = true;
      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'sending',
        items: prev.items.map((it) =>
          it.kind === 'user' && it.clientRequestId === failedUser.clientRequestId
            ? { ...it, state: 'pending', errorMessage: undefined }
            : it
        ),
      }));

      const config = getTopicConfig(topic);
      await executeTurn(topic, {
        clientRequestId: failedUser.clientRequestId,
        text: failedUser.text,
        entryContext: failedUser.entryContext,
        resolveDefaultContext: !conversationIdRef.current[topic]
          ? (artifactVersion) => ({ source: config.defaultSource, artifactVersion })
          : undefined,
      });
    },
    [executeTurn, updateTopicState]
  );

  const stop = useCallback(
    async (topic: ChatTopic) => {
      const controller = abortRef.current[topic];
      if (!controller) return;
      controller.abort();
      delete abortRef.current[topic];

      const convId = conversationIdRef.current[topic];
      if (!convId) {
        inFlightRef.current[topic] = false;
        updateTopicState(topic, (prev) => ({ ...prev, status: 'idle' }));
        return;
      }

      updateTopicState(topic, (prev) => ({ ...prev, status: 'loading-history' }));
      try {
        const history = await ds.getMessages(convId);
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        updateTopicState(topic, (prev) => ({
          ...prev,
          items: mapped,
          historyError: null,
          status: 'idle',
        }));
      } catch (err) {
        if (isNotFoundError(err)) {
          removeTopicCacheId(topic);
          conversationIdRef.current[topic] = null;
          updateTopicState(topic, (prev) => ({
            ...prev,
            items: [],
            conversationId: null,
            historyError: null,
            status: 'idle',
          }));
        } else {
          updateTopicState(topic, (prev) => ({
            ...prev,
            historyError:
              err instanceof Error ? err.message : 'Không thể đồng bộ lại lịch sử trò chuyện.',
            status: 'idle',
          }));
        }
      } finally {
        inFlightRef.current[topic] = false;
      }
    },
    [ds, updateTopicState]
  );

  const newConversation = useCallback(
    (topic: ChatTopic) => {
      abortRef.current[topic]?.abort();
      delete abortRef.current[topic];
      inFlightRef.current[topic] = false;
      activatedTopicsRef.current.add(topic);
      conversationIdRef.current[topic] = null;
      removeTopicCacheId(topic);
      updateTopicState(topic, () => ({
        items: [],
        status: 'idle',
        historyError: null,
        conversationId: null,
      }));
    },
    [updateTopicState]
  );

  const loadConversations = useCallback(async () => {
    setConversationsLoading(true);
    setConversationsError(null);
    try {
      await ensureSession();
      const res = await ds.listConversations();
      if (mountedRef.current) {
        setConversations(res.items);
      }
    } catch (err) {
      if (mountedRef.current) {
        setConversationsError(
          err instanceof Error ? err.message : 'Không thể tải danh sách cuộc trò chuyện.'
        );
      }
    } finally {
      if (mountedRef.current) {
        setConversationsLoading(false);
      }
    }
  }, [ds, ensureSession]);

  const selectConversation = useCallback(
    async (topic: ChatTopic, targetConversationId: string) => {
      if (inFlightRef.current[topic]) {
        abortRef.current[topic]?.abort();
        delete abortRef.current[topic];
        inFlightRef.current[topic] = false;
      }
      activatedTopicsRef.current.add(topic);

      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'loading-history',
        historyError: null,
      }));

      try {
        const history = await ds.getMessages(targetConversationId);
        conversationIdRef.current[topic] = history.conversationId;
        writeTopicCacheId(topic, history.conversationId);
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        updateTopicState(topic, () => ({
          items: mapped,
          status: 'idle',
          historyError: null,
          conversationId: history.conversationId,
        }));
      } catch (err) {
        if (isNotFoundError(err)) {
          if (conversationIdRef.current[topic] === targetConversationId) {
            removeTopicCacheId(topic);
            conversationIdRef.current[topic] = null;
          }
          updateTopicState(topic, () => ({
            items: [],
            status: 'idle',
            historyError: err instanceof Error ? err.message : 'Không thể tải cuộc trò chuyện.',
            conversationId: null,
          }));
        } else {
          updateTopicState(topic, (prev) => ({
            ...prev,
            status: 'idle',
            historyError: err instanceof Error ? err.message : 'Không thể tải cuộc trò chuyện.',
          }));
        }
      }
    },
    [ds, updateTopicState]
  );

  const retryLoadHistory = useCallback(
    (topic: ChatTopic) => {
      const convId = conversationIdRef.current[topic] ?? readTopicCache()[topic];
      if (convId) {
        void loadTopicFromCache(topic, convId);
      } else {
        newConversation(topic);
      }
    },
    [loadTopicFromCache, newConversation]
  );

  return {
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
  };
}
