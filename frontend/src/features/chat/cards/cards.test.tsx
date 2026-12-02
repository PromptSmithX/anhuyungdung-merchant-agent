import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import {
  ChatTurnSchema,
  LedgerInsightResponseSchema,
  LedgerResponseSchema,
  type ChatTurn,
  type PromoResultDTO,
  type UiCard,
} from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import insightFixture from '@/data/mock/fixtures/merchant-api/ledger-insight-2026-11-23.json';
import ledgerTodayFixture from '@/data/mock/fixtures/merchant-api/ledger-today.json';
import {
  AtRiskSummaryCard,
  HeatmapCard,
  KpiCard,
  KpiSeriesCard,
  MessageList,
  PromoScenarioCard,
  SameWeekdayCard,
  UiCardSlot,
  dedupeUiCards,
  type AtRiskSummaryUiCard,
  type HeatmapUiCard,
  type KpiSeriesUiCard,
  type KpiUiCard,
  type SameWeekdayUiCard,
} from '../index';

afterEach(() => {
  cleanup();
});

const turn1 = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);
const turn2 = ChatTurnSchema.parse(chatTurnsFixture.turns[1].turn);
const turn3 = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);
const turnHeatmap = ChatTurnSchema.parse(chatTurnsFixture.turns[3].turn);
const turnCustomers = ChatTurnSchema.parse(chatTurnsFixture.turns[4].turn);
const turnRetention = ChatTurnSchema.parse(
  chatTurnsFixture.turns[chatTurnsFixture.turns.length - 1].turn
);
const sameWeekdayData = LedgerInsightResponseSchema.parse(insightFixture).data!.sameWeekday!;
const customersData = LedgerResponseSchema.parse(ledgerTodayFixture).data!.customers!;

