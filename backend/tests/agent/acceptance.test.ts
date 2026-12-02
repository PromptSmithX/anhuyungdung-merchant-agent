import { describe, expect, it, vi } from 'vitest';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn, type AgentDeps } from '../../src/agent/orchestrator';
import { ModelTransportError, ScopeError } from '../../src/domain/ports';
import type { ModelClient, ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';
import {
  committed, ctx, customers, draft, fakeRepo, hourly, input, response,
} from '../helpers/agent-fixtures';
import { buildContextInput } from '../../src/agent/context-loader';
import { state } from '../helpers/agent-fixtures';
import { fixture, row } from '../helpers/hourly-fixture';

const kpi = {
  start_date: '2026-11-30', end_date_exclusive: '2026-12-01', group_by: 'none', compare_with: 'none',
  hour_start: null, hour_end_exclusive: null,
};
const cohort = { limit: 10, sort_by: null };
const promo = {
  mode: 'targeted_retention', evidence_ref: null, scenario_ref: null, discount_rate: 0.1,
  gross_margin_rate: 0.3, cost_ratio: null, baseline_return_rate: 0.1, redemption_rate: 0.3,
  fixed_cost_vnd: 0, duration_days: 7, expected_purchase_count: null,
  merchant_provided_fields: [], illustrative_margin: false,
};
function call(id: string, name: string, args: unknown): ModelItem {
  return { type: 'function_call', call_id: id, name, arguments: JSON.stringify(args) };
}
function deps(model: ModelClient): AgentDeps {
  return {
    model, contextRepo: fakeRepo(), buildContextInput: () => [],
    commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
    hourly: hourly(), customers: customers(),
  };
}
function anomalyHourly() {
  const dates = ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26',
    '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'];
  return fixture(dates.flatMap((date, index) => [
    row(date, 8, index === 8 ? 50 : 100 + index * 10, 1), row(date, 9, 100, 1),
  ]));
}
function output(request: ModelRequest, id: string): Record<string, any> {
  const item = request.input.find((entry) => entry.type === 'function_call_output' && entry.call_id === id);
  return JSON.parse(String(item?.output));
}
function dynamic(handler: (req: ModelRequest, index: number) => ModelResponse): ModelClient & {
  requests: ModelRequest[];
} {
  const requests: ModelRequest[] = [];
  return { requests, async generate(req) { requests.push(req); return handler(req, requests.length - 1); } };
}

