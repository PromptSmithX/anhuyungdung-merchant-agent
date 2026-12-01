import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import {
  ChatTurnSchema,
  LedgerInsightResponseSchema,
  LedgerResponseSchema,
  type PromoResultDTO,
  type UiCard,
} from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import insightFixture from '@/data/mock/fixtures/merchant-api/ledger-insight-2026-11-23.json';
import ledgerTodayFixture from '@/data/mock/fixtures/merchant-api/ledger-today.json';
import {
  AtRiskSummaryCard,
  KpiCard,
  KpiSeriesCard,
  PromoScenarioCard,
  SameWeekdayCard,
  UiCardSlot,
  type AtRiskSummaryUiCard,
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
const sameWeekdayData = LedgerInsightResponseSchema.parse(insightFixture).data!.sameWeekday!;
const customersData = LedgerResponseSchema.parse(ledgerTodayFixture).data!.customers!;

describe('P0 UiCard renderers', () => {
  it('KpiCard renders compact VND, transaction count, avg and comparison; hides comparison when null', () => {
    const kpiCard = turn1.uiCards[0] as KpiUiCard;
    const { rerender } = render(<KpiCard card={kpiCard} />);

    expect(screen.getByText('Giá trị giao dịch')).toBeInTheDocument();
    expect(screen.getByText('8,79 tr')).toBeInTheDocument();
    expect(screen.getByText('66')).toBeInTheDocument();
    expect(screen.getByText('133.227đ/giao dịch')).toBeInTheDocument();
    expect(screen.getByText(/6,9% so với Thứ Hai trước/)).toBeInTheDocument();

    // Comparison null & averagePaymentValue null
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
    expect(screen.getByText('Chưa có TB/giao dịch')).toBeInTheDocument();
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

    expect(screen.getByText('09h–12h')).toBeInTheDocument();
    expect(screen.getByText('18h–21h')).toBeInTheDocument();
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

  it('AtRiskSummaryCard renders count/eligible, coverage %, aliases chips, and payer note', () => {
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
  });

  it('PromoScenarioCard renders params with source badges, feasibility, unresolved params, and NO approve CTA', () => {
    const promoCard = turn3.uiCards[0];
    const result: PromoResultDTO =
      promoCard.kind === 'promo_scenario' ? promoCard.result : turn3.scenarioSnapshots[0];

    render(<PromoScenarioCard result={result} />);

    expect(screen.getByText('Kế hoạch thử nghiệm')).toBeInTheDocument();
    expect(screen.getByText('Happy Hour')).toBeInTheDocument();
    expect(screen.getByText('Thiếu biên lợi nhuận')).toBeInTheDocument();
    expect(screen.getAllByText('Dữ liệu').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Anh/chị cung cấp').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Giả định').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Cần thêm:/)).toBeInTheDocument();

    // Must never have approve/send/launch buttons
    expect(screen.queryByRole('button', { name: /Duyệt|Gửi|Triển khai/i })).toBeNull();
  });

  it('UiCardSlot ignores unknown card kinds without crashing', () => {
    const unknownCard = {
      kind: 'unknown_future_card',
      evidenceId: 'ev-x',
      title: 'Future',
    } as unknown as UiCard;

    const { container } = render(<UiCardSlot card={unknownCard} />);
    expect(container.firstChild).toBeNull();
  });
});
