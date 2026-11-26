import { useState } from 'react';
import type React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LogIn, LogOut } from 'lucide-react';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { StickyBottomAction } from '@/patterns/StickyBottomAction';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/ui/Tabs';
import { TextField } from '@/ui/TextField';
import { AmountChips } from '@/ui/AmountChips';
import { NumericKeypad } from '@/ui/NumericKeypad';
import { Button } from '@/ui/Button';
import { Toast, ToastProvider, ToastViewport, ToastTitle } from '@/ui/Toast';
import { formatCurrency } from '@/lib/format';
import {
  AccountSelectCard,
  ConfirmSheet,
  SecurityNotice,
  TransferPromoCarousel,
  useWalletStore,
} from '@/features/momo-shell';

type Mode = 'topup' | 'withdraw';
type SheetState = 'closed' | 'confirm' | 'success';

/** Gradient hồng đỉnh màn (token --header-sub) chỉ phủ 200px đầu, phần còn lại là nền bg. */
const TOP_GRADIENT: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(180deg, transparent 65%, var(--color-bg) 100%), var(--header-sub)',
  backgroundSize: '100% 200px',
  backgroundRepeat: 'no-repeat',
};

const QUICK_AMOUNTS = [50000, 100000, 200000];
const MAX_DIGITS = 9;

const COPY: Record<Mode, { section: string; field: string; action: string; done: string }> = {
  topup: {
    section: 'Nạp tiền vào',
    field: 'Số tiền cần nạp',
    action: 'Nạp tiền',
    done: 'Nạp tiền thành công',
  },
  withdraw: {
    section: 'Rút tiền từ',
    field: 'Số tiền cần rút',
    action: 'Rút tiền',
    done: 'Rút tiền thành công',
  },
};

