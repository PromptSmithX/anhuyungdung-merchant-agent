import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TextField } from './TextField';

describe('TextField component', () => {
  it('renders floating label and formats money inline correctly', () => {
    const handleChange = vi.fn();
    render(
      <TextField
        variant="money"
        label="Số tiền cần nạp"
        defaultValue="100000"
        onChangeValue={handleChange}
      />
    );

    // Value displays inline as 100.000đ
    const input = screen.getByDisplayValue('100.000đ');
    expect(input).toBeInTheDocument();
    expect(screen.getByText('Số tiền cần nạp')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: '200000' } });
    expect(handleChange).toHaveBeenCalledWith('200000');
  });

  it('shows error message when provided', () => {
    render(
      <TextField
        label="Số tiền"
        defaultValue=""
        error="Số tiền không hợp lệ"
      />
    );

    expect(screen.getByText('Số tiền không hợp lệ')).toBeInTheDocument();
  });
});
