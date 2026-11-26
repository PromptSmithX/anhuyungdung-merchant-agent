import { create } from 'zustand';

export type RecommendationStatus = 'draft' | 'approved' | 'dismissed';

interface RecommendationState {
  status: RecommendationStatus;
  /** % giảm đang chọn; undefined = dùng mức đề xuất gốc */
  discountPct?: number;
}

interface PromoStore {
  items: Record<string, RecommendationState>;
  setStatus: (id: string, status: RecommendationStatus) => void;
  setDiscount: (id: string, discountPct: number) => void;
  reset: () => void;
}

const DRAFT: RecommendationState = { status: 'draft' };

/** Trạng thái đề xuất trong phiên (không persist localStorage). */
export const usePromoStore = create<PromoStore>((set) => ({
  items: {},
  setStatus: (id, status) =>
    set((s) => ({ items: { ...s.items, [id]: { ...s.items[id], status } } })),
  setDiscount: (id, discountPct) =>
    set((s) => ({
      items: { ...s.items, [id]: { status: s.items[id]?.status ?? 'draft', discountPct } },
    })),
  reset: () => set({ items: {} }),
}));

export function useRecommendationState(id: string): RecommendationState {
  return usePromoStore((s) => s.items[id]) ?? DRAFT;
}
