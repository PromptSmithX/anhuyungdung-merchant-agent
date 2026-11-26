import { useState } from 'react';
import { BottomSheet } from '@/patterns/BottomSheet';
import { StickyBottomAction } from '@/patterns/StickyBottomAction';
import { AmountChips } from '@/ui/AmountChips';
import { DISCOUNT_OPTIONS } from '../meta';
import { usePromoSimulation } from '../hooks/usePromoSimulation';
import { PromoSimCard } from './PromoSimCard';

export interface EditDiscountBodyProps {
  storeId: string;
  /** % giảm hiện tại */
  value: number;
  onSave: (discountPct: number) => void;
}

/** Nội dung sheet "Sửa % giảm": chọn 5/10/15/20% rồi xem mô phỏng từ fixture tương ứng. */
export function EditDiscountBody({ storeId, value, onSave }: EditDiscountBodyProps) {
  const [pending, setPending] = useState(value);
  const sim = usePromoSimulation(storeId, pending);

  return (
    <div className="flex flex-col">
      <div className="p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-body text-text-muted">Chọn mức giảm cho đợt ưu đãi</p>
          <AmountChips
            amounts={[...DISCOUNT_OPTIONS]}
            value={pending}
            onChange={setPending}
            currencySuffix="%"
            className="grid-cols-4"
          />
        </div>

        <PromoSimCard
          compact
          data={sim.data}
          loading={sim.isLoading}
          error={sim.isError ? (sim.error as Error) : null}
          onRetry={() => void sim.refetch()}
        />
      </div>

      <StickyBottomAction
        label={`Lưu mức giảm ${pending}%`}
        disabled={!sim.data}
        onClick={() => onSave(pending)}
        className="sticky"
      />
    </div>
  );
}

export interface EditDiscountSheetProps extends EditDiscountBodyProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditDiscountSheet({ open, onOpenChange, onSave, ...rest }: EditDiscountSheetProps) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Sửa % giảm" contentClassName="p-0">
      <EditDiscountBody
        {...rest}
        onSave={(pct) => {
          onSave(pct);
          onOpenChange(false);
        }}
      />
    </BottomSheet>
  );
}
