import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MockDataSource } from '@/data';
import { HomeMoniBriefCard } from './HomeMoniBriefCard';

const WAIT = { timeout: 8000 };

function renderCard(ds: MockDataSource, onNavigate = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <HomeMoniBriefCard dataSource={ds} onNavigate={onNavigate} />
    </QueryClientProvider>
  );
  return onNavigate;
}

describe('HomeMoniBriefCard (trang chủ ví)', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('hiện doanh thu, số giao dịch hôm nay và nhận xét Moni từ overview; không gọi API tool cũ', async () => {
    const ds = new MockDataSource();
    const getTool = vi.spyOn(ds, 'getTool');
    const getOverview = vi.spyOn(ds, 'getOverview');
    renderCard(ds);

    const card = screen.getByTestId('home-moni-brief');
    await waitFor(() => expect(card).toHaveTextContent('Doanh thu hôm nay8.793.000đ'), WAIT);
    expect(card).toHaveTextContent('Giao dịch66');
    expect(await screen.findByTestId('moni-insight-card', {}, WAIT)).toBeInTheDocument();
    expect(getOverview).toHaveBeenCalled();
    expect(getTool).not.toHaveBeenCalled();
  });

  it('CTA nhận xét điều hướng sang chat topic golden_hour; "Xem Tổng quan" sang /doi-tac/tong-quan', async () => {
    const onNavigate = renderCard(new MockDataSource());

    fireEvent.click(await screen.findByRole('button', { name: 'Khám phá cùng Moni →' }, WAIT));
    expect(onNavigate).toHaveBeenLastCalledWith(expect.stringMatching(/^\/chat\?ctx=.*topic=golden_hour/));

    fireEvent.click(screen.getByRole('button', { name: /Xem Tổng quan/ }));
    expect(onNavigate).toHaveBeenLastCalledWith('/doi-tac/tong-quan');
  });

  it('lỗi tải overview hiện thông báo và nút Thử lại tải lại dữ liệu', async () => {
    const ds = new MockDataSource();
    const real = ds.getOverview.bind(ds);
    const getOverview = vi
      .spyOn(ds, 'getOverview')
      .mockRejectedValueOnce(new Error('Không thể tải dữ liệu lúc này'))
      .mockImplementation(real);
    renderCard(ds);

    expect(await screen.findByRole('alert', {}, WAIT)).toHaveTextContent('Không thể tải dữ liệu lúc này');
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(
      () => expect(screen.getByTestId('home-moni-brief')).toHaveTextContent('8.793.000đ'),
      WAIT
    );
    expect(getOverview).toHaveBeenCalledTimes(2);
  });
});
