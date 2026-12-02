import type {
  ConversationState, ContextRepo, ModelResponse, TurnResult, VerifiedTurnOutcome,
} from '../../src/domain/ports';
import { ctx, fixture, merchant, row } from './hourly-fixture';
import { customer, customerRepo } from './customer-fixture';

export { ctx };
export function state(): ConversationState {
  return {
    conversationId: 'conversation', exists: false, lastSequenceNo: 0, recentMessages: [],
    activeScenario: null,
    scenarios: [], unresolvedAssumptions: [], priorEvidence: [], merchant,
  };
}

export function fakeRepo(): ContextRepo {
  return {
    async findCommittedTurn() { return null; },
    async loadConversation() { return state(); },
    async commitTurn() { return { ok: true }; },
    async listHistory() { return { messages: [], assumptions: [], recommendations: [] }; },
  };
}

export const hourly = () => fixture([
  { ...row('2026-11-30', 8, 400, 4), identifiedCount: 4, identifiedPaymentValue: 400 },
  row('2026-11-30', 9, 100, 1),
]);
export const customers = () => customerRepo([customer()]);
export const input = { conversationId: 'conversation', clientRequestId: 'request', text: 'Xin chào' };
export const draft = {
  status: 'success', explanation: 'Xin chào.', metricRefs: [], recommendations: [], followUpQuestion: null,
  suggestedQuestions: [],
};
export function response(output: ModelResponse['output'], outputText: string | null = null): ModelResponse {
  return { id: 'response', status: 'completed', output, outputText, refusal: null,
    usage: { inputTokens: 1, outputTokens: 1 } };
}
export function committed(outcome: VerifiedTurnOutcome): TurnResult {
  return {
    status: outcome.status, conversationId: input.conversationId,
    userMessageId: 'user', assistantMessageId: 'assistant',
    answerText: outcome.answerText, verifiedEvidence: outcome.compactEvidence, scenarioSnapshots: [],
    assumptions: outcome.assumptions, limitations: outcome.limitations,
    followUpQuestion: outcome.followUpQuestion,
    suggestedQuestions: outcome.suggestedQuestions,
    trace: outcome.trace, persisted: true, retryable: false, errorCode: null, usage: outcome.usage,
  };
}
