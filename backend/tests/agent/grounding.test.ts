import { describe, expect, it } from 'vitest';
import { composeFallback, validateAndGround } from '../../src/agent/grounding';
import { getStoreGuide, STORE_GUIDES_VERSION } from '../../src/agent/store-guides';
import type { CompactEvidence } from '../../src/domain/ports';
import type { ToolEvidence } from '../../src/domain/context';
import { getKpis } from '../../src/services/payment-analytics';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import { ctx, fixture, merchant, row } from '../helpers/hourly-fixture';

const prior: CompactEvidence = {
  evidenceId: 'ev_1', toolName: 'get_kpis', toolVersion: 'kpi-1', artifactVersion: 'v',
  normalizedArgs: {}, status: 'success', keyValues: { payment_value: 1250000 },
};
const draft = {
  status: 'success', explanation: 'Giá trị là {{ev_1.payment_value}}.',
  metricRefs: [{ evidenceId: 'ev_1', metricKey: 'payment_value' }],
  recommendations: [], followUpQuestion: null,
  suggestedQuestions: [],
};
const input = { evidence: [], priorEvidence: [prior], userText: 'Xin xem thanh toán.' };

describe('grounding', () => {
  it('keeps the follow-up question separate from answerText and still checks its numbers', () => {
    const followUpQuestion = 'Cửa hàng bắt đầu bán từ ngày nào ạ?';
    const result = validateAndGround({ ...draft, followUpQuestion }, input);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.draft.followUpQuestion).toBe(followUpQuestion);
      expect(result.value.answerText).not.toContain(followUpQuestion);
    }
    expect(validateAndGround({ ...draft, followUpQuestion: 'Thử giảm 99% nhé?' }, input).ok).toBe(false);
  });

  it('silently drops unsupported numbers from suggestions using the existing number checks', () => {
    const result = validateAndGround({ ...draft, suggestedQuestions: [
      'Có nên giảm 99% không?', 'Tiền khách trả 1.250.000đ nói lên điều gì?', 'Nên làm gì tiếp?',
    ] }, input);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.suggestedQuestions).toEqual([
      'Tiền khách trả 1.250.000đ nói lên điều gì?', 'Nên làm gì tiếp?',
    ]);
  });

  it('drops questions matching current or earlier user text after case and whitespace normalization', () => {
    const result = validateAndGround({ ...draft, suggestedQuestions: [
      '  XIN   XEM thanh toán.  ', ' HÔM NAY\nBÁN SAO? ', 'Nên làm gì tiếp?',
    ] }, { ...input, priorUserTexts: ['  Hôm nay bán   sao?  '] });
    expect(result.ok && result.value.suggestedQuestions).toEqual(['Nên làm gì tiếp?']);
  });

  it('drops follow-up duplicates and duplicate suggestions, then caps valid suggestions at three', () => {
    const result = validateAndGround({ ...draft, followUpQuestion: 'Muốn xem buổi tối không?', suggestedQuestions: [
      ' MUỐN XEM  buổi tối không? ', ' Nên làm gì tiếp? ', 'NÊN  LÀM GÌ TIẾP?',
      'Khung giờ nào cần chú ý?', 'Nên nhắn khách thế nào?', 'Có cách nào khác không?',
    ] }, input);
    expect(result.ok && result.value.suggestedQuestions).toEqual([
      'Nên làm gì tiếp?', 'Khung giờ nào cần chú ý?', 'Nên nhắn khách thế nào?',
    ]);
  });

  it('drops malformed, empty and overlong suggestions without failing the turn', () => {
    const atLimit = 'a'.repeat(80);
    const result = validateAndGround({ ...draft, suggestedQuestions: [
      null, 123, {}, '', ' \n ', 'a'.repeat(81), `  ${atLimit}  `,
    ] }, input);
    expect(result.ok && result.value.suggestedQuestions).toEqual([atLimit]);
    for (const suggestedQuestions of [undefined, null, 'wrong shape']) {
      const grounded = validateAndGround({ ...draft, suggestedQuestions }, input);
      expect(grounded.ok && grounded.value.suggestedQuestions).toEqual([]);
    }
  });

  it.each(['giảm', 'tăng', 'GIẢM'])('removes a negative sign only directly after %s', (direction) => {
    const rate = { ...prior, keyValues: { growth_rate_transaction_count: -0.5849 } };
    const result = validateAndGround({ ...draft,
      explanation: `Số lần khách trả tiền ${direction} {{ev_1.growth_rate_transaction_count}}.`,
      metricRefs: [{ evidenceId: 'ev_1', metricKey: 'growth_rate_transaction_count' }],
    }, { ...input, priorEvidence: [rate] });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.answerText).toContain(`${direction} 58,49%`);
      expect(result.value.answerText).toContain('Số lần khách trả tiền so với kỳ trước: −58,49%');
      expect(result.value.answerText).not.toMatch(/giảm\s+[-−]/iu);
    }
  });

  it('keeps the sign when the direction word is not directly before the placeholder', () => {
    const rate = { ...prior, keyValues: { growth_rate_payment_value: -0.5849 } };
    const result = validateAndGround({ ...draft,
      explanation: 'Mức tăng hoặc giảm là {{ev_1.growth_rate_payment_value}}.', metricRefs: [],
    }, { ...input, priorEvidence: [rate] });
    expect(result.ok && result.value.answerText).toBe('Mức tăng hoặc giảm là −58,49%.');
    expect(composeFallback([], '').suggestedQuestions).toEqual([]);
  });

  it('separates trailing prose from a rendered list', () => {
    const list = { ...prior, toolName: 'customers_at_risk' as const, keyValues: { items: '- Khách A' } };
    const result = validateAndGround({
      ...draft, explanation: 'Danh sách: {{ev_1.items}} Trong khi đó, cần theo dõi.', metricRefs: [],
    }, { ...input, priorEvidence: [list] });
    expect(result.ok && result.value.answerText).toContain('- Khách A\n\nTrong khi đó');
  });
  it('does not read the first letter of a following word as a currency unit', () => {
    const result = validateAndGround({
      ...draft,
      explanation: 'Ngày 30/11 đạt {{ev_1.payment_value}}, từ 04/06 đến 15h, 15 điểm và 20đoạn.',
    }, input);
    expect(result.ok).toBe(true);
  });
  it('still checks money written with a standalone đ unit', () => {
    for (const amount of ['1.250.000 đ', '1.250.000đ']) {
      expect(validateAndGround({
        ...draft, explanation: `Giá trị là ${amount}.`, metricRefs: [],
      }, input).ok).toBe(true);
    }
    const invented = validateAndGround({
      ...draft, explanation: 'Ngày 30/11 đạt 999.000 đ.', metricRefs: [],
    }, input);
    expect(invented.ok).toBe(false);
    expect(invented.ok ? [] : invented.errors.join(' ')).toContain('999000đ');
  });
  it('accepts ordinary dates and durations', () => {
    expect(validateAndGround({
      ...draft, explanation: 'Ngày 14/11 trong 7 ngày.', metricRefs: [],
    }, input).ok).toBe(true);
  });

  it('accepts normalized period durations and user-stated durations', () => {
    const period = { ...prior, normalizedArgs: {
      start_date: '2026-11-01', end_date_exclusive: '2026-12-01',
    } };
    const result = validateAndGround({
      ...draft, explanation: 'Trong 30 ngày và 7 ngày.', metricRefs: [],
    }, { ...input, userText: '7 ngày', priorEvidence: [period], snapshot: ctx.snapshot });
    expect(result.ok).toBe(true);
  });

  it('accepts comparison aliases and preserves the entire explanation', () => {
    const comparison = { ...prior, keyValues: { baseline_payment_value: 1250000 } };
    const explanation = 'Kỳ trước là {{ev_1.comparison.baseline.paymentValue}}. Đây chỉ là mô phỏng.';
    const result = validateAndGround({ ...draft, explanation, metricRefs: [] }, {
      ...input, priorEvidence: [comparison],
    });
    expect(result.ok && result.value.answerText).toBe('Kỳ trước là 1.250.000 đ. Đây chỉ là mô phỏng.');
  });

  it('renders list placeholders and verified lists on separate lines', () => {
    const list = { ...prior, toolName: 'customers_at_risk' as const, keyValues: { items: '- Khách A' } };
    const result = validateAndGround({
      ...draft, explanation: 'Danh sách: {{ev_1.items}}',
      metricRefs: [{ evidenceId: 'ev_1', metricKey: 'items' }],
    }, { ...input, priorEvidence: [list] });
    expect(result.ok && result.value.answerText).toContain('Danh sách: \n- Khách A');
    expect(result.ok && result.value.answerText).toContain('- Danh sách khách:\n  - Khách A');
  });

  it('omits the verified block for an empty list', () => {
    const list = { ...prior, toolName: 'customers_at_risk' as const, keyValues: { items: '' } };
    const result = validateAndGround({
      ...draft, explanation: 'Chưa có khách.', metricRefs: [{ evidenceId: 'ev_1', metricKey: 'items' }],
    }, { ...input, priorEvidence: [list] });
    expect(result.ok && result.value.answerText).not.toContain('Số liệu Moni dựa vào:');
  });

  it('does not scan invalid placeholder identifiers as numbers', () => {
    const result = validateAndGround({
      ...draft, explanation: '{{ev_12345.unknown}}', metricRefs: [],
    }, input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors).toHaveLength(1);
  });

  it('includes transaction units with or without an explicit suffix', () => {
    const countEvidence: CompactEvidence = { ...prior, keyValues: { transaction_count: 66 } };
    for (const suffix of ['', ' giao dịch']) {
      const result = validateAndGround({
        ...draft, explanation: `Từ {{ev_1.transaction_count}}${suffix}.`, metricRefs: [],
      }, { ...input, priorEvidence: [countEvidence] });
      expect(result.ok && result.value.answerText).toBe('Từ 66 lần.');
    }
  });

  it('accepts rounded prior rates and rejects invented rates', () => {
    const evidence: CompactEvidence = {
      ...prior, keyValues: { growth_rate_payment_value: 0.12345 },
    };
    const args = { ...input, priorEvidence: [evidence] };
    expect(validateAndGround({ ...draft, explanation: 'Tăng 12,35%.', metricRefs: [] }, args).ok).toBe(true);
    expect(validateAndGround({ ...draft, explanation: 'Tăng 45%.', metricRefs: [] }, args).ok).toBe(false);
  });
  it('identifies unsupported numbers in repair errors', () => {
    const result = validateAndGround({ ...draft, explanation: 'Có 45%.' }, input);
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

  it.each([
    ['mua', ' mua', 'Cần ít nhất 3 lần mua.'],
    ['lần mua', ' lần mua', 'Cần ít nhất 3 lần mua.'],
    ['lần', ' lần', 'Cần ít nhất 3 lần mua.'],
    ['lượt', ' lượt', 'Cần ít nhất 3 lần mua.'],
  ])('deduplicates %s after a lần mua placeholder', (_variant, suffix, expected) => {
    const promoEvidence: CompactEvidence = {
      ...prior,
      evidenceId: 'ev_promo_unit',
      toolName: 'simulate_promo',
      keyValues: { q1_min: 3, k: 3 },
    };
    const result = validateAndGround({
      ...draft,
      explanation: `Cần ít nhất {{ev_promo_unit.q1_min}}${suffix}.`,
      metricRefs: [{ evidenceId: 'ev_promo_unit', metricKey: 'q1_min' }],
    }, { ...input, priorEvidence: [promoEvidence] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toContain(expected);
  });

  it('preserves a unit written after a placeholder that does not contain one', () => {
    const countEvidence: CompactEvidence = {
      ...prior, keyValues: { transaction_count: 66 },
    };
    const result = validateAndGround({
      ...draft, explanation: 'Từ {{ev_1.transaction_count}} giao dịch.', metricRefs: [],
    }, { ...input, priorEvidence: [countEvidence] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toBe('Từ 66 lần.');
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
    expect(validateAndGround({ ...draft, explanation: 'Có 45%.' }, input).ok).toBe(false);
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
    expect(validateAndGround({ ...draft, explanation: 'Có 1.250.000 khách.' }, options).ok).toBe(true);
  });

  it('rejects phone numbers', () => {
    expect(validateAndGround({ ...draft, explanation: 'Gọi 0912345678.' }, input).ok).toBe(false);
  });

  it('appends verified results for an unprofitable scenario', () => {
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
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.answerText).toContain('chưa thể có lời với mức này');
    const safe = validateAndGround({
      ...draft, explanation: 'Đây là mô phỏng.', metricRefs: [],
      recommendations: [{ text: 'Xem xét kết quả.', evidenceIds: ['ev_promo'], scenarioRef: 'scenario' }],
      followUpQuestion: 'Tiếp theo?',
    }, { evidence: [evidence], priorEvidence: [], userText: '' });
    expect(safe.ok).toBe(true);
    if (safe.ok) {
      const block = [
        'Tính thử: tiền thu thêm hoặc bớt khoảng -120.000 đ; cần lãi ít nhất 150% trên giá bán thì mới có lời; chưa thể có lời với mức này.',
        '- Số khách trong nhóm: 10 (theo dữ liệu).',
        '- Tiền khách thường trả qua MoMo: 100.000 đ (tính từ dữ liệu).',
        '- Tỷ lệ khách vẫn quay lại khi không có ưu đãi: 20% (tạm giả sử).',
        '- Tỷ lệ khách dùng ưu đãi: 30% (tạm giả sử).',
        '- Mức giảm giá: 50% (tạm giả sử).',
        '- Tỷ lệ lãi trên giá bán: 30% (tạm giả sử).',
        '- Chi phí chạy ưu đãi: 0 đ (tạm giả sử).',
        '- Số ngày áp dụng: 7 (tạm giả sử).',
      ].join('\n');
      expect(safe.value.answerText).toContain(block);
      expect(safe.value.answerText).not.toContain('Tiếp theo?');
    }
  });

  it('allows guide facts like 1,2%/tháng and 45 ngày when finance_perks was read, and rejects 1,2% without it', () => {
    const guide = getStoreGuide('finance_perks');
    const guideEvidence: ToolEvidence = {
      evidenceId: 'ev_guide',
      toolName: 'read_store_guide',
      toolVersion: STORE_GUIDES_VERSION,
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: { guide: 'finance_perks' },
      result: {
        status: 'success',
        data: { guide: 'finance_perks', title: guide.title, content: guide.content },
        dataAsOf: ctx.snapshot.dataAsOf,
        artifactVersion: ctx.snapshot.version,
        coverage: {},
        assumptions: [],
        limitations: [],
        errorCode: null,
      },
      createdAt: ctx.snapshot.dataAsOf,
    };
    const guideDraft = {
      ...draft,
      explanation: 'Vay Nhanh có lãi suất ưu đãi từ 1,2%/tháng và Ví Trả Sau miễn lãi đến 45 ngày.',
      metricRefs: [],
    };
    expect(validateAndGround(guideDraft, {
      evidence: [guideEvidence],
      priorEvidence: [],
      userText: 'Đặc quyền tài chính có gì?',
    }).ok).toBe(true);

    expect(validateAndGround(guideDraft, {
      evidence: [],
      priorEvidence: [],
      userText: 'Đặc quyền tài chính có gì?',
    }).ok).toBe(false);
  });

  it('substitutes cardNotes placeholders and silently drops unknown evidence or invalid placeholders', () => {
    const result = validateAndGround(
      {
        ...draft,
        cardNotes: [
          {
            evidenceId: 'ev_1',
            text: 'Hôm nay thu {{ev_1.payment_value}} đ. Chị nên chuẩn bị hàng sớm.',
          },
          {
            evidenceId: 'ev_unknown',
            text: 'Ghi chú cho thẻ không tồn tại.',
          },
          {
            evidenceId: 'ev_1',
            text: 'Ghi chú có tham chiếu sai {{ev_1.nonexistent_metric}}.',
          },
          {
            evidenceId: 'ev_1',
            text: 'Ghi chú có cú pháp hỏng {{broken}}.',
          },
        ],
      },
      input,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.cardNotes.get('ev_1')).toBe(
        'Hôm nay thu 1.250.000 đ. Chị nên chuẩn bị hàng sớm.',
      );
      expect(result.value.cardNotes.has('ev_unknown')).toBe(false);
      expect(result.value.cardNotes.size).toBe(1);
    }
  });

  it('keeps answerText compact without ref/promo/limitation blocks when uiCards are present, and keeps old format without cards', async () => {
    const kpiRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'none',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: fixture([row('2026-11-30', 8, 500_000, 5)]), merchant },
    );
    const kpiEv: ToolEvidence = {
      evidenceId: 'ev_kpi',
      toolName: 'get_kpis',
      toolVersion: 'kpi-1',
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: { group_by: 'none' },
      result: kpiRes as unknown as ToolEvidence['result'],
      createdAt: ctx.snapshot.dataAsOf,
    };
    const promoRes = simulatePromotion(
      {
        scenarioId: 'sc_compact',
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev_c', N: 40, A: 100000 },
        overrides: {},
        illustrativeMargin: false,
      },
      ctx,
    );
    const promoEv: ToolEvidence = {
      evidenceId: 'ev_promo',
      toolName: 'simulate_promo',
      toolVersion: 'promo-1',
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: {},
      result: promoRes,
      createdAt: ctx.snapshot.dataAsOf,
    };

    const withCards = validateAndGround(
      {
        ...draft,
        explanation: 'Hôm nay bán được {{ev_kpi.payment_value}}.',
        metricRefs: [{ evidenceId: 'ev_kpi', metricKey: 'payment_value' }],
        recommendations: [
          { text: 'Chị có thể thử ưu đãi giảm 10%.', evidenceIds: ['ev_promo'], scenarioRef: 'sc_compact' },
        ],
        cardNotes: [
          { evidenceId: 'ev_kpi', text: 'Doanh thu đạt {{ev_kpi.payment_value}}.' },
        ],
      },
      {
        evidence: [kpiEv, promoEv],
        priorEvidence: [],
        priorScenarios: [],
        limitations: ['Lưu ý thử nghiệm.'],
        userText: 'Hôm nay bán thế nào?',
      },
    );
    expect(withCards.ok).toBe(true);
    if (withCards.ok) {
      expect(withCards.value.answerText).toBe(
        'Hôm nay bán được 500.000 đ.\n\nChị có thể thử ưu đãi giảm 10%.',
      );
      expect(withCards.value.answerText).not.toContain('Số liệu Moni dựa vào');
      expect(withCards.value.answerText).not.toContain('Tính thử');
      expect(withCards.value.answerText).not.toContain('Lưu ý');
      expect(withCards.value.limitations).toContain('Lưu ý thử nghiệm.');
      expect(withCards.value.limitations).not.toContain(
        'Tính thử theo giả định, không phải dự báo hay kết quả thực tế.',
      );
    }

    // Without cards (prior-only evidence, no current turn card-producing evidence)
    const withoutCards = validateAndGround(
      {
        ...draft,
        explanation: 'Giá trị là {{ev_1.payment_value}}.',
        metricRefs: [{ evidenceId: 'ev_1', metricKey: 'payment_value' }],
      },
      { ...input, limitations: ['Chưa đủ dữ liệu giờ đóng cửa.'] },
    );
    expect(withoutCards.ok).toBe(true);
    if (withoutCards.ok) {
      expect(withoutCards.value.answerText).toContain('Số liệu Moni dựa vào:');
      expect(withoutCards.value.answerText).toContain('Lưu ý: Chưa đủ dữ liệu giờ đóng cửa.');
    }
  });

  it('drops simulate_promo caveat and customers_at_risk rule note when their cards are shown, keeping coverage limitations', async () => {
    const kpiPartial = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'none',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      // Missing hour 9 creates a data-coverage limitation
      { hourly: fixture([row('2026-11-30', 8, 500_000, 5)]), merchant: { ...merchant, openingHour: 8, closingHour: 10 } },
    );
    const kpiEv: ToolEvidence = {
      evidenceId: 'ev_kpi_cov',
      toolName: 'get_kpis',
      toolVersion: 'kpi-1',
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: { group_by: 'none' },
      result: kpiPartial as unknown as ToolEvidence['result'],
      createdAt: ctx.snapshot.dataAsOf,
    };
    const atRiskEv: ToolEvidence = {
      evidenceId: 'ev_risk',
      toolName: 'customers_at_risk',
      toolVersion: 'customers-1',
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: { limit: 10, sort_by: null },
      result: {
        status: 'partial',
        data: {
          items: [],
          eligibleCount: 5,
          atRiskCount: 2,
          cohortPaymentTotal: 200_000,
          cohortTransactionCount: 2,
          referencePaymentValue: 100_000,
          profile: {
            averagePaymentValue: 100_000,
            typicalCycleDays: 7,
            hourShare: [],
            valueBands: [],
            recencyBands: [],
          },
          ruleVersion: 'at-risk-rule-1',
          rule: 'rule',
          referenceLocalDate: '2026-11-30',
          snapshotWindow: { startLocalDate: '2026-11-01', endLocalDateExclusive: '2026-12-01' },
        },
        dataAsOf: ctx.snapshot.dataAsOf,
        artifactVersion: ctx.snapshot.version,
        coverage: { identificationCoverage: 0.2, identifiedCount: 2, transactionCount: 10 },
        assumptions: [],
        limitations: [
          'Đây là quy tắc ưu tiên theo kinh nghiệm, không phải xác suất rời bỏ; người thanh toán có thể không phải người mua. Giá trị thanh toán tham chiếu không phải giá giỏ hàng.',
          'Tỷ lệ giao dịch có định danh thấp; nhóm này không đại diện cho toàn bộ khách.',
        ],
        errorCode: null,
      },
      createdAt: ctx.snapshot.dataAsOf,
    };
    const promoRes = simulatePromotion(
      {
        scenarioId: 'sc_cov',
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev_risk', N: 2, A: 100_000 },
        overrides: {},
        illustrativeMargin: false,
      },
      ctx,
    );
    const promoEv: ToolEvidence = {
      evidenceId: 'ev_promo_cov',
      toolName: 'simulate_promo',
      toolVersion: 'promo-1',
      merchantId: ctx.merchantId,
      sessionId: ctx.sessionId,
      conversationId: 'c',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: {},
      result: promoRes,
      createdAt: ctx.snapshot.dataAsOf,
    };

    const grounded = validateAndGround(
      {
        ...draft,
        explanation: 'Chị nên thử ưu đãi cho nhóm khách này.',
        metricRefs: [],
        recommendations: [
          {
            text: 'Gửi ưu đãi cho nhóm khách ít quay lại.',
            evidenceIds: ['ev_risk', 'ev_promo_cov'],
            scenarioRef: 'sc_cov',
          },
        ],
        cardNotes: [
          { evidenceId: 'ev_kpi_cov', text: 'Doanh thu hiện có {{ev_kpi_cov.payment_value}}.' },
        ],
      },
      {
        evidence: [kpiEv, atRiskEv, promoEv],
        priorEvidence: [],
        priorScenarios: [],
        userText: 'Chị nên thử phương án nào?',
      },
    );
    expect(grounded.ok).toBe(true);
    if (grounded.ok) {
      expect(grounded.value.limitations).toEqual([
        'Thiếu dữ liệu của 1 giờ trong khoảng đã chọn.',
        'Tỷ lệ giao dịch có định danh thấp; nhóm này không đại diện cho toàn bộ khách.',
      ]);
    }

    // Even when only the at_risk card is shown (no promo card), the rule paragraph is dropped.
    const atRiskOnly = validateAndGround(
      {
        ...draft,
        explanation: 'Có {{ev_risk.at_risk_count}} lâu chưa quay lại.',
        metricRefs: [{ evidenceId: 'ev_risk', metricKey: 'at_risk_count' }],
        recommendations: [],
        cardNotes: [],
      },
      {
        evidence: [atRiskEv],
        priorEvidence: [],
        priorScenarios: [],
        userText: 'Khách nào lâu chưa quay lại?',
      },
    );
    expect(atRiskOnly.ok).toBe(true);
    if (atRiskOnly.ok) {
      expect(atRiskOnly.value.limitations).toEqual([
        'Tỷ lệ giao dịch có định danh thấp; nhóm này không đại diện cho toàn bộ khách.',
      ]);
    }
  });
});