export function NapRutScreen() {
  const navigate = useNavigate();
  const balance = useWalletStore((s) => s.balance);
  const topUp = useWalletStore((s) => s.topUp);
  const withdraw = useWalletStore((s) => s.withdraw);

  const [mode, setMode] = useState<Mode>('topup');
  const [digits, setDigits] = useState('');
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [sheet, setSheet] = useState<SheetState>('closed');
  const [toast, setToast] = useState<string | null>(null);

  const amount = Number(digits) || 0;
  const copy = COPY[mode];
  const insufficient = mode === 'withdraw' && amount > balance;
  const canSubmit = amount > 0 && !insufficient;

  const changeMode = (next: string) => {
    setMode(next as Mode);
    setDigits('');
  };

  const pressKey = (ch: string) => {
    if (!/^\d$/.test(ch)) return;
    setDigits((d) => (d === '' && ch === '0' ? '' : (d + ch).slice(0, MAX_DIGITS)));
  };

  const openConfirm = () => {
    if (!canSubmit) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setKeypadOpen(false);
    setSheet('confirm');
  };

  const confirm = () => {
    const ok = mode === 'topup' ? (topUp(amount), true) : withdraw(amount);
    if (ok) {
      setSheet('success');
    } else {
      setSheet('closed');
      setToast('Số dư không đủ');
    }
  };

  const closeSheet = () => {
    if (sheet === 'success') setDigits('');
    setSheet('closed');
  };

  const showToast = (msg: string) => setToast(msg);

  const submitButton = (
    <Button
      variant="primary"
      size="lg"
      disabled={!canSubmit}
      onClick={openConfirm}
      className="w-full font-semibold text-subheading disabled:text-text-subtle/50"
    >
      {copy.action}
    </Button>
  );

  return (
    <ToastProvider swipeDirection="up">
      <MobileFrame
        className="bg-bg"
        contentClassName="p-0 flex flex-col"
        style={TOP_GRADIENT}
      >
        <div className="relative flex-1 min-h-0 flex flex-col">
          <AppHeader
            variant="sub"
            title="Nạp/Rút"
            className="bg-transparent pt-4"
            onBack={() => navigate(-1)}
            onHome={() => navigate('/')}
            onSupport={() => showToast('Hỗ trợ: Sắp ra mắt')}
          />

          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none px-3 pt-2.5 pb-4 flex flex-col gap-3">
            <Tabs variant="folder" value={mode} onValueChange={changeMode}>
              <TabsList className="rounded-t-lg">
                <TabsTrigger
                  value="topup"
                  position="left"
                  icon={<LogIn size={18} />}
                  className={mode !== 'topup' ? 'pb-2' : undefined}
                >
                  Nạp tiền
                </TabsTrigger>
                <TabsTrigger
                  value="withdraw"
                  position="right"
                  className={mode !== 'withdraw' ? 'pb-2' : undefined}
                  icon={<LogOut size={18} className="-scale-x-100" />}
                >
                  Rút tiền
                </TabsTrigger>
              </TabsList>

              {(['topup', 'withdraw'] as const).map((m) => (
                <TabsContent
                  key={m}
                  value={m}
                  className="p-3 pt-0 pb-2 border-0 shadow-none rounded-t-none rounded-b-lg"
                >
                  <div className="flex items-center justify-between h-6">
                    <h2 className="text-subheading font-semibold text-text">{COPY[m].section}</h2>
                    {m === 'withdraw' && (
                      <button
                        type="button"
                        onClick={() => showToast('Biểu phí: Sắp ra mắt')}
                        className="text-title font-semibold text-brand cursor-pointer"
                      >
                        Biểu phí
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col gap-4">
                    <AccountSelectCard balance={balance} />
                    <div
                      onFocusCapture={() => setKeypadOpen(true)}
                      onBlurCapture={() => setKeypadOpen(false)}
                    >
                      <TextField
                        label={COPY[m].field}
                        variant="money"
                        floatLabel
                        value={m === mode ? digits : ''}
                        onChangeValue={(v) => setDigits(v.slice(0, MAX_DIGITS))}
                        inputMode="none"
                        error={m === 'withdraw' && insufficient ? 'Số dư không đủ' : undefined}
                      />
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {mode === 'withdraw' && (
              <TransferPromoCarousel className="mb-2.5" onSlideClick={() => showToast('Chuyển tiền ngân hàng: Sắp ra mắt')} />
            )}

            <SecurityNotice
              variant="large"
              onLearnMore={() => showToast('Bảo mật MoMo đạt chuẩn quốc tế PCI DSS & SSL GlobalSign')}
            />
          </div>

          {/* Đáy: giữ focus ô nhập khi chạm chip/bàn phím */}
          <div onMouseDown={(e) => e.preventDefault()} className="shrink-0">
            {keypadOpen ? (
              <>
                <StickyBottomAction className="pb-2.5 border-t-0">
                  {submitButton}
                  <AmountChips
                    amounts={QUICK_AMOUNTS}
                    value={amount}
                    onChange={(a) => setDigits(String(a))}
                    className="gap-1"
                    chipClassName="h-7.5 min-h-7.5 text-title font-bold"
                  />
                </StickyBottomAction>
                <NumericKeypad
                  onKeyPress={pressKey}
                  onDelete={() => setDigits((d) => d.slice(0, -1))}
                  variant="ios"
                  keyClassName="h-12.25"
                  className="pb-20 gap-y-1.75"
                />
              </>
            ) : (
              <StickyBottomAction className="pb-7">{submitButton}</StickyBottomAction>
            )}
          </div>

          <ConfirmSheet
            open={sheet !== 'closed'}
            title={sheet === 'success' ? copy.done : `Xác nhận ${copy.action.toLowerCase()}`}
            onClose={closeSheet}
            footer={
              sheet === 'success' ? (
                <Button size="lg" onClick={closeSheet} className="w-full font-bold">
                  Xong
                </Button>
              ) : (
                <Button size="lg" onClick={confirm} className="w-full font-bold">
                  Xác nhận
                </Button>
              )
            }
          >
            {sheet === 'success' ? (
              <div className="flex flex-col items-center gap-1.5 py-2 text-center">
                <CheckCircle2 className="w-12 h-12 text-success" aria-hidden="true" />
                <div className="text-heading font-bold text-text">{formatCurrency(amount)}</div>
                <div className="text-body text-text-muted">
                  Giao dịch mô phỏng. Số dư Ví MoMo: {formatCurrency(balance)}
                </div>
              </div>
            ) : (
              <dl className="flex flex-col gap-2.5 text-body">
                <div className="flex justify-between">
                  <dt className="text-text-muted">Nguồn tiền</dt>
                  <dd className="font-semibold text-text">Ví MoMo</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-muted">Số tiền</dt>
                  <dd className="font-semibold text-text">{formatCurrency(amount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-muted">Phí giao dịch</dt>
                  <dd className="font-semibold text-text">Miễn phí</dd>
                </div>
              </dl>
            )}
          </ConfirmSheet>
        </div>
      </MobileFrame>

      {toast && (
        <Toast open onOpenChange={(o) => !o && setToast(null)} variant="brand" duration={2500}>
          <ToastTitle>{toast}</ToastTitle>
        </Toast>
      )}
      <ToastViewport />
    </ToastProvider>
  );
}

export default NapRutScreen;
