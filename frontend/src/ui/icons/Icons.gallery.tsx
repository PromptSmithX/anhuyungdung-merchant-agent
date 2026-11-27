import { useState } from 'react';
import { Icons } from './index';

interface IconEntry {
  name: string;
  Component: React.ComponentType<{ size?: number; className?: string; title?: string }>;
  appSize: number;
}

const ALL_ICONS: IconEntry[] = [
  { name: 'IconSearchSparkle', Component: Icons.SearchSparkle, appSize: 24 },
  { name: 'IconBell', Component: Icons.Bell, appSize: 24 },
  { name: 'IconChatDots', Component: Icons.ChatDots, appSize: 24 },
  { name: 'IconWalletTopup', Component: Icons.WalletTopup, appSize: 24 },
  { name: 'IconReceiveMoney', Component: Icons.ReceiveMoney, appSize: 24 },
  { name: 'IconQrScan', Component: Icons.QrScan, appSize: 24 },
  { name: 'IconUtilityWallet', Component: Icons.UtilityWallet, appSize: 24 },
  { name: 'IconEye', Component: Icons.Eye, appSize: 20 },
  { name: 'IconEyeOff', Component: Icons.EyeOff, appSize: 20 },
  { name: 'IconMomoLogo', Component: Icons.MomoLogo, appSize: 32 },
  { name: 'IconVoucherTicket', Component: Icons.VoucherTicket, appSize: 32 },
  { name: 'IconGoldPouch', Component: Icons.GoldPouch, appSize: 36 },
  { name: 'IconFinancialShield', Component: Icons.FinancialShield, appSize: 24 },
  { name: 'IconTransferMoney', Component: Icons.TransferMoney, appSize: 40 },
  { name: 'IconBankBuilding', Component: Icons.BankBuilding, appSize: 40 },
  { name: 'IconReceiptBill', Component: Icons.ReceiptBill, appSize: 40 },
  { name: 'IconPhoneTopup', Component: Icons.PhoneTopup, appSize: 40 },
  { name: 'IconSimCard', Component: Icons.SimCard, appSize: 40 },
  { name: 'IconCommunity', Component: Icons.Community, appSize: 40 },
  { name: 'IconHouseLoan', Component: Icons.HouseLoan, appSize: 40 },
  { name: 'IconPopcorn', Component: Icons.Popcorn, appSize: 40 },
  { name: 'IconSuitcase', Component: Icons.Suitcase, appSize: 40 },
  { name: 'IconGridMore', Component: Icons.GridMore, appSize: 40 },
  { name: 'IconTabMomo', Component: Icons.TabMomo, appSize: 24 },
  { name: 'IconTabDiscount', Component: Icons.TabDiscount, appSize: 24 },
  { name: 'IconTabQrFloating', Component: Icons.TabQrFloating, appSize: 40 },
  { name: 'IconTabHistory', Component: Icons.TabHistory, appSize: 24 },
  { name: 'IconTabProfile', Component: Icons.TabProfile, appSize: 24 },
  { name: 'IconHeadsetSupport', Component: Icons.HeadsetSupport, appSize: 22 },
  { name: 'IconHeaderHome', Component: Icons.HeaderHome, appSize: 22 },
  { name: 'IconArrowBack', Component: Icons.ArrowBack, appSize: 24 },
  { name: 'IconShieldSecurity', Component: Icons.ShieldSecurity, appSize: 36 },
  { name: 'IconPciDss', Component: Icons.PciDss, appSize: 28 },
  { name: 'IconSslGlobalSign', Component: Icons.SslGlobalSign, appSize: 28 },
  { name: 'IconCopy', Component: Icons.Copy, appSize: 20 },
  { name: 'IconVietQrLogo', Component: Icons.VietQrLogo, appSize: 28 },
  { name: 'IconNapasLogo', Component: Icons.NapasLogo, appSize: 28 },
  { name: 'IconQrDownload', Component: Icons.QrDownload, appSize: 24 },
  { name: 'IconQrSettings', Component: Icons.QrSettings, appSize: 24 },
  { name: 'IconQrShare', Component: Icons.QrShare, appSize: 24 },
  { name: 'IconCoinMomo', Component: Icons.CoinMomo, appSize: 24 },
  { name: 'IconVoucherBulb', Component: Icons.VoucherBulb, appSize: 28 },
  { name: 'IconVoucherBill', Component: Icons.VoucherBill, appSize: 28 },
  { name: 'IconEmptyBox', Component: Icons.EmptyBox, appSize: 64 },
  { name: 'IconVipHexagon', Component: Icons.VipHexagon, appSize: 36 },
  { name: 'IconMilestoneGift', Component: Icons.MilestoneGift, appSize: 24 },
  { name: 'IconVipCrown', Component: Icons.VipCrown, appSize: 32 },
  { name: 'IconTabSubHome', Component: Icons.TabSubHome, appSize: 24 },
  { name: 'IconTabSubHistory', Component: Icons.TabSubHistory, appSize: 24 },
  { name: 'IconTabSubCrown', Component: Icons.TabSubCrown, appSize: 24 },
  { name: 'IconKeypadDelete', Component: Icons.KeypadDelete, appSize: 24 },
  { name: 'IconPaylater', Component: Icons.Paylater, appSize: 36 },
  { name: 'IconChecklistBank', Component: Icons.ChecklistBank, appSize: 32 },
  { name: 'IconChecklistLink', Component: Icons.ChecklistLink, appSize: 32 },
  { name: 'IconChecklistTopup', Component: Icons.ChecklistTopup, appSize: 32 },
  { name: 'IconChecklistExplore', Component: Icons.ChecklistExplore, appSize: 32 },
  { name: 'IconMomoBusiness', Component: Icons.MomoBusiness, appSize: 40 },
  { name: 'IconPartnerTabOverview', Component: Icons.PartnerTabOverview, appSize: 24 },
  { name: 'IconPartnerTabLedger', Component: Icons.PartnerTabLedger, appSize: 24 },
  { name: 'IconPartnerTabFinance', Component: Icons.PartnerTabFinance, appSize: 24 },
  { name: 'IconPartnerTabCommunity', Component: Icons.PartnerTabCommunity, appSize: 24 },
  { name: 'IconPartnerTabAccount', Component: Icons.PartnerTabAccount, appSize: 24 },
];

