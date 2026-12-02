import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor, act, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Route, Router, Routes } from 'react-router-dom';
import { dataSource, MerchantApiError, type DataSource } from '@/data';
import {
  ChatTurnSchema,
  CHAT_TOPICS,
  encodeEntryContext,
  type ChatEvent,
  type ChatStep,
  type ChatStreamEvent,
  type ChatTurn,
  type ConversationListResponse,
  type EntryContext,
  type MessageHistoryResponse,
  type SendTurnBody,
  type SessionResponse,
} from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import sessionFixture from '@/data/mock/fixtures/merchant-api/session.json';
import {
  useChatStream,
  useMoniChat,
  ToolResultSlot,
  ToolRegistryProvider,
  MarkdownText,
  MessageList,
  ChatWelcome,
  pickFollowUpSuggestions,
  pickGreetingSuggestions,
  getTopicConfig,
  getToolDetailRoute,
  CONVERSATION_STORAGE_KEY,
  TOPIC_CONVERSATIONS_STORAGE_KEY,
  ENTRY_CONVERSATIONS_STORAGE_KEY,
  type ToolRendererMap,
  type MoniChatItem,
} from './index';
import { ChatScreen } from '@/screens/ChatScreen';
import { MOCK_MERCHANT } from '@/features/partner';

const parsedSession: SessionResponse = sessionFixture as SessionResponse;
const fixtureTurn1: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);
const fixtureTurn2: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[1].turn);
const fixtureTurn3: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);
const fixtureTurnHeatmap: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[3].turn);
const fixtureTurnCustomers: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[4].turn);

function createFakeDataSource(overrides: Partial<DataSource> = {}): DataSource {
  const notUsed = () => {
    throw new Error('Unexpected legacy method call');
  };

  let convSeq = 0;

  const fake: DataSource = {
    getStores: notUsed,
    getTool: notUsed,
    streamChat: notUsed,
    approveCampaign: notUsed,
    createSession: vi.fn().mockResolvedValue(parsedSession),
    getOverview: notUsed,
    getLedger: notUsed,
    getLedgerInsight: notUsed,
    createConversation: vi.fn().mockImplementation(async () => {
      convSeq += 1;
      return {
        conversationId: `11111111-1111-4111-8111-11111111111${convSeq}`,
        requestId: `req-conv-${convSeq}`,
      };
    }),
    listConversations: vi.fn().mockResolvedValue({
      items: [
        {
          conversationId: '22222222-2222-4222-8222-222222222222',
          title: 'Hôm nay bán thế nào?',
          lastMessageAt: '2026-11-30T10:15:00Z',
          messageCount: 2,
        },
      ],
      nextCursor: null,
      requestId: 'req-list-1',
    } satisfies ConversationListResponse),
    getMessages: vi.fn().mockResolvedValue({
      conversationId: '11111111-1111-4111-8111-111111111111',
      messages: [],
      nextCursor: null,
      requestId: 'req-hist-1',
    } satisfies MessageHistoryResponse),
    sendTurn: vi.fn().mockResolvedValue(fixtureTurn1),
    // Default: non-streaming — delegates to (possibly overridden) sendTurn and emits only `final`.
    sendTurnStream: vi.fn().mockImplementation(async (conversationId, body, onEvent, signal) => {
      const turn = await fake.sendTurn(conversationId, body, signal);
      onEvent({ type: 'final', turn });
      return turn;
    }),
    ...(overrides as Record<string, unknown>),
  };
  return fake;
}

const topicNavigator = {
  createHref: () => '/chat',
  go: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
};

function TopicScreen({
  search,
  entryKey = 'default',
  dataSource,
}: {
  search: string;
  entryKey?: string;
  dataSource: DataSource;
}) {
  return (
    <Router
      location={{ pathname: '/chat', search, state: null, hash: '', key: entryKey }}
      navigator={topicNavigator}
    >
      <ChatScreen dataSource={dataSource} />
    </Router>
  );
}

beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', '/');
  if (typeof globalThis.PointerEvent === 'undefined') {
    class JsdomPointerEvent extends MouseEvent {}
    Object.defineProperty(globalThis, 'PointerEvent', {
      configurable: true,
      writable: true,
      value: JsdomPointerEvent,
    });
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  sessionStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('useChatStream (legacy)', () => {
  it('gom event đúng: text_delta nối dần, tool_call -> indicator, tool_result -> slot, done', async () => {
    async function* fakeStream(): AsyncIterable<ChatEvent> {
      yield { type: 'text_delta', text: 'Chào bạn, ' };
      yield { type: 'text_delta', text: 'mình là AI.' };
      yield { type: 'tool_call', id: 'call_1', name: 'simulate_promo', args: {} };
      yield {
        type: 'tool_result',
        id: 'call_1',
        name: 'simulate_promo',
        data: { verdict: 'profit', netProfit: 500000 },
      };
      yield { type: 'text_delta', text: 'Đây là kết quả phân tích.' };
      yield { type: 'done' };
    }

    vi.spyOn(dataSource, 'streamChat').mockReturnValue(fakeStream());

    function TestComponent() {
      const { items, status, send } = useChatStream('tiem-banh-an-nhien');
      return (
        <div>
          <button onClick={() => send('Kiểm tra')}>Gửi</button>
          <span data-testid="status">{status}</span>
          <div data-testid="items">
            {items.map((it) => (
              <div key={it.id} data-testid={`item-${it.kind}`}>
                {it.kind === 'user' && it.text}
                {it.kind === 'agent' && it.text}
                {it.kind === 'tool' && `${it.name}:${it.status}`}
              </div>
            ))}
          </div>
        </div>
      );
    }

    render(<TestComponent />);

    await act(async () => {
      screen.getByText('Gửi').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('idle');
    });

    expect(screen.getByTestId('item-user').textContent).toBe('Kiểm tra');
    const agentItems = screen.getAllByTestId('item-agent');
    expect(agentItems.length).toBe(2);
    expect(agentItems[0].textContent).toBe('Chào bạn, mình là AI.');
    expect(agentItems[1].textContent).toBe('Đây là kết quả phân tích.');
    expect(screen.getByTestId('item-tool').textContent).toBe('simulate_promo:done');
  });
});

describe('MarkdownText', () => {
  it('render chữ đậm và danh sách bullet có thụt lề', () => {
    const raw = 'Mô phỏng mức giảm **15%**:\n- Lợi nhuận: **+375.000đ**\n- Kết luận: **Có lời**';
    render(<MarkdownText content={raw} />);

    expect(screen.getByText('15%').tagName).toBe('STRONG');
    expect(screen.getByText('+375.000đ').tagName).toBe('STRONG');
    expect(screen.getByText('Có lời').tagName).toBe('STRONG');
    expect(screen.getByText(/Mô phỏng mức giảm/)).toBeTruthy();
  });

  it('dấu ** chưa đóng trong lúc streaming hiển thị chữ thường', () => {
    const streamingText = 'Đang tính toán mức giảm **15';
    render(<MarkdownText content={streamingText} />);

    expect(screen.getByText('Đang tính toán mức giảm **15')).toBeTruthy();
    expect(screen.queryByRole('strong')).toBeNull();
  });
});

describe('pickFollowUpSuggestions', () => {
  const fallback = getTopicConfig('heatmap').suggestions;
  const user = (text: string): MoniChatItem => ({
    kind: 'user', id: text, text, clientRequestId: text, state: 'sent',
  });
  const assistant = (turn: ChatTurn): MoniChatItem => ({
    kind: 'assistant', id: turn.assistantMessageId ?? 'assistant', turn, isFresh: false,
  });

  it('uses only the latest assistant questions and filters every user message after normalization', () => {
    const question = fixtureTurnHeatmap.suggestedQuestions[0];
    const asked = `  ${question.toUpperCase().replaceAll(' ', ' \n  ')}  `;
    const items = [
      user(asked), assistant(fixtureTurn1), assistant(fixtureTurnHeatmap), user('Câu hỏi khác'),
    ];
    expect(pickFollowUpSuggestions(items, fallback)).toEqual(
      fixtureTurnHeatmap.suggestedQuestions.slice(1).map((text) => ({ text }))
    );
  });

  it('uses static fallback for an empty latest list and filters asked questions', () => {
    const items = [
      assistant(fixtureTurnHeatmap),
      user(`  ${fallback[0].text.toUpperCase()}  `),
      assistant({ ...fixtureTurn1, suggestedQuestions: [] }),
    ];
    expect(pickFollowUpSuggestions(items, fallback)).toEqual(fallback.slice(1));
    expect(pickFollowUpSuggestions([], fallback)).toEqual(fallback);
    expect(pickFollowUpSuggestions([
      ...fallback.map((suggestion) => user(suggestion.text)), ...items,
    ], fallback)).toEqual([]);
  });
});

describe('pickGreetingSuggestions & ChatWelcome', () => {
  it('picks deduplicated greetingSuggestions up to 3, and every topic has 3 question suggestions ending with ?', () => {
    expect(
      pickGreetingSuggestions({
        greetingSuggestions: [
          '  Câu hỏi mở đầu?  ',
          'câu hỏi   mở đầu?',
          'Gợi ý 1?',
          'Gợi ý 2?',
          'Gợi ý 3?',
        ],
      })
    ).toEqual(['Câu hỏi mở đầu?', 'Gợi ý 1?', 'Gợi ý 2?']);

    for (const topic of CHAT_TOPICS) {
      const cfg = getTopicConfig(topic);
      expect(cfg.greetingSuggestions).toHaveLength(3);
      for (const q of cfg.greetingSuggestions) {
        expect(q.trim().endsWith('?')).toBe(true);
      }
      for (const s of cfg.suggestions) {
        expect(s.text.trim().endsWith('?')).toBe(true);
      }
      const picked = pickGreetingSuggestions(cfg);
      expect(picked).toEqual([...cfg.greetingSuggestions]);
      expect(cfg.greeting.trim().endsWith('?')).toBe(true);
    }

    // For static-intro topics, greetingSuggestions match their follow-up chips
    for (const staticTopic of ['finance_perks', 'hkd_link'] as const) {
      const cfg = getTopicConfig(staticTopic);
      expect(cfg.suggestions.map((s) => s.text)).toEqual([...cfg.greetingSuggestions]);
    }
  });

  it('renders moni ChatWelcome with wink mascot, generic greeting, no hardcoded store name, and calls onSelect', () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(
      <ChatWelcome
        variant="moni"
        message="Chào chị! Hôm nay chị muốn xem gì?"
        suggestions={['Câu 1', 'Câu 2', 'Câu 3']}
        onSelect={onSelect}
      />
    );

    expect(screen.getByText('Xin chào! Moni sẵn sàng hỗ trợ')).toBeInTheDocument();
    expect(screen.getByText('Chào chị! Hôm nay chị muốn xem gì?')).toBeInTheDocument();
    expect(container.querySelector('[data-expression="wink"]')).toBeInTheDocument();
    expect(container.textContent).not.toContain('Tiệm Bánh An Nhiên');

    fireEvent.click(screen.getByRole('button', { name: 'Câu 2' }));
    expect(onSelect).toHaveBeenCalledWith('Câu 2');

    rerender(
      <ChatWelcome
        variant="moni"
        message="Chào chị! Hôm nay chị muốn xem gì?"
        suggestions={['Câu 1', 'Câu 2', 'Câu 3']}
        onSelect={onSelect}
        disabled={true}
      />
    );
    expect(screen.getByRole('button', { name: 'Câu 1' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Câu 2' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Câu 3' })).toBeDisabled();
  });
});

