import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { useWalletStore } from '../walletStore';
import {
  IconMomoLogo,
  IconPaylater,
  IconGoldPouch,
  IconFinancialShield,
  IconEye,
  IconEyeOff,
} from '@/ui/icons';

export interface WalletStripProps {
  onActionClick?: (section: string) => void;
  className?: string;
}

/**
 * WalletStrip: Thẻ tóm tắt ví tài chính trên trang chủ theo ảnh screenshot MoMo gốc (home_1)
 * Bố cục:
 * - Cột 1 (trái): Icon mắt gạch to (toggle ẩn/hiện số dư)
 * - Cột 2: "Ví MoMo" + logo MoMo nhỏ ĐỨNG SAU chữ, dòng dưới "********" đầy đủ không bị cắt
 * - Cột 3: "Ví Trả Sau" + icon nhỏ sau chữ, dòng dưới "Dự phòng 3Tr" (màu hồng) đầy đủ
 * - Cột 4: "Túi Thần Tài" + icon nhỏ sau chữ, dòng dưới "Mở Túi ngay" (màu cam) đầy đủ
 * - Vạch dọc mảnh giữa các cột
 * - Hàng dưới: "Trung Tâm Tài Chính của bạn ›" nền xanh rất nhạt bo góc, icon bàn tay-đồng xu xanh
 */
export function WalletStrip({ onActionClick, className }: WalletStripProps) {
  const [showBalance, setShowBalance] = useState(false);
  const balance = useWalletStore((s) => s.balance);

  return (
    <section
      aria-label="Tóm tắt tài chính"
      className={cn(
        'w-full bg-surface rounded-lg shadow-card border border-border/80 p-3 select-none transition-shadow hover:shadow-md',
        className
      )}
    >
      {/* 4 cột: Mắt ẩn + 3 ví tài chính */}
      <div className="flex items-center divide-x divide-border/60 pb-2.5">
        {/* Cột 1: Icon mắt gạch to */}
        <button
          type="button"
          aria-label={showBalance ? 'Ẩn số dư' : 'Hiện số dư'}
          onClick={() => setShowBalance(!showBalance)}
          className="pr-2 pl-0.5 text-text-subtle hover:text-text cursor-pointer flex items-center justify-center shrink-0 transition-colors"
        >
          {showBalance ? <IconEye size={22} /> : <IconEyeOff size={22} />}
        </button>

        {/* Cột 2: Ví MoMo */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onActionClick?.('momo_wallet')}
          onKeyDown={(e) => e.key === 'Enter' && onActionClick?.('momo_wallet')}
          className="flex-1 px-1.5 text-left cursor-pointer group outline-none min-w-0"
        >
          <div className="flex items-center gap-1">
            <span className="text-caption text-text-muted whitespace-nowrap">Ví MoMo</span>
            <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center">
              <IconMomoLogo size={12} className="text-brand" />
            </span>
          </div>

          <div className="mt-1 text-body font-bold text-text tabular leading-tight whitespace-nowrap">
            {showBalance ? formatCurrency(balance) : '********'}
          </div>
        </div>

        {/* Cột 3: Ví Trả Sau */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onActionClick?.('paylater')}
          onKeyDown={(e) => e.key === 'Enter' && onActionClick?.('paylater')}
          className="flex-1 px-1.5 text-left cursor-pointer group outline-none min-w-0"
        >
          <div className="flex items-center gap-1">
            <span className="text-caption text-text-muted whitespace-nowrap">Ví Trả Sau</span>
            <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center">
              <IconPaylater size={12} className="text-brand" />
            </span>
          </div>

          <div className="mt-1 text-body font-bold text-brand leading-tight whitespace-nowrap">
            Dự phòng 3Tr
          </div>
        </div>

        {/* Cột 4: Túi Thần Tài */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onActionClick?.('gold_pouch')}
          onKeyDown={(e) => e.key === 'Enter' && onActionClick?.('gold_pouch')}
          className="flex-1 px-1.5 text-left cursor-pointer group outline-none min-w-0"
        >
          <div className="flex items-center gap-1">
            <span className="text-caption text-text-muted whitespace-nowrap">Túi Thần Tài</span>
            <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center">
              <IconGoldPouch size={12} className="text-accent" />
            </span>
          </div>

          <div className="mt-1 text-body font-bold text-accent leading-tight whitespace-nowrap">
            Mở Túi ngay
          </div>
        </div>
      </div>

      {/* Hàng phụ: Trung Tâm Tài Chính */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onActionClick?.('finance_center')}
        onKeyDown={(e) => e.key === 'Enter' && onActionClick?.('finance_center')}
        className="w-full bg-link/10 rounded-md px-3 py-1.5 flex items-center justify-between cursor-pointer hover:bg-link/15 transition-colors outline-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <IconFinancialShield size={16} className="text-link shrink-0" />
          <span className="text-caption font-semibold text-link truncate">
            Trung Tâm Tài Chính của bạn
          </span>
        </div>
        <span className="text-link text-caption font-bold ml-1 shrink-0" aria-hidden="true">
          ›
        </span>
      </div>
    </section>
  );
}

export default WalletStrip;
