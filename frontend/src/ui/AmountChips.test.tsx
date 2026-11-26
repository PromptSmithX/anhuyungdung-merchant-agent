import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AmountChips } from './AmountChips';

describe('AmountChips component', () => {
  it('renders amount chips without đ and handles selection', () => {
    const handleChange = vi.fn();
    render(
      <AmountChips
        amounts={[50_000, 100_000, 200_000]}
        value={100_000}
        onChange={handleChange}
      />
    );

    const chip50k = screen.getByText('50.000');
    const chip100k = screen.getByText('100.000');
    expect(chip50k).toBeInTheDocument();
    expect(chip100k).toBeInTheDocument();

    // 100.000 is selected
    expect(chip100k).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(chip50k);
    expect(handleChange).toHaveBeenCalledWith(50_000);
  });
});
