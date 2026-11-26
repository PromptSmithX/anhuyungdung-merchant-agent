import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { dataSource } from '@/data';
import type { ChatEvent } from '@/contracts';
import {
  useChatStream,
  ToolResultSlot,
  ToolRegistryProvider,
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
});

describe('ToolResultSlot & FallbackToolCard', () => {
  it('hiển thị fallback khi thiếu renderer trong toolRegistry', () => {
    const emptyRegistry: ToolRendererMap = {};
    render(
      <ToolRegistryProvider value={emptyRegistry}>
        <ToolResultSlot
          name="tool_khong_ton_tai"
          data={{ chiSo: 123, ghiChu: 'Dữ liệu chưa có card' }}
        />
      </ToolRegistryProvider>
    );

    const fallback = screen.getByTestId('fallback-tool-card');
    expect(fallback).toBeTruthy();
    expect(screen.getAllByText('tool_khong_ton_tai').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/chiSo/)).toBeTruthy();
  });

  it('sử dụng renderer khi có trong toolRegistry', () => {
    const customRegistry: ToolRendererMap = {
      test_tool: ({ data, compact }) => (
        <div data-testid="custom-card">
          <span>Card: {JSON.stringify(data)}</span>
          <span>Compact: {String(compact)}</span>
        </div>
      ),
    };

    render(
      <ToolRegistryProvider value={customRegistry}>
        <ToolResultSlot name="test_tool" data={{ count: 42 }} compact={true} />
      </ToolRegistryProvider>
    );

    expect(screen.queryByTestId('fallback-tool-card')).toBeNull();
    expect(screen.getByTestId('custom-card')).toBeTruthy();
    expect(screen.getByText(/Card: \{"count":42\}/)).toBeTruthy();
    expect(screen.getByText('Compact: true')).toBeTruthy();
  });
});

describe('ChatScreen', () => {
  it('gửi câu mẫu từ query ?q=... ra card renderer', async () => {
    // Đăng ký custom renderer cho customers_at_risk để kiểm tra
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
});
