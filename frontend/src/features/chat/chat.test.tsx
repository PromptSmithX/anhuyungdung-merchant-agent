import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { dataSource } from '@/data';
import type { ChatEvent } from '@/contracts';
import {
  useChatStream,
  ToolResultSlot,
  ToolRegistryProvider,
  MarkdownText,
  getToolDetailRoute,
  type ToolRendererMap,
} from './index';
import { ChatScreen } from '@/screens/ChatScreen';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('useChatStream', () => {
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

    const userItem = screen.getByTestId('item-user');
    expect(userItem.textContent).toBe('Kiểm tra');

    // Kiểm tra text_delta trước tool đã được gộp lại
    const agentItems = screen.getAllByTestId('item-agent');
    expect(agentItems.length).toBe(2);
    expect(agentItems[0].textContent).toBe('Chào bạn, mình là AI.');
    expect(agentItems[1].textContent).toBe('Đây là kết quả phân tích.');

    // Kiểm tra tool call đã cập nhật sang trạng thái done
    const toolItem = screen.getByTestId('item-tool');
    expect(toolItem.textContent).toBe('simulate_promo:done');
  });

  it('abort dừng stream và dọn dẹp trạng thái', async () => {
    let aborted = false;

    async function* slowStream(
      _s: string,
      _m: unknown,
      signal?: AbortSignal
    ): AsyncIterable<ChatEvent> {
      signal?.addEventListener('abort', () => {
        aborted = true;
      });
      yield { type: 'text_delta', text: 'Bắt đầu xử lý…' };
      yield { type: 'tool_call', id: 'call_long', name: 'customers_at_risk', args: {} };
      // Giả lập stream chờ không emit done
      await new Promise<void>((resolve) => {
        signal?.addEventListener('abort', () => resolve());
      });
    }

    vi.spyOn(dataSource, 'streamChat').mockImplementation(slowStream as never);

    function TestAbort() {
      const { items, isStreaming, send, stop } = useChatStream('tiem-banh-an-nhien');
      return (
        <div>
          <button onClick={() => send('Câu hỏi')}>Gửi</button>
          <button onClick={stop}>Dừng</button>
          <span data-testid="streaming">{isStreaming ? 'yes' : 'no'}</span>
          <div data-testid="count">{items.length}</div>
        </div>
      );
    }

    render(<TestAbort />);

    await act(async () => {
      screen.getByText('Gửi').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('streaming').textContent).toBe('yes');
    });

    // Nhấn dừng
    await act(async () => {
      screen.getByText('Dừng').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('streaming').textContent).toBe('no');
    });
    expect(aborted).toBe(true);
  });

  it('lỗi stream hiển thị bong bóng lỗi và thử lại thành công', async () => {
    let attempts = 0;
    async function* errorThenSuccessStream(): AsyncIterable<ChatEvent> {
      attempts++;
      if (attempts === 1) {
        throw new Error('Lỗi kết nối mạng');
      }
      yield { type: 'text_delta', text: 'Đã kết nối lại thành công!' };
      yield { type: 'done' };
    }

    vi.spyOn(dataSource, 'streamChat').mockImplementation(errorThenSuccessStream as never);

    function TestErrorRetry() {
      const { items, send, retry } = useChatStream('tiem-banh-an-nhien');
      return (
        <div>
          <button onClick={() => send('Thử lỗi')}>Bắt đầu</button>
          {items.map((it) => (
            <div key={it.id}>
              {it.kind === 'error' && (
                <div>
                  <span data-testid="error-msg">{it.message}</span>
                  <button onClick={retry}>Thử lại ngay</button>
                </div>
              )}
              {it.kind === 'agent' && <span data-testid="agent-msg">{it.text}</span>}
            </div>
          ))}
        </div>
      );
    }

    render(<TestErrorRetry />);

    await act(async () => {
      screen.getByText('Bắt đầu').click();
    });

    // Chờ thông báo lỗi xuất hiện
    await waitFor(() => {
      expect(screen.getByTestId('error-msg').textContent).toBe('Lỗi kết nối mạng');
    });

    // Bấm Thử lại ngay
    await act(async () => {
      screen.getByText('Thử lại ngay').click();
    });

    // Chờ phản hồi thành công sau khi retry
    await waitFor(() => {
      expect(screen.getByTestId('agent-msg').textContent).toBe('Đã kết nối lại thành công!');
    });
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

    // Link Xem chi tiết dẫn tới /customers cho risk
    const link = screen.getByRole('link', { name: /Xem chi tiết/ });
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/customers');
  });

  it('chuyển đúng route theo từng tool', () => {
    expect(getToolDetailRoute('simulate_promo')).toBe('/recommendations/rec-vip-winback');
    expect(getToolDetailRoute('draft_campaign')).toBe('/recommendations/rec-vip-winback');
    expect(getToolDetailRoute('customers_at_risk')).toBe('/customers');
    expect(getToolDetailRoute('segment_customers')).toBe('/customers');
    expect(getToolDetailRoute('get_kpis')).toBe('/insights');
    expect(getToolDetailRoute('forecast')).toBe('/insights');
    expect(getToolDetailRoute('measure_campaign')).toBe('/campaigns/cmp-2026-10');
  });

  it('truyền onViewDetails cho renderer khi có trong toolRegistry', () => {
    const customRegistry: ToolRendererMap = {
      test_tool: (props: { data: unknown; onViewDetails?: () => void }) => (
        <div data-testid="custom-card">
          <span>Card: {JSON.stringify(props.data)}</span>
          <button onClick={props.onViewDetails}>Xem chi tiết</button>
        </div>
      ),
    };

    render(
      <MemoryRouter>
        <ToolRegistryProvider value={customRegistry}>
          <ToolResultSlot name="test_tool" data={{ count: 42 }} compact={true} />
        </ToolRegistryProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId('custom-card')).toBeTruthy();
  });
});

