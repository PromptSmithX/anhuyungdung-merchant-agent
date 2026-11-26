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

export function useChatStream(storeId: string = 'tiem-banh-an-nhien') {
  const [items, setItems] = useState<ChatItem[]>([]);
  const [status, setStatus] = useState<ChatStatus>('idle');
  const itemsRef = useRef<ChatItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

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
        for await (const ev of dataSource.streamChat(storeId, toMessages(history), controller.signal)) {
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
          commit((prev) => [...closeStreaming(prev), { kind: 'error', id: nextId('e'), message }]);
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
    commit((prev) => prev.filter((it) => it.kind !== 'error'));
    void run(itemsRef.current);
  }, [commit, run]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    commit(() => []);
    setStatus('idle');
  }, [commit]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return { items, status, isStreaming: status === 'streaming', send, stop, retry, reset };
}
