import { useState } from 'react';
import { WithdrawSourceCard } from './WithdrawSourceCard';
import { WithdrawToastBanner } from './WithdrawToastBanner';
import { INITIAL_WITHDRAW_BALANCES, WITHDRAW_SOURCES, type WithdrawSourceId } from './data';

export function PartnerWithdrawGallery() {
  const [selected, setSelected] = useState<WithdrawSourceId>('vi-momo');
  const [showToast, setShowToast] = useState(true);

  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">Partner Withdraw (Nạp/Rút) Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Thẻ chọn nguồn tiền và thông báo kết quả giao dịch Nạp/Rút Đối tác
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. WithdrawSourceCard</span>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Nguồn tiền">
          {WITHDRAW_SOURCES.map((src) => (
            <WithdrawSourceCard
              key={src.id}
              sourceId={src.id}
              label={src.label}
              balance={INITIAL_WITHDRAW_BALANCES[src.id]}
              selected={selected === src.id}
              onSelect={setSelected}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. WithdrawToastBanner</span>
        {showToast ? (
          <WithdrawToastBanner
            message="Đã rút thành công 1.000.000đ về Vietcombank •••• 4829"
            onClose={() => setShowToast(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setShowToast(true)}
            className="self-start px-3 py-1.5 rounded-full border border-brand text-brand text-caption font-semibold cursor-pointer"
          >
            Hiện lại thông báo
          </button>
        )}
      </div>
    </div>
  );
}

export default PartnerWithdrawGallery;
