import { describe, it, expect } from 'vitest';
import { PromoViewSchema } from '../../src/api/dto';
import {
  simulatePromotion,
  marginFromCost,
  buildPromoView,
} from '../../src/services/promotion-simulation';
import type { PromoInput } from '../../src/domain/promo';
import { ctx } from '../helpers/customer-fixture';
import { assertFiniteDeep } from '../../src/domain/metrics';
const override = (value: number) => ({
  value,
  source: 'merchant_provided' as const,
  rationale: null,
});
const base: PromoInput = {
  scenarioId: '1',
  mode: 'targeted_retention',
  base: null,
  evidence: { kind: 'cohort', evidenceId: 'e', N: 40, A: 100000 },
  overrides: { d: override(0.1), F: override(40000) },
  illustrativeMargin: false,
};
function simulateFixture(input: PromoInput) {
  const result = simulatePromotion(input, ctx);
  assertFiniteDeep(result);
  return result;
}

function withMargin(value: number) {
  return simulateFixture({
    ...base,
    scenarioId: '2',
    overrides: { ...base.overrides, m: override(value) },
  });
}

function followUpMargin() {
  const initial = withMargin(0.5);
  return simulateFixture({
    ...base,
    scenarioId: '3',
    mode: null,
    base: initial.data!.scenario,
    evidence: null,
    overrides: { m: override(0.3) },
  });
}

const happyHour: PromoInput = {
  ...base,
  mode: 'happy_hour',
  evidence: { kind: 'time_slot', evidenceId: 'e', q0: 20, A: 50000, slotLabel: 'noon' },
  overrides: { d: override(0.1), m: override(0.4), q1: override(30) },
};

describe('mandatory promotion fixture', () => {
  it('fills default margin 0.50 and computes minimum margin 0.40 when margin is omitted', () => {
    const result = simulateFixture(base);
    expect(result.status).toBe('success');
    expect(result.data!.outputs).toMatchObject({ k: 12, deltaVnd: 40000 });
    expect(result.data!.outputs.i).toBeCloseTo(4);
    expect(result.data!.outputs.mMin).toBeCloseTo(0.4, 12);
    expect(result.data!.feasibility).toBe('profitable');
    expect(result.data!.unresolvedParameters).toEqual([]);
    expect(result.data!.scenario.params.m).toMatchObject({
      value: 0.5,
      source: 'assumed',
      rationale: 'Moni tạm tính',
    });
  });
  it('returns a 40000 gain when margin is 0.50', () => {
    const result = withMargin(0.5);
    expect(result.data!.outputs.deltaVnd).toBe(40000);
    expect(result.data!.feasibility).toBe('profitable');
  });
  it('returns a 40000 loss and retains provenance for a merchant margin follow-up', () => {
    const result = followUpMargin();
    expect(result.data!.outputs.deltaVnd).toBe(-40000);
    expect(result.data!.feasibility).toBe('loss');
    expect(result.data!.scenario.previousScenarioId).toBe('2');
    expect(result.data!.scenario.params.m).toMatchObject({
      value: 0.3,
      source: 'merchant_provided',
    });
    expect(result.assumptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ parameter: 'b', source: 'assumed', rationale: 'Moni tạm tính' }),
        expect.objectContaining({ parameter: 'r', source: 'assumed', rationale: 'Moni tạm tính' }),
      ]),
    );
    expect(result.assumptions.some((a) => a.parameter === 'm')).toBe(false);
  });
  it('returns a 20000 gain after discount changes to 0.05', () => {
    const prior = followUpMargin();
    const result = simulateFixture({
      ...base,
      scenarioId: '4',
      mode: null,
      base: prior.data!.scenario,
      evidence: null,
      overrides: { d: override(0.05) },
    });
    expect(result.data!.outputs.deltaVnd).toBe(20000);
  });
  it('leaves the frozen base unchanged after a follow-up', () => {
    const scenario = withMargin(0.5).data!.scenario;
    const saved = structuredClone(scenario);
    Object.values(scenario.params).forEach(Object.freeze);
    Object.freeze(scenario.params);
    Object.freeze(scenario.evidenceRefs);
    Object.freeze(scenario);
    simulateFixture({
      ...base,
      scenarioId: '3',
      mode: null,
      base: scenario,
      evidence: null,
      overrides: { m: override(0.3) },
    });
    expect(scenario).toEqual(saved);
  });
  it('calculates margin from a cost ratio', () => {
    expect((marginFromCost({ costRatio: 0.7 }) as { m: number }).m).toBeCloseTo(0.3, 12);
  });
  it('rejects a discount of one', () => {
    expect(simulateFixture({ ...base, overrides: { d: override(1) } }).errorCode).toBe(
      'INVALID_INPUT',
    );
  });
});

