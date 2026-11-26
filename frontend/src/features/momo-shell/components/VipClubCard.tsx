import { cn } from '@/lib/utils';
import { Switch } from '@/ui/Switch';
import { IconVipCrown } from '@/ui/icons';

export interface VipClubCardProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('absolute fill-white', className)} aria-hidden="true">
      <path d="M12 0 C12.8 7 17 11.2 24 12 C17 12.8 12.8 17 12 24 C11.2 17 7 12.8 0 12 C7 11.2 11.2 7 12 0Z" />
    </svg>
  );
}

/**
 * VipClubCard (nhan_tien/4): thẻ vàng kim "Kích hoạt để gia nhập VIP Club" + Switch gạt
 * "Nhận tiền tự động về Túi Thần Tài".
 */
export function VipClubCard({ checked, onCheckedChange, className }: VipClubCardProps) {
  return (
    <div
      className={cn(
        'relative w-full min-h-21.5 rounded-lg bg-card-gold border border-white/70 flex items-start gap-3 px-2 pt-2 pb-3 overflow-hidden select-none',
        className
      )}
    >
      <span className="absolute inset-0 bg-linear-to-r from-transparent via-white/40 to-transparent" aria-hidden="true" />
      <Sparkle className="w-4 h-4 right-12 top-2.5 opacity-80" />
      <Sparkle className="w-3 h-3 right-2 top-1 opacity-70" />
      <Sparkle className="w-3 h-3 left-0.5 top-12 opacity-80" />
      <Sparkle className="w-5 h-5 left-3 bottom-0 opacity-90" />

      <span className="shrink-0 w-6 h-6 mt-0.5 rounded-sm bg-surface flex items-center justify-center">
        <IconVipCrown size={20} />
      </span>

      <div className="min-w-0 flex-1 pr-14">
        <h3 className="text-title font-bold text-text leading-6">Kích hoạt để gia nhập VIP Club</h3>
        <p className="mt-0.5 text-label text-text leading-5">
          Bật Nhận tiền tự động về Túi Thần Tài giúp sinh lời đến 4%/năm trên tiền nhàn rỗi
        </p>
      </div>

      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label="Nhận tiền tự động về Túi Thần Tài"
        className="absolute right-3 top-5.5 w-9.5 h-6 border-0"
      />
    </div>
  );
}

export default VipClubCard;