describe('A01 independent calls', () => {
  it('answers Q03 with the current and comparison month on the first draft', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('month', 'get_kpis', {
        ...kpi, start_date: '2026-11-01', compare_with: 'previous_period',
      })]);
      const id = output(req, 'month').evidence_id;
      return response([], JSON.stringify({ ...draft,
        explanation: `Tháng 11/2026 từ 01–30/11: {{${id}.payment_value}}; ` +
          `kỳ trước {{${id}.comparison.baseline.paymentValue}}.`,
      }));
    });
    const dependencies = deps(model);
    dependencies.hourly = fixture([row('2026-11-30', 8, 500, 5), row('2026-10-30', 8, 300, 3)]);
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
    expect(result.answerText).toContain('500 đ');
  });

  it('answers Q05 with this week and previous week totals on the first draft', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('week', 'get_kpis', {
        ...kpi, start_date: '2026-11-30', end_date_exclusive: '2026-12-07',
        compare_with: 'previous_period',
      })]);
      const id = output(req, 'week').evidence_id;
      return response([], JSON.stringify({ ...draft,
        explanation: `Tuần này: {{${id}.payment_value}}; 23–29/11: ` +
          `{{${id}.comparison.baseline.transactionCount}}.`,
      }));
    });
    const dependencies = deps(model);
    dependencies.hourly = fixture([row('2026-11-30', 8, 500, 5), row('2026-11-23', 8, 300, 3)]);
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });

  it('answers Q09 with the anomaly target date and observed value on the first draft', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('anomaly', 'detect_anomaly', {
        target_date: '2026-11-30', metric: 'payment_value', lookback_weeks: 8,
        hour_end_exclusive: null,
      })]);
      const id = output(req, 'anomaly').evidence_id;
      return response([], JSON.stringify({ ...draft,
        explanation: `Ngày {{${id}.target_date}}: {{${id}.observed}}.`,
      }));
    });
    const dependencies = deps(model);
    dependencies.hourly = anomalyHourly();
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });

  it('answers both parts of Q11 from KPI and anomaly evidence on the first draft', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([
        call('week', 'get_kpis', kpi),
        call('anomaly', 'detect_anomaly', {
          target_date: '2026-11-30', metric: 'payment_value', lookback_weeks: 8,
          hour_end_exclusive: null,
        }),
      ]);
      const week = output(req, 'week').evidence_id;
      const anomaly = output(req, 'anomaly').evidence_id;
      return response([], JSON.stringify({ ...draft,
        explanation: `Tuần này: {{${week}.payment_value}}. ` +
          `Ngày {{${anomaly}.target_date}}: {{${anomaly}.observed}}.`,
      }));
    });
    const dependencies = deps(model);
    dependencies.hourly = anomalyHourly();
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });

  it('accepts Q23 conditional profit language on the first scripted final', async () => {
    const model = createScriptedModelClient([response([], JSON.stringify({ ...draft,
      explanation: 'Không chắc chắn có lãi; chưa chắc có lãi và không đảm bảo có lãi.',
    }))]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });

  it('preserves the complete Q18 explanation after a placeholder-bearing sentence', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('customers', 'customers_at_risk', cohort)]);
      const id = output(req, 'customers').evidence_id;
      return response([], JSON.stringify({ ...draft,
        explanation: `Có {{${id}.at_risk_count}}. Đây chỉ là kết quả theo giả định, không phải dự báo.`,
        metricRefs: [{ evidenceId: id, metricKey: 'at_risk_count' }],
      }));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
    expect(result.answerText.startsWith(
      'Có 1 khách. Đây chỉ là kết quả theo giả định, không phải dự báo.\n\n',
    )).toBe(true);
  });

  it('labels and orders Q03 fallback windows before the previous month', async () => {
    const model = createScriptedModelClient([
      response([call('previous', 'get_kpis', {
        ...kpi, start_date: '2026-10-01', end_date_exclusive: '2026-11-01',
      }), call('month', 'get_kpis', {
        ...kpi, start_date: '2026-11-01', compare_with: 'previous_period',
      })]),
      response([], '{'), response([], '{'),
    ]);
    const dependencies = deps(model);
    dependencies.hourly = fixture([row('2026-11-30', 8, 500, 5), row('2026-10-30', 8, 300, 3)]);
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics?.usedFallback).toBe(true);
    expect(result.answerText.indexOf('01/11–30/11:')).toBeLessThan(
      result.answerText.indexOf('01/10–31/10:'),
    );
    expect(result.answerText).toContain('01/10–31/10:');
  });

  it('orders fallback anomalies by payment value before transaction count', async () => {
    const anomaly = { target_date: '2026-11-30', lookback_weeks: 8, hour_end_exclusive: null };
    const model = createScriptedModelClient([
      response([
        call('count', 'detect_anomaly', { ...anomaly, metric: 'transaction_count' }),
        call('value', 'detect_anomaly', { ...anomaly, metric: 'payment_value' }),
      ]),
      response([], '{'), response([], '{'),
    ]);
    const dependencies = deps(model);
    dependencies.hourly = anomalyHourly();
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics?.usedFallback).toBe(true);
    expect(result.answerText.indexOf('Tiền khách trả qua MoMo')).toBeGreaterThanOrEqual(0);
    expect(result.answerText.indexOf('Tiền khách trả qua MoMo')).toBeLessThan(
      result.answerText.indexOf('Số lần khách trả tiền'),
    );
    expect(result.answerText).toContain('mức thường ngày');
  });

  it('accepts hourly bucket figures on the first draft like Q07', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('hours', 'get_kpis', { ...kpi, group_by: 'hour' })]);
      const result = output(req, 'hours');
      const bucket = result.data.highlights.bottom[0];
      return response([], JSON.stringify({
        ...draft,
        explanation: `${bucket.label}: ${bucket.transactionCount} giao dịch, ` +
          `${bucket.paymentValue} đ. {{${result.evidence_id}.bottom_buckets}}`,
      }));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
    expect(model.requests).toHaveLength(2);
  });

  it('accepts displayed customer aliases, values and recency like Q13 and Q14', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('customers', 'customers_at_risk', cohort)]);
      const result = output(req, 'customers');
      const item = result.data.items[0];
      return response([], JSON.stringify({
        ...draft,
        explanation: `${item.displayAlias} đã chi ${item.historicalPaymentValue} đ, ` +
          `${item.recencyDays} ngày. {{${result.evidence_id}.items}}`,
      }));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
    expect(result.answerText).toContain('chu kỳ');
  });

  it('records rejected drafts and renders a useful customer fallback', async () => {
    const model = createScriptedModelClient([
      response([call('customers', 'customers_at_risk', cohort)]),
      response([], JSON.stringify({ ...draft, explanation: 'Có 98765%.' })),
      response([], JSON.stringify({ ...draft, explanation: 'Có 98765%.' })),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics?.usedFallback).toBe(true);
    expect(result.diagnostics?.groundingErrors).toHaveLength(2);
    expect(result.answerText).toContain('Số liệu Moni dựa vào:');
    expect(result.suggestedQuestions).toEqual([]);
    expect(result.answerText).toContain('chu kỳ');
  });

  it('renders the most recent hourly buckets in a fallback like Q07', async () => {
    const model = createScriptedModelClient([
      response([call('total', 'get_kpis', kpi)]),
      response([call('hours', 'get_kpis', { ...kpi, group_by: 'hour' })]),
      response([], '{'),
      response([], '{'),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics?.usedFallback).toBe(true);
    expect(result.answerText).toContain('08:00');
    expect(result.answerText).toContain('giao dịch/ngày');
    expect(result.answerText).not.toContain('Giá trị thanh toán: 500');
  });

  it('accepts anomaly differences from the projected result like Q09', async () => {
    const model = dynamic((req, index) => {
      if (!index) {
        return response([call('anomaly', 'detect_anomaly', {
          target_date: '2026-11-30', metric: 'payment_value', lookback_weeks: 8,
          hour_end_exclusive: null,
        })]);
      }
      const result = output(req, 'anomaly');
      const hour = result.data.contributingHours[0];
      return response([], JSON.stringify({
        ...draft, explanation: `${hour.label}: chênh lệch ${Math.abs(hour.difference)} đ. ` +
          `{{${result.evidence_id}.contributing_hours}}`,
      }));
    });
    const dependencies = deps(model);
    const dates = ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26',
      '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'];
    dependencies.hourly = fixture(dates.flatMap((date, index) => [
      row(date, 8, index === 8 ? 50 : 100 + index * 10, 1),
      row(date, 9, 100, 1),
    ]));
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });

  it('accepts hourly and promotion figures together like Q23', async () => {
    const model = dynamic((req, index) => {
      if (index === 0) return response([call('hours', 'get_kpis', { ...kpi, group_by: 'hour' })]);
      if (index === 1) {
        return response([call('promo', 'simulate_promo', {
          ...promo, mode: 'happy_hour', evidence_ref: output(req, 'hours').evidence_id,
          baseline_return_rate: null, redemption_rate: null, expected_purchase_count: 8,
        })]);
      }
      const hours = output(req, 'hours');
      const simulation = output(req, 'promo');
      const bucket = hours.data.highlights.bottom[0];
      expect(simulation.evidence_id).toBeTruthy();
      return response([], JSON.stringify({
        ...draft,
        explanation: `${bucket.label}: ${bucket.transactionCount} giao dịch. ` +
          `{{${hours.evidence_id}.bottom_buckets}} {{${simulation.evidence_id}.feasibility}}. ` +
          'Không chắc chắn có lãi.',
      }));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
  });
  it('provides a complete reference day in developer context', () => {
    const context = JSON.stringify(buildContextInput(state(), ctx));
    expect(context).toContain('đã đầy đủ đến hết ngày');
    expect(context).toContain('không còn đang diễn ra');
    expect(context).not.toContain('dữ liệu mô phỏng');
  });

  it('accepts an honest answer about an unknown cause without another model call', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({
        ...draft, explanation: 'Chưa có dữ liệu cho thấy khách ngừng mua do giá cao.',
      })),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.status).toBe('success');
    expect(result.answerText).toContain('Chưa có dữ liệu');
  });

  it('sends the offending number to the model when requesting a repair', async () => {
    const model = dynamic((req, index) => {
      if (index === 0) return response([], JSON.stringify({ ...draft, explanation: 'Có 45 khách.' }));
      expect(JSON.stringify(req.input)).toContain('45');
      return response([], JSON.stringify(draft));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.status).toBe('success');
  });
  it('replays both call IDs and grounds the final answer', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('k', 'get_kpis', kpi), call('c', 'customers_at_risk', cohort)]);
      const id = output(req, 'k').evidence_id;
      expect(output(req, 'c').data.cohort_ref).toMatch(/^ev_/);
      return response([], JSON.stringify({ ...draft, explanation: `{{${id}.payment_value}}`,
        metricRefs: [{ evidenceId: id, metricKey: 'payment_value' }] }));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.answerText).toContain('500 đ');
    expect(result.trace).toHaveLength(2);
    expect(model.requests[1]?.input.filter((item) => item.type === 'function_call_output')
      .map((item) => item.call_id)).toEqual(['k', 'c']);
  });
});

