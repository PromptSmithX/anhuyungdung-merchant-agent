import { useState } from 'react';
import { Icons, MONI_EXPRESSIONS, MoniMascot } from './index';
import { useReducedMotion } from '@/ui/hooks/useMoniPointer';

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
  const [simulateReduced, setSimulateReduced] = useState(false);
  const systemReduced = useReducedMotion();
  const isReducedPreview = systemReduced || simulateReduced;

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

      {/* Linh vật Moni (MoniMascot): 7 biểu cảm, kích thước, floating & reduced-motion */}
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h3 className="text-heading font-bold text-text">Linh vật Moni (MoniMascot)</h3>
            <p className="text-caption text-text-muted mt-0.5">
              7 biểu cảm, các kích thước avatar (ẩn accent khi &lt; 32px), biến thể floating và hỗ trợ giảm chuyển động.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={simulateReduced}
            onClick={() => setSimulateReduced((prev) => !prev)}
            className={`px-3 py-1.5 rounded-full text-caption font-semibold border cursor-pointer transition-colors ${
              isReducedPreview
                ? 'bg-brand-soft border-brand text-brand'
                : 'bg-bg border-border text-text-muted hover:text-text'
            }`}
          >
            {isReducedPreview ? 'Giảm chuyển động: BẬT' : 'Giảm chuyển động: TẮT'}
          </button>
        </div>

        <div className="rounded-lg bg-bg border border-border px-3 py-2 text-caption text-text-muted">
          <strong>Trạng thái prefers-reduced-motion:</strong>{' '}
          {systemReduced
            ? 'Hệ thống đang bật prefers-reduced-motion: reduce (tắt chớp mắt, lơ lửng, xoay biểu cảm và theo dõi con trỏ).'
            : isReducedPreview
              ? 'Đang xem trước chế độ tĩnh: không chớp mắt, không lơ lửng, không tự đổi biểu cảm.'
              : 'Đang bật chuyển động bình thường: chớp mắt, lơ lửng (floating), theo dõi con trỏ bằng 1 rAF loop dùng chung.'}
        </div>

        <div>
          <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
            7 biểu cảm (56px, track con trỏ)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {MONI_EXPRESSIONS.map((expr) => (
              <div
                key={expr}
                className="flex flex-col items-center gap-2 p-3 rounded-lg bg-bg border border-border"
              >
                <MoniMascot
                  expression={expr}
                  size={56}
                  track={!isReducedPreview}
                  className={isReducedPreview ? 'motion-reduce:animate-none' : undefined}
                />
                <span className="text-caption font-semibold text-text">{expr}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-bg border border-border flex flex-col gap-2">
            <h4 className="text-caption font-bold text-text-muted uppercase">
              Kích thước Avatar (24 → 56px)
            </h4>
            <div className="flex flex-wrap items-end gap-4 pt-1">
              {[24, 28, 32, 36, 40, 56].map((sz) => (
                <div key={sz} className="flex flex-col items-center gap-1">
                  <MoniMascot size={sz} expression="happy" track={!isReducedPreview} />
                  <span className="text-micro text-text-muted tabular">{sz}px</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-bg border border-border flex flex-col gap-2">
            <h4 className="text-caption font-bold text-text-muted uppercase">
              Biến thể Floating &amp; Cycle
            </h4>
            <div className="flex items-center gap-6 pt-1">
              <div className="flex flex-col items-center gap-1">
                <MoniMascot
                  size={56}
                  variant={isReducedPreview ? 'avatar' : 'floating'}
                  expression="happy"
                  track={!isReducedPreview}
                />
                <span className="text-micro text-text-muted">floating (56px)</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <MoniMascot
                  size={40}
                  expression="happy"
                  cycle={!isReducedPreview}
                  track={!isReducedPreview}
                />
                <span className="text-micro text-text-muted">cycle (3s)</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default IconsGallery;