describe('MessageList follow-up question', () => {
  it.each([true, false])('renders the follow-up once when the answer already includes it: %s', (included) => {
    const followUpQuestion = fixtureTurnHeatmap.suggestedQuestions[0];
    const turn: ChatTurn = {
      ...fixtureTurnHeatmap,
      answerText: included ? `Phân tích hôm nay.\n\n${followUpQuestion}  ` : 'Phân tích hôm nay.',
      followUpQuestion: `  ${followUpQuestion}  `,
      uiCards: [],
    };
    const { container } = render(
      <MemoryRouter>
        <MessageList items={[{ kind: 'assistant', id: 'a', turn, isFresh: false }]} />
      </MemoryRouter>
    );
    expect(container.textContent?.split(followUpQuestion)).toHaveLength(2);
    expect(container.querySelector('.border-t')).toBe(included ? null : screen.getByText(followUpQuestion).parentElement);
  });

  it('keeps the reading position when a topic becomes active again', () => {
    const items: MoniChatItem[] = [{ kind: 'assistant', id: 'a', turn: fixtureTurn1, isFresh: false }];
    const originalScroll = Element.prototype.scrollIntoView;
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    try {
      const { rerender } = render(<MessageList items={items} autoScroll />);
      scroll.mockClear();
      rerender(<MessageList items={items} autoScroll={false} />);
      rerender(<MessageList items={items} autoScroll />);
      expect(scroll).not.toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = originalScroll;
    }
  });
});

describe('ToolResultSlot & FallbackToolCard', () => {
  it('hiển thị fallback và link Xem chi tiết khi thiếu renderer trong toolRegistry', () => {
    const emptyRegistry: ToolRendererMap = {};
    render(
      <MemoryRouter>
        <ToolRegistryProvider value={emptyRegistry}>
          <ToolResultSlot
            name="customers_at_risk"
            data={{ totalAtRisk: 12, summary: '12 khách' }}
          />
        </ToolRegistryProvider>
      </MemoryRouter>
    );

    const fallback = screen.getByTestId('fallback-tool-card');
    expect(fallback).toBeTruthy();
    expect(screen.getAllByText('customers_at_risk').length).toBeGreaterThanOrEqual(1);
    const link = screen.getByRole('link', { name: /Xem chi tiết/ });
    expect(link.getAttribute('href')).toBe('/customers');
  });

  it('chuyển đúng route theo từng tool', () => {
    expect(getToolDetailRoute('simulate_promo')).toBe('/recommendations/rec-vip-winback');
    expect(getToolDetailRoute('customers_at_risk')).toBe('/customers');
    expect(getToolDetailRoute('get_kpis')).toBe('/insights');
    expect(getToolDetailRoute('measure_campaign')).toBe('/campaigns/cmp-2026-10');
  });
});

