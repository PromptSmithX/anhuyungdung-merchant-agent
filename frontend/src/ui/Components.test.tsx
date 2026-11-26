import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  IconButton,
  Card,
  ListItem,
  Divider,
  Chip,
  Badge,
  Avatar,
  Skeleton,
  EmptyState,
  ErrorState,
  SegmentedControl,
  ProgressBar,
  PaginationDots,
  Switch,
  Slider,
  SearchPill,
  NumericKeypad,
  Money,
} from './index';

beforeAll(() => {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('UI Primitives smoke tests', () => {
  it('renders IconButton with badge', () => {
    render(<IconButton badge={3} aria-label="Chuông">Bell</IconButton>);
    expect(screen.getByRole('button', { name: /chuông/i })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders Card with variants', () => {
    render(
      <Card variant="gold-gradient" data-testid="card">
        VIP Card
      </Card>
    );
    expect(screen.getByTestId('card')).toHaveClass('bg-card-gold');
    expect(screen.getByText('VIP Card')).toBeInTheDocument();
  });

  it('renders ListItem with action', () => {
    const handleClick = vi.fn();
    render(
      <ListItem
        title="Tiêu đề item"
        subtitle="Mô tả phụ"
        actionText="Xem ngay"
        onClick={handleClick}
      />
    );
    expect(screen.getByText('Tiêu đề item')).toBeInTheDocument();
    expect(screen.getByText('Mô tả phụ')).toBeInTheDocument();
    expect(screen.getByText('Xem ngay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });

  it('renders Divider horizontally and vertically', () => {
    const { container } = render(
      <>
        <Divider />
        <Divider orientation="vertical" dashed />
      </>
    );
    expect(container.querySelectorAll('[role="separator"]')).toHaveLength(2);
  });

  it('renders Chip filter variant with selected state', () => {
    const handleClick = vi.fn();
    render(
      <Chip variant="filter" selected onClick={handleClick}>
        Tất cả
      </Chip>
    );
    const chip = screen.getByRole('button', { name: 'Tất cả' });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveClass('bg-brand-soft');
    fireEvent.click(chip);
    expect(handleClick).toHaveBeenCalled();
  });

  it('renders Badge with accent variant', () => {
    render(<Badge variant="accent">Mới</Badge>);
    expect(screen.getByText('Mới')).toHaveClass('bg-accent');
  });

  it('renders Avatar with initials', () => {
    render(<Avatar name="Cà Phê Chiều Tà" />);
    expect(screen.getByText('CT')).toBeInTheDocument();
  });

  it('renders Skeleton', () => {
    const { container } = render(<Skeleton variant="rectangular" height={50} />);
    expect(container.firstChild).toHaveClass('animate-pulse');
  });

  it('renders EmptyState and ErrorState', () => {
    const handleRetry = vi.fn();
    render(
      <>
        <EmptyState title="Không có giao dịch" description="Mô tả rỗng" />
        <ErrorState title="Lỗi mạng" onRetry={handleRetry} />
      </>
    );
    expect(screen.getByText('Không có giao dịch')).toBeInTheDocument();
    expect(screen.getByText('Mô tả rỗng')).toBeInTheDocument();
    expect(screen.getByText('Lỗi mạng')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /thử lại/i }));
    expect(handleRetry).toHaveBeenCalled();
  });

  it('renders SegmentedControl', () => {
    const handleChange = vi.fn();
    render(
      <SegmentedControl
        value="day"
        onChange={handleChange}
        options={[
          { value: 'day', label: 'Ngày' },
          { value: 'week', label: 'Tuần' },
        ]}
      />
    );
    expect(screen.getByRole('tab', { name: 'Ngày' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Tuần' }));
    expect(handleChange).toHaveBeenCalledWith('week');
  });

  it('renders ProgressBar milestone variant', () => {
    render(
      <ProgressBar
        variant="milestone"
        value={1_000_000}
        max={10_000_000}
        milestones={[
          { value: 0, label: '0' },
          { value: 1_000_000, label: '1tr' },
        ]}
      />
    );
    expect(screen.getByText('1tr')).toBeInTheDocument();
  });

  it('renders PaginationDots', () => {
    const handleSelect = vi.fn();
    render(<PaginationDots total={3} current={1} onSelect={handleSelect} />);
    const dots = screen.getAllByRole('tab');
    expect(dots).toHaveLength(3);
    expect(dots[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(dots[2]);
    expect(handleSelect).toHaveBeenCalledWith(2);
  });

  it('renders Switch toggle', () => {
    const handleToggle = vi.fn();
    render(<Switch checked={false} onCheckedChange={handleToggle} aria-label="Toggle" />);
    const sw = screen.getByRole('switch');
    expect(sw).toHaveAttribute('data-state', 'unchecked');
    fireEvent.click(sw);
    expect(handleToggle).toHaveBeenCalledWith(true);
  });

  it('renders Slider', () => {
    render(<Slider value={[20]} min={0} max={100} />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('renders SearchPill', () => {
    render(<SearchPill placeholder="Tìm kiếm giao dịch" />);
    expect(screen.getByPlaceholderText('Tìm kiếm giao dịch')).toBeInTheDocument();
  });

  it('renders NumericKeypad and responds to click', () => {
    const handleKeyPress = vi.fn();
    const handleDelete = vi.fn();
    render(<NumericKeypad onKeyPress={handleKeyPress} onDelete={handleDelete} />);
    fireEvent.click(screen.getByText('5'));
    expect(handleKeyPress).toHaveBeenCalledWith('5');
    fireEvent.click(screen.getByRole('button', { name: /xoá ký tự/i }));
    expect(handleDelete).toHaveBeenCalled();
  });

  it('renders Money with formatted currency and compact currency', () => {
    render(
      <>
        <Money value={500000} data-testid="money-standard" />
        <Money value={2500000} compact data-testid="money-compact" />
      </>
    );
    expect(screen.getByTestId('money-standard').textContent).toContain('500.000');
    expect(screen.getByTestId('money-compact').textContent).toContain('2,5 tr');
  });
});
