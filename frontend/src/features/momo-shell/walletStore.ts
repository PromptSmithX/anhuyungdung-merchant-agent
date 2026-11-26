import { create } from 'zustand';

interface WalletState {
  /** Số dư Ví MoMo mô phỏng (đ). Khởi tạo 0đ theo ảnh nap_rut. */
  balance: number;
  topUp: (amount: number) => void;
  /** Trả về false nếu số dư không đủ. */
  withdraw: (amount: number) => boolean;
  reset: () => void;
}

/** Số dư mô phỏng dùng chung giữa WalletStrip (Trang chủ) và màn Nạp/Rút. */
export const useWalletStore = create<WalletState>((set, get) => ({
  balance: 0,
  topUp: (amount) => {
    if (amount > 0) set((s) => ({ balance: s.balance + amount }));
  },
  withdraw: (amount) => {
    if (amount <= 0 || amount > get().balance) return false;
    set((s) => ({ balance: s.balance - amount }));
    return true;
  },
  reset: () => set({ balance: 0 }),
}));