describe('useMoniChat', () => {
  it('StrictMode double mount ensures session once and sends nothing automatically', async () => {
    const fakeDs = createFakeDataSource();

    function Probe() {
      const { items, status } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <span data-testid="status">{status}</span>
          <span data-testid="count">{items.length}</span>
        </div>
      );
    }

    render(
      <React.StrictMode>
        <Probe />
      </React.StrictMode>
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('idempotent retry reuses the exact same clientRequestId and text', async () => {
    const sentBodies: SendTurnBody[] = [];
    let attempt = 0;

    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn(async (_convId, body) => {
        sentBodies.push(body);
        attempt++;
        if (attempt === 1) {
          throw new MerchantApiError('UNAVAILABLE', 'Mạng chập chờn', 503, true, 'req-1');
        }
        return fixtureTurn1;
      }),
    });

    function Probe() {
      const { items, send, retry, status } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <button onClick={() => void send('Hôm nay bán thế nào?')}>Send</button>
          <button onClick={() => void retry()}>Retry</button>
          <span data-testid="status">{status}</span>
          {items.map((it) => (
            <div key={it.id} data-testid={`item-${it.kind}`}>
              {it.kind === 'user' && `${it.text}:${it.state}`}
              {it.kind === 'assistant' && it.turn.answerText}
            </div>
          ))}
        </div>
      );
    }

    render(<Probe />);

    await act(async () => {
      fireEvent.click(screen.getByText('Send'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('item-user').textContent).toBe('Hôm nay bán thế nào?:failed');
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Retry'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('item-assistant')).toBeTruthy();
    });

    expect(sentBodies).toHaveLength(2);
    expect(sentBodies[0].clientRequestId).toBe(sentBodies[1].clientRequestId);
    expect(sentBodies[0].text).toBe('Hôm nay bán thế nào?');
    expect(sentBodies[1].text).toBe('Hôm nay bán thế nào?');
    expect(screen.getAllByTestId('item-user')).toHaveLength(1);
    expect(screen.getByTestId('item-user').textContent).toBe('Hôm nay bán thế nào?:sent');
  });

  it('persisted=false keeps user bubble in failed state for retry and does not mark as saved', async () => {
    const unpersistedTurn: ChatTurn = {
      ...fixtureTurn1,
      persisted: false,
      retryable: true,
      answerText: 'Chưa lưu được lượt hội thoại.',
    };

    const fakeDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockResolvedValueOnce(unpersistedTurn)
        .mockResolvedValueOnce(fixtureTurn1),
    });

    function Probe() {
      const { items, send, retry } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <button onClick={() => void send('Hôm nay bán thế nào?')}>Send</button>
          <button onClick={() => void retry()}>Retry</button>
          {items.map((it) => (
            <div key={it.id} data-testid={`kind-${it.kind}`}>
              {it.kind === 'user' && `${it.state}:${it.errorMessage ?? ''}`}
              {it.kind === 'assistant' && 'SAVED'}
            </div>
          ))}
        </div>
      );
    }

    render(<Probe />);
    await act(async () => {
      fireEvent.click(screen.getByText('Send'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('kind-user').textContent).toContain('failed:');
    });
    expect(screen.queryByTestId('kind-assistant')).toBeNull();

    await act(async () => {
      fireEvent.click(screen.getByText('Retry'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('kind-assistant').textContent).toBe('SAVED');
    });
  });

  it('404 on stored conversationId drops pointer and starts fresh', async () => {
    sessionStorage.setItem(CONVERSATION_STORAGE_KEY, 'missing-conv-id');
    const fakeDs = createFakeDataSource({
      getMessages: vi
        .fn()
        .mockRejectedValue(new MerchantApiError('NOT_FOUND', 'Không tìm thấy', 404, false, 'r-404')),
    });

    function Probe() {
      const { items, status } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <span data-testid="status">{status}</span>
          <span data-testid="len">{items.length}</span>
        </div>
      );
    }

    render(<Probe />);

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('idle');
    });
    expect(fakeDs.getMessages).toHaveBeenCalledWith('missing-conv-id');
    expect(sessionStorage.getItem(CONVERSATION_STORAGE_KEY)).toBeNull();
    expect(screen.getByTestId('len').textContent).toBe('0');
  });

  it('stop() aborts in-flight sendTurn and reloads server history before allowing next send', async () => {
    const convId = '55555555-5555-4555-8555-555555555555';
    let capturedSignal: AbortSignal | undefined;

    const fakeDs = createFakeDataSource({
      createConversation: vi.fn().mockResolvedValue({ conversationId: convId, requestId: 'r-c' }),
      sendTurn: vi.fn((_id, _body, signal) => {
        capturedSignal = signal;
        return new Promise<ChatTurn>((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      }),
      getMessages: vi.fn().mockResolvedValue({
        conversationId: convId,
        messages: [
          {
            messageId: 'm-u-committed',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Câu hỏi đã commit trên server',
            clientRequestId: '66666666-6666-4666-8666-666666666666',
            turn: null,
          },
          {
            messageId: 'm-a-committed',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:01Z',
            text: fixtureTurn1.answerText,
            clientRequestId: null,
            turn: fixtureTurn1,
          },
        ],
        nextCursor: null,
        requestId: 'req-stop',
      }),
    });

    function Probe() {
      const { items, status, send, stop } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <button onClick={() => void send('Câu hỏi chậm')}>Send</button>
          <button onClick={() => void stop()}>Stop</button>
          <span data-testid="status">{status}</span>
          <span data-testid="items">{items.map((i) => i.kind).join(',')}</span>
        </div>
      );
    }

    render(<Probe />);

    await act(async () => {
      fireEvent.click(screen.getByText('Send'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('sending');
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Stop'));
    });

    expect(capturedSignal?.aborted).toBe(true);
    await waitFor(() => {
      expect(fakeDs.getMessages).toHaveBeenCalledWith(convId);
      expect(screen.getByTestId('status').textContent).toBe('idle');
      expect(screen.getByTestId('items').textContent).toBe('user,assistant');
    });
  });

  it('streams steps, checking, answer_delta, and final into live state then clears live to null', async () => {
    let emitEvent!: (event: ChatStreamEvent) => void;
    let resolveStream!: (turn: ChatTurn) => void;

    const stepRunning: ChatStep = {
      stepId: 'step-1',
      toolName: 'get_kpis',
      label: 'Xem tiền khách trả qua MoMo · 30/11',
      detail: null,
      status: 'running',
      durationMs: null,
    };
    const stepDone: ChatStep = {
      ...stepRunning,
      detail: '8.793.000 đ',
      status: 'done',
      durationMs: 420,
    };
    const finalTurn: ChatTurn = {
      ...fixtureTurn1,
      answerText: 'Hôm nay bán tốt.',
      steps: [stepDone],
    };

    const fakeDs = createFakeDataSource({
      sendTurnStream: vi.fn((_convId, _body, onEvent) => {
        emitEvent = onEvent;
        return new Promise<ChatTurn>((resolve) => {
          resolveStream = resolve;
        });
      }),
    });

    let now = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);

    function Probe() {
      const { items, live, status, send } = useMoniChat({ dataSource: fakeDs });
      return (
        <div>
          <button onClick={() => void send('Hôm nay sao?')}>Send</button>
          <span data-testid="status">{status}</span>
          <span data-testid="live">{live ? JSON.stringify(live) : 'null'}</span>
          <span data-testid="items">{items.map((i) => i.kind).join(',')}</span>
          <span data-testid="elapsed">
            {items.find((i) => i.kind === 'assistant')?.elapsedMs ?? 'none'}
          </span>
        </div>
      );
    }

    render(<Probe />);

    await act(async () => {
      fireEvent.click(screen.getByText('Send'));
    });
    await waitFor(() => expect(emitEvent).toBeDefined());

    act(() => {
      emitEvent({ type: 'turn_started', requestId: 'req-s1' });
      emitEvent({ type: 'step', step: stepRunning });
    });
    expect(JSON.parse(screen.getByTestId('live').textContent!)).toEqual({
      steps: [stepRunning],
      checking: false,
      text: '',
    });

    act(() => {
      now += 6000;
      emitEvent({ type: 'step', step: stepDone });
      emitEvent({ type: 'checking' });
    });
    expect(JSON.parse(screen.getByTestId('live').textContent!)).toEqual({
      steps: [stepDone],
      checking: true,
      text: '',
    });

    act(() => {
      now += 11200;
      emitEvent({ type: 'answer_delta', text: 'Hôm nay ' });
      emitEvent({ type: 'answer_delta', text: 'bán tốt.' });
    });
    expect(JSON.parse(screen.getByTestId('live').textContent!)).toEqual({
      steps: [stepDone],
      checking: false,
      text: 'Hôm nay bán tốt.',
    });

    await act(async () => {
      emitEvent({ type: 'final', turn: finalTurn });
      resolveStream(finalTurn);
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('idle');
      expect(screen.getByTestId('live').textContent).toBe('null');
      expect(screen.getByTestId('items').textContent).toBe('user,assistant');
      expect(screen.getByTestId('elapsed').textContent).toBe('17200');
    });
  });
});