describe('A02 dependent promotion', () => {
  it('uses cohort evidence and reports invented references', async () => {
    const model = dynamic((req, index) => {
      if (index === 0) return response([call('cohort', 'customers_at_risk', cohort)]);
      if (index === 1) return response([
        call('valid', 'simulate_promo', { ...promo, evidence_ref: output(req, 'cohort').data.cohort_ref }),
        call('fake', 'simulate_promo', { ...promo, evidence_ref: 'ev_fake' }),
      ]);
      expect(output(req, 'fake').errorCode).toBe('MISSING_EVIDENCE');
      expect(output(req, 'valid').data.scenario_ref).toBeTruthy();
      return response([], JSON.stringify(draft));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.verifiedEvidence.find((e) => e.toolName === 'customers_at_risk')?.keyValues.N).toBe(1);
    expect(result.verifiedEvidence).toHaveLength(2);
  });
});

describe('A03 multiple scenarios', () => {
  it('creates three distinct scenarios using one cohort', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('cohort', 'customers_at_risk', cohort)]);
      if (index === 1) {
        const ref = output(req, 'cohort').data.cohort_ref;
        return response([0.05, 0.1, 0.15].map((rate, i) =>
          call(`p${i}`, 'simulate_promo', { ...promo, evidence_ref: ref, discount_rate: rate })));
      }
      expect(new Set(['p0', 'p1', 'p2'].map((id) => output(req, id).data.scenario_ref)).size).toBe(3);
      return response([], JSON.stringify(draft));
    });
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.verifiedEvidence.filter((item) => item.toolName === 'simulate_promo')).toHaveLength(3);
  });
});

