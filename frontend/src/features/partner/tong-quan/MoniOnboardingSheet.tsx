import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessageSquare, RefreshCw, TrendingUp, Users, X } from 'lucide-react';
import type { CustomerAttention, GoldenHour } from '@/contracts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useFrameContainer } from '@/patterns';
import { IconMoniSparkle } from '@/ui/icons';

const TOTAL_SLIDES = 3;
const SWIPE_THRESHOLD_PX = 48;

function formatCohortMillion(amount: number | null): string {
  if (amount === null) return '—';
  if (amount >= 1_000_000) {
    return `${formatNumber(Math.round(amount / 1_000_000))} triệu đồng`;
  }
  return formatCurrency(amount);
}

export interface MoniOnboardingSheetProps {
  open: boolean;
  goldenHour: GoldenHour | null;
  customers: CustomerAttention | null;
  initialSlide?: number;
  portal?: boolean;
  onClose: (completedViaCta: boolean) => void;
}

export function MoniOnboardingSheet({
  open,
  goldenHour,
  customers,
  initialSlide = 0,
  portal = true,
  onClose,
}: MoniOnboardingSheetProps) {
  const frameContainer = useFrameContainer();
  const [slide, setSlide] = useState(initialSlide);
  const touchStartXRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setSlide(Math.max(0, Math.min(TOTAL_SLIDES - 1, initialSlide)));
    }
    wasOpenRef.current = open;
  }, [open, initialSlide]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const goToSlide = (idx: number) => {
    setSlide(Math.max(0, Math.min(TOTAL_SLIDES - 1, idx)));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (startX === null || endX === undefined) return;
    const dx = endX - startX;
    if (dx < -SWIPE_THRESHOLD_PX && slide < TOTAL_SLIDES - 1) {
      goToSlide(slide + 1);
    } else if (dx > SWIPE_THRESHOLD_PX && slide > 0) {
      goToSlide(slide - 1);
    }
  };

  const handlePrimaryCta = () => {
    if (slide < TOTAL_SLIDES - 1) {
      goToSlide(slide + 1);
    } else {
      onClose(true);
    }
  };

  const goldenBuckets = goldenHour?.buckets ?? [];
  const goldenMaxVal = Math.max(...goldenBuckets.map((b) => b.paymentValue), 0);

  const customerCoveragePct =
    customers && customers.identificationCoverage !== null
      ? Math.max(0, Math.min(100, customers.identificationCoverage * 100))
      : null;

  const content = (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      {/* Lớp phủ mờ */}
      <div
        data-testid="onboarding-scrim"
        aria-hidden="true"
        onClick={() => onClose(false)}
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200 motion-reduce:transition-none"
      />

      {/* Bottom Sheet 3-USP */}
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Khám phá Moni AI"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 w-full max-h-sheet rounded-t-3xl bg-gradient-to-b from-surface via-surface to-brand-soft shadow-sheet border-t border-border flex flex-col select-none transition-transform duration-300 motion-reduce:transition-none"
      >
        {/* Tay nắm kéo */}
        <div className="w-10 h-1 rounded-full bg-border mx-auto mt-2.5 shrink-0" aria-hidden="true" />

        {/* Hàng đầu: Khám phá Moni AI + Nút đóng ✕ */}
        <div className="shrink-0 flex items-center justify-between px-5 pt-2 pb-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand via-partner-purple to-link text-brand-fg flex items-center justify-center shadow-xs shrink-0">
              <IconMoniSparkle size={14} />
            </div>
            <span className="text-caption font-semibold text-brand">Khám phá Moni AI</span>
          </div>

          <button
            type="button"
            onClick={() => onClose(false)}
            aria-label="Đóng giới thiệu"
            className="w-8 h-8 rounded-full bg-bg border border-border text-text-muted hover:text-text flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Carousel 3 slide */}
        <div className="flex-1 overflow-hidden">
          <div
            data-testid="onboarding-track"
            className="h-full flex transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{
              width: '300%',
              transform: `translateX(-${(slide * 100) / TOTAL_SLIDES}%)`,
            }}
          >
            {/* SLIDE 1: Khung giờ vàng hôm nay */}
            <div className="w-1/3 shrink-0 px-5 py-3 flex flex-col justify-center gap-4">
              <article
                data-testid="onboarding-slide-golden-hour"
                className="bg-surface rounded-2xl p-4 border border-brand/30 shadow-card flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand via-partner-purple to-link text-brand-fg ring-4 ring-brand-soft flex items-center justify-center shrink-0">
                      <IconMoniSparkle size={18} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-body font-bold text-text leading-snug">
                        Khung giờ vàng hôm nay!
                      </span>
                      <span className="text-caption text-text-muted tabular">
                        {goldenHour
                          ? `Khung giờ ${goldenHour.label}`
                          : 'Moni theo dõi khung giờ kinh doanh mỗi ngày'}
                      </span>
                    </div>
                  </div>

                  {goldenHour && goldenHour.growthRate !== null && (
                    <span
                      data-testid="golden-hour-growth-badge"
                      className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-brand-soft text-brand text-body font-bold tabular shrink-0"
                    >
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatPercent(goldenHour.growthRate * 100, true)}</span>
                    </span>
                  )}
                </div>

                {goldenHour && goldenBuckets.length > 0 ? (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div
                      className="grid gap-2 items-end h-20 px-1 border-b border-border pb-1"
                      style={{
                        gridTemplateColumns: `repeat(${goldenBuckets.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {goldenBuckets.map((bucket) => {
                        const heightPct =
                          goldenMaxVal > 0
                            ? Math.max(18, Math.round((bucket.paymentValue / goldenMaxVal) * 100))
                            : 18;
                        return (
                          <div
                            key={`${bucket.hourStart}-${bucket.hourEndExclusive}`}
                            className="h-full flex items-end justify-center"
                          >
                            <div
                              data-testid={`golden-hour-bar-${bucket.label}`}
                              data-highlighted={bucket.highlight ? 'true' : undefined}
                              className={cn(
                                'w-full rounded-t-xs relative transition-all motion-reduce:transition-none',
                                bucket.highlight ? 'bg-brand' : 'bg-link/30'
                              )}
                              style={{ height: `${heightPct}%` }}
                            >
                              {bucket.highlight && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-brand ring-2 ring-surface"
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div
                      className="grid gap-2 text-center text-caption tabular"
                      style={{
                        gridTemplateColumns: `repeat(${goldenBuckets.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {goldenBuckets.map((bucket) => (
                        <span
                          key={`label-${bucket.hourStart}`}
                          className={cn(
                            bucket.highlight ? 'font-semibold text-brand' : 'text-text-muted'
                          )}
                        >
                          {bucket.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    data-testid="golden-hour-neutral-bars"
                    className="grid grid-cols-5 gap-2 items-end h-14 px-1 border-b border-border pb-1"
                    aria-hidden="true"
                  >
                    <div className="bg-border/60 rounded-t-xs h-5" />
                    <div className="bg-brand/30 rounded-t-xs h-10" />
                    <div className="bg-border/60 rounded-t-xs h-7" />
                    <div className="bg-border/60 rounded-t-xs h-6" />
                    <div className="bg-border/60 rounded-t-xs h-8" />
                  </div>
                )}
              </article>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-heading font-bold text-text text-pretty leading-snug">
                  Nắm bắt cơ hội, không bỏ lỡ biến động
                </h2>
                <p className="text-body text-text-muted text-pretty leading-relaxed">
                  Moni chủ động phân tích giao dịch mỗi ngày, giúp anh/chị nhận biết những khung giờ
                  kinh doanh hiệu quả và những thời điểm cần quan tâm.
                </p>
              </div>
            </div>

            {/* SLIDE 2: Tiềm năng từ khách quen */}
            <div className="w-1/3 shrink-0 px-5 py-3 flex flex-col justify-center gap-4">
              <article
                data-testid="onboarding-slide-customers"
                className="bg-surface rounded-2xl p-4 border border-border shadow-card flex flex-col gap-3"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-link/10 text-link flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-body font-bold text-text">Tiềm năng từ khách quen</span>
                </div>

                {customers ? (
                  <>
                    <div
                      data-testid="onboarding-customers-numbers"
                      className="grid grid-cols-2 gap-3 rounded-xl bg-bg border border-border p-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-heading font-bold text-text tabular leading-tight">
                          {formatNumber(customers.atRiskCount)}
                        </span>
                        <span className="text-caption text-text-muted leading-snug">
                          Khách cần quan tâm
                        </span>
                      </div>

                      <div className="flex flex-col gap-0.5 border-l border-border pl-3">
                        <span className="text-title font-bold text-brand tabular leading-tight">
                          {formatCohortMillion(customers.cohortPaymentValue)}
                        </span>
                        <span className="text-caption text-text-muted leading-snug">
                          Tổng giá trị từng thanh toán
                        </span>
                      </div>
                    </div>

                    {customerCoveragePct !== null && (
                      <div className="flex flex-col gap-1">
                        <div className="w-full h-1.5 rounded-full bg-border overflow-hidden">
                          <div
                            className="h-full bg-link rounded-full"
                            style={{ width: `${customerCoveragePct}%` }}
                          />
                        </div>
                        <span className="text-caption text-text-muted tabular">
                          {`${formatPercent(customerCoveragePct)} giao dịch có định danh · ${formatNumber(customers.windowDays)} ngày`}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-caption text-text-muted leading-relaxed">
                    Moni giúp anh/chị theo dõi thói quen giao dịch của nhóm khách quen quay lại cửa
                    hàng.
                  </p>
                )}

                <div className="inline-flex items-center gap-1.5 bg-brand-soft rounded-full px-3 py-1.5 w-fit">
                  <IconMoniSparkle size={14} className="text-brand shrink-0" />
                  <span className="text-caption font-semibold text-brand">
                    Cùng khám phá cơ hội thu hút khách quay lại!
                  </span>
                </div>
              </article>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-heading font-bold text-text text-pretty leading-snug">
                  Hiểu khách quen, mở thêm cơ hội kinh doanh
                </h2>
                <p className="text-body text-text-muted text-pretty leading-relaxed">
                  Khám phá thói quen và giá trị giao dịch của nhóm khách quen. Cùng Moni tìm ra
                  những phương án phù hợp để khuyến khích khách quay lại cửa hàng.
                </p>
              </div>
            </div>

            {/* SLIDE 3: Mô phỏng ưu đãi (Minh hoạ) */}
            <div className="w-1/3 shrink-0 px-5 py-3 flex flex-col justify-center gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex justify-end">
                  <span className="px-2 py-0.5 rounded-full bg-bg border border-border text-micro font-semibold text-text-muted">
                    Minh hoạ
                  </span>
                </div>

                <article className="bg-surface rounded-xl px-3.5 py-2.5 border border-border shadow-xs flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-body font-semibold text-text">Mô phỏng ưu đãi 10%</span>
                    <span className="text-caption text-text-muted tabular">
                      Biên lãi giả định: 50%
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-partner-teal/10 text-partner-teal text-body font-bold tabular shrink-0">
                    +40.000đ
                  </span>
                </article>

                <div className="flex justify-end">
                  <div className="inline-flex items-center gap-1.5 bg-brand-soft border border-brand/25 rounded-full px-3 py-1">
                    <MessageSquare className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
                    <span className="text-caption font-medium text-text tabular">
                      &quot;Giá vốn của chị khoảng 70%.&quot;
                    </span>
                  </div>
                </div>

                <article className="bg-surface rounded-xl px-3.5 py-2.5 border border-brand/35 shadow-xs flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
                      <span className="text-body font-semibold text-text">
                        Đã cập nhật khuyến nghị
                      </span>
                    </div>
                    <span className="text-caption text-text-muted tabular">
                      Biên lãi được bổ sung: 30%
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-danger/10 text-danger text-body font-bold tabular shrink-0">
                    −40.000đ
                  </span>
                </article>

                <p className="text-caption text-text-muted text-center">
                  Điều chỉnh phương án trước khi triển khai.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-heading font-bold text-text text-pretty leading-snug">
                  Thử phương án trước, tự tin quyết định sau
                </h2>
                <p className="text-body text-text-muted text-pretty leading-relaxed">
                  Cùng Moni mô phỏng phương án kinh doanh, cân nhắc chi phí và lợi ích, đồng thời
                  cập nhật khuyến nghị khi anh/chị bổ sung thông tin thực tế.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer: Dots + CTA */}
        <div className="shrink-0 px-5 pt-2 pb-6 flex flex-col gap-3">
          <div
            className="flex items-center justify-center gap-1.5"
            aria-label="Tiến trình giới thiệu"
          >
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Bước ${idx + 1}`}
                aria-pressed={slide === idx}
                onClick={() => goToSlide(idx)}
                className={cn(
                  'h-2 rounded-full transition-all duration-200 cursor-pointer motion-reduce:transition-none',
                  slide === idx ? 'w-6 bg-brand' : 'w-2 bg-border'
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handlePrimaryCta}
            className="w-full py-3 rounded-full bg-brand text-brand-fg text-body font-semibold flex items-center justify-center shadow-card cursor-pointer hover:opacity-95 transition-opacity active:scale-99"
          >
            {slide === TOTAL_SLIDES - 1 ? 'Khám phá Moni ngay' : 'Tiếp tục'}
          </button>
        </div>
      </section>
    </div>
  );

  if (portal && frameContainer) {
    return createPortal(content, frameContainer);
  }
  return content;
}

export default MoniOnboardingSheet;
