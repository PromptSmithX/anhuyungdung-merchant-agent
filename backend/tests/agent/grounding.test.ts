import { describe, expect, it } from 'vitest';
import { validateAndGround } from '../../src/agent/grounding';
import type { CompactEvidence } from '../../src/domain/ports';
import type { ToolEvidence } from '../../src/domain/context';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import { ctx } from '../helpers/hourly-fixture';

const prior: CompactEvidence = {
  evidenceId: 'ev_1', toolName: 'get_kpis', toolVersion: 'kpi-1', artifactVersion: 'v',
  normalizedArgs: {}, status: 'success', keyValues: { payment_value: 1250000 },
};
const draft = {
  status: 'success', explanation: 'Giá trị là {{ev_1.payment_value}}.',
  metricRefs: [{ evidenceId: 'ev_1', metricKey: 'payment_value' }],
  recommendations: [], followUpQuestion: null,
};
const input = { evidence: [], priorEvidence: [prior], userText: 'Xin xem thanh toán.' };

describe('grounding', () => {
  it('resolves verified placeholders and formats Vietnamese money', () => {
    const result = validateAndGround(draft, input);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toContain('1.250.000 đ');
  });

  it('rejects unknown evidence, unknown metrics and invented business numbers', () => {
    expect(validateAndGround({ ...draft, explanation: '{{ev_fake.payment_value}}' }, input).ok).toBe(false);
    expect(validateAndGround({ ...draft, metricRefs: [{ evidenceId: 'ev_1', metricKey: 'fake' }] }, input).ok)
      .toBe(false);
    expect(validateAndGround({ ...draft, explanation: 'Có 45 khách.' }, input).ok).toBe(false);
  });

  it('accepts a number and unit explicitly stated by the merchant', () => {
    const result = validateAndGround({ ...draft, explanation: 'Ưu đãi 10%.' }, {
      ...input, userText: 'Thử ưu đãi 10%.',
    });
    expect(result.ok).toBe(true);
  });

  it('matches numeric value together with its unit across Vietnamese formatting', () => {
    const options = { ...input, userText: 'Chi phí cố định là 1250000 đ.' };
    expect(validateAndGround({ ...draft, explanation: 'Chi phí là 1.250.000 đ.' }, options).ok).toBe(true);
    expect(validateAndGround({ ...draft, explanation: 'Có 1.250.000 khách.' }, options).ok).toBe(false);
  });

  it('rejects phone numbers and claims of actual profit', () => {
    expect(validateAndGround({ ...draft, explanation: 'Gọi 0912345678.' }, input).ok).toBe(false);
    expect(validateAndGround({ ...draft, explanation: 'Lợi nhuận thực tế là cao.' }, input).ok).toBe(false);
  });

  it('rejects positive guarantees for an unprofitable scenario', () => {
    const simulated = simulatePromotion({
      scenarioId: 'scenario', mode: 'targeted_retention', base: null,
      evidence: { kind: 'cohort', evidenceId: 'ev_cohort', N: 10, A: 100000 },
      overrides: {
        d: { value: 0.5, source: 'assumed', rationale: null },
        m: { value: 0.3, source: 'assumed', rationale: null },
      },
      illustrativeMargin: false,
    }, ctx);
    expect(simulated.data?.feasibility).not.toBe('profitable');
    const evidence: ToolEvidence = {
      evidenceId: 'ev_promo', toolName: 'simulate_promo', toolVersion: 'promo-1', merchantId: ctx.merchantId,
      sessionId: ctx.sessionId, conversationId: 'c', artifactVersion: ctx.snapshot.version,
      normalizedArgs: {}, result: simulated, createdAt: ctx.snapshot.dataAsOf,
    };
    const result = validateAndGround({
      ...draft, explanation: 'Kịch bản này sẽ có lãi.', metricRefs: [],
      recommendations: [{ text: 'Nên áp dụng ngay.', evidenceIds: ['ev_promo'], scenarioRef: 'scenario' }],
    }, { evidence: [evidence], priorEvidence: [], userText: '' });
    expect(result.ok).toBe(false);
  });
});