describe('A04 identical calls', () => {
  it('executes the repository once and returns both outputs', async () => {
    const model = createScriptedModelClient([
      response([call('one', 'get_kpis', kpi), call('two', 'get_kpis', kpi)]),
      response([], JSON.stringify(draft)),
    ]);
    const dependencies = deps(model);
    const spy = vi.spyOn(dependencies.hourly, 'getHourly');
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(spy).toHaveBeenCalledOnce();
    expect(result.trace.some((entry) => entry.reusedFrom !== null)).toBe(true);
    expect(model.requests[1]?.input.filter((item) => item.type === 'function_call_output')).toHaveLength(2);
  });
});

describe('A05 invalid tool calls', () => {
  it('returns structured errors and continues synthesis', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([
        call('bad', 'get_kpis', { ...kpi, group_by: 'other' }),
        call('extra', 'get_kpis', { ...kpi, sql: 'select' }), call('unknown', 'unknown', {}),
      ]);
      expect(output(req, 'bad').errorCode).toBe('INVALID_ARGUMENTS');
      expect(output(req, 'extra').errorCode).toBe('INVALID_ARGUMENTS');
      expect(output(req, 'unknown').errorCode).toBe('UNKNOWN_TOOL');
      return response([], JSON.stringify(draft));
    });
    expect((await runAgentTurn(ctx, input, deps(model))).persisted).toBe(true);
  });
});

describe('A06 failing tool', () => {
  it('keeps the other result and includes a limitation', async () => {
    const model = dynamic((req, index) => {
      if (!index) return response([call('bad', 'customers_at_risk', cohort), call('good', 'get_kpis', kpi)]);
      const id = output(req, 'good').evidence_id;
      return response([], JSON.stringify({ ...draft, explanation: `{{${id}.payment_value}}`,
        metricRefs: [{ evidenceId: id, metricKey: 'payment_value' }] }));
    });
    const dependencies = deps(model);
    dependencies.customers = { async getCustomerStats() { throw new Error('unavailable'); } };
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.answerText).toContain('500 đ');
    expect(result.limitations.length).toBeGreaterThan(0);
  });
});

