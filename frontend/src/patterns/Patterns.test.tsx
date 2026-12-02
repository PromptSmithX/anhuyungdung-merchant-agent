import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import {
  MobileFrame,
  AppHeader,
  ActionCapsule,
  TabBar,
  SectionHeader,
  SectionCard,
  HorizontalCarousel,
  StickyBottomAction,
  BottomSheet,
  MiniAppSplash,
  SimulatedDataBadge,
  StoreSwitcher,
  AppShell,
} from './index';

describe('Patterns: Khung App MoMo', () => {
  describe('MobileFrame', () => {
    it('renders children centered inside mobile frame without companion QR aside', () => {
      const { container } = render(
        <MobileFrame>
          <div>Nội dung mobile</div>
        </MobileFrame>
      );

      expect(screen.getByText('Nội dung mobile')).toBeInTheDocument();
      expect(screen.getByText('9:41')).toBeInTheDocument();
      expect(screen.queryByText('Mở trên điện thoại')).toBeNull();
      expect(screen.queryByLabelText('Khối QR trải nghiệm di động')).toBeNull();
      expect(container.querySelector('aside')).toBeNull();
    });
  });

  describe('ActionCapsule', () => {
    it('renders support and home action buttons and responds to clicks', () => {
      const onSupport = vi.fn();
      const onHome = vi.fn();

      render(
        <ActionCapsule onSupportClick={onSupport} onHomeClick={onHome} />
      );

      const supportBtn = screen.getByLabelText('Hỗ trợ khách hàng');
      const homeBtn = screen.getByLabelText('Về trang chủ');

      expect(supportBtn).toBeInTheDocument();
      expect(homeBtn).toBeInTheDocument();

      fireEvent.click(supportBtn);
      expect(onSupport).toHaveBeenCalledTimes(1);

      fireEvent.click(homeBtn);
      expect(onHome).toHaveBeenCalledTimes(1);
    });
  });

  describe('AppHeader', () => {
    it('renders home variant with search bar, bell with badge, and chat button', () => {
      const onBell = vi.fn();
      const onChat = vi.fn();

      render(
        <AppHeader
          variant="home"
          searchPlaceholder="Tìm kiếm MoMo..."
          bellBadge={2}
          onBellClick={onBell}
          onChatClick={onChat}
        />
      );

      expect(screen.getByPlaceholderText('Tìm kiếm MoMo...')).toBeInTheDocument();
      const bellBtn = screen.getByLabelText('Thông báo');
      expect(bellBtn).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();

      fireEvent.click(bellBtn);
      expect(onBell).toHaveBeenCalledTimes(1);
    });

    it('renders sub variant with left-aligned title, back button, and ActionCapsule', () => {
      const onBack = vi.fn();

      render(
        <AppHeader
          variant="sub"
          title="Nhận tiền"
          onBack={onBack}
        />
      );

      expect(screen.getByText('Nhận tiền')).toBeInTheDocument();
      const backBtn = screen.getByLabelText('Quay lại');
      fireEvent.click(backBtn);
      expect(onBack).toHaveBeenCalledTimes(1);

      expect(screen.getByLabelText('Thao tác nhanh ứng dụng')).toBeInTheDocument();
    });

    it('renders plain variant when collapseOnScroll triggers or explicitly set', () => {
      render(
        <AppHeader
          variant="plain"
          title="Lịch sử giao dịch"
        />
      );

      expect(screen.getByText('Lịch sử giao dịch')).toBeInTheDocument();
    });

    it('renders splash variant with separate back and home buttons', () => {
      render(<AppHeader variant="splash" />);
      expect(screen.getByLabelText('Quay lại')).toBeInTheDocument();
      expect(screen.getByLabelText('Về trang chủ')).toBeInTheDocument();
    });
  });

  describe('TabBar', () => {
    it('renders main variant with 5 tabs and active indicator based on activePath', () => {
      render(
        <TabBar
          variant="main"
          activePath="/"
        />
      );

      expect(screen.getByText('MoMo')).toBeInTheDocument();
      expect(screen.getByText('Ưu đãi')).toBeInTheDocument();
      expect(screen.getByText('QR ngân hàng')).toBeInTheDocument();
      expect(screen.getByText('Giao dịch')).toBeInTheDocument();
      expect(screen.getByText('Tôi')).toBeInTheDocument();
    });

    it('highlights active tab correctly with react-router NavLink', () => {
      render(
        <MemoryRouter initialEntries={['/history']}>
          <Routes>
            <Route
              path="*"
              element={<TabBar variant="main" />}
            />
          </Routes>
        </MemoryRouter>
      );

      const historyTab = screen.getByText('Giao dịch');
      expect(historyTab).toHaveClass('text-brand');
    });

    it('renders sub-app variant with 3 tabs and highlights route', () => {
      render(
        <MemoryRouter initialEntries={['/vip']}>
          <Routes>
            <Route
              path="*"
              element={<TabBar variant="sub-app" />}
            />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText('Trang chủ')).toBeInTheDocument();
      expect(screen.getByText('Lịch sử nhận tiền')).toBeInTheDocument();
      const vipTab = screen.getByText('VIP Club');
      expect(vipTab).toHaveClass('text-brand');
    });
  });

  describe('SectionHeader', () => {
    it('renders title, chevron, and action link', () => {
      const onAction = vi.fn();
      render(
        <SectionHeader
          title="Đáng xem tuần này"
          action="all"
          actionLabel="Xem tất cả"
          onActionClick={onAction}
        />
      );

      expect(screen.getByText('Đáng xem tuần này')).toBeInTheDocument();
      const actionBtn = screen.getByText('Xem tất cả');
      fireEvent.click(actionBtn);
      expect(onAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('SectionCard', () => {
    it('renders rounded card with header and children', () => {
      render(
        <SectionCard header={<div>Tiêu đề card</div>}>
          <p>Nội dung bên trong</p>
        </SectionCard>
      );

      expect(screen.getByText('Tiêu đề card')).toBeInTheDocument();
      expect(screen.getByText('Nội dung bên trong')).toBeInTheDocument();
    });
  });

  describe('HorizontalCarousel', () => {
    it('renders horizontal items with scroll-snap and pagination', () => {
      render(
        <HorizontalCarousel showPagination>
          <div>Item 1</div>
          <div>Item 2</div>
          <div>Item 3</div>
        </HorizontalCarousel>
      );

      expect(screen.getByText('Item 1')).toBeInTheDocument();
      expect(screen.getByText('Item 2')).toBeInTheDocument();
      expect(screen.getByText('Item 3')).toBeInTheDocument();
    });
  });

  describe('StickyBottomAction', () => {
    it('renders full-width button and handles click or disabled state', () => {
      const onClick = vi.fn();
      const { rerender } = render(
        <StickyBottomAction
          label="Nạp tiền"
          onClick={onClick}
          disclaimer="Miễn phí nạp tiền"
        />
      );

      const btn = screen.getByText('Nạp tiền');
      expect(btn).toBeInTheDocument();
      expect(screen.getByText('Miễn phí nạp tiền')).toBeInTheDocument();

      fireEvent.click(btn);
      expect(onClick).toHaveBeenCalledTimes(1);

      rerender(<StickyBottomAction label="Nạp tiền" disabled={true} />);
      expect(screen.getByRole('button')).toBeDisabled();
    });
  });

  describe('BottomSheet', () => {
    it('renders sheet when open with title and handle bar', () => {
      render(
        <BottomSheet
          open={true}
          title="Chọn tài khoản"
        >
          <div>Nội dung BottomSheet</div>
        </BottomSheet>
      );

      expect(screen.getByText('Chọn tài khoản')).toBeInTheDocument();
      expect(screen.getByText('Nội dung BottomSheet')).toBeInTheDocument();
    });
  });

  describe('MiniAppSplash', () => {
    it('renders splash screen with app name, description, progress bar and waves', () => {
      render(
        <MiniAppSplash
          appName="Trợ thủ MoMo"
          appDescription="Đồng hành cùng tiểu thương"
          progress={50}
        />
      );

      expect(screen.getAllByText('Trợ thủ MoMo')[0]).toBeInTheDocument();
      expect(screen.getByText('Đồng hành cùng tiểu thương')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('SimulatedDataBadge', () => {
    it('renders simulated badge text', () => {
      render(<SimulatedDataBadge label="Dữ liệu mô phỏng" />);
      expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
    });
  });

  describe('StoreSwitcher', () => {
    it('renders active store name and switches store', () => {
      const onSelect = vi.fn();
      render(
        <StoreSwitcher
          activeStoreId="ca-phe-chieu-ta"
          onSelectStore={onSelect}
        />
      );

      const trigger = screen.getByText('Cà phê Chiều Tà');
      expect(trigger).toBeInTheDocument();

      fireEvent.click(trigger);
      expect(screen.getByText('Chọn cửa hàng mô phỏng')).toBeInTheDocument();

      const spaOption = screen.getByText('Mây Beauty Spa');
      fireEvent.click(spaOption);
      expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'may-beauty-spa' })
      );
    });
  });

  describe('AppShell', () => {
    it('assembles header, content, footer, and simulated badge', () => {
      render(
        <AppShell
          useMobileFrame={false}
          header={<div data-testid="header">Header</div>}
          tabBar={<div data-testid="tabbar">TabBar</div>}
          showSimulatedBadge={true}
        >
          <div data-testid="content">Content</div>
        </AppShell>
      );

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
      expect(screen.getByTestId('tabbar')).toBeInTheDocument();
      expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
    });
  });
});
