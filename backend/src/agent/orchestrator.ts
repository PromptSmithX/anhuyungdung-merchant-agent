import type { RequestContext } from '../domain/context';
import { ModelTransportError, ScopeError } from '../domain/ports';
import type {
  BuildContextInput, CommitVerifiedTurn, ContextRepo, ConversationState, FunctionCallItem, ModelClient, ModelItem,
  ModelResponse, TraceEntry, TurnInput, TurnResult, VerifiedTurnOutcome,
} from '../domain/ports';
import { composeFallback, validateAndGround } from './grounding';
import { simulatePromotion } from '../services/promotion-simulation';
import { FINAL_ANSWER_SCHEMA, SYSTEM_POLICY } from './prompt';
import { createToolRegistry, compactEvidence, TOOL_DEFINITIONS, type RegistryDeps } from './tool-registry';

export interface AgentDeps extends RegistryDeps {
  model: ModelClient;
  contextRepo: ContextRepo;
  buildContextInput: BuildContextInput;
  commitVerifiedTurn: CommitVerifiedTurn;
  config?: {
    maxModelCalls?: number;
    maxToolCalls?: number;
    concurrency?: number;
    wallTimeMs?: number;
    persistenceReserveMs?: number;
    maxOutputTokens?: number;
  };
}

function errorResult(
  input: TurnInput | null | undefined, code: string, retryable: boolean, start: number,
): TurnResult {
  return {
    diagnostics: { groundingErrors: [], usedFallback: false },
    status: 'error', conversationId: input?.conversationId ?? '',
    userMessageId: null, assistantMessageId: null,
    answerText: retryable ? 'Chưa thể hoàn tất lúc này, vui lòng thử lại.' : 'Không thể xử lý yêu cầu này.',
    verifiedEvidence: [], scenarioSnapshots: [], assumptions: [], limitations: [], followUpQuestion: null,
    suggestedQuestions: [],
    trace: [], persisted: false, retryable, errorCode: code,
    usage: { modelCalls: 0, toolCalls: 0, inputTokens: 0, outputTokens: 0, latencyMs: Date.now() - start },
  };
}

function callsFrom(output: ModelItem[]): FunctionCallItem[] {
  return output.filter((item): item is ModelItem & FunctionCallItem =>
    item.type === 'function_call' && typeof item.call_id === 'string' &&
    typeof item.name === 'string' && typeof item.arguments === 'string');
}