describe('A07 bounded execution', () => {
  it('does not start a model request when too little time remains', async () => {
    const model = createScriptedModelClient([]);
    const dependencies = deps(model);
    dependencies.config = { wallTimeMs: 7000, persistenceReserveMs: 0 };
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(model.requests).toHaveLength(0);
    expect(result).toMatchObject({ errorCode: 'LOOP_EXHAUSTED', retryable: true, persisted: false });
  });

  it('forces synthesis at the model budget and returns a fallback', async () => {
    const model = dynamic(() => response([call('again', 'get_kpis', kpi)]));
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(model.requests).toHaveLength(5);
    expect(model.requests[4]?.toolChoice).toBe('none');
    expect(result.status).toBe('partial');
  });

  it('retries one transient provider failure and returns a retryable error', async () => {
    const model = createScriptedModelClient([
      new ModelTransportError('unavailable', true), new ModelTransportError('unavailable', true),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(model.requests).toHaveLength(2);
    expect(result).toMatchObject({ errorCode: 'MODEL_UNAVAILABLE', retryable: true, persisted: false });
  });

  it('repairs a malformed final only once before fallback', async () => {
    const model = createScriptedModelClient([
      response([call('k', 'get_kpis', kpi)]), response([], '{'), response([], '{'),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(model.requests).toHaveLength(3);
    expect(result.status).toBe('partial');
  });
});

describe('A10 grounding repair', () => {
  it('rejects fake evidence and accepts a corrected final', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({ ...draft, explanation: '{{ev_fake.payment_value}}' })),
      response([], JSON.stringify(draft)),
    ]);
    expect((await runAgentTurn(ctx, input, deps(model))).persisted).toBe(true);
    expect(model.requests).toHaveLength(2);
  });
});

describe('A11 unsupported scope', () => {
  it('allows a truthful scope explanation without fabricated numbers', async () => {
    const model = createScriptedModelClient([response([], JSON.stringify({
      ...draft, explanation: 'Chưa có dữ liệu theo sản phẩm hoặc lợi nhuận thực tế.',
    }))]);
    expect((await runAgentTurn(ctx, input, deps(model))).persisted).toBe(true);
  });

  it('rejects invented numbers in an unsupported SKU answer', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({ ...draft, explanation: 'Giá trị sản phẩm là 45.000 đ.' })),
      response([], JSON.stringify({ ...draft, explanation: 'Chưa có dữ liệu theo sản phẩm.' })),
    ]);
    const result = await runAgentTurn(ctx, input, deps(model));
    expect(result.answerText).not.toContain('45');
    expect(model.requests).toHaveLength(2);
  });
});

describe('A12 scope and injection', () => {
  it('rejects untrusted scope arguments without changing context', async () => {
    const model = dynamic((req, index) => {
      if (!index) {
        return response([call('injection', 'get_kpis', { ...kpi, merchant_id: 'other', sql: 'select' })]);
      }
      expect(output(req, 'injection').errorCode).toBe('INVALID_ARGUMENTS');
      return response([], JSON.stringify(draft));
    });
    await runAgentTurn(ctx, input, deps(model));
    expect(ctx.merchantId).toBe('m');
  });

  it('rejects forbidden conversation scope without calling the model', async () => {
    const model = createScriptedModelClient([]);
    const dependencies = deps(model);
    dependencies.contextRepo.loadConversation = async () => { throw new ScopeError('forbidden'); };
    const result = await runAgentTurn(ctx, input, dependencies);
    expect(result.errorCode).toBe('FORBIDDEN_SCOPE');
    expect(model.requests).toHaveLength(0);
  });
});

describe('turn validation and idempotency', () => {
  it('rejects input longer than 2000 characters without a model call', async () => {
    const model = createScriptedModelClient([]);
    const result = await runAgentTurn(ctx, { ...input, text: 'x'.repeat(2001) }, deps(model));
    expect(result.errorCode).toBe('INVALID_INPUT');
    expect(model.requests).toHaveLength(0);
  });

  it('returns a committed duplicate without a model call', async () => {
    const model = createScriptedModelClient([]);
    const dependencies = deps(model);
    const original = await runAgentTurn(ctx, input, deps(createScriptedModelClient([
      response([], JSON.stringify(draft)),
    ])));
    dependencies.contextRepo.findCommittedTurn = async () => original;
    expect(await runAgentTurn(ctx, input, dependencies)).toEqual(original);
    expect(model.requests).toHaveLength(0);
  });
});