describe('ChatScreen v2 (URL topic context)', () => {
  it('shows greeting with 3 suggestions and calls neither createConversation nor sendTurn for /chat?topic=simulation and /chat?ep=ep01', async () => {
    const fakeDs = createFakeDataSource();

    const { unmount, container } = render(
      <MemoryRouter initialEntries={['/chat?topic=simulation']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });

    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    const simCfg = getTopicConfig('simulation');
    const simExpected = pickGreetingSuggestions(simCfg);
    expect(screen.getByText('Xin chào! Moni sẵn sàng hỗ trợ')).toBeInTheDocument();
    expect(screen.getByText(simCfg.greeting)).toBeInTheDocument();
    expect(container.querySelector('[data-expression="wink"]')).toBeInTheDocument();
    expect(container.textContent).not.toContain('Tiệm Bánh An Nhiên');
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    for (const q of simExpected) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }

    unmount();

    const fakeDsEp01 = createFakeDataSource();
    render(
      <MemoryRouter initialEntries={['/chat?ep=ep01']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDsEp01} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fakeDsEp01.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDsEp01.createConversation).not.toHaveBeenCalled();
    expect(fakeDsEp01.sendTurn).not.toHaveBeenCalled();

    const goldenCfg = getTopicConfig('golden_hour');
    const goldenExpected = pickGreetingSuggestions(goldenCfg);
    expect(screen.getByText('Xin chào! Moni sẵn sàng hỗ trợ')).toBeInTheDocument();
    expect(screen.getByText(goldenCfg.greeting)).toBeInTheDocument();
    for (const q of goldenExpected) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }
  });

  it('derives golden-hour greeting suggestion from ?ctx without auto-sending, and sends on ?ep=ep04&q=...', async () => {
    const ctxGolden = encodeEntryContext({
      source: 'overview',
      hourStart: 9,
      hourEndExclusive: 12,
      artifactVersion: 'snap-2026-11-30-v1',
    });

    const fakeDs = createFakeDataSource();

    const { unmount } = render(
      <MemoryRouter initialEntries={[`/chat?ctx=${ctxGolden}`]}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Khung giờ 9h–12h hôm nay kinh doanh tốt thế nào em?' })
    ).toBeInTheDocument();

    unmount();
    sessionStorage.clear();

    const fakeDs2 = createFakeDataSource({
      sendTurn: vi.fn().mockResolvedValue(fixtureTurnHeatmap),
    });

    render(
      <MemoryRouter
        initialEntries={[`/chat?ep=ep04&q=${encodeURIComponent('Khung giờ nào cao điểm?')}`]}
      >
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs2} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();
    });
    expect(fakeDs2.sendTurn).toHaveBeenCalledTimes(1);
  });

  it('auto-sends exactly once per topic when ?q is provided under React.StrictMode and passes URL ctx + q', async () => {
    const sentBodies: SendTurnBody[] = [];
    const createdContexts: Array<EntryContext | undefined> = [];

    const fakeDs = createFakeDataSource({
      createConversation: vi.fn(async (ctx) => {
        createdContexts.push(ctx);
        return {
          conversationId: `conv-${createdContexts.length}`,
          requestId: `r-${createdContexts.length}`,
        };
      }),
      sendTurn: vi.fn(async (_convId, body) => {
        sentBodies.push(body);
        return sentBodies.length === 1 ? fixtureTurn3 : fixtureTurn2;
      }),
    });

    const ctxToken = encodeEntryContext({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-2026-11-30-v1',
    });

    const initialSearch = `?ctx=${ctxToken}&q=${encodeURIComponent('Ngày 23/11 bán thế nào?')}`;
    const view = (search: string, entryKey: string) => (
      <React.StrictMode>
        <TopicScreen search={search} entryKey={entryKey} dataSource={fakeDs} />
      </React.StrictMode>
    );
    const { rerender } = render(view(initialSearch, 'entry-sim-1'));

    await waitFor(() => {
      expect(sentBodies).toHaveLength(1);
    });
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
    expect(createdContexts[0]).toEqual({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(sentBodies[0].text).toBe('Ngày 23/11 bán thế nào?');
    expect(sentBodies[0].entryContext).toEqual(createdContexts[0]);
    expect(screen.getByText('Moni AI · Thử phương án kinh doanh')).toBeInTheDocument();

    // Cached entry is persisted in ENTRY_CONVERSATIONS_STORAGE_KEY, never TOPIC_CONVERSATIONS_STORAGE_KEY
    const stored = JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}');
    expect(stored['entry-sim-1']).toEqual({ topic: 'simulation', conversationId: 'conv-1' });
    expect(sessionStorage.getItem(TOPIC_CONVERSATIONS_STORAGE_KEY)).toBeNull();

    // Navigating to another topic without ?q shows greeting and does not send
    rerender(view('?topic=weekly_report', 'entry-wr-1'));
    expect(screen.getByText(getTopicConfig('weekly_report').greeting)).toBeInTheDocument();
    expect(sentBodies).toHaveLength(1);

    // Providing ?q for that topic on a new entry sends once with its default source + artifactVersion
    rerender(view(`?topic=weekly_report&q=${encodeURIComponent('Tuần trước bán thế nào?')}`, 'entry-wr-2'));
    await waitFor(() => {
      expect(sentBodies).toHaveLength(2);
    });
    expect(createdContexts[1]).toEqual({
      source: 'weekly_report',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(sentBodies[1].text).toBe('Tuần trước bán thế nào?');

    // Returning to the first entryKey loads history and never re-sends
    rerender(view(initialSearch, 'entry-sim-1'));
    await waitFor(() => {
      expect(fakeDs.getMessages).toHaveBeenCalledWith('conv-1');
    });
    expect(sentBodies).toHaveLength(2);
  });

  it('auto-sends /chat?topic=golden_hour&q=<text> exactly once', async () => {
    const fakeDs = createFakeDataSource();
    render(
      <React.StrictMode>
        <TopicScreen
          search={`?topic=golden_hour&q=${encodeURIComponent('Hôm nay bán thế nào?')}`}
          dataSource={fakeDs}
        />
      </React.StrictMode>
    );

    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[0][1].text).toBe('Hôm nay bán thế nào?');
    expect(screen.getByText('8,79 tr')).toBeInTheDocument();
  });

  it('tapping a greeting suggestion calls sendTurn with that exact text, renders the answer, and tapping follow-up / composer menu items sends immediately', async () => {
    const fakeDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockResolvedValueOnce(fixtureTurn1)
        .mockResolvedValueOnce(fixtureTurnHeatmap)
        .mockResolvedValueOnce(fixtureTurnCustomers),
    });

    render(
      <MemoryRouter initialEntries={['/chat?topic=simulation']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    const greetingFirstSuggestion = pickGreetingSuggestions(getTopicConfig('simulation'))[0];
    fireEvent.click(screen.getByRole('button', { name: greetingFirstSuggestion }));

    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[0][1].text).toBe(greetingFirstSuggestion);

    // Tapping a "Gợi ý hỏi tiếp" item sends immediately without filling the composer
    const followUpText = fixtureTurn1.suggestedQuestions[0];
    fireEvent.click(screen.getByRole('button', { name: followUpText }));

    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();
    });
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[1][1].text).toBe(followUpText);
    expect(screen.getByLabelText('Hỏi Moni về cửa hàng')).toHaveValue('');

    // Tapping a Composer menu suggestion also sends immediately
    fireEvent.click(screen.getByRole('button', { name: 'Mở gợi ý' }));
    const menu = screen.getByRole('menu');
    const menuSuggestion = fixtureTurnHeatmap.suggestedQuestions[0];
    fireEvent.click(within(menu).getByRole('menuitem', { name: menuSuggestion }));

    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(3);
      expect(screen.getByText('24.120.000đ')).toBeInTheDocument();
    });
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[2][1].text).toBe(menuSuggestion);
  });

  it('disables suggestion buttons while sending', async () => {
    let resolveSecondTurn!: (turn: ChatTurn) => void;
    const secondTurnPromise = new Promise<ChatTurn>((resolve) => {
      resolveSecondTurn = resolve;
    });

    const fakeDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockResolvedValueOnce(fixtureTurn1)
        .mockImplementationOnce(() => secondTurnPromise),
    });

    render(
      <MemoryRouter initialEntries={['/chat?topic=golden_hour']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    const firstSuggestion = pickGreetingSuggestions(getTopicConfig('golden_hour'))[0];
    fireEvent.click(screen.getByRole('button', { name: firstSuggestion }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: fixtureTurn1.suggestedQuestions[0] })).toBeInTheDocument();
    });

    // Trigger a second send via the first follow-up chip; the remaining follow-up chip must be disabled while sending
    fireEvent.click(screen.getByRole('button', { name: fixtureTurn1.suggestedQuestions[0] }));

    const remainingBtn = screen.getByRole('button', { name: fixtureTurn1.suggestedQuestions[1] });
    expect(remainingBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Mở gợi ý' })).toBeDisabled();

    await act(async () => {
      resolveSecondTurn(fixtureTurnHeatmap);
    });

    await waitFor(() => {
      expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();
    });
  });

  it('restores cached conversation by entryKey via getMessages instead of sendTurn, and ignores legacy topic cache', async () => {
    const convId = '33333333-3333-4333-8333-333333333333';
    sessionStorage.setItem(
      TOPIC_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify({ heatmap: 'legacy-should-be-ignored' })
    );
    sessionStorage.setItem(
      ENTRY_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify({ 'entry-hm-known': { topic: 'heatmap', conversationId: convId } })
    );

    const fakeDs = createFakeDataSource({
      getMessages: vi.fn().mockResolvedValue({
        conversationId: convId,
        messages: [
          {
            messageId: 'm-u-hm',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Biểu đồ này cho chị biết điều gì về các khung giờ kinh doanh?',
            clientRequestId: '44444444-4444-4444-8444-444444444444',
            turn: null,
          },
          {
            messageId: 'm-a-hm',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:02Z',
            text: fixtureTurnHeatmap.answerText,
            clientRequestId: null,
            turn: fixtureTurnHeatmap,
          },
        ],
        nextCursor: null,
        requestId: 'req-h-hm',
      } satisfies MessageHistoryResponse),
    });

    render(<TopicScreen search="?topic=heatmap" entryKey="entry-hm-known" dataSource={fakeDs} />);

    await waitFor(() => {
      expect(fakeDs.getMessages).toHaveBeenCalledWith(convId);
      expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();
    expect(screen.getByText('Moni AI · Phân tích Heatmap')).toBeInTheDocument();
  });

  it('shows no topic chip buttons or inactive panels', async () => {
    const fakeDs = createFakeDataSource();
    const { container } = render(<TopicScreen search="?topic=golden_hour" dataSource={fakeDs} />);
    await waitFor(() => expect(fakeDs.createSession).toHaveBeenCalledTimes(1));

    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByRole('tabpanel', { hidden: true })).toBeNull();
    for (const label of ['Khung giờ vàng', 'Tuần trước', 'Thử phương án', 'Heatmap Thứ × Giờ', 'Khách cần quan tâm']) {
      expect(screen.queryByRole('button', { name: label })).toBeNull();
    }
    expect(container.querySelector('#topic-chip-bar')).toBeNull();
    const conversation = screen.getByRole('region', { name: 'Cuộc trò chuyện với Moni' });
    expect(conversation).toHaveClass('overflow-y-auto', 'overflow-x-hidden');
    expect(screen.getAllByRole('region', { name: 'Cuộc trò chuyện với Moni' })).toHaveLength(1);
  });

  it('creates separate conversations per navigation entry and restores via getMessages on back to same entryKey', async () => {
    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn().mockResolvedValueOnce(fixtureTurn1).mockResolvedValueOnce(fixtureTurnHeatmap),
      getMessages: vi.fn().mockResolvedValue({
        conversationId: '11111111-1111-4111-8111-111111111111',
        messages: [
          {
            messageId: 'm-u-gh',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Hôm nay thế nào?',
            clientRequestId: 'req-gh-1',
            turn: null,
          },
          {
            messageId: 'm-a-gh',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:01Z',
            text: fixtureTurn1.answerText,
            clientRequestId: null,
            turn: fixtureTurn1,
          },
        ],
        nextCursor: null,
        requestId: 'req-hist-gh',
      } satisfies MessageHistoryResponse),
    });
    const view = (search: string, entryKey: string) => (
      <TopicScreen search={search} entryKey={entryKey} dataSource={fakeDs} />
    );
    const { rerender } = render(view(`?topic=golden_hour&q=${encodeURIComponent('Hôm nay thế nào?')}`, 'nav-1'));
    await waitFor(() => expect(screen.getByText('Moni AI · Khung giờ tăng trưởng')).toBeInTheDocument());
    expect(screen.getByText('8,79 tr')).toBeInTheDocument();

    rerender(view(`?topic=heatmap&q=${encodeURIComponent('Biểu đồ nói gì?')}`, 'nav-2'));
    await waitFor(() => expect(screen.getByText('Moni AI · Phân tích Heatmap')).toBeInTheDocument());
    expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();
    expect(screen.queryByText('Moni AI · Khung giờ tăng trưởng')).toBeNull();
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2);
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(2);

    // Navigating back to nav-1 restores via getMessages and never re-sends
    rerender(view(`?topic=golden_hour&q=${encodeURIComponent('Hôm nay thế nào?')}`, 'nav-1'));
    await waitFor(() => expect(fakeDs.getMessages).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111'));
    await waitFor(() => expect(screen.getByText('8,79 tr')).toBeInTheDocument());
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2);
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(2);
  });

  it('uses the latest turn suggestions, filters asked questions, and shares them with the composer', async () => {
    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn().mockResolvedValueOnce(fixtureTurn1).mockResolvedValueOnce(fixtureTurnHeatmap),
    });
    const question = fixtureTurnHeatmap.suggestedQuestions[0];
    render(
      <MemoryRouter initialEntries={[`/chat?q=${encodeURIComponent('Hôm nay bán thế nào?')}`]}>
        <ChatScreen dataSource={fakeDs} />
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByRole('button', { name: fixtureTurn1.suggestedQuestions[0] })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: getTopicConfig('golden_hour').suggestions[0].text })).toBeNull();

    fireEvent.change(screen.getByLabelText('Hỏi Moni về cửa hàng'), { target: { value: question.toUpperCase().replaceAll(' ', '  ') } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));
    const remaining = fixtureTurnHeatmap.suggestedQuestions[1];
    await waitFor(() => expect(screen.getByRole('button', { name: remaining })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: question })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mở gợi ý' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual([remaining]);
  });

  it.each(['dynamic', 'static'] as const)('hides the follow-up block when all %s suggestions have already been asked', async (source) => {
    const questions = source === 'dynamic'
      ? fixtureTurn1.suggestedQuestions
      : getTopicConfig('golden_hour').suggestions.map((suggestion) => suggestion.text);
    const turn = { ...fixtureTurn1, suggestedQuestions: source === 'dynamic' ? questions : [] };
    const fakeDs = createFakeDataSource({ sendTurn: vi.fn().mockResolvedValue(turn) });
    render(
      <MemoryRouter initialEntries={[`/chat?q=${encodeURIComponent('Hôm nay bán thế nào?')}`]}>
        <ChatScreen dataSource={fakeDs} />
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText('Gợi ý hỏi tiếp')).toBeInTheDocument());
    for (const [index, question] of questions.entries()) {
      fireEvent.click(screen.getByRole('button', { name: question }));
      await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(index + 2));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Mở gợi ý' })).not.toBeDisabled());
    }
    expect(screen.queryByText('Gợi ý hỏi tiếp')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mở gợi ý' }));
    expect(screen.queryAllByRole('menuitem')).toHaveLength(0);
  });

  it.each(['heatmap', 'customers'] as const)('tapping a follow-up suggestion on %s sends immediately in the same conversation', async (topic) => {
    const turn = topic === 'heatmap' ? fixtureTurnHeatmap : fixtureTurnCustomers;
    const config = getTopicConfig(topic);
    const question = config.suggestions.at(-1)!.text;
    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn().mockResolvedValue({ ...turn, suggestedQuestions: [] }),
    });
    render(<TopicScreen search={`?topic=${topic}&q=${encodeURIComponent(config.starterQuestion)}`} dataSource={fakeDs} />);
    const suggestion = await screen.findByRole('button', { name: question });
    expect(suggestion).not.toHaveClass('jump-slide-btn');
    fireEvent.click(suggestion);
    await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getAllByText(config.agentLabel)).toHaveLength(2));
    expect(screen.queryByText('Moni AI · Thử phương án kinh doanh')).toBeNull();
    const calls = vi.mocked(fakeDs.sendTurn).mock.calls;
    expect(calls[1][0]).toBe(calls[0][0]);
    expect(calls[1][1].text).toBe(question);
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
  });

  it('keeps user bubble with retry on persisted=false and handles non-retryable error', async () => {
    const unpersistedTurn: ChatTurn = {
      ...fixtureTurn1,
      persisted: false,
      retryable: true,
      answerText: 'Chưa lưu được.',
    };
    const fakeDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockResolvedValueOnce(unpersistedTurn)
        .mockResolvedValueOnce(fixtureTurnCustomers),
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={[`/chat?ep=ep05&q=${encodeURIComponent('Khách quen sao rồi?')}`]}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
    });
    // Does not re-send automatically
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => {
      expect(screen.getByText('Moni AI · Khách hàng cần quan tâm')).toBeInTheDocument();
      expect(screen.getByText('24.120.000đ')).toBeInTheDocument();
    });

    unmount();
    sessionStorage.clear();

    const nonRetryableDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockRejectedValue(
          new MerchantApiError('INVALID_INPUT', 'Câu hỏi không hợp lệ.', 400, false, 'req-400')
        ),
    });

    render(
      <MemoryRouter initialEntries={[`/chat?q=${encodeURIComponent('Câu hỏi lỗi')}`]}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={nonRetryableDs} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Câu hỏi không hợp lệ.');
    });
    expect(screen.queryByRole('button', { name: 'Thử lại' })).toBeNull();
  });

  it('close button uses origin fallback route when no in-app history and navigate(-1) when history exists', async () => {
    const fakeDs = createFakeDataSource();

    // 1. golden_hour fallback -> /doi-tac/tong-quan
    const { unmount } = render(
      <MemoryRouter initialEntries={['/chat']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
          <Route path="/doi-tac/tong-quan" element={<div>Overview Route</div>} />
          <Route path="/doi-tac/so-thu-chi" element={<div>Ledger Route</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByText('Overview Route')).toBeInTheDocument();
    unmount();

    // 2. non-golden_hour fallback -> /doi-tac/so-thu-chi
    const { unmount: unmount2 } = render(
      <MemoryRouter initialEntries={['/chat?topic=heatmap']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
          <Route path="/doi-tac/tong-quan" element={<div>Overview Route</div>} />
          <Route path="/doi-tac/so-thu-chi" element={<div>Ledger Route</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByText('Ledger Route')).toBeInTheDocument();
    unmount2();

    // 3. With in-app history -> navigate(-1)
    window.history.replaceState({ idx: 1 }, '', '/chat');
    render(
      <MemoryRouter initialEntries={['/previous-page', '/chat?topic=heatmap']} initialIndex={1}>
        <Routes>
          <Route path="/previous-page" element={<div>Previous Page</div>} />
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByText('Previous Page')).toBeInTheDocument();
  });

  it('ignores invalid ?ctx=bad, lets history select a conversation, and "Cuộc trò chuyện mới" shows the greeting again', async () => {
    const fakeDs = createFakeDataSource({
      getMessages: vi.fn().mockResolvedValue({
        conversationId: '22222222-2222-4222-8222-222222222222',
        messages: [
          {
            messageId: 'h-u-1',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:15:00Z',
            text: 'Hôm nay bán thế nào?',
            clientRequestId: '77777777-7777-4777-8777-777777777777',
            turn: null,
          },
          {
            messageId: 'h-a-1',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:15:02Z',
            text: fixtureTurn1.answerText,
            clientRequestId: null,
            turn: fixtureTurn1,
          },
        ],
        nextCursor: null,
        requestId: 'req-h-sel',
      }),
    });

    render(
      <TopicScreen
        search="?topic=heatmap&ctx=not-valid-base64-json"
        entryKey="entry-history-1"
        dataSource={fakeDs}
      />
    );

    expect(fakeDs.listConversations).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();
    const heatmapCfg = getTopicConfig('heatmap');
    expect(screen.getByText(heatmapCfg.greeting)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Lịch sử trò chuyện' }));
    });

    await waitFor(() => {
      expect(fakeDs.listConversations).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Hôm nay bán thế nào?')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Hôm nay bán thế nào?'));
    });

    await waitFor(() => {
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
    expect(screen.getByText('Moni AI · Phân tích Heatmap')).toBeInTheDocument();
    expect(
      JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}')['entry-history-1']
    ).toEqual({
      topic: 'heatmap',
      conversationId: '22222222-2222-4222-8222-222222222222',
    });

    fireEvent.change(screen.getByLabelText('Hỏi Moni về cửa hàng'), { target: { value: 'Bản nháp' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lịch sử trò chuyện' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cuộc trò chuyện mới' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('Hỏi Moni về cửa hàng')).toHaveValue('');
    expect(screen.queryByText('8,79 tr')).toBeNull();
    expect(screen.getByText('Xin chào! Moni sẵn sàng hỗ trợ')).toBeInTheDocument();
    expect(screen.getByText(heatmapCfg.greeting)).toBeInTheDocument();
    for (const q of pickGreetingSuggestions(heatmapCfg)) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }
    expect(
      JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}')['entry-history-1']
    ).toBeUndefined();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Hỏi Moni về cửa hàng'), { target: { value: 'Câu hỏi mới' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));
    await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1));
    expect(screen.getByText('Moni AI · Phân tích Heatmap')).toBeInTheDocument();
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
  });

  it('omits entryContext for default URL topics when session has no snapshot, while keeping URL ctx as-is', async () => {
    const sentBodies: SendTurnBody[] = [];
    const createdContexts: Array<EntryContext | undefined> = [];

    const sessionWithoutSnapshot = {
      ...parsedSession,
      snapshot: undefined,
    } as unknown as SessionResponse;

    const fakeDs = createFakeDataSource({
      createSession: vi.fn().mockResolvedValue(sessionWithoutSnapshot),
      createConversation: vi.fn(async (ctx) => {
        createdContexts.push(ctx);
        return {
          conversationId: `conv-nosnap-${createdContexts.length}`,
          requestId: `r-${createdContexts.length}`,
        };
      }),
      sendTurn: vi.fn(async (_convId, body) => {
        sentBodies.push(body);
        return fixtureTurn1;
      }),
    });

    const ctxToken = encodeEntryContext({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-url-only',
    });

    const view = (search: string, entryKey: string) => (
      <TopicScreen search={search} entryKey={entryKey} dataSource={fakeDs} />
    );
    const { rerender } = render(
      view(`?ctx=${ctxToken}&q=${encodeURIComponent('Ngày 23/11 thế nào?')}`, 'entry-nosnap-1')
    );

    await waitFor(() => {
      expect(sentBodies).toHaveLength(1);
    });
    expect(createdContexts[0]).toEqual({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-url-only',
    });
    expect(sentBodies[0].entryContext).toEqual(createdContexts[0]);

    // Changing to a default URL topic with q sends no entryContext when session has no snapshot
    rerender(view(`?topic=customers&q=${encodeURIComponent('Khách hàng thế nào?')}`, 'entry-nosnap-2'));
    await waitFor(() => {
      expect(sentBodies).toHaveLength(2);
    });
    expect(createdContexts[1]).toBeUndefined();
    expect(sentBodies[1].entryContext).toBeUndefined();
  });
});

