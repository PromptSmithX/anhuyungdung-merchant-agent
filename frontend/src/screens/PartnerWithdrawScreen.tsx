import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, Landmark, LogIn, LogOut, ShieldCheck, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { MobileFrame } from '@/patterns/MobileFrame';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { useFrameToast } from '@/patterns/useFrameToast';
import {
  PartnerHeader,
  INITIAL_WITHDRAW_BALANCES,
  QUICK_WITHDRAW_AMOUNTS,
  WITHDRAW_DESTINATION_BANK,
  WITHDRAW_SOURCES,
  WithdrawSourceCard,
  WithdrawToastBanner,
  MoniFloatingButton,
  chatHref,
  parseAmountDigits,
  parseWithdrawSourceParam,
  type WithdrawMode,
  type WithdrawSourceId,
} from '@/features/partner';

const DEFAULT_ARTIFACT_VERSION = 'snap-2026-11-30-v1';

/**
 * Màn Nạp/Rút Đối tác MoMo (`/doi-tac/rut-tien`).
 */
export function PartnerWithdrawScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, show: showFrameToast, host: frameToastHost } = useFrameToast();

  const sourceParam = searchParams.get('source');
  const [mode, setMode] = useState<WithdrawMode>('rut');
  const [selectedSource, setSelectedSource] = useState<WithdrawSourceId>(() =>
    parseWithdrawSourceParam(sourceParam)
  );
  const [balances, setBalances] = useState<Record<WithdrawSourceId, number>>(() => ({
    ...INITIAL_WITHDRAW_BALANCES,
  }));
  const [amount, setAmount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (sourceParam) {
      setSelectedSource(parseWithdrawSourceParam(sourceParam));
    }
  }, [sourceParam]);

  const isRut = mode === 'rut';
  const activeBalance = balances[selectedSource];
  const exceedsBalance = isRut && amount > activeBalance;
  const canSubmit = amount > 0 && !exceedsBalance;

  const sectionTitle = isRut ? 'Rút tiền từ' : 'Nạp tiền vào';
  const amountLabel = isRut ? 'Số tiền cần rút' : 'Số tiền cần nạp';
  const submitLabel = isRut ? 'Rút tiền' : 'Nạp tiền';
  const formattedInputValue = amount > 0 ? formatCurrency(amount) : '';

  const handleAmountChange = (raw: string) => {
    setAmount(parseAmountDigits(raw));
  };

  const handleClearAmount = () => {
    setAmount(0);
  };

  const handleWithdrawAll = () => {
    setAmount(activeBalance);
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    const formatted = formatCurrency(amount);
    const activeSourceMeta = WITHDRAW_SOURCES.find((s) => s.id === selectedSource);
    const sourceLabel = activeSourceMeta?.label ?? 'Ví MoMo';

    if (isRut) {
      setBalances((prev) => ({
        ...prev,
        [selectedSource]: prev[selectedSource] - amount,
      }));
      setToastMessage(
        `Đã rút thành công ${formatted} về ${WITHDRAW_DESTINATION_BANK.accountLabel}`
      );
    } else {
      setBalances((prev) => ({
        ...prev,
        [selectedSource]: prev[selectedSource] + amount,
      }));
      setToastMessage(`Đã nạp thành công ${formatted} vào ${sourceLabel}`);
    }

    setAmount(0);
  };

  return (
    <MobileFrame
      contentClassName="p-0 overflow-hidden -mt-11 z-0"
      overlay={frameToastHost}
    >
      <div className="relative flex-1 min-h-0 flex flex-col">
        <PartnerHeader
          mode="title"
          title="Nạp/Rút"
          gradient="pink"
          scrollContainerRef={scrollRef}
          onBack={() => navigate('/doi-tac/tong-quan')}
          onHome={() => navigate('/')}
          onSupport={() =>
            navigate(
              chatHref(
                { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
                undefined,
                'golden_hour'
              )
            )
          }
        />

        <div className="relative flex-1 min-h-0 flex flex-col">
          <div
            ref={scrollRef}
            data-scroll="true"
            className="flex-1 min-h-0 overflow-y-auto scrollbar-none bg-bg px-3 pt-2 pb-20 flex flex-col gap-3"
          >
          {toastMessage && (
            <WithdrawToastBanner
              message={toastMessage}
              onClose={() => setToastMessage(null)}
            />
          )}

          {/* Tab Switcher: Nạp tiền / Rút tiền */}
          <div
            role="tablist"
            aria-label="Chế độ Nạp hoặc Rút"
            className="grid grid-cols-2 bg-border/50 rounded-t-lg p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'nap'}
              onClick={() => setMode('nap')}
              className={cn(
                'py-2 rounded-md flex items-center justify-center gap-1.5 text-body font-semibold transition-colors cursor-pointer',
                mode === 'nap'
                  ? 'bg-surface shadow-card text-brand'
                  : 'text-text-muted hover:text-text'
              )}
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Nạp tiền</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'rut'}
              onClick={() => setMode('rut')}
              className={cn(
                'py-2 rounded-md flex items-center justify-center gap-1.5 text-body font-semibold transition-colors cursor-pointer',
                mode === 'rut'
                  ? 'bg-surface shadow-card text-brand'
                  : 'text-text-muted hover:text-text'
              )}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Rút tiền</span>
            </button>
          </div>

          {/* Card chính Nạp/Rút */}
          <article className="bg-surface rounded-lg p-4 shadow-card border border-border flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-title font-bold text-text">{sectionTitle}</h2>
              <button
                type="button"
                onClick={() => comingSoon('Biểu phí')}
                className="text-caption font-semibold text-brand cursor-pointer"
              >
                Biểu phí
              </button>
            </div>

            {/* Source Radio Cards */}
            <div role="radiogroup" aria-label={sectionTitle} className="grid grid-cols-1 gap-2">
              {WITHDRAW_SOURCES.map((src) => (
                <WithdrawSourceCard
                  key={src.id}
                  sourceId={src.id}
                  label={src.label}
                  balance={balances[src.id]}
                  selected={selectedSource === src.id}
                  onSelect={setSelectedSource}
                />
              ))}
            </div>

            {/* Amount Input */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="withdraw-amount"
                className="text-caption text-text-muted font-medium"
              >
                {amountLabel}
              </label>
              <div
                className={cn(
                  'rounded-md border bg-surface px-3 py-2 flex items-center justify-between gap-2 transition-colors',
                  exceedsBalance
                    ? 'border-danger'
                    : 'border-border focus-within:border-brand'
                )}
              >
                <input
                  id="withdraw-amount"
                  type="text"
                  inputMode="numeric"
                  placeholder="0đ"
                  value={formattedInputValue}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  className="w-full border-none outline-none p-0 text-heading font-bold text-text placeholder:text-text-subtle tabular bg-transparent"
                />
                {amount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAmount}
                    aria-label="Xóa số tiền"
                    className="w-6 h-6 rounded-full bg-border/60 text-text-muted hover:text-text flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              {exceedsBalance && (
                <p role="alert" className="text-caption text-danger font-medium">
                  Số tiền vượt quá số dư khả dụng.
                </p>
              )}
            </div>

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {QUICK_WITHDRAW_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className="px-3 py-1 rounded-full bg-bg border border-border text-caption font-semibold text-text tabular hover:border-brand/50 cursor-pointer"
                >
                  {formatCurrency(amt)}
                </button>
              ))}
              <button
                type="button"
                onClick={handleWithdrawAll}
                className="px-3 py-1 rounded-full bg-brand-soft border border-brand-border/40 text-caption font-semibold text-brand cursor-pointer"
              >
                Rút tất cả
              </button>
            </div>

            {/* Destination Bank Summary */}
            <div className="rounded-md bg-bg p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Landmark className="w-5 h-5 text-partner-link-blue shrink-0" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="text-caption text-text-muted">
                    {WITHDRAW_DESTINATION_BANK.label}
                  </span>
                  <span className="text-body font-semibold text-text tabular truncate">
                    {WITHDRAW_DESTINATION_BANK.accountLabel}
                  </span>
                </div>
              </div>
              <span className="text-caption font-semibold text-partner-teal shrink-0">
                {WITHDRAW_DESTINATION_BANK.feeLabel}
              </span>
            </div>
          </article>

          {/* Chuyển tiền ngân hàng promo */}
          <section className="bg-surface rounded-lg p-3 shadow-card border border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-md bg-partner-link-blue/10 text-partner-link-blue flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-body font-semibold text-text truncate">
                  Chuyển tiền ngân hàng
                </span>
                <span className="text-caption text-text-muted truncate">
                  Miễn phí chuyển tiền với Túi và Quỹ
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => comingSoon('Chuyển tiền ngân hàng')}
              className="px-3 py-1 rounded-full border border-brand text-brand text-caption font-semibold shrink-0 cursor-pointer"
            >
              Thử ngay
            </button>
          </section>

          {/* Security Trust Card */}
          <section className="bg-surface/80 rounded-lg p-3 border border-border/60 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <p className="text-caption text-text leading-snug">
                An toàn tài sản &amp; Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    showFrameToast('Bảo mật MoMo đạt chuẩn quốc tế PCI DSS')
                  }
                  className="inline-flex items-center gap-0.5 text-caption font-semibold text-brand cursor-pointer"
                >
                  <span>Tìm hiểu thêm</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-caption font-semibold text-partner-teal">PCI DSS</span>
              </div>
            </div>
          </section>

          <div className="flex justify-center py-2">
            <SimulatedDataBadge />
          </div>
          </div>

          <MoniFloatingButton
            to={chatHref({ source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION })}
            onNavigate={navigate}
          />
        </div>

        {/* Fixed Bottom Action CTA */}
        <div className="shrink-0 z-20 bg-surface border-t border-border px-4 py-3 pb-safe">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className={cn(
              'w-full py-3 rounded-full text-title font-semibold transition-colors',
              canSubmit
                ? 'bg-brand hover:bg-brand-strong text-brand-fg cursor-pointer'
                : 'bg-border text-text-muted cursor-not-allowed'
            )}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </MobileFrame>
  );
}

export default PartnerWithdrawScreen;
