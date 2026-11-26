import { useState } from 'react';
import { cn } from '@/lib/utils';
import { BottomSheet } from './BottomSheet';

export interface StoreOption {
  id: string;
  name: string;
  category?: string;
  address?: string;
  badge?: string;
}

export interface StoreSwitcherProps {
  stores?: StoreOption[];
  activeStoreId?: string;
  onSelectStore?: (store: StoreOption) => void;
  triggerVariant?: 'pill' | 'card' | 'compact';
  className?: string;
}

const DEFAULT_STORES: StoreOption[] = [
  {
    id: 'ca-phe-chieu-ta',
    name: 'Cà phê Chiều Tà',
    category: 'Cà phê specialty & Đồ uống',
    address: '120 Nguyễn Đình Chiểu, Q.3, TP.HCM',
  },
  {
    id: 'may-beauty-spa',
    name: 'Mây Beauty Spa',
    category: 'Spa & Chăm sóc sắc đẹp',
    address: '45 Lê Thị Riêng, Q.1, TP.HCM',
  },
  {
    id: 'tiem-banh-an-nhien',
    name: 'Tiệm Bánh An Nhiên',
    category: 'Tiệm bánh ngọt & Trà thủ công',
    address: '88 Võ Văn Tần, Q.3, TP.HCM',
  },
];

/**
 * StoreSwitcher: Bộ chuyển đổi 3 cửa hàng mô phỏng cho tiểu thương MoMo
 * - Nhận danh sách cửa hàng qua props
 * - Nhấn vào trigger để mở BottomSheet chọn cửa hàng
 * - Đánh dấu cửa hàng đang được chọn với icon check và viền hồng
 */
export function StoreSwitcher({
  stores = DEFAULT_STORES,
  activeStoreId = 'ca-phe-chieu-ta',
  onSelectStore,
  triggerVariant = 'pill',
  className,
}: StoreSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(activeStoreId);

  const currentStore = stores.find((s) => s.id === selectedId) || stores[0];

  const handleSelect = (store: StoreOption) => {
    setSelectedId(store.id);
    onSelectStore?.(store);
    setOpen(false);
  };

  return (
    <>
      {/* Trigger Variant 1: Compact Pill */}
      {triggerVariant === 'pill' && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full',
            'bg-surface/90 hover:bg-surface border border-border shadow-xs text-text',
            'text-caption font-bold transition-all cursor-pointer select-none',
            className
          )}
        >
          <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
          <span className="truncate max-w-36">{currentStore?.name}</span>
          <svg className="w-3.5 h-3.5 text-text-muted fill-current shrink-0" viewBox="0 0 16 16">
            <path d="M4.5 6l3.5 4 3.5-4z" />
          </svg>
        </button>
      )}

      {/* Trigger Variant 2: Card Banner */}
      {triggerVariant === 'card' && (
        <div
          onClick={() => setOpen(true)}
          className={cn(
            'w-full p-3 bg-surface rounded-lg border border-border shadow-card flex items-center justify-between cursor-pointer hover:border-brand-border transition-colors select-none',
            className
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-brand-soft border border-brand-border/60 flex items-center justify-center text-brand font-bold shrink-0">
              🏪
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-body font-bold text-text truncate">
                {currentStore?.name}
              </span>
              <span className="text-caption text-text-muted truncate">
                {currentStore?.category}
              </span>
            </div>
          </div>
          <span className="text-caption font-semibold text-brand px-2 py-1 rounded-md bg-brand-soft border border-brand-border/40 shrink-0">
            Đổi quán
          </span>
        </div>
      )}

      {/* Trigger Variant 3: Compact Icon text */}
      {triggerVariant === 'compact' && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            'inline-flex items-center gap-1 text-caption font-bold text-text hover:text-brand transition-colors cursor-pointer',
            className
          )}
        >
          <span>{currentStore?.name}</span>
          <svg className="w-3 h-3 fill-current text-text-muted" viewBox="0 0 16 16">
            <path d="M4.5 6l3.5 4 3.5-4z" />
          </svg>
        </button>
      )}

      {/* BottomSheet for Store Selection */}
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Chọn cửa hàng mô phỏng"
        description="Dữ liệu kinh doanh và đề xuất AI sẽ cập nhật theo cửa hàng được chọn"
      >
        <div className="flex flex-col gap-3 py-2">
          {stores.map((store) => {
            const isSelected = store.id === selectedId;

            return (
              <div
                key={store.id}
                onClick={() => handleSelect(store)}
                className={cn(
                  'p-3.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3',
                  isSelected
                    ? 'bg-brand-soft border-brand-border shadow-xs'
                    : 'bg-surface border-border hover:bg-bg'
                )}
              >
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'text-body font-bold truncate',
                        isSelected ? 'text-brand' : 'text-text'
                      )}
                    >
                      {store.name}
                    </span>
                    {store.badge && (
                      <span className="text-caption font-bold px-1.5 py-0.5 rounded-sm bg-accent text-white shrink-0">
                        {store.badge}
                      </span>
                    )}
                  </div>

                  {store.category && (
                    <span className="text-caption text-text-muted mt-0.5 truncate">
                      {store.category}
                    </span>
                  )}

                  {store.address && (
                    <span className="text-caption text-text-subtle mt-0.5 truncate">
                      📍 {store.address}
                    </span>
                  )}
                </div>

                {/* Selected Indicator */}
                <div className="shrink-0">
                  {isSelected ? (
                    <div className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center shadow-xs">
                      <svg
                        className="w-3.5 h-3.5 fill-none stroke-current"
                        viewBox="0 0 24 24"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-border" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </BottomSheet>
    </>
  );
}
