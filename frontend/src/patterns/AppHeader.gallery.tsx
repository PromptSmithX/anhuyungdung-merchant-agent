import { useState } from 'react';
import { AppHeader } from './AppHeader';
import { ActionCapsule } from './ActionCapsule';
import { IconWalletTopup, IconReceiveMoney, IconQrScan, IconUtilityWallet } from '@/ui/icons';

const TOP_ACTIONS = [
  { label: 'Nạp/Rút', icon: <IconWalletTopup size={24} /> },
  { label: 'Nhận tiền', icon: <IconReceiveMoney size={24} /> },
  { label: 'QR Thanh toán', icon: <IconQrScan size={24} /> },
  { label: 'Ví tiện ích', icon: <IconUtilityWallet size={24} /> },
];

/** Mô phỏng TopActions của màn home (tile trắng 40pt bo 14, nhãn 14pt medium 1 dòng). */
function TopActionsDemo() {
  return (
    <div className="grid grid-cols-4">
      {TOP_ACTIONS.map((a) => (
        <button key={a.label} type="button" className="flex flex-col items-center gap-2.5 cursor-pointer">
          <span className="w-10 h-10 rounded-tile bg-surface flex items-center justify-center text-brand shadow-xs">
            {a.icon}
          </span>
          <span className="text-body font-medium text-text whitespace-nowrap leading-5">{a.label}</span>
        </button>
      ))}
    </div>
  );
}

export function AppHeaderGallery() {
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="flex flex-col gap-4 w-full max-w-mobile">
      <span className="px-3 pt-3 text-caption font-semibold text-text">ActionCapsule (65 x 28pt)</span>
      <div className="px-3">
        <ActionCapsule className="bg-header-action/10" />
      </div>

      <span className="px-3 text-caption font-semibold text-text">1. home</span>
      <div id="gal-header-home">
        <AppHeader
          variant="home"
          statusBar
          bellBadge={1}
          searchValue={searchValue}
          onSearchChange={(e) => setSearchValue(e.target.value)}
        >
          <TopActionsDemo />
        </AppHeader>
      </div>

      <span className="px-3 text-caption font-semibold text-text">2. sub (có back)</span>
      <div id="gal-header-sub">
        <AppHeader variant="sub" statusBar title="Nạp/Rút" onBack={() => undefined} />
      </div>

      <span className="px-3 text-caption font-semibold text-text">2b. sub (không back, tab gốc)</span>
      <div id="gal-header-sub-noback">
        <AppHeader variant="sub" statusBar showBack={false} title="Lịch sử nhận tiền" />
      </div>

      <span className="px-3 text-caption font-semibold text-text">3. plain (nền trắng khi cuộn)</span>
      <div id="gal-header-plain">
        <AppHeader variant="plain" statusBar title="Nhận tiền" onBack={() => undefined} />
      </div>

      <span className="px-3 text-caption font-semibold text-text">4. splash</span>
      <div id="gal-header-splash" className="bg-bg-brand-tint">
        <AppHeader variant="splash" statusBar title="Nhận tiền" onBack={() => undefined} onHome={() => undefined} />
      </div>
    </div>
  );
}

export default AppHeaderGallery;
