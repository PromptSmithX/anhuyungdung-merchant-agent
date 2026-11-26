import { useCallback, useEffect, useRef, useState } from 'react';
import { dataSource } from '@/data';
import type { ChatMessage, ToolName } from '@/contracts';

export type ChatItem =
  | { kind: 'user'; id: string; text: string }
  | { kind: 'agent'; id: string; text: string; streaming: boolean }
  | { kind: 'tool'; id: string; name: ToolName; status: 'running' | 'done'; data?: unknown }
  | { kind: 'error'; id: string; message: string };

export type ChatStatus = 'idle' | 'streaming';

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${++counter}`;

function toMessages(items: ChatItem[]): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const it of items) {
    if (it.kind === 'user') out.push({ id: it.id, role: 'user', content: it.text });
    else if (it.kind === 'agent' && it.text) out.push({ id: it.id, role: 'assistant', content: it.text });
  }
  return out;
}

function closeStreaming(items: ChatItem[]): ChatItem[] {
  return items.map((it) => (it.kind === 'agent' && it.streaming ? { ...it, streaming: false } : it));
}

// Khi dừng/kết thúc: đóng bong bóng đang gõ và bỏ chỉ báo tool chưa có kết quả.
function settle(items: ChatItem[]): ChatItem[] {
  return closeStreaming(items).filter((it) => !(it.kind === 'tool' && it.status === 'running'));
}

export function useChatStream(storeId: string = 'tiem-banh-an-nhien', initialQuery?: string) {
  const [items, setItems] = useState<ChatItem[]>(() => {
    const q = initialQuery?.trim();
    if (q) {
      return [{ kind: 'user', id: nextId('u'), text: q }];
    }
    return [];
  });
  const [status, setStatus] = useState<ChatStatus>('idle');
  const itemsRef = useRef<ChatItem[]>(items);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const commit = useCallback((updater: (prev: ChatItem[]) => ChatItem[]) => {
    itemsRef.current = updater(itemsRef.current);
    setItems(itemsRef.current);
  }, []);

  const run = useCallback(
    async (history: ChatItem[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus('streaming');
      try {
        const messages = toMessages(history);
        for await (const ev of dataSource.streamChat(storeId, messages, controller.signal)) {
          if (controller.signal.aborted) break;
          switch (ev.type) {
            case 'text_delta':
              commit((prev) => {
                const last = prev[prev.length - 1];
                if (last && last.kind === 'agent' && last.streaming) {
                  return [...prev.slice(0, -1), { ...last, text: last.text + ev.text }];
                }
                return [...prev, { kind: 'agent', id: nextId('a'), text: ev.text, streaming: true }];
              });
              break;
            case 'tool_call':
              commit((prev) => [
                ...closeStreaming(prev),
                { kind: 'tool', id: ev.id, name: ev.name, status: 'running' },
              ]);
              break;
            case 'tool_result':
              commit((prev) =>
                prev.some((it) => it.kind === 'tool' && it.id === ev.id)
                  ? prev.map((it) =>
                      it.kind === 'tool' && it.id === ev.id
                        ? { ...it, status: 'done' as const, data: ev.data }
                        : it
                    )
                  : [...prev, { kind: 'tool', id: ev.id, name: ev.name, status: 'done', data: ev.data }]
              );
              break;
            case 'error':
              commit((prev) => [...closeStreaming(prev), { kind: 'error', id: nextId('e'), message: ev.message }]);
              break;
            case 'done':
              commit(closeStreaming);
              break;
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const message = err instanceof Error ? err.message : 'Không thể kết nối tới trợ lý.';
          commit((prev) => [...settle(prev), { kind: 'error', id: nextId('e'), message }]);
        }
      } finally {
        if (abortRef.current === controller) {
          commit(settle);
          setStatus('idle');
        }
      }
    },
    [storeId, commit]
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content) return;
      commit((prev) => [...prev, { kind: 'user', id: nextId('u'), text: content }]);
      void run(itemsRef.current);
    },
    [commit, run]
  );

  const stop = useCallback(() => {
    const c = abortRef.current;
    if (!c) return;
    c.abort();
    abortRef.current = null;
    commit(settle);
    setStatus('idle');
  }, [commit]);

  const retry = useCallback(() => {
    commit((prev) =>
      prev.filter((it) => it.kind !== 'error' && !(it.kind === 'tool' && it.status === 'running'))
    );
    void run(itemsRef.current);
  }, [commit, run]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    commit(() => []);
    setStatus('idle');
  }, [commit]);

  // Tự động stream cho initialQuery và chống StrictMode unmount/remount
  const initialQueryRef = useRef<string | null>(null);
  useEffect(() => {
    const q = initialQuery?.trim();
    if (!q) return;

    if (initialQueryRef.current !== q) {
      initialQueryRef.current = q;
      void run(itemsRef.current);
    } else {
      // Trong React StrictMode (dev): effect mount 1 bị cleanup (abort) rồi remount lần 2.
      // Khi đó initialQueryRef.current đã bằng q nhưng stream bị abort và chưa có kết quả nào.
      // Khởi động lại stream cho history hiện có!
      const hasResult = itemsRef.current.some(
        (it) => it.kind === 'agent' || it.kind === 'tool' || it.kind === 'error'
      );
      if (!hasResult) {
        void run(itemsRef.current);
      }
    }

    return () => {
      abortRef.current?.abort();
    };
  }, [initialQuery, run]);

  return { items, status, isStreaming: status === 'streaming', send, stop, retry, reset };
}
