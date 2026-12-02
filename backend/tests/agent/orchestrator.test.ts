import { describe, expect, it, vi } from 'vitest';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn } from '../../src/agent/orchestrator';
import { committed, ctx, customers, draft, fakeRepo, hourly, input, response, state } from '../helpers/agent-fixtures';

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
});