async function mapConcurrent<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      results[index] = await run(items[index]!);
    }
  }
  await Promise.allSettled(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

export async function runAgentTurn(
  ctx: RequestContext, input: TurnInput, deps: AgentDeps,
): Promise<TurnResult> {
  const start = Date.now();
  if (!input || typeof input.text !== 'string' || !input.text.trim() || input.text.length > 2000 ||
    typeof input.conversationId !== 'string' || !input.conversationId.trim() ||
    typeof input.clientRequestId !== 'string' || !input.clientRequestId.trim()) {
    return errorResult(input, 'INVALID_INPUT', false, start);
  }
  let state;
  try {
    const committed = await deps.contextRepo.findCommittedTurn(
      ctx, input.conversationId, input.clientRequestId,
    );
    if (committed) return { ...committed, suggestedQuestions: committed.suggestedQuestions ?? [] };
    state = await deps.contextRepo.loadConversation(ctx, input.conversationId);
    if (state.merchant.merchantId !== ctx.merchantId || state.conversationId !== input.conversationId) {
      throw new ScopeError('Conversation scope mismatch');
    }
  } catch (error) {
    return errorResult(input, error instanceof ScopeError ? 'FORBIDDEN_SCOPE' : 'CONTEXT_UNAVAILABLE',
      !(error instanceof ScopeError), start);
  }
  let priorUserTexts: string[] | null = state.recentMessages
    .filter((message) => message.role === 'user').map((message) => message.content);
  // The model sees bounded recent history, but chips must not repeat older questions either.
  if (state.lastSequenceNo > state.recentMessages.length) {
    try {
      const history = await deps.contextRepo.listHistory(ctx, input.conversationId);
      priorUserTexts = history.messages.filter((message) => message.role === 'user')
        .map((message) => message.content);
    } catch {
      // If full history is unavailable, omit chips without failing the answer.
      priorUserTexts = null;
    }
  }
  const config = deps.config ?? {};
  const maxModels = Math.max(1, config.maxModelCalls ?? 5);
  const maxTools = Math.max(0, config.maxToolCalls ?? 8);
  const concurrency = Math.max(1, config.concurrency ?? 3);
  // D1 queries are not assumed cancellable: gate new work, bound concurrency, and await started queries.
  const deadline = start + (config.wallTimeMs ?? 60_000) - (config.persistenceReserveMs ?? 5_000);
  const registry = createToolRegistry(ctx, state, deps, input.text);
  const transcript: ModelItem[] = [
    ...deps.buildContextInput(state, ctx, input.entryContext),
    { type: 'message', role: 'user', content: input.text },
  ];
  const trace: TraceEntry[] = [];
  const toolLimitations: Array<{ round: number; toolName: string; budgetExceeded: boolean; message: string }> = [];
  const succeededRoundsByTool = new Map<string, number>();
  const activeLimitations = () =>
    toolLimitations
      .filter((entry) => entry.budgetExceeded || (succeededRoundsByTool.get(entry.toolName) ?? 0) <= entry.round)
      .map((entry) => entry.message);
  const usage = { modelCalls: 0, toolCalls: 0, inputTokens: 0, outputTokens: 0, latencyMs: 0 };
  const groundingErrors: string[][] = [];
  let repaired = false;
  let transportRetried = false;
  let unavailable = false;

  while (usage.modelCalls < maxModels && deadline - Date.now() >= 8_000) {
    let response: ModelResponse;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(1, deadline - Date.now()));
    usage.modelCalls++;
    try {
      response = await deps.model.generate({
        instructions: SYSTEM_POLICY, input: [...transcript], tools: TOOL_DEFINITIONS,
        toolChoice: usage.toolCalls >= maxTools || usage.modelCalls === maxModels ? 'none' : 'auto',
        finalSchema: { name: 'moni_answer', schema: FINAL_ANSWER_SCHEMA },
        maxOutputTokens: config.maxOutputTokens ?? 1500, signal: controller.signal,
      });
    } catch (error) {
      unavailable = true;
      if (error instanceof ModelTransportError && error.retryable && !transportRetried) {
        transportRetried = true;
        continue;
      }
      break;
    } finally {
      clearTimeout(timer);
    }
    usage.inputTokens += response.usage.inputTokens;
    usage.outputTokens += response.usage.outputTokens;
    transcript.push(...response.output);
    const calls = callsFrom(response.output);
    if (calls.length && response.status === 'completed' && !response.refusal) {
      const round = usage.modelCalls;
      const reserved = calls.map((call) => ({ call, allowed: usage.toolCalls++ < maxTools }));
      const outputs = await mapConcurrent(reserved, concurrency, async ({ call, allowed }) => {
        const started = Date.now();
        if (!allowed || deadline - Date.now() < 8_000) {
          toolLimitations.push({
            round,
            toolName: call.name,
            budgetExceeded: true,
            message: 'Một phần phân tích chưa thực hiện được vì đã hết thời gian hoặc lượt gọi.',
          });
          trace.push({
            callId: call.call_id, toolName: call.name, args: null, evidenceId: null, status: 'rejected',
            errorCode: 'BUDGET_EXCEEDED', durationMs: Date.now() - started,
            artifactVersion: ctx.snapshot.version, reusedFrom: null,
          });
          return { ok: false, errorCode: 'BUDGET_EXCEEDED', message: 'Đã hết lượt gọi công cụ.' };
        }
        try {
          const result = await registry.execute(call.name, call.arguments);
          const errorCode = typeof result.output.errorCode === 'string' ? result.output.errorCode : null;
          if (errorCode) {
            toolLimitations.push({
              round,
              toolName: call.name,
              budgetExceeded: false,
              message: 'Một phần phân tích chưa thực hiện được; vui lòng thử lại.',
            });
          } else {
            succeededRoundsByTool.set(call.name, Math.max(succeededRoundsByTool.get(call.name) ?? 0, round));
          }
          trace.push({
            callId: call.call_id, toolName: call.name, args: result.args,
            evidenceId: result.evidence?.evidenceId ?? null,
            status: result.evidence?.result.status ?? 'rejected', errorCode,
            durationMs: Date.now() - started, artifactVersion: ctx.snapshot.version,
            reusedFrom: result.reusedFrom,
          });
          return result.output;
        } catch {
          toolLimitations.push({
            round,
            toolName: call.name,
            budgetExceeded: false,
            message: 'Một phần phân tích chưa thực hiện được; vui lòng thử lại.',
          });
          trace.push({
            callId: call.call_id, toolName: call.name, args: null, evidenceId: null, status: 'rejected',
            errorCode: 'TOOL_ERROR', durationMs: Date.now() - started,
            artifactVersion: ctx.snapshot.version, reusedFrom: null,
          });
          return { ok: false, errorCode: 'TOOL_ERROR', message: 'Công cụ tạm thời không hoạt động.' };
        }
      });
      for (let i = 0; i < calls.length; i++) {
        transcript.push({
          type: 'function_call_output', call_id: calls[i]!.call_id, output: JSON.stringify(outputs[i]),
        });
      }
      continue;
    }
    let draft: unknown = null;
    if (response.status === 'completed' && !response.refusal && response.outputText) {
      try { draft = JSON.parse(response.outputText); } catch { draft = null; }
    }
    const requestedScenarios = draft && typeof draft === 'object' &&
      Array.isArray((draft as Record<string, unknown>).recommendations)
      ? ((draft as Record<string, unknown>).recommendations as Array<Record<string, unknown>>)
        .map((recommendation) => recommendation?.scenarioRef)
        .filter((id): id is string => typeof id === 'string')
      : [];
    const priorScenarios = requestedScenarios.flatMap((id) => {
      const scenario = registry.resolveScenario(id);
      if (!scenario) return [];
      const recalculated = simulatePromotion({
        scenarioId: scenario.scenarioId, mode: null, base: scenario, evidence: null,
        overrides: {}, illustrativeMargin: false,
      }, ctx).data;
      if (!recalculated) return [];
      return [{ ...recalculated, scenario }];
    });
    const grounded = validateAndGround(draft, {
      evidence: registry.evidence, priorEvidence: state.priorEvidence.filter(
        (item) => item.artifactVersion === ctx.snapshot.version,
      ), userText: input.text, limitations: activeLimitations(), priorScenarios, snapshot: ctx.snapshot,
      priorUserTexts: priorUserTexts ?? [],
    });
    if (grounded.ok) {
      const value = grounded.value;
      const prior = [...registry.referencedPriorEvidence, ...value.referencedPriorEvidence];
      usage.latencyMs = Date.now() - start;
      const outcome: VerifiedTurnOutcome = {
        status: value.draft.status, answerText: value.answerText,
        followUpQuestion: value.draft.followUpQuestion,
        suggestedQuestions: priorUserTexts === null ? [] : value.suggestedQuestions,
        limitations: value.limitations, assumptions: value.assumptions, evidence: registry.evidence,
        referencedPriorEvidence: [...new Map(prior.map((item) => [item.evidenceId, item])).values()],
        recommendations: value.recommendations, trace,
        compactEvidence: registry.evidence.map(compactEvidence), usage,
        referencedEvidenceIds: value.usedEvidenceIds,
      };
      const result = await deps.commitVerifiedTurn(ctx, input, state, outcome);
      return { ...result, diagnostics: { groundingErrors, usedFallback: false } };
    }
    groundingErrors.push(grounded.errors);
    if (repaired) break;
    repaired = true;
    transcript.push({
      type: 'message', role: 'user',
      content: `Hãy sửa câu trả lời theo các lỗi xác minh: ${grounded.errors.join(' ')}`,
    });
  }
  const fallback = composeFallback(registry.evidence, input.text);
  if (fallback.answerText) {
    const allLimitations = [...new Set([
      ...activeLimitations(), ...registry.evidence.flatMap((e) => e.result.limitations),
    ])];
    usage.latencyMs = Date.now() - start;
    const result = await deps.commitVerifiedTurn(ctx, input, state, {
      status: 'partial',
      answerText: [fallback.answerText, ...allLimitations.map((item) => `Lưu ý: ${item}`)].join('\n'),
      followUpQuestion: null,
      suggestedQuestions: fallback.suggestedQuestions,
      limitations: allLimitations, assumptions: registry.evidence.flatMap((e) => e.result.assumptions),
      evidence: registry.evidence, compactEvidence: registry.evidence.map(compactEvidence),
      referencedPriorEvidence: registry.referencedPriorEvidence, recommendations: [], trace, usage,
    });
    return { ...result, diagnostics: { groundingErrors, usedFallback: true } };
  }
  const result = errorResult(input, unavailable ? 'MODEL_UNAVAILABLE' : 'LOOP_EXHAUSTED', true, start);
  return {
    ...result, diagnostics: { groundingErrors, usedFallback: false }, trace,
    usage: { ...usage, latencyMs: Date.now() - start },
  };
}
