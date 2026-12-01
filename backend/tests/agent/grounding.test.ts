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
  it('includes transaction units with or without an explicit suffix', () => {
    const countEvidence: CompactEvidence = { ...prior, keyValues: { transaction_count: 66 } };
    for (const suffix of ['', ' giao dịch']) {
      const result = validateAndGround({
        ...draft, explanation: `Từ {{ev_1.transaction_count}}${suffix}.`, metricRefs: [],
      }, { ...input, priorEvidence: [countEvidence] });
      expect(result.ok && result.value.answerText).toBe('Từ 66 giao dịch.');
    }
  });

  it('accepts rounded prior rates while rejecting invented counts', () => {
    const evidence: CompactEvidence = {
      ...prior, keyValues: { growth_rate_payment_value: 0.12345 },
    };
    const args = { ...input, priorEvidence: [evidence] };
    expect(validateAndGround({ ...draft, explanation: 'Tăng 12,35%.', metricRefs: [] }, args).ok).toBe(true);
    expect(validateAndGround({ ...draft, explanation: 'Có 45 khách.', metricRefs: [] }, args).ok).toBe(false);
  });
  it.each([
    ['Chưa có dữ liệu cho thấy khách ngừng mua do giá cao.', true],
    ['Chưa thể kết luận doanh thu giảm do giá cao.', true],
    ['Không phải doanh thu giảm do giá cao.', true],
    ['Không chắc chắn có lãi.', true],
    ['Doanh thu giảm do giá cao?', true],
    ['Doanh thu giảm do giá cao.', false],
    ['Khách không mua nữa do giá cao.', false],
    ['Chắc chắn có lãi.', false],
    ['Doanh thu giảm do giá cao. Không chắc chắn.', false],
  ])('checks causal and guarantee language: %s', (explanation, expected) => {
    expect(validateAndGround({ ...draft, explanation }, input).ok).toBe(expected);
  });

  it('identifies unsupported numbers in repair errors', () => {
    const result = validateAndGround({ ...draft, explanation: 'Có 45 khách.' }, input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toContain('45');
  });

  it.each([
    ['đ đ', 'payment_value', ' đ', '1.250.000 đ'],
    ['đ đồng', 'payment_value', ' đồng', '1.250.000 đ'],
    ['đ VND', 'payment_value', ' VND', '1.250.000 đ'],
    ['% %', 'growth_rate_payment_value', ' %', '10%'],
    ['%%', 'growth_rate_payment_value', '%', '10%'],
    ['giao dịch giao dịch', 'top_bucket', ' giao dịch', 'giao dịch'],
  ])('normalizes duplicated %s units after a placeholder', (_variant, key, suffix, expected) => {
    const unitEvidence: CompactEvidence = {
      ...prior,
      keyValues: { payment_value: 1250000, growth_rate_payment_value: 0.1, top_bucket: 'giao dịch' },
    };
    const result = validateAndGround({
      ...draft, explanation: `{{ev_1.${key}}}${suffix}`, metricRefs: [],
    }, { ...input, priorEvidence: [unitEvidence] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toBe(expected);
  });

  it('preserves a unit written after a placeholder that does not contain one', () => {
    const countEvidence: CompactEvidence = {
      ...prior, keyValues: { transaction_count: 66 },
    };
    const result = validateAndGround({
      ...draft, explanation: 'Từ {{ev_1.transaction_count}} giao dịch.', metricRefs: [],
    }, { ...input, priorEvidence: [countEvidence] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toBe('Từ 66 giao dịch.');
  });

  it('keeps ordinary repeated words outside placeholders untouched', () => {
    const result = validateAndGround({
      ...draft, explanation: 'Theo giao dịch giao dịch qua MoMo.', metricRefs: [],
    }, input);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toBe('Theo giao dịch giao dịch qua MoMo.');
  });

  it('resolves anomaly figures and the leading hour', () => {
    const anomaly: CompactEvidence = {
      ...prior, evidenceId: 'ev_a', toolName: 'detect_anomaly',
      keyValues: {
        metric: 'payment_value', observed: 1000, baseline_median: 2000,
        relative_difference: -0.5, z_score: -3.5, direction: 'down',
        top_contributing_hour: '17:00–18:00', top_contributing_hour_difference: -500,
      },
    };
    const keys = ['observed', 'baseline_median', 'relative_difference', 'z_score', 'direction',
      'top_contributing_hour', 'top_contributing_hour_difference'];
    const result = validateAndGround({
      ...draft, explanation: keys.map((key) => `{{ev_a.${key}}}`).join(', '),
      metricRefs: keys.map((key) => ({ evidenceId: 'ev_a', metricKey: key })),
    }, { ...input, priorEvidence: [anomaly] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toContain('17:00–18:00');
  });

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
    const safe = validateAndGround({
      ...draft, explanation: 'Đây là mô phỏng.', metricRefs: [],
      recommendations: [{ text: 'Xem xét kết quả.', evidenceIds: ['ev_promo'], scenarioRef: 'scenario' }],
      followUpQuestion: 'Tiếp theo?',
    }, { evidence: [evidence], priorEvidence: [], userText: '' });
    expect(safe.ok).toBe(true);
    if (safe.ok) {
      const block = [
        'Mô phỏng: chênh lệch -120.000 đ; biên tối thiểu 150%.',
        '- Số khách trong nhóm: 10 (quan sát).',
        '- Giá trị thanh toán tham chiếu: 100.000 đ (tính toán).',
        '- Tỷ lệ quay lại cơ sở: 20% (giả định).',
        '- Tỷ lệ dùng ưu đãi: 30% (giả định).',
        '- Mức giảm giá: 50% (giả định).',
        '- Biên lợi nhuận: 30% (giả định).',
        '- Chi phí cố định: 0 đ (giả định).',
        '- Số ngày áp dụng: 7 (giả định).',
      ].join('\n');
      expect(safe.value.answerText).toContain(`${block}\n\n`);
    }
  });
});
