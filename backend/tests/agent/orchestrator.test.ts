import { describe, expect, it, vi } from 'vitest';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn } from '../../src/agent/orchestrator';
import { committed, ctx, customers, draft, fakeRepo, hourly, input, response } from '../helpers/agent-fixtures';

describe('agent turn', () => {
  it('persists a scope answer after unsupported causal drafts without evidence', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({ ...draft, explanation: 'Khách ngừng mua do giá cao.' })),
      response([], JSON.stringify({ ...draft, explanation: 'Nguyên nhân là giá cao.' })),
    ]);
    const commit = vi.fn(async (_ctx, _input, _state, outcome) => committed(outcome));
    const result = await runAgentTurn(ctx, input, {
      model, contextRepo: fakeRepo(), buildContextInput: () => [], commitVerifiedTurn: commit,
      hourly: hourly(), customers: customers(),
    });
    expect(result.status).toBe('partial');
    expect(result.persisted).toBe(true);
    expect(result.answerText).toContain('chưa có dữ liệu để kết luận nguyên nhân');
    expect(result.diagnostics?.groundingErrors).toHaveLength(2);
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
