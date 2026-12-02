import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerCommunityScreen } from './PartnerCommunityScreen';

function LocationSpy({ testId }: { testId: string }) {
  const loc = useLocation();
  return <div data-testid={testId}>{`${loc.pathname}${loc.search}`}</div>;
}

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

function renderCommunityScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/cong-dong']}>
        <Routes>
          <Route path="/doi-tac/cong-dong" element={<PartnerCommunityScreen />} />
          <Route
            path="/doi-tac/so-thu-chi"
            element={<LocationSpy testId="ledger-route" />}
          />
          <Route path="/chat" element={<LocationSpy testId="chat-route" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerCommunityScreen (/doi-tac/cong-dong)', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị thẻ nhóm, chủ đề nổi bật, các bài viết và liên kết Xem Sổ Doanh Thu', () => {
    renderCommunityScreen();

    expect(screen.getByRole('heading', { name: 'Cộng đồng', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Cộng đồng Kinh Doanh Hiệu Quả')).toBeInTheDocument();
    expect(screen.getByText('Nhóm công khai · 36.5k thành viên')).toBeInTheDocument();

    expect(screen.getByText('Chủ đề nổi bật')).toBeInTheDocument();
    expect(screen.getByText('Bí kíp kinh doanh')).toBeInTheDocument();
    expect(screen.getByText('Đối tác MoMo A-Z')).toBeInTheDocument();
    expect(screen.getByText('Tin mới cho Đối tác')).toBeInTheDocument();

    const ledgerLink = screen.getByRole('link', { name: /Xem Sổ Doanh Thu/ });
    expect(ledgerLink).toHaveAttribute('href', '/doi-tac/so-thu-chi');

    fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?/);
    expect(chatLoc).toContain('topic=golden_hour');
  });

  it('nút Tham gia chuyển sang Đã tham gia với viền hồng và có thể bấm lại', () => {
    renderCommunityScreen();

    const joinBtn = screen.getByRole('button', { name: 'Tham gia' });
    expect(joinBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(joinBtn);

    const joinedBtn = screen.getByRole('button', { name: 'Đã tham gia' });
    expect(joinedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(joinedBtn).toHaveClass('border-brand', 'text-brand');

    fireEvent.click(joinedBtn);
    expect(screen.getByRole('button', { name: 'Tham gia' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('nút Thích (n) đổi giữa n và n+1 và chuyển màu hồng khi đã thích', () => {
    renderCommunityScreen();

    const like140 = screen.getByRole('button', { name: 'Thích (140)' });
    expect(like140).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(like140);
    const like141 = screen.getByRole('button', { name: 'Thích (141)' });
    expect(like141).toHaveAttribute('aria-pressed', 'true');
    expect(like141).toHaveClass('text-brand');

    fireEvent.click(like141);
    expect(screen.getByRole('button', { name: 'Thích (140)' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );

    const like7 = screen.getByRole('button', { name: 'Thích (7)' });
    fireEvent.click(like7);
    const like8 = screen.getByRole('button', { name: 'Thích (8)' });
    expect(like8).toHaveClass('text-brand');
  });

  it('nút nổi Moni hiển thị bong bóng và điều hướng tới /chat với topic=hkd_link', () => {
    renderCommunityScreen();

    expect(screen.getByText('Cách liên kết tài khoản hộ kinh doanh')).toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    fireEvent.click(floatingBtn);
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?ctx=.*topic=hkd_link/);
  });
});
