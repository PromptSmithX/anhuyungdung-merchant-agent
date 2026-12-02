import { useCallback, useEffect, useRef, useState } from 'react';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import {
  CHAT_TOPICS,
  type ChatTopic,
  type EntryContext,
  type SessionResponse,
} from '@/contracts';
import {
  ENTRY_CONVERSATIONS_STORAGE_KEY,
  formatGoldenHourLabel,
  getTopicConfig,
} from '../constants';
import {
  createInitialLiveState,
  extractRetryableError,
  generateClientRequestId,
  isNotFoundError,
  mapHistoryToItems,
  reduceLiveEvent,
} from './chatHelpers';
import type {
  ConversationSummary,
  MoniChatItem,
  MoniChatStatus,
  MoniLiveState,
  MoniUserItem,
} from './useMoniChat';

export interface TopicChatState {
  items: MoniChatItem[];
  status: MoniChatStatus;
  historyError: string | null;
  conversationId: string | null;
  live: MoniLiveState | null;
}

export type TopicChatsMap = Record<ChatTopic, TopicChatState>;

export interface UseTopicChatsOptions {
  dataSource?: DataSource;
  initialTopic: ChatTopic;
  urlCtx?: EntryContext | null;
  urlQuestion?: string | null;
  entryKey?: string;
}

export interface EntryConversationCacheItem {
  topic: ChatTopic;
  conversationId: string;
}

type EntryConversationCache = Record<string, EntryConversationCacheItem>;

const MAX_ENTRY_CACHE_SIZE = 20;
const VALID_TOPICS = new Set<string>(CHAT_TOPICS);

function isChatTopic(value: unknown): value is ChatTopic {
  return typeof value === 'string' && VALID_TOPICS.has(value);
}

