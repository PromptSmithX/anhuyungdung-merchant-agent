import { describe, expect, it } from 'vitest';
import { buildContextInput } from '../../src/agent/context-loader';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn } from '../../src/agent/orchestrator';
import {
  committed,
  ctx,
  customers,
  draft,
  fakeRepo,
  hourly,
  input,
  response,
  state,
} from '../helpers/agent-fixtures';

describe('entryContext handling', () => {
  it('includes valid entryContext with targetDate in the developer context block as untrusted hint', () => {
    const built = buildContextInput(state(), ctx, {
      source: 'ledger_chart',
      targetDate: '2026-11-23',
      artifactVersion: ctx.snapshot.version,
    });
    const devText = JSON.stringify(built[0]);
    expect(devText).toContain('Gợi ý ngữ cảnh UI');
    expect(devText).toContain('chưa kiểm chứng');
    expect(devText).toContain('2026-11-23');
    expect(devText).toContain('ledger_chart');
  });

  it('drops entryContext when artifactVersion mismatches or dates fall outside snapshot', () => {
    const mismatched = buildContextInput(state(), ctx, {
      source: 'ledger_chart',
      targetDate: '2026-10-14',
      artifactVersion: 'snap-wrong-version',
    });
    expect(JSON.stringify(mismatched[0])).not.toContain('Gợi ý ngữ cảnh UI');
    expect(JSON.stringify(mismatched[0])).not.toContain('2026-10-14');

    const outOfRange = buildContextInput(state(), ctx, {
      source: 'ledger_chart',
      targetDate: '2026-12-01', // endLocalDateExclusive (outside)
      artifactVersion: ctx.snapshot.version,
    });
    expect(JSON.stringify(outOfRange[0])).not.toContain('Gợi ý ngữ cảnh UI');
    expect(JSON.stringify(outOfRange[0])).not.toContain('ledger_chart');
  });

  it('passes entryContext through orchestrator without treating it as verified evidence', async () => {
    const model = createScriptedModelClient([
      response([], JSON.stringify({ ...draft, explanation: 'Ngày 23/11 cần kiểm tra.' })),
    ]);
    const result = await runAgentTurn(
      ctx,
      {
        ...input,
        text: 'Ngày này có gì bất thường không?',
        entryContext: {
          source: 'heatmap',
          targetDate: '2026-11-23',
          isoWeekday: 1,
          hourStart: 9,
          hourEndExclusive: 12,
          artifactVersion: ctx.snapshot.version,
        },
      },
      {
        model,
        contextRepo: fakeRepo(),
        buildContextInput,
        commitVerifiedTurn: async (_ctx, _input, _state, outcome) => committed(outcome),
        hourly: hourly(),
        customers: customers(),
      },
    );
    expect(result.persisted).toBe(true);
    expect(result.verifiedEvidence).toEqual([]);
    const sentDev = JSON.stringify(model.requests[0]?.input[0]);
    expect(sentDev).toContain('2026-11-23');
    expect(sentDev).toContain('heatmap');
  });
});