describe('P0 & v2 UiCard renderers', () => {
  it('KpiCard renders compact VND, transaction count, avg and comparison; hides comparison when null', () => {
    const kpiCard = turn1.uiCards[0] as KpiUiCard;
    const { rerender } = render(<KpiCard card={kpiCard} />);

    expect(screen.getByText('Tiền khách trả qua MoMo')).toBeInTheDocument();
    expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    expect(screen.getByText('Số lần khách trả tiền')).toBeInTheDocument();
    expect(screen.getByText('66')).toBeInTheDocument();
    expect(screen.getByText('133.227đ/lần trả')).toBeInTheDocument();
    expect(screen.getByText(/6,9% so với Thứ Hai trước/)).toBeInTheDocument();

    rerender(
      <KpiCard
        card={{
          ...kpiCard,
          totals: { paymentValue: 500000, transactionCount: 5, averagePaymentValue: null },
          comparison: null,
        }}
      />
    );
    expect(screen.getByText('500.000đ')).toBeInTheDocument();
    expect(screen.getByText('Chưa tính được tiền trung bình mỗi lần')).toBeInTheDocument();
    expect(screen.queryByText(/so với/)).toBeNull();
  });

  it('KpiCard supports loading, empty, and error states', () => {
    const { rerender } = render(<KpiCard loading />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();

    rerender(<KpiCard card={null} />);
    expect(screen.getByText('Chưa có số liệu KPI')).toBeInTheDocument();

    rerender(<KpiCard error="Lỗi KPI" />);
    expect(screen.getByText('Lỗi KPI')).toBeInTheDocument();
  });

  it('KpiSeriesCard renders bars with highlights, interactive selection, and truncated note', () => {
    const seriesCard = turn2.uiCards[0] as KpiSeriesUiCard;
    render(<KpiSeriesCard card={{ ...seriesCard, truncated: true }} />);

    expect(screen.getByText('9h')).toBeInTheDocument();
    expect(screen.getByText('18h')).toBeInTheDocument();
    expect(screen.getByText(/đã được gộp hoặc rút gọn/)).toBeInTheDocument();

    const topBtn = screen.getByRole('button', { name: /09h–12h:/ });
    fireEvent.click(topBtn);
    expect(screen.getByText(/09h–12h: 78\.300\.000đ/)).toBeInTheDocument();
  });

  it('SameWeekdayCard renders 9 points and dashed Trung vị line (never trung bình)', () => {
    const card: SameWeekdayUiCard = {
      kind: 'same_weekday',
      evidenceId: 'sw-1',
      title: 'So sánh Thứ Hai 23/11',
      data: sameWeekdayData,
    };
    render(<SameWeekdayCard card={card} />);

    expect(screen.getByText(/Trung vị ·/)).toBeInTheDocument();
    expect(screen.queryByText(/trung bình/i)).toBeNull();
    expect(screen.getByText('23/11')).toBeInTheDocument();
    expect(screen.getByText('8.222.000đ')).toBeInTheDocument();
  });

  it('AtRiskSummaryCard renders legacy card without profile cleanly', () => {
    const card: AtRiskSummaryUiCard = {
      kind: 'at_risk_summary',
      evidenceId: 'risk-1',
      title: 'Khách hàng cần quan tâm',
      atRiskCount: customersData.atRiskCount,
      eligibleCount: customersData.eligibleCount,
      identificationCoverage: customersData.identificationCoverage,
      referencePaymentValue: customersData.referencePaymentValue,
      aliases: ['Khách #A01', 'Khách #B02'],
    };
    render(<AtRiskSummaryCard card={card} />);

    expect(screen.getByText('48 / 444')).toBeInTheDocument();
    expect(screen.getByText('67,3%')).toBeInTheDocument();
    expect(screen.getByText('Khách #A01')).toBeInTheDocument();
    expect(screen.getByText(/Người thanh toán chưa chắc là người mua/)).toBeInTheDocument();
    expect(screen.queryByText('Khung giờ khách thường giao dịch')).toBeNull();
  });

  it('AtRiskSummaryCard renders v2 profile blocks and hides null/empty blocks', () => {
    const v2Card = turnCustomers.uiCards[0] as AtRiskSummaryUiCard;
    const { rerender } = render(<AtRiskSummaryCard card={v2Card} />);

    expect(screen.getByText('180 ngày')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('24.120.000đ')).toBeInTheDocument();
    expect(screen.getByText('98.500đ')).toBeInTheDocument();
    expect(screen.getByText('12 ngày')).toBeInTheDocument();
    expect(screen.getByText('Khung giờ khách thường giao dịch')).toBeInTheDocument();
    expect(screen.getByText('Khách thường thanh toán bao nhiêu?')).toBeInTheDocument();
    expect(screen.getByText('Thời gian chưa ghi nhận giao dịch')).toBeInTheDocument();
    expect(screen.getByText('21 khách')).toBeInTheDocument();
    expect(screen.getByText('67,3% giao dịch có định danh · Cửa sổ 180 ngày')).toBeInTheDocument();

    // Hide null/empty blocks when profile fields are empty or null
    rerender(
      <AtRiskSummaryCard
        card={{
          ...v2Card,
          cohortPaymentValue: null,
          profile: {
            averagePaymentValue: null,
            typicalCycleDays: null,
            hourShare: [],
            valueBands: [],
            recencyBands: [],
          },
        }}
      />
    );
    expect(screen.queryByText('Tổng giá trị từng thanh toán')).toBeNull();
    expect(screen.queryByText('Trung bình mỗi giao dịch')).toBeNull();
    expect(screen.queryByText('Chu kỳ giao dịch điển hình')).toBeNull();
    expect(screen.queryByText('Khung giờ khách thường giao dịch')).toBeNull();
    expect(screen.queryByText('Khách thường thanh toán bao nhiêu?')).toBeNull();
    expect(screen.queryByText('Thời gian chưa ghi nhận giao dịch')).toBeNull();
    expect(screen.getByText('67,3% giao dịch có định danh · Cửa sổ 180 ngày')).toBeInTheDocument();
  });

  it('HeatmapCard renders T2..CN grid, zero/no_coverage states, legend, peak, and cell tap value', () => {
    const baseCard = turnHeatmap.uiCards[0] as HeatmapUiCard;
    const customCard: HeatmapUiCard = {
      ...baseCard,
      data: {
        ...baseCard.data,
        cells: baseCard.data.cells.map((cell) => {
          if (cell.isoWeekday === 2 && cell.hourStart === 12) {
            return {
              ...cell,
              state: 'zero',
              paymentValue: 0,
              transactionCount: 0,
              avgPaymentValuePerObservedDay: 0,
              avgTransactionCountPerObservedDay: 0,
              intensity: 0,
            };
          }
          if (cell.isoWeekday === 4 && cell.hourStart === 12) {
            return {
              ...cell,
              state: 'no_coverage',
              paymentValue: 0,
              transactionCount: 0,
              observedDays: 0,
              avgPaymentValuePerObservedDay: null,
              avgTransactionCountPerObservedDay: null,
              intensity: null,
            };
          }
          return cell;
        }),
      },
    };

    render(<HeatmapCard card={customCard} />);

    expect(screen.getByText('T2')).toBeInTheDocument();
    expect(screen.getByText('CN')).toBeInTheDocument();
    expect(screen.getByText('Thấp')).toBeInTheDocument();
    expect(screen.getByText('Cao')).toBeInTheDocument();
    expect(screen.getByText('0 GD')).toBeInTheDocument();
    expect(screen.getByText('Thiếu dữ liệu')).toBeInTheDocument();
    expect(screen.getByText('Khung giờ nổi bật nhất')).toBeInTheDocument();
    expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();

    // Tapping a no_coverage cell shows its caption
    const missingCell = screen.getByRole('button', { name: 'T5 · 12h–15h: Thiếu dữ liệu' });
    expect(missingCell.style.backgroundImage).toContain('repeating-linear-gradient');
    fireEvent.click(missingCell);
    expect(screen.getByRole('status')).toHaveTextContent('T5 · 12h–15h: Thiếu dữ liệu');

    // Tapping an observed cell shows its formatted value
    const peakCell = screen.getByRole('button', { name: /T7 · 15h–18h:/ });
    fireEvent.click(peakCell);
    expect(screen.getByRole('status')).toHaveTextContent(/T7 · 15h–18h: 6\.973\.750đ\/ngày/);
  });

  it('dedupeUiCards & MessageList render only heatmap when heatmap and weekday_hour kpi_series share evidenceId', () => {
    const heatmapCard = turnHeatmap.uiCards[0] as HeatmapUiCard;
    const duplicateSeriesCard: KpiSeriesUiCard = {
      kind: 'kpi_series',
      evidenceId: heatmapCard.evidenceId,
      title: 'Chuỗi trùng lặp Thứ × Giờ',
      window: heatmapCard.data.window,
      groupBy: 'weekday_hour',
      metric: 'payment_value',
      bars: [{ key: 't2', label: 'T2', value: 1000000, highlight: null }],
      truncated: false,
    };
    const otherHourSeriesCard: KpiSeriesUiCard = {
      kind: 'kpi_series',
      evidenceId: heatmapCard.evidenceId,
      title: 'Chuỗi theo giờ khác groupBy',
      window: heatmapCard.data.window,
      groupBy: 'hour',
      metric: 'payment_value',
      bars: [{ key: '09', label: '09h–12h', value: 2000000, highlight: 'top' }],
      truncated: false,
    };

    const deduped = dedupeUiCards([duplicateSeriesCard, heatmapCard, otherHourSeriesCard]);
    expect(deduped).toHaveLength(2);
    expect(deduped.map((c) => c.kind)).toEqual(['heatmap', 'kpi_series']);

    const turnWithDuplicate: ChatTurn = {
      ...turnHeatmap,
      uiCards: [duplicateSeriesCard, heatmapCard],
    };

    render(
      <MessageList
        items={[
          {
            kind: 'assistant',
            id: 'a-dedupe',
            turn: turnWithDuplicate,
            isFresh: false,
          },
        ]}
        agentLabel="Moni AI · Phân tích Heatmap"
      />
    );

    expect(screen.getByLabelText(heatmapCard.title)).toBeInTheDocument();
    expect(screen.queryByLabelText(duplicateSeriesCard.title)).toBeNull();
  });

  it('PromoScenarioCard renders Stitch view with plan, before/after amounts, green/red delta badge, ≤3 notes, and NO mô phỏng', () => {
    const happyCard = turn3.uiCards[0];
    if (happyCard.kind !== 'promo_scenario' || !happyCard.view) {
      throw new Error('Expected promo_scenario card with view in turn3');
    }

    const { container, rerender } = render(
      <PromoScenarioCard result={happyCard.result} view={happyCard.view} title={happyCard.title} />
    );

    expect(screen.getByText('Thử nghiệm Happy Hour')).toBeInTheDocument();
    expect(screen.getByText('Đề xuất')).toBeInTheDocument();
    expect(screen.getByText('Khung giờ thử nghiệm')).toBeInTheDocument();
    expect(screen.getByText('14h–17h')).toBeInTheDocument();
    expect(screen.getByText('Thời gian thử nghiệm')).toBeInTheDocument();
    expect(screen.getByText('7 ngày')).toBeInTheDocument();
    expect(screen.getByText('Mức ưu đãi')).toBeInTheDocument();
    expect(screen.getByText('10%')).toBeInTheDocument();
    expect(screen.getByText(/Mục tiêu:/)).toBeInTheDocument();

    expect(screen.getByText('Tính thử 1 ngày')).toBeInTheDocument();
    expect(screen.getByText('500.000đ')).toBeInTheDocument();
    expect(screen.getByText('585.000đ')).toBeInTheDocument();
    expect(screen.getByText('10 lượt · 0% giảm')).toBeInTheDocument();
    expect(screen.getByText('13 lượt · giảm 10%')).toBeInTheDocument();

    const positiveBadge = screen.getByText('+10.000đ lãi gộp');
    expect(positiveBadge).toHaveClass('bg-success/10', 'text-success');

    expect(screen.getByText('Các giả định Moni đang sử dụng')).toBeInTheDocument();
    const noteItems = container.querySelectorAll('ul li');
    expect(noteItems.length).toBeLessThanOrEqual(3);
    expect(noteItems.length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText('Kết quả tính thử, không phải lợi nhuận thực tế hay dự báo chắc chắn.')
    ).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/mô phỏng/i);
    expect(screen.queryByRole('button', { name: /Duyệt|Gửi|Triển khai/i })).toBeNull();

    // Retention view & negative delta badge
    const retentionCard = turnRetention.uiCards[0];
    if (retentionCard.kind !== 'promo_scenario' || !retentionCard.view) {
      throw new Error('Expected promo_scenario card with view in last turn');
    }
    rerender(
      <PromoScenarioCard
        result={retentionCard.result}
        view={{ ...retentionCard.view, deltaGrossProfitVnd: -12000 }}
        title={retentionCard.title}
      />
    );
    expect(screen.getByText('Ưu đãi cho khách lâu chưa quay lại')).toBeInTheDocument();
    expect(screen.getByText('482.486đ')).toBeInTheDocument();
    expect(screen.getByText('651.357đ')).toBeInTheDocument();
    const negativeBadge = screen.getByText('-12.000đ lãi gộp');
    expect(negativeBadge).toHaveClass('bg-danger/10', 'text-danger');
    expect(container.textContent).not.toMatch(/mô phỏng/i);
  });

  it('PromoScenarioCard legacy fallback (no view) renders params with corrected b/r labels and NO approve CTA', () => {
    const legacyResult: PromoResultDTO = {
      scenario: {
        scenarioId: 'legacy-sc-1',
        previousScenarioId: null,
        mode: 'targeted_retention',
        formulaVersion: 'promo-formula-1',
        evidenceRefs: ['ev-1'],
        params: {
          N: { value: 48, unit: 'customers', source: 'observed', rationale: 'Khách cần quan tâm' },
          A: { value: 50000, unit: 'vnd', source: 'observed', rationale: 'Giá trị trung bình' },
          b: { value: 0.2, unit: 'rate', source: 'assumed', rationale: 'Moni tạm tính' },
          r: { value: 0.3, unit: 'rate', source: 'assumed', rationale: 'Moni tạm tính' },
          d: { value: 0.1, unit: 'rate', source: 'merchant_provided', rationale: 'Mức giảm' },
          m: { value: null, unit: 'rate', source: 'assumed', rationale: 'Chưa có' },
          F: { value: 0, unit: 'vnd', source: 'assumed', rationale: 'Chi phí' },
          H: { value: 7, unit: 'days', source: 'assumed', rationale: 'Số ngày' },
          q0: { value: null, unit: 'count', source: 'derived', rationale: 'Không dùng' },
          q1: { value: null, unit: 'count', source: 'derived', rationale: 'Không dùng' },
        },
      },
      outputs: {
        k: 14.4,
        i: 4.8,
        delta: null,
        deltaVnd: null,
        mMin: null,
        kMin: null,
        q1Min: null,
      },
      feasibility: 'unknown_missing_margin',
      thresholds: { marginThresholdReachable: null, purchaseThresholdReachable: null },
      unresolvedParameters: ['m', 'b', 'r'],
      formulas: [],
    };

    render(<PromoScenarioCard result={legacyResult} />);

    expect(screen.getByText('Kế hoạch thử nghiệm')).toBeInTheDocument();
    expect(screen.getByText('Giữ chân khách')).toBeInTheDocument();
    expect(screen.getByText('Thiếu tỷ lệ lãi')).toBeInTheDocument();
    expect(screen.getByText('Tỷ lệ khách tự quay lại (không ưu đãi)')).toBeInTheDocument();
    expect(screen.getByText('Tỷ lệ khách quay lại khi có ưu đãi')).toBeInTheDocument();
    expect(screen.getAllByText('Dữ liệu').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Anh/chị cung cấp').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Giả định').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Cần thêm:/)).toBeInTheDocument();
    expect(
      screen.getByText(
        /tỷ lệ lãi trên giá bán, tỷ lệ khách tự quay lại \(không ưu đãi\), tỷ lệ khách quay lại khi có ưu đãi/
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Duyệt|Gửi|Triển khai/i })).toBeNull();
  });

  it('UiCardSlot renders "Moni giải thích" block under cards when explanation is present and hides when null/empty', () => {
    const kpiCard = turn1.uiCards[0] as KpiUiCard;
    const { container, rerender } = render(<UiCardSlot card={kpiCard} />);

    expect(screen.getByText('Moni giải thích')).toBeInTheDocument();
    expect(container.querySelector('[data-expression="happy"]')).toBeInTheDocument();
    expect(screen.getByText(/Hôm nay tiền khách trả qua MoMo cao hơn Thứ Hai tuần trước/)).toBeInTheDocument();

    // Also works on chart card (kpi_series) and renders markdown
    const seriesCard = turn2.uiCards[0] as KpiSeriesUiCard;
    rerender(
      <UiCardSlot
        card={{ ...seriesCard, explanation: 'Khung **09h–12h** cao nhất hôm nay.' }}
      />
    );
    expect(screen.getByText('Moni giải thích')).toBeInTheDocument();
    expect(screen.getByText('09h–12h').tagName).toBe('STRONG');

    // Null or empty explanation hides the block
    rerender(<UiCardSlot card={{ ...kpiCard, explanation: null }} />);
    expect(screen.queryByText('Moni giải thích')).toBeNull();

    rerender(<UiCardSlot card={{ ...kpiCard, explanation: '   ' }} />);
    expect(screen.queryByText('Moni giải thích')).toBeNull();
  });

  it('UiCardSlot supports heatmap and ignores unknown card kinds without crashing', () => {
    const heatmapCard = turnHeatmap.uiCards[0] as HeatmapUiCard;
    const { rerender, container } = render(<UiCardSlot card={heatmapCard} />);
    expect(screen.getByText('Thứ Bảy · 15h–18h')).toBeInTheDocument();

    const unknownCard = {
      kind: 'unknown_future_card',
      evidenceId: 'ev-x',
      title: 'Future',
    } as unknown as UiCard;

    rerender(<UiCardSlot card={unknownCard} />);
    expect(container.firstChild).toBeNull();
  });
});
