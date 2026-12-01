import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor, act, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { dataSource, MerchantApiError, type DataSource } from '@/data';
import {
  ChatTurnSchema,
  encodeEntryContext,
  type ChatEvent,
  type ChatTurn,
  type ConversationListResponse,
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
  getToolDetailRoute,
  CONVERSATION_STORAGE_KEY,
  type ToolRendererMap,
} from './index';
import { ChatScreen } from '@/screens/ChatScreen';

const parsedSession: SessionResponse = sessionFixture as SessionResponse;
const fixtureTurn1: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);
const fixtureTurn2: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[1].turn);
const fixtureTurn3: ChatTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);

function createFakeDataSource(overrides: Partial<DataSource> = {}): DataSource {
  const notUsed = () => {
    throw new Error('Unexpected legacy method call');
  };

  return {
    getStores: notUsed,
    getTool: notUsed,
    streamChat: notUsed,
    approveCampaign: notUsed,
    createSession: vi.fn().mockResolvedValue(parsedSession),
    getOverview: notUsed,
    getLedger: notUsed,
    getLedgerInsight: notUsed,
    createConversation: vi.fn().mockResolvedValue({
      conversationId: '11111111-1111-4111-8111-111111111111',
      requestId: 'req-conv-1',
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
    ...overrides,
  };
}

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  sessionStorage.clear();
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

  it('history replay loads saved messages and renders UiCards', async () => {
    const convId = '33333333-3333-4333-8333-333333333333';
    sessionStorage.setItem(CONVERSATION_STORAGE_KEY, convId);

    const fakeDs = createFakeDataSource({
      getMessages: vi.fn().mockResolvedValue({
        conversationId: convId,
        messages: [
          {
            messageId: 'm-u-1',
            role: 'user',
            sequenceNo: 1,
            createdAt: '2026-11-30T10:00:00Z',
            text: 'Khung giờ nào mạnh?',
            clientRequestId: '44444444-4444-4444-8444-444444444444',
            turn: null,
          },
          {
            messageId: 'm-a-1',
            role: 'assistant',
            sequenceNo: 2,
            createdAt: '2026-11-30T10:00:02Z',
            text: fixtureTurn2.answerText,
            clientRequestId: null,
            turn: fixtureTurn2,
          },
        ],
        nextCursor: null,
        requestId: 'req-h-2',
      } satisfies MessageHistoryResponse),
    });

    render(
      <MemoryRouter initialEntries={['/chat']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Khung giờ nào mạnh?')).toBeInTheDocument();
      expect(screen.getByText(fixtureTurn2.answerText)).toBeInTheDocument();
      expect(screen.getByText('09h–12h')).toBeInTheDocument();
    });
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

  it('non-retryable error renders error bubble without retry button', async () => {
    const fakeDs = createFakeDataSource({
      sendTurn: vi
        .fn()
        .mockRejectedValue(new MerchantApiError('INVALID_INPUT', 'Câu hỏi không hợp lệ.', 400, false, 'req-400')),
    });

    render(
      <MemoryRouter initialEntries={['/chat']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    const input = await screen.findByLabelText('Hỏi Moni về cửa hàng');
    fireEvent.change(input, { target: { value: 'Test bad input' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Câu hỏi không hợp lệ.');
    });
    expect(screen.queryByRole('button', { name: 'Thử lại' })).toBeNull();
  });
});

describe('ChatScreen P0 integration', () => {
  it('valid ?ctx=...&q=... shows dismissible context chip, prefills composer, never auto-sends, and attaches ctx once', async () => {
    const sentBodies: SendTurnBody[] = [];
    const fakeDs = createFakeDataSource({
      sendTurn: vi.fn(async (_convId, body) => {
        sentBodies.push(body);
        return sentBodies.length === 1 ? fixtureTurn1 : fixtureTurn3;
      }),
    });

    const ctxToken = encodeEntryContext({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-2026-11-30-v1',
    });

    render(
      <MemoryRouter
        initialEntries={[`/chat?ctx=${ctxToken}&q=${encodeURIComponent('Ngày 23/11 bán thế nào?')}`]}
      >
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    // Wait for session caption from snapshot
    await waitFor(() => {
      expect(screen.getByText('Dữ liệu mô phỏng · đến 30/11/2026')).toBeInTheDocument();
    });

    // Context chip visible, input prefilled, NO auto-send
    expect(screen.getByText('Từ: Sổ thu chi · 23/11')).toBeInTheDocument();
    const input = screen.getByLabelText('Hỏi Moni về cửa hàng') as HTMLInputElement;
    expect(input.value).toBe('Ngày 23/11 bán thế nào?');
    expect(fakeDs.sendTurn).not.toHaveBeenCalled();

    // First send attaches entryContext then clears the chip
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));
    });

    await waitFor(() => {
      expect(sentBodies).toHaveLength(1);
    });
    expect(sentBodies[0].entryContext).toEqual({
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(screen.queryByText('Từ: Sổ thu chi · 23/11')).toBeNull();

    // Second send does NOT carry entryContext
    fireEvent.change(input, { target: { value: 'Nên làm gì tiếp?' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));
    });

    await waitFor(() => {
      expect(sentBodies).toHaveLength(2);
    });
    expect(sentBodies[1].entryContext).toBeUndefined();
  });

  it('invalid ?ctx=bad is ignored silently and history panel loads conversations lazily', async () => {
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
      <MemoryRouter initialEntries={['/chat?ctx=not-valid-base64-json']}>
        <Routes>
          <Route path="/chat" element={<ChatScreen dataSource={fakeDs} />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText(/Từ:/)).toBeNull();
    expect(fakeDs.listConversations).not.toHaveBeenCalled();

    // Open history drawer lazily
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Lịch sử trò chuyện' }));
    });

    await waitFor(() => {
      expect(fakeDs.listConversations).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Hôm nay bán thế nào?')).toBeInTheDocument();
    });

    // Tap conversation to replay
    await act(async () => {
      fireEvent.click(screen.getByText('Hôm nay bán thế nào?'));
    });

    await waitFor(() => {
      expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    });
  });
});
