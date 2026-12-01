import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { buildContextInput } from '../../src/agent/context-loader';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn, type AgentDeps } from '../../src/agent/orchestrator';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import type { ModelClient, ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { customer, customerRepo } from '../helpers/customer-fixture';
import { ctx, fixture, row } from '../helpers/hourly-fixture';

function response(output: ModelItem[], outputText: string | null = null): ModelResponse {
  return { id: 'response', status: 'completed', output, outputText, refusal: null,
    usage: { inputTokens: 0, outputTokens: 0 } };
}

function call(callId: string, name: string, args: object): ModelItem {
  return { type: 'function_call', call_id: callId, name, arguments: JSON.stringify(args) };
}

function toolOutput(request: ModelRequest, callId: string): Record<string, unknown> {
  const item = request.input.find((entry) =>
    entry.type === 'function_call_output' && entry.call_id === callId);
  return JSON.parse(String(item?.output)) as Record<string, unknown>;
}

function finalDraft(scenarioRef: string): ModelResponse {
  return response([], JSON.stringify({
    status: 'partial', explanation: 'Có thể xem xét kịch bản theo các giả định.', metricRefs: [],
    recommendations: [{ text: 'Tiếp tục xem xét kịch bản này.', evidenceIds: [], scenarioRef }],
    followUpQuestion: null,
  }));
}

function scripted(handler: (request: ModelRequest, index: number) => ModelResponse): ModelClient {
  const steps: ModelResponse[] = [];
  const client = createScriptedModelClient(steps);
  return {
    generate(request) {
      steps.push(handler(request, client.requests.length));
      return client.generate(request);
    },
  };
}

const promoArgs = {
  mode: 'targeted_retention', evidence_ref: null, scenario_ref: null, discount_rate: 0.1,
  gross_margin_rate: null, cost_ratio: null, baseline_return_rate: null, redemption_rate: null,
  fixed_cost_vnd: null, duration_days: null, expected_purchase_count: null,
  merchant_provided_fields: [], illustrative_margin: false,
};

describe('D1 scenario persistence across agent turns', () => {
  it('preserves a prior scenario and resolves its margin in a new scenario', async () => {
    await env.DB.prepare(
      'INSERT INTO dim_merchant VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind('m', 'Cửa hàng', 'cafe', 'Asia/Ho_Chi_Minh', 8, 10, '{}', 'now').run();
    const repo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
    const common = {
      contextRepo: repo, commitVerifiedTurn: createCommitVerifiedTurn(repo), buildContextInput,
      customers: customerRepo([customer()]),
      hourly: fixture([
        { ...row('2026-11-30', 8, 400, 4), identifiedCount: 4, identifiedPaymentValue: 400 },
        row('2026-11-30', 9, 100, 1),
      ]),
    };
    const firstModel = scripted((request, index) => {
      if (index === 0) return response([call('cohort', 'customers_at_risk', { limit: 10, sort_by: null })]);
      if (index === 1) {
        const data = toolOutput(request, 'cohort').data as Record<string, unknown>;
        return response([
          call('simulation', 'simulate_promo', { ...promoArgs, evidence_ref: data.cohort_ref }),
        ]);
      }
      const data = toolOutput(request, 'simulation').data as Record<string, unknown>;
      return finalDraft(String(data.scenario_ref));
    });
    const first = await runAgentTurn(ctx, {
      conversationId: 'integration', clientRequestId: 'turn-1', text: 'Thử giảm giá 10%.',
    }, { ...common, model: firstModel } satisfies AgentDeps);
    expect(first.persisted).toBe(true);
    expect(first.scenarioSnapshots).toHaveLength(1);
    const snapshot = first.scenarioSnapshots[0] as { scenario: { scenarioId: string } };
    const firstScenario = snapshot.scenario.scenarioId;

    const secondModel = createScriptedModelClient([finalDraft(firstScenario)]);
    const second = await runAgentTurn(ctx, {
      conversationId: 'integration', clientRequestId: 'turn-2', text: 'Nhắc lại kịch bản vừa xem.',
    }, { ...common, model: secondModel });
    expect(second.persisted).toBe(true);
    expect(second.scenarioSnapshots).toHaveLength(0);
    expect(second.answerText).toContain('Mô phỏng:');
    const count = await env.DB.prepare(
      'SELECT COUNT(*) AS count FROM ai_recommendation WHERE scenario_id = ?',
    )
      .bind(firstScenario).first<{ count: number }>();
    expect(count?.count).toBe(1);
    const carried = await env.DB.prepare(
      'SELECT evidence_json FROM ai_recommendation WHERE message_id = ?',
    ).bind(second.assistantMessageId).first<{ evidence_json: string }>();
    const carriedEvidence = JSON.parse(carried!.evidence_json) as Array<{
      keyValues: { scenario_id: string };
    }>;
    expect(carriedEvidence.some((item) => item.keyValues.scenario_id === firstScenario)).toBe(true);

    const thirdModel = scripted((request, index) => {
      if (index === 0) return response([call('updated', 'simulate_promo', {
        ...promoArgs, mode: null, scenario_ref: firstScenario, discount_rate: null,
        gross_margin_rate: 0.3, merchant_provided_fields: ['gross_margin_rate'],
      })]);
      const data = toolOutput(request, 'updated').data as Record<string, unknown>;
      return finalDraft(String(data.scenario_ref));
    });
    const third = await runAgentTurn(ctx, {
      conversationId: 'integration', clientRequestId: 'turn-3', text: 'Biên lợi nhuận là 30%.',
    }, { ...common, model: thirdModel });
    expect(third.persisted).toBe(true);
    const updated = third.scenarioSnapshots[0] as {
      scenario: { scenarioId: string; previousScenarioId: string; params: { m: { value: number } } };
    };
    expect(updated.scenario.scenarioId).not.toBe(firstScenario);
    expect(updated.scenario.previousScenarioId).toBe(firstScenario);
    expect(updated.scenario.params.m.value).toBe(0.3);
    const margin = await env.DB.prepare(
      `SELECT actual_value_json, resolved_by_message_id FROM ai_assumption
       WHERE scenario_id = ? AND parameter = ?`,
    ).bind(firstScenario, 'm').first<{ actual_value_json: string; resolved_by_message_id: string }>();
    expect(JSON.parse(margin!.actual_value_json)).toBe(0.3);
    expect(margin?.resolved_by_message_id).toBe(third.userMessageId);
  });
});
