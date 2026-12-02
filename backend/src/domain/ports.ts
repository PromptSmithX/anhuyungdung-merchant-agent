// Ports shared between services, agent and repositories. Services depend on these interfaces,
// never on D1 directly; tests inject in-memory implementations.
import type {
  AssumptionEntry,
  RequestContext,
  ResultStatus,
  SourceType,
  ToolEvidence,
  ToolName,
} from './context';
import type { PromoResult } from './promo';
import type { EntryContext, UiCard } from '../api/dto';

// ---------- Analytics repositories (read-only) ----------

export interface MerchantProfile {
  merchantId: string;
  displayName: string;
  category: string;
  timezone: string;
  openingHour: number; // inclusive local hour
  closingHour: number; // exclusive local hour (1..24)
  businessContext: Record<string, unknown>;
}

export interface HourlyRow {
  localDate: string; // YYYY-MM-DD
  localHour: number; // 0..23
  paymentValue: number; // VND
  transactionCount: number;
  identifiedCount: number;
  identifiedPaymentValue: number;
}

export interface HourlyQuery {
  merchantId: string;
  artifactVersion: string;
  startLocalDate: string; // inclusive
  endLocalDateExclusive: string; // exclusive
  hourStart: number | null; // inclusive, null = 0
  hourEndExclusive: number | null; // exclusive, null = 24
}

export interface HourlyRepo {
  /** Rows present in agg_payment_hourly. Absent (date,hour) = not observed / closed. */
  getHourly(q: HourlyQuery): Promise<HourlyRow[]>;
}

export interface CustomerStatsRow {
  customerId: string;
  displayAlias: string; // pseudonymous, e.g. "Khách #7F3A"
  firstPaymentAt: string; // ISO UTC
  lastPaymentAt: string; // ISO UTC
  paymentDays: number; // distinct local days
  transactionCount: number;
  totalValue: number; // VND
  medianIntervalDays: number | null;
  intervalSampleCount: number;
}

export interface CustomerTransactionRow {
  transactionAt: string; // ISO UTC
  amountVnd: number;
}

export interface CustomerStatsRepo {
  getCustomerStats(q: { merchantId: string; artifactVersion: string }): Promise<CustomerStatsRow[]>;
  /** Single bounded read of historical transactions for a set of customers inside the snapshot window. */
  getCustomerTransactions?(q: {
    merchantId: string;
    customerIds: string[];
    startUtc: string;
    endUtcExclusive: string;
  }): Promise<CustomerTransactionRow[]>;
}

export interface MerchantRepo {
  getMerchant(merchantId: string): Promise<MerchantProfile | null>;
}

// ---------- Conversation context & persistence ----------

export interface TraceEntry {
  callId: string;
  toolName: string; // may be an unknown name the model invented
  args: Record<string, unknown> | null; // sanitized normalized args
  evidenceId: string | null;
  status: ResultStatus | 'rejected';
  errorCode: string | null;
  durationMs: number;
  artifactVersion: string | null;
  reusedFrom: string | null; // evidenceId when memoized
  label?: string;
  detail?: string | null;
}

export interface AgentStepEventData {
  stepId: string;
  toolName: ToolName;
  label: string;
  detail: string | null;
  status: 'running' | 'done' | 'failed';
  durationMs: number | null;
}

export type AgentStreamEvent =
  | { type: 'step'; step: AgentStepEventData }
  | { type: 'checking' };

/** Compact, persisted view of verified evidence so later turns can resolve refs. */
export interface CompactEvidence {
  evidenceId: string;
  toolName: ToolName;
  toolVersion: string;
  artifactVersion: string;
  normalizedArgs: Record<string, unknown>;
  status: ResultStatus;
  /** Only the values later steps need (e.g. cohort N/A, slot q0/A, scenario id). */
  keyValues: Record<string, number | string | boolean | null>;
}

