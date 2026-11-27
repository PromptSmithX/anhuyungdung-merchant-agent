import { useState } from 'react';
import { PartnerHeader, type PartnerHeaderGradient } from './PartnerHeader';

const ALL_GRADIENTS: { id: PartnerHeaderGradient; label: string }[] = [
  { id: 'overview', label: 'Overview (Tổng quan)' },
  { id: 'blue', label: 'Blue (Sổ thu chi)' },
  { id: 'pink', label: 'Pink (Tài khoản)' },
  { id: 'orange', label: 'Orange (Vay Nhanh)' },
  { id: 'purple', label: 'Purple (Ví Trả Sau)' },
  { id: 'peach', label: 'Peach (Sinh lời)' },
  { id: 'none', label: 'None (Trong suốt)' },
];

export function PartnerHeaderGallery() {
  const [activeGradient, setActiveGradient] = useState<PartnerHeaderGradient>('overview');

  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile">
      <div>
        <h2 className="text-heading font-bold text-text">PartnerHeader Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Các biến thể gradient và 2 chế độ hiển thị (merchant / title)
        </p>
      </div>

      {/* Bộ chọn gradient */}
      <div className="flex flex-wrap gap-2">
        {ALL_GRADIENTS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGradient(g.id)}
            className={`px-2.5 py-1 text-caption rounded-full border transition-colors cursor-pointer ${
              activeGradient === g.id
                ? 'bg-brand text-white border-brand'
                : 'bg-surface text-text border-border hover:bg-bg'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* 1. Mode merchant */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. Mode: merchant (Tổng quan)</span>
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <PartnerHeader
            mode="merchant"
            gradient={activeGradient}
            merchant={{ name: 'NGUYỄN MINH THƯ', role: 'Chủ cửa hàng' }}
            statusBar={false}
          />
        </div>
      </div>

      {/* 2. Mode title */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. Mode: title (Sổ thu chi, Tài khoản)</span>
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <PartnerHeader
            mode="title"
            title="Sổ thu chi"
            gradient={activeGradient}
            statusBar={false}
          />
        </div>
      </div>

      {/* 3. Mode title có children (Tài chính) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">3. Mode: title + children (Hỗ trợ tài chính)</span>
        <div className="border border-border rounded-lg overflow-hidden bg-bg">
          <PartnerHeader
            mode="title"
            title="Hỗ trợ tài chính"
            gradient={activeGradient}
            statusBar={false}
          >
            <div className="px-4 pb-3">
              <p className="text-body font-bold text-text">Chủ cửa hàng NGUYỄN MINH THƯ</p>
              <p className="text-caption text-text-muted">đang có những đặc quyền sau:</p>
            </div>
          </PartnerHeader>
        </div>
      </div>
    </div>
  );
}

export default PartnerHeaderGallery;
