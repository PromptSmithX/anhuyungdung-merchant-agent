import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button component', () => {
  it('renders button with label and responds to props', () => {
    render(<Button variant="primary">Thử ngay</Button>);
    const btn = screen.getByRole('button', { name: 'Thử ngay' });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain('bg-brand');
  });

  it('disabled button cannot be clicked and has disabled styling', () => {
    const handleClick = vi.fn();
    render(
      <Button variant="primary" disabled onClick={handleClick}>
        Nạp tiền
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Nạp tiền' });
    expect(btn).toBeDisabled();
    expect(btn.className).toContain('cursor-not-allowed');

    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('loading state renders spinner and disables button', () => {
    const handleClick = vi.fn();
    render(
      <Button variant="primary" loading onClick={handleClick}>
        Đang nạp
      </Button>
    );
    const btn = screen.getByRole('button', { name: /đang nạp/i });
    expect(btn).toBeDisabled();

    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders pill shape correctly', () => {
    render(
      <Button variant="primary" shape="pill" size="sm">
        Vào xem
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Vào xem' });
    expect(btn.className).toContain('rounded-full');
  });
});