describe('ChatScreen fresh-entry navigation behavior', () => {
  it('opening /chat?topic=simulation twice with different location keys shows greeting both times and never loads the previous conversation', async () => {
    sessionStorage.setItem(
      TOPIC_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify({ simulation: 'old-topic-conv' })
    );
    const fakeDs = createFakeDataSource();
    const simCfg = getTopicConfig('simulation');

    const first = render(
      <TopicScreen search="?topic=simulation" entryKey="open-1" dataSource={fakeDs} />
    );
    await waitFor(() => expect(fakeDs.createSession).toHaveBeenCalledTimes(1));
    expect(screen.getByText(simCfg.greeting)).toBeInTheDocument();
    expect(fakeDs.getMessages).not.toHaveBeenCalled();

    // User sends a message in open-1, binding open-1 -> conv-1
    fireEvent.click(screen.getByRole('button', { name: simCfg.greetingSuggestions[0] }));
    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
    first.unmount();

    // Opening /chat?topic=simulation again with a new location key starts fresh with greeting
    render(<TopicScreen search="?topic=simulation" entryKey="open-2" dataSource={fakeDs} />);
    await waitFor(() => expect(fakeDs.createSession).toHaveBeenCalledTimes(2));
    expect(screen.getByText(simCfg.greeting)).toBeInTheDocument();
    expect(screen.queryByText('8,79 tr')).toBeNull();
    expect(fakeDs.getMessages).not.toHaveBeenCalled();
  });

  it('opening /chat?topic=golden_hour&q=X when golden_hour already has an older conversation creates a NEW conversation and sends X once', async () => {
    sessionStorage.setItem(
      TOPIC_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify({ golden_hour: 'old-gh-topic-conv' })
    );
    sessionStorage.setItem(
      ENTRY_CONVERSATIONS_STORAGE_KEY,
      JSON.stringify({ 'older-gh-entry': { topic: 'golden_hour', conversationId: 'old-gh-entry-conv' } })
    );

    const fakeDs = createFakeDataSource();
    render(
      <TopicScreen
        search={`?topic=golden_hour&q=${encodeURIComponent('Khung giờ vàng hôm nay sao?')}`}
        entryKey="fresh-gh-entry"
        dataSource={fakeDs}
      />
    );

    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
    expect(fakeDs.getMessages).not.toHaveBeenCalled();
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[0][0]).toBe('11111111-1111-4111-8111-111111111111');
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[0][1].text).toBe('Khung giờ vàng hôm nay sao?');

    const stored = JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}');
    expect(stored['fresh-gh-entry']).toEqual({
      topic: 'golden_hour',
      conversationId: '11111111-1111-4111-8111-111111111111',
    });
    expect(stored['older-gh-entry']).toEqual({
      topic: 'golden_hour',
      conversationId: 'old-gh-entry-conv',
    });
  });

  it('stores entryKey -> conversationId as soon as createConversation resolves and remounting with same entryKey restores instead of resending', async () => {
    let resolveTurn!: (turn: ChatTurn) => void;
    const pendingTurn = new Promise<ChatTurn>((resolve) => {
      resolveTurn = resolve;
    });

    const convId = 'mid-req-conv-1';
    const fakeDs = createFakeDataSource({
      createConversation: vi.fn().mockResolvedValue({ conversationId: convId, requestId: 'r-1' }),
      sendTurn: vi.fn().mockImplementationOnce(() => pendingTurn),
      getMessages: vi.fn().mockResolvedValue({
        conversationId: convId,
        messages: [
          {
            messageId: 'm-1',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Câu hỏi từ biểu đồ?',
            clientRequestId: 'c-1',
            turn: null,
          },
          {
            messageId: 'm-2',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:01Z',
            text: fixtureTurn1.answerText,
            clientRequestId: null,
            turn: fixtureTurn1,
          },
        ],
        nextCursor: null,
        requestId: 'r-hist',
      } satisfies MessageHistoryResponse),
    });

    const search = `?topic=golden_hour&q=${encodeURIComponent('Câu hỏi từ biểu đồ?')}`;
    const first = render(<TopicScreen search={search} entryKey="reload-entry" dataSource={fakeDs} />);

    // Even before sendTurn resolves, entryKey -> conversationId is already persisted
    await waitFor(() => {
      const stored = JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}');
      expect(stored['reload-entry']).toEqual({ topic: 'golden_hour', conversationId: convId });
    });
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);

    // Simulate page reload mid-request with the same location key
    first.unmount();
    resolveTurn(fixtureTurn1);

    render(<TopicScreen search={search} entryKey="reload-entry" dataSource={fakeDs} />);
    await waitFor(() => {
      expect(fakeDs.getMessages).toHaveBeenCalledWith(convId);
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
  });

  it('caps moni.chat.entries.v1 at the 20 most recent entries', async () => {
    const existing: Record<string, { topic: string; conversationId: string }> = {};
    for (let i = 1; i <= 20; i += 1) {
      existing[`old-key-${i}`] = { topic: 'simulation', conversationId: `old-conv-${i}` };
    }
    sessionStorage.setItem(ENTRY_CONVERSATIONS_STORAGE_KEY, JSON.stringify(existing));

    const fakeDs = createFakeDataSource();
    const { rerender } = render(
      <TopicScreen
        search={`?topic=golden_hour&q=${encodeURIComponent('Câu 21?')}`}
        entryKey="new-key-21"
        dataSource={fakeDs}
      />
    );
    await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1));

    rerender(
      <TopicScreen
        search={`?topic=golden_hour&q=${encodeURIComponent('Câu 22?')}`}
        entryKey="new-key-22"
        dataSource={fakeDs}
      />
    );
    await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2));

    const stored = JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}');
    const keys = Object.keys(stored);
    expect(keys).toHaveLength(20);
    expect(stored['old-key-1']).toBeUndefined();
    expect(stored['old-key-2']).toBeUndefined();
    expect(stored['old-key-3']).toEqual({ topic: 'simulation', conversationId: 'old-conv-3' });
    expect(stored['new-key-21']).toBeDefined();
    expect(stored['new-key-22']).toBeDefined();
  });

  it('real MemoryRouter navigation back to an existing /chat?q=... entry restores history without resending', async () => {
    const fakeDs = createFakeDataSource({
      getMessages: vi.fn().mockResolvedValue({
        conversationId: '11111111-1111-4111-8111-111111111111',
        messages: [
          {
            messageId: 'm-back-1',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Hôm nay bán sao?',
            clientRequestId: 'c-back-1',
            turn: null,
          },
          {
            messageId: 'm-back-2',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:01Z',
            text: fixtureTurn1.answerText,
            clientRequestId: null,
            turn: fixtureTurn1,
          },
        ],
        nextCursor: null,
        requestId: 'req-back',
      } satisfies MessageHistoryResponse),
    });

    const { Link, useNavigate } = await import('react-router-dom');
    function Flow() {
      const navigate = useNavigate();
      return (
        <div>
          <Link to={`/chat?topic=golden_hour&q=${encodeURIComponent('Hôm nay bán sao?')}`}>
            Ask Moni
          </Link>
          <button type="button" onClick={() => navigate('/other')}>
            Go Other
          </button>
          <button type="button" onClick={() => navigate(-1)}>
            Back
          </button>
          <Routes>
            <Route path="/home" element={<div>Home Page</div>} />
            <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
            <Route path="/other" element={<div>Other Page</div>} />
          </Routes>
        </div>
      );
    }

    render(
      <MemoryRouter initialEntries={['/home']}>
        <Flow />
      </MemoryRouter>
    );

    // 1. Open link with q -> sends once
    fireEvent.click(screen.getByRole('link', { name: 'Ask Moni' }));
    await waitFor(() => {
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });

    // 2. Navigate away and come back via browser back (-1) -> same location.key, restores without resending
    fireEvent.click(screen.getByRole('button', { name: 'Go Other' }));
    expect(screen.getByText('Other Page')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => {
      expect(fakeDs.getMessages).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
    expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);

    // 3. Navigate back to /home and click the same link again -> new location.key, creates NEW conversation and sends once
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Home Page')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Ask Moni' }));
    await waitFor(() => {
      expect(fakeDs.createConversation).toHaveBeenCalledTimes(2);
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(2);
    });
  });
});