describe('happy-hour fixture', () => {
  it('calculates a 50000 gain', () => {
    expect(simulateFixture(happyHour).data!.outputs.deltaVnd).toBe(50000);
  });
  it('calculates minimum purchases of 27', () => {
    expect(simulateFixture(happyHour).data!.outputs.q1Min).toBe(27);
  });
  it('calculates minimum margin of 0.30', () => {
    expect(simulateFixture(happyHour).data!.outputs.mMin).toBeCloseTo(0.3, 12);
  });
  it('defaults q1 to q0 * 1.3 when q1 is missing and computes delta', () => {
    const result = simulateFixture({
      ...happyHour,
      overrides: { d: override(0.1), m: override(0.4) },
    });
    expect(result.data!.scenario.params.q1).toMatchObject({
      value: 26,
      source: 'assumed',
      rationale: 'Moni tạm tính',
    });
    expect(result.data!.outputs.q1Min).toBe(27);
    expect(result.data!.outputs.deltaVnd).toBe(-10000);
    expect(result.data!.feasibility).toBe('loss');
  });
});

describe('promotion boundaries', () => {
  const simulate = (input: PromoInput) => {
    const result = simulatePromotion(input, ctx);
    assertFiniteDeep(result);
    return result;
  };
  it('uses Moni tạm tính defaults for margin and discount when missing', () => {
    const result = simulate({ ...base, illustrativeMargin: true });
    expect(result.data!.scenario.params.m).toMatchObject({
      value: 0.5,
      source: 'assumed',
      rationale: 'Moni tạm tính',
    });
    expect(result.data!.feasibility).toBe('profitable');
  });
  it('retains assumption provenance without mutating a frozen base and filters assumptions to used + assumed', () => {
    const scenario = simulate({ ...base, overrides: { ...base.overrides, m: override(0.5) } }).data!
      .scenario;
    Object.values(scenario.params).forEach(Object.freeze);
    Object.freeze(scenario.params);
    Object.freeze(scenario.evidenceRefs);
    Object.freeze(scenario);
    const saved = JSON.stringify(scenario);
    const follow = simulate({
      ...base,
      scenarioId: 'follow',
      mode: null,
      base: scenario,
      evidence: null,
      overrides: { m: override(0.3) },
    });
    expect(follow.data!.scenario.params.m).toMatchObject({ value: 0.3, source: 'merchant_provided' });
    expect(follow.assumptions.map((a) => a.parameter).sort()).toEqual(['H', 'b', 'r']);
    expect(follow.assumptions.every((a) => a.source === 'assumed')).toBe(true);
    expect(JSON.stringify(scenario)).toBe(saved);
  });
  it('calculates margin from cost and rejects invalid costs', () => {
    expect(marginFromCost({ costVnd: 70000, sellingPriceVnd: 100000 })).toEqual({ m: 0.3 });
    expect(marginFromCost({ costRatio: 2 })).toHaveProperty('error');
    expect(marginFromCost({ costVnd: 10, sellingPriceVnd: 0 })).toHaveProperty('error');
  });
  it('marks r at or below b infeasible with finite outputs', () => {
    const result = simulate({
      ...base,
      overrides: { ...base.overrides, r: override(0.2), m: override(0.5) },
    });
    expect(result.status).toBe('not_feasible');
    expect(result.data!.outputs.mMin).toBeNull();
  });
  it('marks margin at or below discount infeasible and omits kMin', () => {
    const result = simulate({ ...base, overrides: { ...base.overrides, m: override(0.1) } });
    expect(result.status).toBe('not_feasible');
    expect(result.data!.outputs.kMin).toBeNull();
  });
  it('rejects a zero reference value', () => {
    expect(
      simulate({ ...base, evidence: { kind: 'cohort', evidenceId: 'e', N: 40, A: 0 } }).errorCode,
    ).toBe('INVALID_INPUT');
  });
  it('calculates fixed loss for an empty cohort', () => {
    const result = simulate({
      ...base,
      evidence: { kind: 'cohort', evidenceId: 'e', N: 0, A: 100000 },
      overrides: { ...base.overrides, m: override(0.5) },
    });
    expect(result.data!.outputs).toMatchObject({ mMin: null, kMin: null, delta: -40000 });
  });
  it('marks an impossible margin threshold and explains it', () => {
    const result = simulate({
      ...base,
      overrides: { ...base.overrides, F: override(10000000), m: override(0.5) },
    });
    expect(result.data!.outputs.mMin!).toBeGreaterThan(1);
    expect(result.data!.thresholds.marginThresholdReachable).toBe(false);
    expect(result.limitations.some((x) => x.includes('không đạt'))).toBe(true);
  });
  it('marks purchase thresholds above cohort size unreachable', () => {
    const result = simulate({
      ...base,
      overrides: { ...base.overrides, F: override(10000000), m: override(0.5) },
    });
    expect(result.data!.outputs.kMin!).toBeGreaterThan(40);
    expect(result.data!.thresholds.purchaseThresholdReachable).toBe(false);
  });
  it('computes defaults when neither discount nor margin is provided and never returns unknown_missing_margin', () => {
    const result = simulate({ ...base, overrides: {} });
    expect(result.status).toBe('success');
    expect(result.errorCode).toBeNull();
    expect(result.data!.unresolvedParameters).toEqual([]);
    expect(result.data!.feasibility).toBe('profitable');
    expect(result.data!.scenario.params.d).toMatchObject({
      value: 0.1,
      source: 'assumed',
      rationale: 'Moni tạm tính',
    });
    expect(result.data!.scenario.params.m).toMatchObject({
      value: 0.5,
      source: 'assumed',
      rationale: 'Moni tạm tính',
    });
    expect(result.data!.outputs.deltaVnd).toBe(80000);
  });
  it('lets merchant margin override the default 0.50', () => {
    const result = simulate({
      ...base,
      overrides: { m: override(0.25) },
    });
    expect(result.data!.scenario.params.m).toMatchObject({ value: 0.25, source: 'merchant_provided' });
    expect(result.data!.feasibility).toBe('loss');
    expect(result.data!.outputs.deltaVnd).toBe(-20000);
  });
  it('filters assumptions to only parameters used by the current mode with source=assumed', () => {
    const retention = simulate({
      ...base,
      overrides: { ...base.overrides, F: override(0), H: override(7) },
    });
    expect(retention.assumptions.map((a) => a.parameter).sort()).toEqual(['b', 'm', 'r']);
    expect(retention.assumptions.some((a) => a.rationale.includes('không dùng'))).toBe(false);
    expect(retention.assumptions.some((a) => a.rationale.includes('Chưa được cung cấp'))).toBe(false);

    const hh = simulate({
      ...base,
      mode: 'happy_hour',
      evidence: { kind: 'time_slot', evidenceId: 'e', q0: 70, A: 50000, slotLabel: '14:00–17:00' },
      overrides: {},
    });
    expect(hh.assumptions.map((a) => a.parameter).sort()).toEqual(['F', 'H', 'd', 'm', 'q0', 'q1']);
    expect(hh.assumptions.some((a) => ['N', 'b', 'r'].includes(a.parameter))).toBe(false);
  });
  it('rejects missing happy-hour evidence', () => {
    expect(simulate({ ...base, mode: 'happy_hour', evidence: null })).toMatchObject({
      status: 'insufficient_data',
      errorCode: 'MISSING_EVIDENCE',
    });
  });
  it('labels the happy-hour baseline as assumed', () => {
    const result = simulate({
      ...base,
      mode: 'happy_hour',
      evidence: { kind: 'time_slot', evidenceId: 'e', q0: 20, A: 50000, slotLabel: 'trưa' },
      overrides: { d: override(0.1), m: override(0.4), q1: override(30) },
    });
    expect(result.assumptions).toContainEqual(
      expect.objectContaining({ parameter: 'q0', value: 20, source: 'assumed' }),
    );
  });
});

