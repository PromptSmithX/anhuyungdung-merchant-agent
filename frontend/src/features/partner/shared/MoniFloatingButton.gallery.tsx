import { useState } from 'react';
import { useReducedMotion } from '@/ui/hooks/useMoniPointer';
import { MONI_EXPRESSIONS, MoniMascot } from '@/ui/icons';
import { MoniFloatingButton } from './MoniFloatingButton';

export function MoniFloatingButtonGallery() {
  const [lastNav, setLastNav] = useState<string>('Chưa bấm');
  const [showReducedNote, setShowReducedNote] = useState(false);
  const systemReduced = useReducedMotion();

  return (
    <div className="w-full max-w-mobile mx-auto p-4 flex flex-col gap-5 bg-bg">
      <div className="p-3 bg-surface rounded-xl border border-border text-caption flex flex-col gap-1">
        <div>
          <span className="font-bold text-text">Điều hướng gần nhất: </span>
          <span className="text-brand font-medium">{lastNav}</span>
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-text-muted">
            Reduced motion hệ thống: <strong>{systemReduced ? 'BẬT' : 'TẮT'}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowReducedNote((prev) => !prev)}
            className="px-2.5 py-1 rounded-full bg-bg border border-border text-caption font-medium text-text cursor-pointer"
          >
            {showReducedNote ? 'Ẩn ghi chú' : 'Xem quy tắc reduced-motion'}
          </button>
        </div>
        {showReducedNote && (
          <p className="text-text-muted pt-1 leading-snug">
            Khi bật <code>prefers-reduced-motion: reduce</code>, nút nổi tắt hiệu ứng bob, tắt chớp mắt,
            tắt chuyển tiếp tooltip và giữ nguyên hướng nhìn phía trước.
          </p>
        )}
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          1. Nút nổi Moni (bong bóng hiện mặc định, xuống tối đa 2 dòng khi dài)
        </h4>
        <div className="relative h-48 rounded-xl border border-border bg-surface overflow-hidden flex flex-col justify-between">
          <div className="p-4 text-caption text-text-muted">
            Di chuột trong khung để xem Moni xoay thân 360° theo con trỏ và chớp mắt tự nhiên.
          </div>
          <div className="h-12 border-t border-border bg-bg flex items-center justify-around text-micro text-text-muted shrink-0">
            <span>Tổng quan</span>
            <span>Sổ thu chi</span>
            <span>Tài chính</span>
            <span>Cộng đồng</span>
            <span>Tài khoản</span>
          </div>
          <MoniFloatingButton
            to="/chat?topic=account_guide"
            tooltip="Hướng dẫn quản lý cửa hàng, phân quyền và liên kết tài khoản"
            onNavigate={(to) => setLastNav(to)}
            className="bottom-14"
          />
        </div>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          2. 7 biểu cảm &amp; kích thước avatar
        </h4>
        <div className="p-3 bg-surface rounded-xl border border-border flex flex-wrap items-center gap-3">
          {MONI_EXPRESSIONS.map((expr) => (
            <div key={expr} className="flex flex-col items-center gap-1">
              <MoniMascot size={40} expression={expr} track />
              <span className="text-micro text-text-muted">{expr}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MoniFloatingButtonGallery;
