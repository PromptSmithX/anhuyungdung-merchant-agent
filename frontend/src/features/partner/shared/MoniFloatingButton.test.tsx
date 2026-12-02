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
    expect(screen.getByText('Hỏi Moni về cửa hàng nhé!')).toBeInTheDocument();

    const mascot = container.querySelector('[data-variant="floating"]');
    expect(mascot).toBeInTheDocument();
    expect(mascot).toHaveStyle({ width: '56px', height: '56px' });

    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('/chat?topic=golden_hour');
  });
});
