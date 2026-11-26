import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useWalletStore } from '@/features/momo-shell';
import { NapRutScreen } from './NapRutScreen';

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={['/nap-rut']}>
      <NapRutScreen />
    </MemoryRouter>
  );
}

function submitButton(label: string) {
  // Nút đáy (không phải nhãn tab): lấy nút cuối cùng có chữ tương ứng
  const all = screen.getAllByRole('button', { name: label });
  return all[all.length - 1];
}

describe('NapRutScreen — luồng nạp/rút mô phỏng', () => {
  beforeEach(() => {
    useWalletStore.getState().reset();
  });
  afterEach(() => cleanup());

  it('nạp tiền: nhập số → nút bật → xác nhận → số dư tăng', () => {
    renderScreen();
    expect(submitButton('Nạp tiền')).toBeDisabled();

    const input = screen.getAllByRole('textbox')[0];
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('button', { name: '100.000' }));
    expect(submitButton('Nạp tiền')).toBeEnabled();

    fireEvent.click(submitButton('Nạp tiền'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận' }));

    expect(screen.getByText('Nạp tiền thành công')).toBeInTheDocument();
    expect(useWalletStore.getState().balance).toBe(100000);
  });

  it('rút tiền: số dư không đủ thì nút bị khoá; đủ thì trừ số dư', () => {
    useWalletStore.getState().topUp(200000);
    renderScreen();

    fireEvent.mouseDown(screen.getByRole('tab', { name: /Rút tiền/ }));
    const input = screen.getAllByRole('textbox')[0];

    fireEvent.change(input, { target: { value: '500000' } });
    expect(screen.getByText('Số dư không đủ')).toBeInTheDocument();
    expect(submitButton('Rút tiền')).toBeDisabled();

    fireEvent.change(input, { target: { value: '50000' } });
    expect(submitButton('Rút tiền')).toBeEnabled();
    fireEvent.click(submitButton('Rút tiền'));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận' }));

    expect(useWalletStore.getState().balance).toBe(150000);
  });
});
