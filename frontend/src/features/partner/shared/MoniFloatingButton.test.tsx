import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MoniFloatingButton } from './MoniFloatingButton';

describe('MoniFloatingButton', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders 56px floating mascot, tooltip text, aria-label and triggers onNavigate with target href', () => {
    const onNavigate = vi.fn();
    const { container } = render(
      <MoniFloatingButton to="/chat?topic=golden_hour" onNavigate={onNavigate} />
    );

    const link = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    expect(link).toHaveAttribute('href', '/chat?topic=golden_hour');
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Hỏi Moni về cửa hàng nhé!');
    expect(tooltip).toHaveClass('bg-surface', 'text-brand', 'max-w-56');
    expect(tooltip).not.toHaveClass('opacity-0', 'whitespace-nowrap');

    const mascot = container.querySelector('[data-variant="floating"]');
    expect(mascot).toBeInTheDocument();
    expect(mascot).toHaveStyle({ width: '56px', height: '56px' });

    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('/chat?topic=golden_hour');
  });

  it('supports long wrapping tooltip text per module', () => {
    render(
      <MoniFloatingButton
        to="/chat?topic=account_guide"
        tooltip="Hướng dẫn quản lý cửa hàng, phân quyền và liên kết tài khoản"
        onNavigate={vi.fn()}
      />
    );
    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'Hướng dẫn quản lý cửa hàng, phân quyền và liên kết tài khoản'
    );
  });
});
