import { useState } from 'react';
import { AppHeader } from './AppHeader';
import { ActionCapsule } from './ActionCapsule';

export function AppHeaderGallery() {
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-subheading font-bold text-text mb-1">AppHeader & ActionCapsule</h3>
        <p className="text-caption text-text-muted">
          Các biến thể header của ứng dụng: home (xanh lime + vân sóng), sub (hồng loang + ActionCapsule), plain (trắng khi cuộn), splash (nút riêng).
        </p>
      </div>

      {/* ActionCapsule standalone */}
      <div className="p-4 bg-surface rounded-lg border border-border shadow-xs flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">ActionCapsule (65 × 28 pt):</span>
        <div className="flex items-center gap-4">
          <ActionCapsule
            onSupportClick={() => alert('Support clicked')}
            onHomeClick={() => alert('Home clicked')}
          />
        </div>
      </div>

      {/* 1. Variant Home */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. Variant: home</span>
        <div className="border border-border rounded-lg overflow-hidden max-w-mobile shadow-card">
          <AppHeader
            variant="home"
            searchPlaceholder="MoMo mới - Trợ thủ Tài chính"
            searchValue={searchValue}
            onSearchChange={(e) => setSearchValue(e.target.value)}
            bellBadge={3}
            onBellClick={() => alert('Bell clicked')}
            onChatClick={() => alert('Chat clicked')}
          >
            {/* Slot TopActions simulation */}
            <div className="grid grid-cols-4 gap-2 pt-1 pb-1 text-center">
              {['Nạp/Rút', 'Nhận tiền', 'Quét QR', 'Ví tiện ích'].map((act, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-md bg-surface border border-brand-border/60 shadow-xs flex items-center justify-center text-brand font-bold text-caption">
                    #{i + 1}
                  </div>
                  <span className="text-caption font-semibold text-text">{act}</span>
                </div>
              ))}
            </div>
          </AppHeader>
        </div>
      </div>

      {/* 2. Variant Sub */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. Variant: sub (màn con)</span>
        <div className="border border-border rounded-lg overflow-hidden max-w-mobile shadow-card">
          <AppHeader
            variant="sub"
            title="Nhận tiền"
            onBack={() => alert('Back')}
            onSupport={() => alert('Support')}
            onHome={() => alert('Home')}
          />
        </div>
      </div>

      {/* 3. Variant Plain */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">3. Variant: plain (nền trắng khi cuộn)</span>
        <div className="border border-border rounded-lg overflow-hidden max-w-mobile shadow-card">
          <AppHeader
            variant="plain"
            title="Lịch sử giao dịch"
            onBack={() => alert('Back')}
          />
        </div>
      </div>

      {/* 4. Variant Splash */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">4. Variant: splash (màn chờ miniapp)</span>
        <div className="border border-border rounded-lg overflow-hidden max-w-mobile shadow-card bg-bg-brand-tint">
          <AppHeader
            variant="splash"
            onBack={() => alert('Back')}
            onHome={() => alert('Home')}
          />
        </div>
      </div>
    </div>
  );
}

export default AppHeaderGallery;
