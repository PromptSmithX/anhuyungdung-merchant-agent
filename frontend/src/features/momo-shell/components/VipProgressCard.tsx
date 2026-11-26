import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { ProgressBar } from '@/ui/ProgressBar';
import { IconMilestoneGift } from '@/ui/icons';
import { VIP_MILESTONES } from '../receiveMoney';

export interface VipProgressCardProps {
  /** Số tiền đã nhận vào Túi Thần Tài (đồng) */
  received?: number;
  /** Số tiền còn thiếu để lên hạng kế tiếp (đồng) */
  remaining?: number;
  className?: string;
}

/** VipProgressCard (nhan_tien/4): "Nhận tiền vào Túi Thần Tài" + thanh mốc 0 / 1tr / 7tr / 10tr. */
export function VipProgressCard({ received = 0, remaining = 1_000_000, className }: VipProgressCardProps) {
  // Vị trí hiển thị theo ảnh gốc: quy đổi số tiền -> % thanh (nội suy giữa các mốc `pct`)
  const pct = (() => {
    for (let i = VIP_MILESTONES.length - 1; i >= 0; i--) {
      const m = VIP_MILESTONES[i];
      if (received >= m.value) {
        const next = VIP_MILESTONES[i + 1];
        if (!next) return m.pct;
        return m.pct + ((received - m.value) / (next.value - m.value)) * (next.pct - m.pct);
      }
    }
    return 0;
  })();

  return (
    <div
      className={cn(
        'w-full rounded-lg bg-surface border-2 border-brand/25 px-2.5 pt-3 pb-3.5 select-none',
        className
      )}
    >
      <h3 className="text-title font-medium text-text leading-6">Nhận tiền vào Túi Thần Tài</h3>

      <ProgressBar
        variant="milestone"
        value={pct}
        max={100}
        formatValue={() => formatCurrency(received)}
        bubbleAlign="start"
        trackClassName="h-3 bg-bg"
        labelClassName="top-4.5 text-body"
        bubbleClassName="px-1 py-0 rounded-sm text-body leading-5"
        className="pt-8 pb-11"
        milestones={VIP_MILESTONES.map((m) => ({
          value: m.pct,
          label: m.label,
          icon: <IconMilestoneGift size={24} variant={m.tone} />,
        }))}
      />

      <p className="text-search text-text leading-5">
        Nhận thêm <b className="font-bold">{formatCurrency(remaining)}</b> để lên hạng
      </p>
    </div>
  );
}

export default VipProgressCard;
