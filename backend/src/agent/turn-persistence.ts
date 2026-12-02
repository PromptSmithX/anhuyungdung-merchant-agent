import type {
  ContextRepo,
  CommitVerifiedTurn,
  StoredAssumption,
  StoredRecommendation,
  TurnResult,
} from '../domain/ports';
import type { PromoResult, PromoParamKey, PromoScenario } from '../domain/promo';
import { buildUiCards, getOutcomeReferencedEvidenceIds } from './ui-cards';

const PERSISTABLE_PROMO_STATUSES = new Set(['success', 'partial', 'insufficient_data', 'not_feasible']);

export function createCommitVerifiedTurn(
  repo: ContextRepo,
  opts: { newId?: () => string; now?: () => string } = {},
): CommitVerifiedTurn {
  const newId = opts.newId ?? (() => crypto.randomUUID());
  const now = opts.now ?? (() => new Date().toISOString());
  return async (ctx, input, state, outcome) => {
    const userId = newId();
    const assistantId = newId();
    const timestamp = now();
    const evidence = [
      ...new Map(
        [...outcome.referencedPriorEvidence, ...outcome.compactEvidence].map((e) => [e.evidenceId, e]),
      ).values(),
    ];
    const recommendationEntries = [...outcome.recommendations];
    const coveredScenarioIds = new Set(
      outcome.recommendations
        .map((r) => r.promoResult?.scenario.scenarioId)
        .filter((id): id is string => typeof id === 'string'),
    );
    for (const item of outcome.evidence) {
      if (
        item.toolName === 'simulate_promo' &&
        item.result.data &&
        PERSISTABLE_PROMO_STATUSES.has(item.result.status)
      ) {
        const promo = item.result.data as PromoResult;
        if (!coveredScenarioIds.has(promo.scenario.scenarioId)) {
          coveredScenarioIds.add(promo.scenario.scenarioId);
          recommendationEntries.push({
            text: '',
            evidenceIds: [item.evidenceId],
            promoResult: promo,
          });
        }
      }
    }
    const promos = recommendationEntries.flatMap((r) => (r.promoResult ? [r.promoResult] : []));
    const active = promos.at(-1);
    const previous = [...state.recentMessages].reverse().find((m) => m.role === 'assistant')?.contextSnapshot;
    const cohort = [...outcome.compactEvidence].reverse().find((e) => e.toolName === 'customers_at_risk');
    const kpis = [...outcome.compactEvidence].reverse().find((e) => e.toolName === 'get_kpis');
    const kpiData = [...outcome.evidence].reverse().find((e) => e.toolName === 'get_kpis')?.result.data;
    const window = (
      kpiData as {
        effectiveWindow?: {
          startLocalDate?: unknown;
          endLocalDateExclusive?: unknown;
        };
      } | null
    )?.effectiveWindow;
    const start = window?.startLocalDate ?? kpis?.keyValues.startLocalDate ?? kpis?.keyValues.effectiveStart;
    const end =
      window?.endLocalDateExclusive ??
      kpis?.keyValues.endLocalDateExclusive ??
      kpis?.keyValues.effectiveEndExclusive;
    const lastPeriod =
      typeof start === 'string' && typeof end === 'string'
        ? { startLocalDate: start, endLocalDateExclusive: end }
        : (previous?.lastPeriod ?? null);
    const uiCards = buildUiCards(
      outcome.evidence,
      getOutcomeReferencedEvidenceIds(outcome),
      outcome.cardNotes,
    );
    const result: TurnResult = {
      status: outcome.status,
      conversationId: input.conversationId,
      userMessageId: userId,
      assistantMessageId: assistantId,
      answerText: outcome.answerText,
      verifiedEvidence: evidence,
      scenarioSnapshots: promos,
      assumptions: outcome.assumptions,
      limitations: outcome.limitations,
      followUpQuestion: outcome.followUpQuestion,
      suggestedQuestions: outcome.suggestedQuestions,
      trace: outcome.trace,
      persisted: true,
      retryable: false,
      errorCode: null,
      usage: outcome.usage,
      uiCards,
    };
    const assumptions: StoredAssumption[] = [];
    const recommendations: StoredRecommendation[] = [];
    const resolutions: Array<{
      assumptionId: string;
      actualValue: number | string;
      resolvedByMessageId: string;
    }> = [];
    for (const item of recommendationEntries) {
      const promo = item.promoResult;
      const scenario = promo?.scenario;
      const itemEvidence = evidence.filter((e) => item.evidenceIds.includes(e.evidenceId));
      if (scenario && !itemEvidence.some((e) => e.keyValues.scenario_id === scenario.scenarioId)) {
        const matching = evidence.find(
          (e) => e.toolName === 'simulate_promo' && e.keyValues.scenario_id === scenario.scenarioId,
        );
        if (matching) itemEvidence.push(matching);
      }
      recommendations.push({
        recommendationId: newId(),
        conversationId: input.conversationId,
        messageId: assistantId,
        scenarioId: scenario?.scenarioId ?? null,
        previousScenarioId: scenario?.previousScenarioId ?? null,
        text: item.text,
        scenario: promo,
        evidence: itemEvidence,
        formulaVersion: scenario?.formulaVersion ?? null,
        createdAt: timestamp,
      });
      if (!promo || !scenario) continue;
      const rawPrior = state.scenarios.find((r) => r.scenarioId === scenario.previousScenarioId)?.scenario as
        | PromoResult
        | PromoScenario
        | undefined;
      const priorParams = rawPrior
        ? 'scenario' in rawPrior
          ? rawPrior.scenario.params
          : rawPrior.params
        : undefined;
      for (const [key, param] of Object.entries(scenario.params) as [
        PromoParamKey,
        (typeof scenario.params)[PromoParamKey],
      ][]) {
        if (
          param.source === 'assumed' ||
          param.source === 'merchant_provided' ||
          (param.value === null && promo.unresolvedParameters.includes(key))
        ) {
          assumptions.push({
            assumptionId: newId(),
            conversationId: input.conversationId,
            scenarioId: scenario.scenarioId,
            originMessageId: assistantId,
            parameter: key,
            unit: param.unit,
            source: param.source,
            assumedValue: param.value,
            rationale: param.rationale,
            actualValue: null,
            resolvedByMessageId: null,
            resolvedAt: null,
            createdAt: timestamp,
          });
        }
        if (
          param.source === 'merchant_provided' &&
          param.value !== null &&
          priorParams &&
          priorParams[key].value !== param.value
        ) {
          for (const old of state.unresolvedAssumptions.filter(
            (a) => a.scenarioId === scenario.previousScenarioId && a.parameter === key,
          )) {
            resolutions.push({
              assumptionId: old.assumptionId,
              actualValue: param.value,
              resolvedByMessageId: userId,
            });
          }
        }
      }
    }
    const commit = await repo.commitTurn(ctx, {
      conversationId: input.conversationId,
      createConversation: !state.exists,
      expectedLastSequenceNo: state.lastSequenceNo,
      now: timestamp,
      userMessage: {
        messageId: userId,
        clientRequestId: input.clientRequestId,
        content: input.text,
      },
      assistantMessage: {
        messageId: assistantId,
        content: outcome.answerText,
        dataAsOf: ctx.snapshot.dataAsOf,
        contextSnapshot: {
          activeScenarioId: active?.scenario.scenarioId ?? state.activeScenario?.scenarioId ?? null,
          targetCohortRef: cohort?.evidenceId ?? previous?.targetCohortRef ?? null,
          lastPeriod,
          unresolvedParameters: active?.unresolvedParameters ?? previous?.unresolvedParameters ?? [],
          evidence,
          trace: outcome.trace,
          turnResult: result,
        },
      },
      newAssumptions: assumptions,
      resolvedAssumptions: resolutions,
      recommendations,
    });
    if (commit.ok) return result;
    if (commit.reason === 'conflict' || commit.reason === 'duplicate') {
      const saved = await repo.findCommittedTurn(ctx, input.conversationId, input.clientRequestId);
      if (saved) return { ...saved, suggestedQuestions: saved.suggestedQuestions ?? [] };
    }
    return {
      ...result,
      status: 'error',
      userMessageId: null,
      assistantMessageId: null,
      answerText: 'Chưa lưu được câu trả lời do hội thoại vừa thay đổi hoặc lỗi lưu trữ. Vui lòng gửi lại.',
      verifiedEvidence: [],
      scenarioSnapshots: [],
      uiCards: [],
      suggestedQuestions: [],
      persisted: false,
      retryable: true,
      errorCode: commit.reason === 'error' ? 'PERSISTENCE_FAILED' : 'CONVERSATION_CONFLICT',
    };
  };
}
