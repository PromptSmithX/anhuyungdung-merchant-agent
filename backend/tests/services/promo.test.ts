import { describe, it, expect } from 'vitest';
import { simulatePromotion, marginFromCost } from '../../src/services/promotion-simulation';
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
  it('returns partial and minimum margin 0.40 when margin is unknown', () => {
    const result = simulateFixture(base);
    expect(result.status).toBe('partial');
    expect(result.data!.outputs).toMatchObject({ k: 12, delta: null });
    expect(result.data!.outputs.i).toBeCloseTo(4);
    expect(result.data!.outputs.mMin).toBeCloseTo(0.4, 12);
    expect(result.data!.unresolvedParameters).toEqual(['m']);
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
    expect(result.assumptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ parameter: 'b', source: 'assumed' }),
        expect.objectContaining({ parameter: 'r', source: 'assumed' }),
        expect.objectContaining({ parameter: 'm', source: 'merchant_provided' }),
      ]),
    );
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
  it('calculates the purchase threshold when q1 is missing', () => {
    const result = simulateFixture({
      ...happyHour,
      overrides: { d: override(0.1), m: override(0.4) },
    });
    expect(result.data!.outputs.q1Min).toBe(27);
    expect(result.data!.outputs.delta).toBeNull();
    // margin is known; only the expected purchase count is missing
    expect(result.data!.feasibility).toBe('unknown_missing_volume');
    expect(result.status).toBe('partial');
  });
});

describe('promotion boundaries', () => {
  const simulate = (input: PromoInput) => {
    const result = simulatePromotion(input, ctx);
    assertFiniteDeep(result);
    return result;
  };
  it('labels the illustrative margin and requests actual cost', () => {
    const result = simulate({ ...base, illustrativeMargin: true });
    expect(result.data!.scenario.params.m).toMatchObject({ value: 0.5, source: 'assumed' });
    expect(result.data!.scenario.params.m.rationale).toContain('chưa cung cấp giá vốn');
    expect(result.limitations.some((x) => x.includes('giá vốn') && x.includes('thực tế'))).toBe(
      true,
    );
  });
  it('retains assumption provenance without mutating a frozen base', () => {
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
    expect(follow.assumptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ parameter: 'b', source: 'assumed' }),
        expect.objectContaining({ parameter: 'r', source: 'assumed' }),
        expect.objectContaining({ parameter: 'm', source: 'merchant_provided' }),
      ]),
    );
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
  it('reports missing discount as unresolved', () => {
    expect(simulate({ ...base, overrides: {} })).toMatchObject({
      status: 'insufficient_data',
      errorCode: 'MISSING_DISCOUNT',
      data: { unresolvedParameters: ['d'] },
    });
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
      evidence: { kind: 'time_slot', evidenceId: 'e', q0: 20, A: 50000, slotLabel: 'tr?a' },
      overrides: { d: override(0.1), m: override(0.4), q1: override(30) },
    });
    expect(result.assumptions).toContainEqual(
      expect.objectContaining({ parameter: 'q0', value: 20, source: 'assumed' }),
    );
  });
});