describe('ChatScreen v3 (static-intro topics ep06 / ep07)', () => {
  it('ep06 shows finance perks card, starter bubble, 3 suggestions, placeholder merchant name, and does NOT call createConversation or sendTurn', async () => {
    const fakeDs = createFakeDataSource();

    render(
      <MemoryRouter initialEntries={['/chat?ep=ep06']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
          <Route path="/doi-tac/tai-chinh" element={<div>Finance Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });

    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    const config = getTopicConfig('finance_perks');
    expect(screen.getByText(config.starterQuestion)).toBeInTheDocument();
    expect(screen.getByText(config.agentLabel)).toBeInTheDocument();
    expect(screen.getByText('Vay Nhanh Kinh Doanh')).toBeInTheDocument();
    expect(screen.getByText('Tới 100Tr')).toBeInTheDocument();
    expect(screen.getByText('Ví Trả Sau Cửa Hàng')).toBeInTheDocument();
    expect(screen.getByText('Miễn lãi 45 ngày')).toBeInTheDocument();
    expect(screen.getByText('Nâng hạng hạn mức tự động')).toBeInTheDocument();
    expect(screen.getByText('Thông tin tham khảo, không phải đề nghị cho vay')).toBeInTheDocument();
    expect(screen.getByText('Gợi ý hỏi tiếp')).toBeInTheDocument();
    for (const q of config.greetingSuggestions) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tính thử khoản vay ngay/ }));
    expect(screen.getByText('Finance Screen')).toBeInTheDocument();
  });

  it('ep06 tapping suggestion sends immediately, renders answer below card, and new conversation resets to static intro', async () => {
    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn().mockResolvedValue({
        ...fixtureTurn1,
        answerText: 'Đây là hướng dẫn tăng hạn mức Vay Nhanh.',
        uiCards: [],
        suggestedQuestions: [],
      }),
    });

    render(
      <TopicScreen search="?topic=finance_perks" entryKey="ep06-entry" dataSource={fakeDs} />
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    const q1 = 'Cách tăng hạn mức Vay Nhanh lên 100 triệu?';
    fireEvent.click(screen.getByRole('button', { name: q1 }));

    await waitFor(() => {
      expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Đây là hướng dẫn tăng hạn mức Vay Nhanh.')).toBeInTheDocument();
    });
    expect(vi.mocked(fakeDs.sendTurn).mock.calls[0][1].text).toBe(q1);
    expect(
      JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}')['ep06-entry']
    ).toEqual({
      topic: 'finance_perks',
      conversationId: '11111111-1111-4111-8111-111111111111',
    });

    const card = screen.getByLabelText('Đặc quyền tài chính cửa hàng');
    const answer = screen.getByText('Đây là hướng dẫn tăng hạn mức Vay Nhanh.');
    expect(
      Boolean(card.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING)
    ).toBe(true);

    // History panel "Cuộc trò chuyện mới" resets back to static intro state
    fireEvent.click(screen.getByRole('button', { name: 'Lịch sử trò chuyện' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cuộc trò chuyện mới' }));

    expect(screen.queryByText('Đây là hướng dẫn tăng hạn mức Vay Nhanh.')).toBeNull();
    expect(screen.getByLabelText('Đặc quyền tài chính cửa hàng')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: q1 })).toBeInTheDocument();
    expect(
      JSON.parse(sessionStorage.getItem(ENTRY_CONVERSATIONS_STORAGE_KEY) || '{}')['ep06-entry']
    ).toBeUndefined();
  });

  it('hkd_link shows 4 steps, tip box, 3 suggestions, placeholder merchant name, no API send, and CTA navigates to /doi-tac/tai-khoan', async () => {
    const fakeDs = createFakeDataSource();

    render(
      <MemoryRouter initialEntries={['/chat?topic=hkd_link']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
          <Route path="/doi-tac/tai-khoan" element={<div>Account Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    const config = getTopicConfig('hkd_link');
    expect(screen.getByText(config.starterQuestion)).toBeInTheDocument();
    expect(screen.getByText(config.agentLabel)).toBeInTheDocument();
    expect(screen.getByText('Mở mục Quản lý liên kết')).toBeInTheDocument();
    expect(screen.getByText('Chọn Thêm tài khoản HKD')).toBeInTheDocument();
    expect(screen.getByText('Nhập thông tin & đối chiếu')).toBeInTheDocument();
    expect(screen.getByText('Xác thực OTP & hoàn tất')).toBeInTheDocument();
    expect(screen.getByText('Mẹo từ Moni:')).toBeInTheDocument();
    for (const q of config.greetingSuggestions) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đi tới Tài khoản để liên kết/ }));
    expect(screen.getByText('Account Screen')).toBeInTheDocument();
  });

  it('staticIntro topics and topics without ?q do not auto-send, while ?q auto-sends once', async () => {
    const fakeDs = createFakeDataSource();
    const view = (search: string, entryKey: string) => (
      <TopicScreen search={search} entryKey={entryKey} dataSource={fakeDs} />
    );

    const { rerender } = render(view('?ep=ep07', 'entry-ep07'));
    await waitFor(() => expect(fakeDs.createSession).toHaveBeenCalledTimes(1));
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    rerender(view('?topic=weekly_report', 'entry-wr-no-q'));
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    rerender(view(`?topic=weekly_report&q=${encodeURIComponent('Tóm tắt tuần trước')}`, 'entry-wr-with-q'));
    await waitFor(() => expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1));
    expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
  });

  it('ChatScreen renders live steps -> checking -> streamed answer -> folded steps + card, and Stop aborts the stream', async () => {
    let emitEvent!: (event: ChatStreamEvent) => void;
    let resolveStream!: (turn: ChatTurn) => void;
    let capturedSignal: AbortSignal | undefined;

    const step1Running: ChatStep = {
      stepId: 'call-1',
      toolName: 'get_kpis',
      label: 'Xem tiền khách trả qua MoMo · 30/11',
      detail: null,
      status: 'running',
      durationMs: null,
    };
    const step1Done: ChatStep = {
      ...step1Running,
      detail: '8.793.000 đ · 66 lượt trả',
      status: 'done',
      durationMs: 4200,
    };
    const finalTurn: ChatTurn = {
      ...fixtureTurn1,
      steps: [step1Done],
    };

    const fakeDs = createFakeDataSource({
      sendTurnStream: vi.fn((_convId, _body, onEvent, signal) => {
        emitEvent = onEvent;
        capturedSignal = signal;
        return new Promise<ChatTurn>((resolve, reject) => {
          resolveStream = resolve;
          signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      }),
    });

    let now = 2_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);

    render(
      <TopicScreen
        search={`?topic=golden_hour&q=${encodeURIComponent('Hôm nay bán thế nào?')}`}
        entryKey="stream-e2e-1"
        dataSource={fakeDs}
      />
    );

    await waitFor(() => expect(emitEvent).toBeDefined());

    act(() => {
      emitEvent({ type: 'turn_started', requestId: 'req-e2e' });
      emitEvent({ type: 'step', step: step1Running });
    });
    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();
    expect(screen.getByLabelText('Đang xử lý')).toBeInTheDocument();

    act(() => {
      now += 6000;
      emitEvent({ type: 'step', step: step1Done });
      emitEvent({ type: 'checking' });
    });
    expect(screen.getByText('8.793.000 đ · 66 lượt trả')).toBeInTheDocument();
    expect(screen.getByText('Moni đang kiểm tra lại số liệu…')).toBeInTheDocument();

    act(() => {
      now += 11200;
      emitEvent({ type: 'answer_delta', text: 'Hôm nay (30/11), cửa hàng bán rất tốt.' });
    });
    expect(screen.getByText('Hôm nay (30/11), cửa hàng bán rất tốt.')).toBeInTheDocument();
    expect(screen.getByLabelText('Đang trả lời')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moni đã dùng 1 công cụ' })).toBeInTheDocument();
    expect(screen.queryByText('8,79 tr')).toBeNull();

    await act(async () => {
      emitEvent({ type: 'final', turn: finalTurn });
      resolveStream(finalTurn);
    });

    await waitFor(() => {
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
      expect(screen.queryByLabelText('Đang trả lời')).toBeNull();
    });
    const foldedBtn = screen.getByRole('button', { name: 'Moni đã dùng 1 công cụ · 17 giây' });
    expect(foldedBtn).toHaveAttribute('aria-expanded', 'false');

    // Second turn: click Stop mid-stream aborts and clears live state
    const followUpBtn = screen.getByRole('button', { name: fixtureTurn1.suggestedQuestions[0] });
    fireEvent.click(followUpBtn);
    await waitFor(() => expect(capturedSignal).toBeDefined());

    act(() => {
      emitEvent({ type: 'step', step: step1Running });
    });
    expect(screen.getByText('Xem tiền khách trả qua MoMo · 30/11')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Dừng' }));
    });
    expect(capturedSignal?.aborted).toBe(true);
    await waitFor(() => {
      expect(screen.queryByText('Xem tiền khách trả qua MoMo · 30/11')).toBeNull();
    });
  });

  it('account_guide shows greeting, 3 suggestions, neutral snapshot caption, and tapping a suggestion sends a real turn', async () => {
    const fakeDs = createFakeDataSource({
      createSession: vi.fn().mockResolvedValue({
        ...parsedSession,
        snapshot: {
          ...parsedSession.snapshot,
          label: 'Cập nhật đến 30/11/2026',
        },
      }),
      sendTurn: vi.fn().mockResolvedValue({
        ...fixtureTurn1,
        answerText: 'Chị vào Tài khoản > Quản lý tài khoản nhân viên để thêm thu ngân nhé.',
        uiCards: [],
        suggestedQuestions: [],
      }),
    });

    render(
      <TopicScreen search="?topic=account_guide" entryKey="ep08-entry" dataSource={fakeDs} />
    );

    await waitFor(() => {
      expect(fakeDs.createSession).toHaveBeenCalledTimes(1);
    });
    expect(fakeDs.createConversation).not.toHaveBeenCalled();
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    const config = getTopicConfig('account_guide');
    expect(screen.getByText(config.greeting)).toBeInTheDocument();
    expect(config.greetingSuggestions).toHaveLength(3);
    for (const q of config.greetingSuggestions) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('button', { name: config.greetingSuggestions[0] }));
    await waitFor(() => {
      expect(fakeDs.createConversation).toHaveBeenCalledTimes(1);
      expect(fakeDs.sendTurn).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText('Chị vào Tài khoản > Quản lý tài khoản nhân viên để thêm thu ngân nhé.')
      ).toBeInTheDocument();
    });
    expect(screen.getByText(config.agentLabel)).toBeInTheDocument();
    expect(screen.getByText('Cập nhật đến 30/11/2026')).toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
  });
});