export interface ContextSnapshot {
  activeScenarioId: string | null;
  targetCohortRef: string | null;
  lastPeriod: { startLocalDate: string; endLocalDateExclusive: string } | null;
  unresolvedParameters: string[];
  evidence: CompactEvidence[];
  trace: TraceEntry[];
  turnResult: TurnResult | null; // stored on assistant messages for idempotent replay
}

export interface StoredMessage {
  messageId: string;
  role: 'user' | 'assistant';
  sequenceNo: number;
  content: string;
  clientRequestId: string | null;
  contextSnapshot: ContextSnapshot | null;
  dataAsOf: string | null;
  createdAt: string;
}

export interface StoredAssumption {
  assumptionId: string;
  conversationId: string;
  scenarioId: string;
  originMessageId: string;
  parameter: string;
  unit: string;
  source: SourceType;
  assumedValue: number | string | null;
  rationale: string;
  actualValue: number | string | null;
  resolvedByMessageId: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface StoredRecommendation {
  recommendationId: string;
  conversationId: string;
  messageId: string;
  scenarioId: string | null;
  previousScenarioId: string | null;
  text: string;
  scenario: unknown | null; // immutable scenario snapshot (PromoScenario JSON)
  evidence: unknown; // immutable evidence snapshot (CompactEvidence[])
  formulaVersion: string | null;
  createdAt: string;
}

export interface ConversationState {
  conversationId: string;
  exists: boolean; // false = will be created on commit
  lastSequenceNo: number; // 0 when new
  recentMessages: StoredMessage[]; // most recent <= 12, ascending sequence
  activeScenario: StoredRecommendation | null;
  scenarios: StoredRecommendation[]; // recent scenarios in this conversation, newest first (<= 10)
  unresolvedAssumptions: StoredAssumption[];
  priorEvidence: CompactEvidence[]; // verified, same merchant/session/snapshot version only
  merchant: MerchantProfile;
}

export interface TurnCommit {
  conversationId: string;
  createConversation: boolean;
  expectedLastSequenceNo: number;
  now: string;
  userMessage: { messageId: string; clientRequestId: string; content: string };
  assistantMessage: { messageId: string; content: string; contextSnapshot: ContextSnapshot; dataAsOf: string };
  newAssumptions: StoredAssumption[];
  resolvedAssumptions: Array<{ assumptionId: string; actualValue: number | string; resolvedByMessageId: string }>;
  recommendations: StoredRecommendation[];
}

export type CommitOutcome =
  | { ok: true }
  | { ok: false; reason: 'conflict' | 'duplicate' | 'error'; message: string };

export class ScopeError extends Error {
  readonly code = 'FORBIDDEN_SCOPE';
}

export interface ContextRepo {
  /** Throws ScopeError if the conversation belongs to another merchant/session. */
  loadConversation(ctx: RequestContext, conversationId: string): Promise<ConversationState>;
  findCommittedTurn(ctx: RequestContext, conversationId: string, clientRequestId: string): Promise<TurnResult | null>;
  commitTurn(ctx: RequestContext, commit: TurnCommit): Promise<CommitOutcome>;
  listHistory(
    ctx: RequestContext,
    conversationId: string,
  ): Promise<{
    messages: StoredMessage[];
    assumptions: StoredAssumption[];
    recommendations: StoredRecommendation[];
  }>;
}

// ---------- Agent turn ----------

export interface TurnInput {
  conversationId: string;
  clientRequestId: string;
  text: string;
  /** Validated Context Bridge payload (api/dto.ts EntryContextSchema). Untrusted hint, never evidence. */
  entryContext?: EntryContext;
}

export interface ModelDraft {
  status: 'success' | 'partial' | 'insufficient_data' | 'error';
  explanation: string;
  metricRefs: Array<{ evidenceId: string; metricKey: string }>;
  recommendations: Array<{ text: string; evidenceIds: string[]; scenarioRef: string | null }>;
  cardNotes: Array<{ evidenceId: string; text: string }>;
  followUpQuestion: string | null;
}

export interface TurnResult {
  status: 'success' | 'partial' | 'insufficient_data' | 'error';
  conversationId: string;
  userMessageId: string | null;
  assistantMessageId: string | null;
  answerText: string;
  verifiedEvidence: CompactEvidence[];
  scenarioSnapshots: unknown[];
  assumptions: AssumptionEntry[];
  limitations: string[];
  followUpQuestion: string | null;
  suggestedQuestions: string[];
  trace: TraceEntry[];
  persisted: boolean;
  retryable: boolean;
  errorCode: string | null;
  usage: { modelCalls: number; toolCalls: number; inputTokens: number; outputTokens: number; latencyMs: number };
  /** Bounded UI projection of verified evidence (api/dto.ts UiCardSchema); persisted with the turn. */
  uiCards?: UiCard[];
  /** Observable diagnostics only (no chain-of-thought): grounding errors per rejected draft, fallback flag. */
  diagnostics?: { groundingErrors: string[][]; usedFallback: boolean };
}

// ---------- Orchestrator <-> persistence seam ----------

/** Everything the orchestrator verified in one turn; persistence turns it into a TurnCommit. */
export interface VerifiedTurnOutcome {
  status: TurnResult['status'];
  answerText: string; // backend-built final text (already grounded)
  followUpQuestion: string | null;
  suggestedQuestions: string[];
  limitations: string[];
  assumptions: AssumptionEntry[];
  evidence: ToolEvidence[]; // every evidence produced this turn (any status)
  referencedPriorEvidence: CompactEvidence[]; // prior-turn evidence used via refs this turn
  /** Evidence ids the grounded answer actually used (drives uiCards); absent for fallback answers. */
  referencedEvidenceIds?: string[];
  /** Grounded per-card "Moni giải thích" notes keyed by evidenceId. */
  cardNotes?: ReadonlyMap<string, string> | Record<string, string>;
  recommendations: Array<{
    text: string;
    evidenceIds: string[];
    promoResult: PromoResult | null; // validated simulate_promo result backing this recommendation
  }>;
  trace: TraceEntry[];
  compactEvidence: CompactEvidence[]; // compact projection of `evidence` (tool-registry owns the projection)
  usage: TurnResult['usage'];
}

/** Builds Responses-API input items (developer context block + recent history). */
export type BuildContextInput = (
  state: ConversationState,
  ctx: RequestContext,
  entryContext?: EntryContext,
) => ModelItem[];

/** Persists a verified turn atomically and returns the final TurnResult (or a retryable error result). */
export type CommitVerifiedTurn = (
  ctx: RequestContext,
  input: TurnInput,
  state: ConversationState,
  outcome: VerifiedTurnOutcome,
) => Promise<TurnResult>;

// ---------- Model client ----------

/** Provider-native input/output item (Responses API shape). Replayed verbatim. */
export type ModelItem = Record<string, unknown> & { type: string };

export interface FunctionToolDef {
  type: 'function';
  name: ToolName;
  description: string;
  parameters: Record<string, unknown>;
  strict: boolean;
}

export interface ModelRequest {
  instructions: string;
  input: ModelItem[];
  tools: FunctionToolDef[];
  toolChoice: 'auto' | 'none';
  /** JSON schema for the final structured answer (text.format json_schema). */
  finalSchema: { name: string; schema: Record<string, unknown> } | null;
  maxOutputTokens: number;
  signal: AbortSignal;
}

export interface FunctionCallItem {
  type: 'function_call';
  call_id: string;
  name: string;
  arguments: string;
  id?: string;
}

export interface ModelResponse {
  id: string;
  status: 'completed' | 'incomplete' | 'failed';
  output: ModelItem[];
  outputText: string | null;
  refusal: string | null;
  usage: { inputTokens: number; outputTokens: number };
}

export class ModelTransportError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
  }
}

export interface ModelClient {
  generate(req: ModelRequest): Promise<ModelResponse>;
}