export function IconsGallery() {
  const [bgMode, setBgMode] = useState<'white' | 'home' | 'sub'>('white');

  const bgStyle =
    bgMode === 'home'
      ? { background: 'var(--header-home, linear-gradient(180deg, #E1F49A 0%, #E7F0C1 75%, #F2F1F7 100%))' }
      : bgMode === 'sub'
        ? { background: 'var(--header-sub, linear-gradient(180deg, #FCCDE1 0%, #F8DEEB 50%, #F2F1F7 100%))' }
        : { backgroundColor: '#FFFFFF' };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-heading font-bold text-text">Bộ Icon SVG MoMo ({ALL_ICONS.length} icons)</h2>
          <p className="text-caption text-text-muted mt-1">
            Hiển thị ở 2 kích thước (App size &amp; 64px) trên các nền giao diện chuẩn
          </p>
        </div>

        {/* Nút chọn nền */}
        <div className="flex items-center gap-2">
          <span className="text-caption font-medium text-text-muted">Nền:</span>
          <button
            type="button"
            onClick={() => setBgMode('white')}
            className={`px-3 py-1.5 text-caption font-medium rounded-md border transition-colors cursor-pointer ${
              bgMode === 'white' ? 'bg-surface border-brand text-brand shadow-sm' : 'border-border text-text hover:bg-bg'
            }`}
          >
            Nền trắng
          </button>
          <button
            type="button"
            onClick={() => setBgMode('home')}
            className={`px-3 py-1.5 text-caption font-medium rounded-md border transition-colors cursor-pointer ${
              bgMode === 'home' ? 'bg-surface border-brand text-brand shadow-sm' : 'border-border text-text hover:bg-bg'
            }`}
          >
            Header Home (Lime)
          </button>
          <button
            type="button"
            onClick={() => setBgMode('sub')}
            className={`px-3 py-1.5 text-caption font-medium rounded-md border transition-colors cursor-pointer ${
              bgMode === 'sub' ? 'bg-surface border-brand text-brand shadow-sm' : 'border-border text-text hover:bg-bg'
            }`}
          >
            Header Sub (Hồng)
          </button>
        </div>
      </div>

      {/* Lưới Icon */}
      <div
        style={bgStyle}
        className="p-6 rounded-xl border border-border shadow-card transition-all grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
      >
        {ALL_ICONS.map(({ name, Component, appSize }) => (
          <div
            key={name}
            className="flex flex-col items-center justify-between p-3 rounded-lg bg-white/70 backdrop-blur-xs border border-border/60 shadow-xs hover:shadow-md transition-shadow"
          >
            {/* Vùng hiển thị 2 kích thước */}
            <div className="flex items-center justify-around w-full py-3 gap-2">
              {/* App Size */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-text-muted mb-1">{appSize}px</span>
                <div className="flex items-center justify-center h-16 w-16">
                  <Component size={appSize} className="text-text" />
                </div>
              </div>

              {/* 64px Size */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-text-muted mb-1">64px</span>
                <div className="flex items-center justify-center h-16 w-16">
                  <Component size={64} className="text-text" />
                </div>
              </div>
            </div>

            {/* Tên icon */}
            <span className="text-caption font-semibold text-text text-center mt-2 break-all line-clamp-1" title={name}>
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default IconsGallery;