function readEntryCache(): EntryConversationCache {
  try {
    const raw = sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: EntryConversationCache = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (!key || !val || typeof val !== 'object' || Array.isArray(val)) continue;
      const rec = val as Record<string, unknown>;
      if (
        isChatTopic(rec.topic) &&
        typeof rec.conversationId === 'string' &&
        rec.conversationId.trim().length > 0
      ) {
        out[key] = { topic: rec.topic, conversationId: rec.conversationId };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeEntryCacheId(entryKey: string, topic: ChatTopic, conversationId: string): void {
  if (!entryKey) return;
  try {
    const next = { ...readEntryCache() };
    delete next[entryKey];
    next[entryKey] = { topic, conversationId };
    const entries = Object.entries(next);
    const capped =
      entries.length > MAX_ENTRY_CACHE_SIZE
        ? Object.fromEntries(entries.slice(-MAX_ENTRY_CACHE_SIZE))
        : next;
    sessionStorage.setItem(ENTRY_CONVERSATIONS_STORAGE_KEY, JSON.stringify(capped));
  } catch {
    // Ignore storage errors
  }
}

function removeEntryCacheId(entryKey: string): void {
  if (!entryKey) return;
  try {
    const next = { ...readEntryCache() };
    if (!(entryKey in next)) return;
    delete next[entryKey];
    if (Object.keys(next).length === 0) {
      sessionStorage.removeItem(ENTRY_CONVERSATIONS_STORAGE_KEY);
    } else {
      sessionStorage.setItem(ENTRY_CONVERSATIONS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors
  }
}

function createEmptyTopicIds(): Record<ChatTopic, string | null> {
  return {
    golden_hour: null,
    weekly_report: null,
    simulation: null,
    heatmap: null,
    customers: null,
    finance_perks: null,
    hkd_link: null,
    account_guide: null,
  };
}

function createInitialTopicMap(entry?: EntryConversationCacheItem | null): TopicChatsMap {
  const entries = CHAT_TOPICS.map((topic) => [
    topic,
    {
      items: [],
      status: 'idle' as MoniChatStatus,
      historyError: null,
      conversationId: entry && entry.topic === topic ? entry.conversationId : null,
      live: null,
    },
  ]);
  return Object.fromEntries(entries) as TopicChatsMap;
}

export function useTopicChats({
  dataSource,
  initialTopic,
  urlCtx = null,
  urlQuestion = null,
  entryKey,
}: UseTopicChatsOptions) {
  const ds = dataSource ?? defaultDataSource;
  const resolvedEntryKey = entryKey || 'default';

  const initialEntryRef = useRef<EntryConversationCacheItem | null | undefined>(undefined);
  if (initialEntryRef.current === undefined) {
    initialEntryRef.current = readEntryCache()[resolvedEntryKey] ?? null;
  }

  const [byTopic, setByTopic] = useState<TopicChatsMap>(() =>
    createInitialTopicMap(initialEntryRef.current)
  );
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState<string | null>(null);

  const activeEntryKeyRef = useRef<string>(resolvedEntryKey);
  const byTopicRef = useRef<TopicChatsMap>(byTopic);
  const conversationIdRef = useRef<Record<ChatTopic, string | null>>((() => {
    const ids = createEmptyTopicIds();
    const cached = initialEntryRef.current;
    if (cached) {
      ids[cached.topic] = cached.conversationId;
    }
    return ids;
  })());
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

  // Reset in-memory state when navigating to a different history entry.
  useEffect(() => {
    if (activeEntryKeyRef.current === resolvedEntryKey) return;

    for (const controller of Object.values(abortRef.current)) {
      controller?.abort();
    }
    abortRef.current = {};
    inFlightRef.current = {};
    activatedTopicsRef.current = new Set();
    activeEntryKeyRef.current = resolvedEntryKey;

    const cached = readEntryCache()[resolvedEntryKey] ?? null;
    const nextIds = createEmptyTopicIds();
    if (cached) {
      nextIds[cached.topic] = cached.conversationId;
    }
    conversationIdRef.current = nextIds;

    const nextMap = createInitialTopicMap(cached);
    byTopicRef.current = nextMap;
    setByTopic(nextMap);
  }, [resolvedEntryKey]);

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
        entryKey: string;
        entryContext?: EntryContext;
        resolveDefaultContext?: (artifactVersion: string) => EntryContext;
      }
    ) => {
      const controller = new AbortController();
      abortRef.current[topic] = controller;
      const isActiveEntry = () => activeEntryKeyRef.current === params.entryKey;

      try {
        const resolvedSession = await ensureSession();
        if (controller.signal.aborted || !isActiveEntry()) return;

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
          if (controller.signal.aborted || !isActiveEntry()) return;
          conversationIdRef.current[topic] = created.conversationId;
          // Bind entryKey immediately once conversationId exists so mid-request reload won't resend.
          writeEntryCacheId(params.entryKey, topic, created.conversationId);
          updateTopicState(topic, (prev) => ({
            ...prev,
            conversationId: created.conversationId,
          }));
        }

        const convId = conversationIdRef.current[topic]!;
        let streamedAnyDelta = false;
        let streamStartedAt = Date.now();
        let finalElapsedMs: number | undefined;
        updateTopicState(topic, (prev) => ({
          ...prev,
          live: createInitialLiveState(),
        }));

        const turn = await ds.sendTurnStream(
          convId,
          {
            clientRequestId: params.clientRequestId,
            text: params.text,
            ...(effectiveEntryContext ? { entryContext: effectiveEntryContext } : {}),
          },
          (event) => {
            if (controller.signal.aborted || !isActiveEntry()) return;
            if (event.type === 'turn_started') {
              streamStartedAt = Date.now();
            } else if (event.type === 'answer_delta') {
              streamedAnyDelta = true;
            } else if (event.type === 'final') {
              finalElapsedMs = Math.max(0, Date.now() - streamStartedAt);
            }
            updateTopicState(topic, (prev) => ({
              ...prev,
              live: reduceLiveEvent(prev.live, event),
            }));
          },
          controller.signal
        );

        if (controller.signal.aborted || !isActiveEntry()) return;
        const elapsedMs = finalElapsedMs ?? Math.max(0, Date.now() - streamStartedAt);

        if (turn.persisted === false) {
          updateTopicState(topic, (prev) => ({
            ...prev,
            live: null,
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

        writeEntryCacheId(params.entryKey, topic, convId);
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
            live: null,
            conversationId: convId,
            items: [
              ...updated,
              {
                kind: 'assistant',
                id: assistantId,
                turn,
                isFresh: true,
                wasStreamed: streamedAnyDelta,
                elapsedMs,
              },
            ],
          };
        });
      } catch (err) {
        if (controller.signal.aborted || !isActiveEntry()) return;

        const { message, retryable } = extractRetryableError(err);

        if (retryable) {
          updateTopicState(topic, (prev) => ({
            ...prev,
            live: null,
            items: prev.items.map((it) =>
              it.kind === 'user' && it.clientRequestId === params.clientRequestId
                ? { ...it, state: 'failed', retryable: true, errorMessage: message }
                : it
            ),
          }));
        } else {
          updateTopicState(topic, (prev) => ({
            ...prev,
            live: null,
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
        if (
          abortRef.current[topic] === controller &&
          !controller.signal.aborted &&
          isActiveEntry()
        ) {
          delete abortRef.current[topic];
          inFlightRef.current[topic] = false;
          updateTopicState(topic, (prev) => ({ ...prev, live: null, status: 'idle' }));
        }
      }
    },
    [ds, ensureSession, updateTopicState]
  );

  const loadTopicFromCache = useCallback(
    async (topic: ChatTopic, convId: string, targetEntryKey: string) => {
      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'loading-history',
        historyError: null,
        conversationId: convId,
      }));

      await ensureSession();
      if (activeEntryKeyRef.current !== targetEntryKey) return;

      try {
        const history = await ds.getMessages(convId);
        if (activeEntryKeyRef.current !== targetEntryKey) return;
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
        if (activeEntryKeyRef.current !== targetEntryKey) return;
        if (isNotFoundError(err)) {
          removeEntryCacheId(targetEntryKey);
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

      const targetEntryKey = resolvedEntryKey;
      const cachedEntry = readEntryCache()[targetEntryKey];
      if (cachedEntry && cachedEntry.topic === topic) {
        activatedTopicsRef.current.add(topic);
        void loadTopicFromCache(topic, cachedEntry.conversationId, targetEntryKey);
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
        entryKey: targetEntryKey,
        entryContext: urlCtx ?? undefined,
        resolveDefaultContext: (artifactVersion) => ({
          source: config.defaultSource,
          artifactVersion,
        }),
      });
    },
    [
      executeTurn,
      initialTopic,
      loadTopicFromCache,
      resolvedEntryKey,
      updateTopicState,
      urlCtx,
      urlQuestion,
    ]
  );

  const send = useCallback(
    async (topic: ChatTopic, text: string) => {
      const trimmed = text.trim();
      const current = byTopicRef.current[topic];
      if (!trimmed || inFlightRef.current[topic] || current.status === 'loading-history') return;

      const targetEntryKey = resolvedEntryKey;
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
        entryKey: targetEntryKey,
        entryContext: initialEntryContext,
        resolveDefaultContext: !conversationIdRef.current[topic]
          ? (artifactVersion) => ({ source: config.defaultSource, artifactVersion })
          : undefined,
      });
    },
    [executeTurn, initialTopic, resolvedEntryKey, updateTopicState, urlCtx]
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

      const targetEntryKey = resolvedEntryKey;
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
        entryKey: targetEntryKey,
        entryContext: failedUser.entryContext,
        resolveDefaultContext: !conversationIdRef.current[topic]
          ? (artifactVersion) => ({ source: config.defaultSource, artifactVersion })
          : undefined,
      });
    },
    [executeTurn, resolvedEntryKey, updateTopicState]
  );

  const stop = useCallback(
    async (topic: ChatTopic) => {
      const controller = abortRef.current[topic];
      if (!controller) return;
      controller.abort();
      delete abortRef.current[topic];

      const targetEntryKey = resolvedEntryKey;
      const convId = conversationIdRef.current[topic];
      if (!convId) {
        inFlightRef.current[topic] = false;
        updateTopicState(topic, (prev) => ({ ...prev, live: null, status: 'idle' }));
        return;
      }

      updateTopicState(topic, (prev) => ({ ...prev, live: null, status: 'loading-history' }));
      try {
        const history = await ds.getMessages(convId);
        if (activeEntryKeyRef.current !== targetEntryKey) return;
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        updateTopicState(topic, (prev) => ({
          ...prev,
          items: mapped,
          historyError: null,
          status: 'idle',
        }));
      } catch (err) {
        if (activeEntryKeyRef.current !== targetEntryKey) return;
        if (isNotFoundError(err)) {
          removeEntryCacheId(targetEntryKey);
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
        if (activeEntryKeyRef.current === targetEntryKey) {
          inFlightRef.current[topic] = false;
        }
      }
    },
    [ds, resolvedEntryKey, updateTopicState]
  );

  const newConversation = useCallback(
    (topic: ChatTopic) => {
      abortRef.current[topic]?.abort();
      delete abortRef.current[topic];
      inFlightRef.current[topic] = false;
      activatedTopicsRef.current.add(topic);
      conversationIdRef.current[topic] = null;
      removeEntryCacheId(resolvedEntryKey);
      updateTopicState(topic, () => ({
        items: [],
        status: 'idle',
        historyError: null,
        conversationId: null,
        live: null,
      }));
    },
    [resolvedEntryKey, updateTopicState]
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
      const targetEntryKey = resolvedEntryKey;
      activatedTopicsRef.current.add(topic);

      updateTopicState(topic, (prev) => ({
        ...prev,
        status: 'loading-history',
        historyError: null,
        live: null,
      }));

      try {
        const history = await ds.getMessages(targetConversationId);
        if (activeEntryKeyRef.current !== targetEntryKey) return;
        conversationIdRef.current[topic] = history.conversationId;
        writeEntryCacheId(targetEntryKey, topic, history.conversationId);
        const mapped = mapHistoryToItems(history.messages, history.conversationId);
        updateTopicState(topic, () => ({
          items: mapped,
          status: 'idle',
          historyError: null,
          conversationId: history.conversationId,
          live: null,
        }));
      } catch (err) {
        if (activeEntryKeyRef.current !== targetEntryKey) return;
        if (isNotFoundError(err)) {
          if (conversationIdRef.current[topic] === targetConversationId) {
            removeEntryCacheId(targetEntryKey);
            conversationIdRef.current[topic] = null;
          }
          updateTopicState(topic, () => ({
            items: [],
            status: 'idle',
            historyError: err instanceof Error ? err.message : 'Không thể tải cuộc trò chuyện.',
            conversationId: null,
            live: null,
          }));
        } else {
          updateTopicState(topic, (prev) => ({
            ...prev,
            status: 'idle',
            historyError: err instanceof Error ? err.message : 'Không thể tải cuộc trò chuyện.',
            live: null,
          }));
        }
      }
    },
    [ds, resolvedEntryKey, updateTopicState]
  );

  const retryLoadHistory = useCallback(
    (topic: ChatTopic) => {
      const targetEntryKey = resolvedEntryKey;
      const stored = readEntryCache()[targetEntryKey];
      const convId =
        conversationIdRef.current[topic] ??
        (stored?.topic === topic ? stored.conversationId : null);
      if (convId) {
        void loadTopicFromCache(topic, convId, targetEntryKey);
      } else {
        newConversation(topic);
      }
    },
    [loadTopicFromCache, newConversation, resolvedEntryKey]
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
