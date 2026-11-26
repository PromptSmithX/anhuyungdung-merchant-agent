import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/patterns/AppHeader';
import { useFrameToast } from '@/patterns';
import { HorizontalCarousel } from '@/patterns/HorizontalCarousel';
import { Badge } from '@/ui/Badge';
import { IconCoinMomo } from '@/ui/icons';
import {
  AmountSheet,
  BankAccountCard,
  QR_THEMES,
  RECEIVE_PROFILE,
  RECEIVE_VOUCHERS,
  ReceiveQrCard,
  ReceiveUtilities,
  ReceiveVideoCard,
  RewardSticker,
  QrThemeSelector,
  VoucherCard,
} from '@/features/momo-shell';
import { ReceiveMoneyLayout } from './ReceiveMoneyLayout';

const STICKER_HIDE_SCROLL = 600;

function ChevronCircle() {
  return (
    <span
      className="w-4.5 h-4.5 rounded-full bg-border/70 text-text flex items-center justify-center text-body font-bold leading-none"
      aria-hidden="true"
    >
      ›
    </span>
  );
}

/** /nhan-tien/home (nhan_tien/0..2): trang chủ miniapp Nhận tiền. */
export function ReceiveMoneyHomeScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { show: toast, comingSoon, host: toastHost } = useFrameToast();

  const [showAccount, setShowAccount] = useState(false);
  const [theme, setTheme] = useState('default');
  const [amount, setAmount] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(true);

  // Sticker chỉ hiện ở phần đầu trang (ảnh gốc nhan_tien/2 không còn sticker khi đã cuộn sâu)
  const [stickerInView, setStickerInView] = useState(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setStickerInView(el.scrollTop < STICKER_HIDE_SCROLL);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopy = useCallback(() => {
    try {
      void navigator.clipboard?.writeText(RECEIVE_PROFILE.phone);
    } catch {
      /* môi trường không hỗ trợ clipboard: bỏ qua */
    }
    toast('Đã sao chép');
  }, [toast]);

  return (
    <ReceiveMoneyLayout
      activePath="/nhan-tien/home"
      frameOverlay={toastHost}
      scrollRef={scrollRef}
      overlay={
        <>
          {stickerOpen && stickerInView && (
            <RewardSticker
              className="right-2.75 bottom-8"
              onClick={() => comingSoon('Săn thưởng 1 triệu Xu')}
              onClose={() => setStickerOpen(false)}
            />
          )}
          <AmountSheet
            open={sheetOpen}
            initialAmount={amount}
            onClose={() => setSheetOpen(false)}
            onConfirm={(v) => {
              setAmount(v);
              setSheetOpen(false);
              toast('Đã thêm số tiền vào mã QR');
            }}
          />

        </>
      }
    >
      <AppHeader
        variant="sub"
        title="Nhận tiền"
        statusBar
        collapseOnScroll
        scrollContainerRef={scrollRef}
        className="pt-15 pb-2.75 shrink-0"
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      />
      <div className="h-3 bg-brand-surface shrink-0" aria-hidden="true" />

      {/* 1. Nhận tiền từ ngân hàng qua số MoMo */}
      <section className="bg-surface rounded-t-lg pb-3 shrink-0">
        <button
          type="button"
          onClick={() => comingSoon('Nhận tiền từ ngân hàng')}
          className="w-full h-12 px-3 flex items-center gap-2 cursor-pointer text-left"
        >
          <h2 className="text-title font-medium text-text">Nhận tiền từ ngân hàng qua số MoMo</h2>
          <Badge variant="accent" className="h-4 px-1.5 text-pill">Mới</Badge>
          <span className="ml-auto text-text text-heading leading-none" aria-hidden="true">›</span>
        </button>
        <div className="px-3">
          <BankAccountCard
            bankName={RECEIVE_PROFILE.bankName}
            accountNumber={RECEIVE_PROFILE.phone}
            ownerName={RECEIVE_PROFILE.fullName}
            onCopy={handleCopy}
          />
        </div>
      </section>

      {/* 2. Nhận tiền qua mã QR */}
      <section className="mt-3 bg-surface rounded-t-lg pb-3 shrink-0">
        <h2 className="h-12 px-3 flex items-center text-title font-medium text-text">
          Nhận tiền qua mã QR
        </h2>
        <div className="px-3">
          <ReceiveQrCard
            ownerName={RECEIVE_PROFILE.fullName}
            maskedAccount={RECEIVE_PROFILE.maskedAccount}
            fullAccount={RECEIVE_PROFILE.phone}
            initials={RECEIVE_PROFILE.initials}
            amount={amount}
            showAccount={showAccount}
            onToggleAccount={() => setShowAccount((v) => !v)}
            onAddAmount={() => setSheetOpen(true)}
            onClearAmount={() => setAmount(0)}
            onDownload={() => comingSoon('Tải xuống')}
            onCustomize={() => comingSoon('Tuỳ chỉnh')}
            onShare={() => comingSoon('Chia sẻ')}
          />
        </div>
        <QrThemeSelector
          className="mt-3"
          themes={QR_THEMES}
          activeId={theme}
          onSelect={setTheme}
          onShowAll={() => comingSoon('Tất cả chủ đề')}
        />
      </section>

      {/* 3. Đủ xu đổi liền */}
      <section className="pt-1 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => comingSoon('Đổi xu')}
          className="px-3 h-7 flex items-center gap-2 cursor-pointer"
        >
          <h2 className="text-subheading font-bold text-text">Đủ xu đổi liền</h2>
          <ChevronCircle />
        </button>
        <p className="px-3 mt-1 h-5 flex items-center gap-1.5 text-search text-text-muted">
          Bạn có <b className="font-bold text-accent">0</b>
          <IconCoinMomo size={18} />
        </p>
        <HorizontalCarousel className="mt-2" contentClassName="px-3 pr-3 gap-2.5" ariaLabel="Voucher đổi xu">
          {RECEIVE_VOUCHERS.map((v) => (
            <VoucherCard key={v.id} voucher={v} onClick={() => comingSoon('Đổi xu')} />
          ))}
        </HorizontalCarousel>
      </section>

      {/* 4. Dành riêng cho bạn */}
      <section className="pt-5 px-3 pb-3 shrink-0">
        <h2 className="h-7 flex items-center text-subheading font-bold text-text">Dành riêng cho bạn</h2>
        <ReceiveVideoCard
          className="mt-1.5"
          title="Về chung một nhà"
          subtitle="Góp Quỹ chung nha!"
          ctaLabel="Tạo Quỹ ngay"
          onCta={() => comingSoon('Quỹ nhóm')}
        />
      </section>

      {/* 5. Tiện ích khác */}
      <section className="bg-surface px-3 pt-1 pb-28 shrink-0">
        <h2 className="leading-6 text-title font-medium text-text">Tiện ích khác</h2>
        <ReceiveUtilities className="mt-0.5" onSelect={(_id, label) => comingSoon(label)} />
      </section>
    </ReceiveMoneyLayout>
  );
}

export default ReceiveMoneyHomeScreen;
