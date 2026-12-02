// Shared internal contracts (NOT a frontend contract). Owned by the lead; workers extend, never rename.

export type ToolName = 'get_kpis' | 'detect_anomaly' | 'customers_at_risk' | 'simulate_promo' | 'read_store_guide';

export interface SnapshotInfo {
  version: string;               // artifact_version
  timezone: string;              // IANA, e.g. Asia/Ho_Chi_Minh
  startLocalDate: string;        // inclusive YYYY-MM-DD
  endLocalDateExclusive: string; // exclusive YYYY-MM-DD
  referenceLocalDate: string;    // demo "hôm nay"; phrases resolve relative to this
  dataAsOf: string;              // ISO UTC source cutoff
}

export interface RequestContext {
  merchantId: string;  // set by trusted backend only
  sessionId: string;   // trusted owner for conversation access
  requestId: string;
  snapshot: SnapshotInfo;
}

export type ResultStatus = 'success' | 'partial' | 'insufficient_data' | 'not_feasible' | 'error';
export type SourceType = 'observed' | 'merchant_provided' | 'assumed' | 'derived';

export interface AssumptionEntry {
  parameter: string;
  value: number | string | null;
  unit: string;        // 'rate' | 'vnd' | 'days' | 'count' | 'customers' | ...
  source: SourceType;
  rationale: string;   // Vietnamese, short
}

export interface ServiceResult<T, C = Record<string, unknown>> {
  status: ResultStatus;
  data: T | null;
  dataAsOf: string;
  artifactVersion: string;
  coverage: C;
  assumptions: AssumptionEntry[];
  limitations: string[];   // Vietnamese, merchant-readable
  errorCode: string | null;
}

/** Server-side wrapper around one validated tool execution. evidenceId is server-generated. */
export interface ToolEvidence<T = unknown> {
  evidenceId: string;
  toolName: ToolName;
  toolVersion: string;
  merchantId: string;
  sessionId: string;
  conversationId: string | null;
  artifactVersion: string;
  normalizedArgs: Record<string, unknown>;
  result: ServiceResult<T>;
  createdAt: string;
}

export function emptyResult<T>(
  ctx: RequestContext,
  status: ResultStatus,
  errorCode: string | null,
  limitations: string[] = [],
): ServiceResult<T> {
  return {
    status,
    data: null,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage: {},
    assumptions: [],
    limitations,
    errorCode,
  };
}