describe('ChatScreen', () => {
  it('gửi câu mẫu từ query ?q=... ra card renderer', async () => {
    const registry: ToolRendererMap = {
      customers_at_risk: ({ data, compact }) => (
        <div data-testid="rendered-risk-card">
          <span>Khách rủi ro: {(data as { totalAtRisk?: number })?.totalAtRisk}</span>
          <span>Dạng: {compact ? 'compact' : 'full'}</span>
        </div>
      ),
    };

    render(
      <ToolRegistryProvider value={registry}>
        <MemoryRouter initialEntries={['/chat?q=Kh%C3%A1ch%20n%C3%A0o%20s%E1%BA%AFp%20r%E1%BB%9Di%20b%E1%BB%8F%3F']}>
          <Routes>
            <Route path="/chat" element={<ChatScreen />} />
          </Routes>
        </MemoryRouter>
      </ToolRegistryProvider>
    );

    // Chờ user bubble xuất hiện từ query param
    await waitFor(
      () => {
        expect(screen.getAllByText('Khách nào sắp rời bỏ?').length).toBeGreaterThanOrEqual(1);
      },
      { timeout: 3000 }
    );

    // Chờ streamChat chạy kịch bản script-risk và render card
    await waitFor(
      () => {
        expect(screen.getByTestId('rendered-risk-card')).toBeTruthy();
      },
      { timeout: 8000 }
    );

    expect(screen.getByText(/Khách rủi ro: 12/)).toBeTruthy();
    expect(screen.getByText('Dạng: compact')).toBeTruthy();
  });

  it('tích hợp ChatScreen bọc <StrictMode> với ?q=... hiển thị đầy đủ renderer card và text agent', async () => {
    const registry: ToolRendererMap = {
      customers_at_risk: ({ data, compact }) => (
        <div data-testid="strict-rendered-risk-card">
          <span>Khách rủi ro: {(data as { totalAtRisk?: number })?.totalAtRisk}</span>
          <span>Dạng: {compact ? 'compact' : 'full'}</span>
        </div>
      ),
    };

    render(
      <React.StrictMode>
        <ToolRegistryProvider value={registry}>
          <MemoryRouter initialEntries={['/chat?q=Kh%C3%A1ch%20n%C3%A0o%20s%E1%BA%AFp%20r%E1%BB%9Di%20b%E1%BB%8F%3F']}>
            <Routes>
              <Route path="/chat" element={<ChatScreen />} />
            </Routes>
          </MemoryRouter>
        </ToolRegistryProvider>
      </React.StrictMode>
    );

    // Chờ user message
    await waitFor(() => {
      expect(screen.getAllByText('Khách nào sắp rời bỏ?').length).toBeGreaterThanOrEqual(1);
    });

    // Chờ indicator xuất hiện
    await waitFor(() => {
      expect(screen.getByText(/Khách sắp rời bỏ/)).toBeTruthy();
    });

    // Chờ renderer card xuất hiện
    await waitFor(
      () => {
        expect(screen.getByTestId('strict-rendered-risk-card')).toBeTruthy();
      },
      { timeout: 8000 }
    );
    expect(screen.getByText(/Khách rủi ro: 12/)).toBeTruthy();

    // Chờ agent text stream hoàn tất
    await waitFor(
      () => {
        expect(screen.getByText(/Hệ thống đã rà soát và phát hiện/)).toBeTruthy();
      },
      { timeout: 8000 }
    );
  });
});