describe('buildPromoView', () => {
  it('projects happy_hour with defaults into a whole-period before/after view without "mô phỏng"', () => {
    // q0 = 70 across 7 days; q1 defaults to 91; delta = 70000
    const result = simulatePromotion(
      {
        scenarioId: 'sc_hh_1',
        mode: 'happy_hour',
        base: null,
        evidence: { kind: 'time_slot', evidenceId: 'ev_kpi', q0: 70, A: 50000, slotLabel: '14:00–17:00' },
        overrides: {},
        illustrativeMargin: false,
      },
      ctx,
    ).data!;
    const view = buildPromoView(result, { hourScope: { hourStart: 14, hourEndExclusive: 17 } });
    expect(() => PromoViewSchema.parse(view)).not.toThrow();
    expect(view.headline).toBe('Thử nghiệm Happy Hour');
    expect(view.badge).toBe('Đề xuất');
    expect(view.periodLabel).toBe('Tính thử 7 ngày');
    expect(view.planRows).toEqual([
      { label: 'Khung giờ thử nghiệm', value: '14h–17h' },
      { label: 'Thời gian thử nghiệm', value: '7 ngày' },
      { label: 'Mức ưu đãi', value: '10%' },
    ]);
    expect(view.before).toEqual({
      label: 'Trước khuyến mại',
      amountVnd: 3500000,
      sub: '70 lượt · 0% giảm',
    });
    expect(view.after).toEqual({
      label: 'Sau khuyến mại',
      amountVnd: 4095000,
      sub: '91 lượt · giảm 10%',
    });
    expect(view.deltaGrossProfitVnd).toBe(70000);
    expect(view.detailRows).toEqual([
      { label: 'Giá trị 1 lượt mua', value: '50.000đ' },
      { label: 'Lãi gộp tạm tính', value: '50%' },
      { label: 'Chi phí làm thêm', value: '0đ' },
      { label: 'Lãi gộp tối thiểu để có lời', value: '43,3%' },
    ]);
    expect(view.assumptionNotes.length).toBeLessThanOrEqual(3);
    expect(view.assumptionNotes).toContain('Lãi gộp 50% và mức giảm 10%: Moni tạm tính.');
    expect(view.assumptionNotes).toContain('Lượt mua tăng thêm 30% khi có ưu đãi: Moni tạm tính.');
    expect(view.usesDefaults).toBe(true);
    expect(JSON.stringify(view).toLowerCase()).not.toContain('mô phỏng');
  });

  it('projects happy_hour with merchant-provided values and sets usesDefaults=false', () => {
    const result = simulatePromotion(
      {
        scenarioId: 'sc_hh_2',
        mode: 'happy_hour',
        base: null,
        evidence: { kind: 'time_slot', evidenceId: 'ev_kpi', q0: 70, A: 50000, slotLabel: '14:00–17:00' },
        overrides: {
          d: override(0.15),
          m: override(0.6),
          q1: override(105),
          F: override(70000),
          H: override(7),
        },
        illustrativeMargin: false,
      },
      ctx,
    ).data!;
    const view = buildPromoView(result, { slotLabel: '14:00–17:00' });
    expect(() => PromoViewSchema.parse(view)).not.toThrow();
    expect(view.usesDefaults).toBe(false);
    expect(view.periodLabel).toBe('Tính thử 7 ngày');
    expect(view.before).toEqual({
      label: 'Trước khuyến mại',
      amountVnd: 3500000,
      sub: '70 lượt · 0% giảm',
    });
    expect(view.after).toEqual({
      label: 'Sau khuyến mại',
      amountVnd: 4462500,
      sub: '105 lượt · giảm 15%',
    });
    // Whole-period delta: (105*50000*(0.6-0.15) - 70*50000*0.6) - 70000 = (2362500 - 2100000) - 70000 = 192500
    expect(view.deltaGrossProfitVnd).toBe(192500);
    expect(view.detailRows[1]).toEqual({ label: 'Lãi gộp chị cho biết', value: '60%' });
    expect(view.detailRows[2]).toEqual({ label: 'Chi phí làm thêm', value: '70.000đ' });
    expect(view.assumptionNotes).toEqual([]);
    expect(JSON.stringify(view).toLowerCase()).not.toContain('mô phỏng');
  });

  it('projects targeted_retention with defaults and with merchant-provided values', () => {
    const withDefaults = simulatePromotion(
      {
        scenarioId: 'sc_ret_1',
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev_c', N: 48, A: 50259 },
        overrides: {},
        illustrativeMargin: false,
      },
      ctx,
    ).data!;
    const defaultView = buildPromoView(withDefaults);
    expect(() => PromoViewSchema.parse(defaultView)).not.toThrow();
    expect(defaultView.headline).toBe('Ưu đãi cho khách lâu chưa quay lại');
    expect(defaultView.periodLabel).toBe('Tính thử 7 ngày');
    expect(defaultView.planRows).toEqual([
      { label: 'Nhóm khách', value: '48 khách' },
      { label: 'Thời gian thử nghiệm', value: '7 ngày' },
      { label: 'Mức ưu đãi', value: '10% cho lần mua tới' },
    ]);
    expect(defaultView.before).toEqual({
      label: 'Không có ưu đãi',
      amountVnd: 482486,
      sub: 'khoảng 10 khách quay lại',
    });
    expect(defaultView.after).toEqual({
      label: 'Có ưu đãi',
      amountVnd: 651357,
      sub: 'khoảng 14 khách · giảm 10%',
    });
    expect(defaultView.deltaGrossProfitVnd).toBe(48249);
    expect(defaultView.detailRows).toEqual([
      { label: 'Tiền khách thường trả mỗi lần', value: '50.259đ' },
      { label: 'Lãi gộp tạm tính', value: '50%' },
      { label: 'Chi phí làm thêm', value: '0đ' },
      { label: 'Lãi gộp tối thiểu để có lời', value: '30%' },
    ]);
    expect(defaultView.assumptionNotes).toEqual([
      'Không có ưu đãi, khoảng 20% khách tự quay lại: Moni tạm tính.',
      'Có ưu đãi, khoảng 30% khách quay lại: Moni tạm tính.',
      'Lãi gộp 50% và mức giảm 10%: Moni tạm tính.',
    ]);
    expect(defaultView.usesDefaults).toBe(true);
    expect(JSON.stringify(defaultView).toLowerCase()).not.toContain('mô phỏng');

    const withMerchant = simulatePromotion(
      {
        scenarioId: 'sc_ret_2',
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev_c', N: 40, A: 100000 },
        overrides: {
          d: override(0.05),
          m: override(0.4),
          H: override(14),
          F: override(20000),
        },
        illustrativeMargin: false,
      },
      ctx,
    ).data!;
    const merchantView = buildPromoView(withMerchant);
    expect(() => PromoViewSchema.parse(merchantView)).not.toThrow();
    expect(merchantView.usesDefaults).toBe(false);
    expect(merchantView.periodLabel).toBe('Tính thử 14 ngày');
    expect(merchantView.detailRows[1]).toEqual({ label: 'Lãi gộp chị cho biết', value: '40%' });
    expect(merchantView.assumptionNotes.length).toBeLessThanOrEqual(3);
    expect(merchantView.assumptionNotes).toEqual([
      'Không có ưu đãi, khoảng 20% khách tự quay lại: Moni tạm tính.',
      'Có ưu đãi, khoảng 30% khách quay lại: Moni tạm tính.',
    ]);
    expect(JSON.stringify(merchantView).toLowerCase()).not.toContain('mô phỏng');
  });
});
