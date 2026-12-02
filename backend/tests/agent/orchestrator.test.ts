import { describe, expect, it, vi } from 'vitest';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn, type AgentStreamEvent } from '../../src/agent/orchestrator';
import { committed, ctx, customers, draft, fakeRepo, hourly, input, response, state } from '../helpers/agent-fixtures';
import type { ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';

describe('agent turn', () => {
  it('passes earlier user messages to suggestion filtering and commits only relevant new questions', async () => {
    const repo = fakeRepo();
    repo.loadConversation = async () => ({ ...state(), recentMessages: [{
      messageId: 'old-user', role: 'user', sequenceNo: 1, content: 'Buổi tối bán sao?',
      clientRequestId: 'old-request', contextSnapshot: null, dataAsOf: null, createdAt: 'now',
    }] });
    const model = createScriptedModelClient([response([], JSON.stringify({ ...draft,
      followUpQuestion: 'Cửa hàng đóng lúc nào ạ?',
      suggestedQuestions: [' BUỔI TỐI  bán sao? ', 'Nên làm gì để buổi tối đông hơn?'],
    }))]);
    const result = await runAgentTurn(ctx, input, {
      model, contextRepo: repo, buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(), customers: customers(),
    });
    expect(result.suggestedQuestions).toEqual(['Nên làm gì để buổi tối đông hơn?']);
    expect(result.followUpQuestion).toBe('Cửa hàng đóng lúc nào ạ?');
    expect(result.answerText).not.toContain(result.followUpQuestion);
    expect(model.requests).toHaveLength(1);
    expect(model.requests[0]?.finalSchema?.schema.required).toContain('suggestedQuestions');
    expect(model.requests[0]?.finalSchema?.schema.properties).toMatchObject({
      suggestedQuestions: { type: 'array', items: { type: 'string' }, maxItems: 3 },
    });
  });

  it('returns empty suggestions when the model is unavailable', async () => {
    const result = await runAgentTurn(ctx, input, {
      model: { async generate() { throw new Error('offline'); } },
      contextRepo: fakeRepo(), buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(), customers: customers(),
    });
    expect(result.status).toBe('error');
    expect(result.suggestedQuestions).toEqual([]);
  });

  it.each([false, true])('checks questions older than recent history without failing on read errors (%s)', async (historyFails) => {
    const repo = fakeRepo();
    repo.loadConversation = async () => ({ ...state(), exists: true, lastSequenceNo: 14 });
    repo.listHistory = vi.fn(async () => {
      if (historyFails) throw new Error('history unavailable');
      return { messages: [{
        messageId: 'old-user', role: 'user' as const, sequenceNo: 1, content: 'Buổi tối bán sao?',
        clientRequestId: 'old-request', contextSnapshot: null, dataAsOf: null, createdAt: 'now',
      }], assumptions: [], recommendations: [] };
    });
    const result = await runAgentTurn(ctx, input, {
      model: createScriptedModelClient([response([], JSON.stringify({ ...draft,
        suggestedQuestions: ['BUỔI TỐI BÁN SAO?', 'Nên làm gì tiếp?'],
      }))]),
      contextRepo: repo, buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(), customers: customers(),
    });
    expect(result.persisted).toBe(true);
    expect(result.suggestedQuestions).toEqual(historyFails ? [] : ['Nên làm gì tiếp?']);
    expect(repo.listHistory).toHaveBeenCalledOnce();
  });

  it('accepts a causal question response without numbers', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({ ...draft, explanation: 'Chưa đủ dữ liệu để xác định nguyên nhân.' })),
      response([], JSON.stringify({ ...draft, explanation: 'Nguyên nhân là giá cao.' })),
    ]);
    const commit = vi.fn(async (_ctx, _input, _state, outcome) => committed(outcome));
    const result = await runAgentTurn(ctx, input, {
      model, contextRepo: fakeRepo(), buildContextInput: () => [], commitVerifiedTurn: commit,
      hourly: hourly(), customers: customers(),
    });
    expect(result.status).toBe('success');
    expect(result.persisted).toBe(true);
    expect(result.answerText).toContain('Chưa đủ dữ liệu để xác định nguyên nhân');
    expect(result.diagnostics?.groundingErrors).toHaveLength(0);
    expect(commit).toHaveBeenCalledOnce();
  });
  it('commits a validated answer before returning success', async () => {
    const model = createScriptedModelClient([response([], JSON.stringify(draft))]);
    const commit = vi.fn(async (_ctx, _input, _state, outcome) => committed(outcome));
    const result = await runAgentTurn(ctx, input, {
      model, contextRepo: fakeRepo(), buildContextInput: () => [], commitVerifiedTurn: commit,
      hourly: hourly(), customers: customers(),
    });
    expect(result.persisted).toBe(true);
    expect(commit).toHaveBeenCalledOnce();
    expect(model.requests).toHaveLength(1);
  });

  it('emits step running/done and checking events in order, populates trace labels, and matches non-streaming results', async () => {
    const callItem = (id: string, name: string, args: unknown): ModelItem => ({
      type: 'function_call', call_id: id, name, arguments: JSON.stringify(args),
    });
    const kpiArgs = {
      start_date: '2026-11-30', end_date_exclusive: '2026-12-01',
      group_by: 'hour', compare_with: 'none', hour_start: null, hour_end_exclusive: null,
    };
    const cohortArgs = { limit: 10, sort_by: null };
    const makeModel = () => {
      let step = 0;
      return {
        async generate(req: ModelRequest): Promise<ModelResponse> {
          if (step++ === 0) {
            return response([
              callItem('c_kpi', 'get_kpis', kpiArgs),
              callItem('c_cust', 'customers_at_risk', cohortArgs),
            ]);
          }
          const kpiOut = JSON.parse(String(
            req.input.find((i) => i.type === 'function_call_output' && i.call_id === 'c_kpi')?.output,
          ));
          return response([], JSON.stringify({
            ...draft,
            explanation: `Hôm nay thu {{${kpiOut.evidence_id}.payment_value}}.`,
          }));
        },
      };
    };

    const events: AgentStreamEvent[] = [];
    const withEvents = await runAgentTurn(ctx, input, {
      model: makeModel(),
      contextRepo: fakeRepo(),
      buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(),
      customers: customers(),
      onEvent(event) {
        events.push(event);
      },
    });

    const withoutEvents = await runAgentTurn(ctx, input, {
      model: makeModel(),
      contextRepo: fakeRepo(),
      buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(),
      customers: customers(),
    });

    const runningSteps = events.filter((e) => e.type === 'step' && e.step.status === 'running');
    const doneSteps = events.filter((e) => e.type === 'step' && e.step.status === 'done');
    const checkingEvents = events.filter((e) => e.type === 'checking');
    expect(runningSteps).toHaveLength(2);
    expect(doneSteps).toHaveLength(2);
    expect(checkingEvents).toHaveLength(1);
    expect(events.at(-1)).toEqual({ type: 'checking' });

    if (runningSteps[0]?.type === 'step' && doneSteps[0]?.type === 'step') {
      expect(runningSteps[0].step.detail).toBeNull();
      expect(runningSteps[0].step.durationMs).toBeNull();
      expect(doneSteps.map((e) => e.type === 'step' ? e.step.stepId : '').sort()).toEqual(['c_cust', 'c_kpi']);
    }

    expect(withEvents.trace).toHaveLength(2);
    expect(withEvents.trace[0]?.label).toContain('Xem tiền khách trả qua MoMo theo giờ · 30/11');
    expect(withEvents.trace[0]?.detail).toBe('Cao nhất 08:00–09:00 · 4 lần trả');
    expect(withEvents.trace[1]?.label).toBe('Tìm khách lâu chưa quay lại');
    expect(withEvents.trace[1]?.detail).toBe('1 khách');

    expect(withEvents.answerText).toBe(withoutEvents.answerText);
    expect(withEvents.status).toBe(withoutEvents.status);
    expect(withEvents.trace.map((t) => t.label)).toEqual(withoutEvents.trace.map((t) => t.label));
  });

  it('ignores onEvent errors, emits checking once across repair, and emits failed for budget-rejected tools', async () => {
    const callItem = (id: string, name: string, args: unknown): ModelItem => ({
      type: 'function_call', call_id: id, name, arguments: JSON.stringify(args),
    });
    const events: AgentStreamEvent[] = [];
    let callCount = 0;
    const model = {
      async generate(): Promise<ModelResponse> {
        callCount++;
        if (callCount === 1) {
          return response([
            callItem('c1', 'customers_at_risk', { limit: 5, sort_by: null }),
            callItem('c2', 'customers_at_risk', { limit: 10, sort_by: null }),
          ]);
        }
        if (callCount === 2) {
          return response([], JSON.stringify({ ...draft, explanation: 'Doanh thu hôm nay là 999.999 đ.' }));
        }
        return response([], JSON.stringify({ ...draft, explanation: 'Chưa đủ dữ liệu để kết luận.' }));
      },
    };
    const result = await runAgentTurn(ctx, input, {
      model,
      contextRepo: fakeRepo(),
      buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(),
      customers: customers(),
      config: { maxToolCalls: 1 },
      onEvent(event) {
        events.push(event);
        throw new Error('listener crashed');
      },
    });
    expect(result.persisted).toBe(true);
    expect(events.filter((e) => e.type === 'checking')).toHaveLength(1);
    const failedBudget = events.find((e) => e.type === 'step' && e.step.stepId === 'c2');
    expect(failedBudget).toMatchObject({
      type: 'step',
      step: { stepId: 'c2', toolName: 'customers_at_risk', status: 'failed', detail: null },
    });
  });

  it('runs a read_store_guide turn, grounds guide facts, and emits Vietnamese step labels', async () => {
    const callItem = (id: string, name: string, args: unknown): ModelItem => ({
      type: 'function_call', call_id: id, name, arguments: JSON.stringify(args),
    });
    const events: AgentStreamEvent[] = [];
    let turn = 0;
    const model = {
      async generate(req: ModelRequest): Promise<ModelResponse> {
        if (turn++ === 0) {
          return response([
            callItem('c_guide', 'read_store_guide', { guide: 'finance_perks' }),
          ]);
        }
        const guideOut = JSON.parse(String(
          req.input.find((i) => i.type === 'function_call_output' && i.call_id === 'c_guide')?.output,
        ));
        expect(guideOut.data.content).toContain('1,2%/tháng');
        return response([], JSON.stringify({
          ...draft,
          explanation: 'Vay Nhanh Kinh Doanh có lãi suất ưu đãi từ 1,2%/tháng và Ví Trả Sau miễn lãi đến 45 ngày.',
          metricRefs: [],
        }));
      },
    };
    const result = await runAgentTurn(ctx, { ...input, text: 'Đặc quyền tài chính có gì?' }, {
      model,
      contextRepo: fakeRepo(),
      buildContextInput: () => [],
      commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
      hourly: hourly(),
      customers: customers(),
      onEvent(event) {
        events.push(event);
      },
    });
    expect(result.status).toBe('success');
    expect(result.persisted).toBe(true);
    expect(result.diagnostics).toEqual({ groundingErrors: [], usedFallback: false });
    expect(result.trace).toHaveLength(1);
    expect(result.trace[0]).toMatchObject({
      toolName: 'read_store_guide',
      status: 'success',
      label: 'Đọc hướng dẫn đặc quyền tài chính',
      detail: 'Đặc quyền tài chính dành cho cửa hàng',
    });
    expect(events).toEqual([
      {
        type: 'step',
        step: {
          stepId: 'c_guide',
          toolName: 'read_store_guide',
          label: 'Đọc hướng dẫn đặc quyền tài chính',
          detail: null,
          status: 'running',
          durationMs: null,
        },
      },
      {
        type: 'step',
        step: {
          stepId: 'c_guide',
          toolName: 'read_store_guide',
          label: 'Đọc hướng dẫn đặc quyền tài chính',
          detail: 'Đặc quyền tài chính dành cho cửa hàng',
          status: 'done',
          durationMs: expect.any(Number),
        },
      },
      { type: 'checking' },
    ]);
  });
});
