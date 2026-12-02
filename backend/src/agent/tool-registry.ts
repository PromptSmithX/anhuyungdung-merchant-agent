import type { StoreGuideId } from '../api/dto';
import type { RequestContext, ServiceResult, ToolEvidence, ToolName } from '../domain/context';
import { daysBetween } from '../domain/dates';
import type {
  CompactEvidence, ConversationState, CustomerStatsRepo, FunctionToolDef, HourlyRepo,
} from '../domain/ports';
import type { PromoInput, PromoResult, PromoScenario } from '../domain/promo';
import {
  getKpis, KPI_SERVICE_VERSION, type KpiCoverage, type KpiData, type KpiInput,
} from '../services/payment-analytics';
import { detectAnomaly, ANOMALY_SERVICE_VERSION, type AnomalyInput } from '../services/anomaly-detection';
import {
  getCustomersAtRisk, CUSTOMERS_SERVICE_VERSION, type AtRiskData, type AtRiskInput,
} from '../services/customer-analytics';
import { marginFromCost, simulatePromotion, PROMO_SERVICE_VERSION } from '../services/promotion-simulation';
import { deriveSlotBaseline, trialSlotBaseline } from '../services/slot-baseline';
import { getStoreGuide, STORE_GUIDES_VERSION } from './store-guides';

type Field = { type: string | string[]; enum?: (string | null)[]; items?: Field; pattern?: string };
const nullableNumber: Field = { type: ['number', 'null'] };
const nullableInteger: Field = { type: ['integer', 'null'] };
const nullableString: Field = { type: ['string', 'null'] };
const date: Field = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' };
const promoFields = [
  'discount_rate', 'gross_margin_rate', 'cost_ratio', 'baseline_return_rate', 'redemption_rate',
  'fixed_cost_vnd', 'duration_days', 'expected_purchase_count',
] as const;
const properties: Record<ToolName, Record<string, Field>> = {
  get_kpis: {
    start_date: date, end_date_exclusive: date,
    group_by: { type: 'string', enum: ['none', 'day', 'hour', 'weekday', 'weekday_hour'] },
    compare_with: { type: 'string', enum: ['none', 'previous_period', 'same_weekday_previous_week'] },
    hour_start: nullableInteger, hour_end_exclusive: nullableInteger,
  },
  detect_anomaly: {
    target_date: date, metric: { type: 'string', enum: ['payment_value', 'transaction_count'] },
    lookback_weeks: nullableInteger, hour_end_exclusive: nullableInteger,
  },
  customers_at_risk: {
    limit: nullableInteger,
    sort_by: { type: ['string', 'null'], enum: ['risk_ratio', 'historical_payment_value', null] },
  },
  simulate_promo: {
    mode: { type: ['string', 'null'], enum: ['targeted_retention', 'happy_hour', null] },
    evidence_ref: nullableString, scenario_ref: nullableString,
    discount_rate: nullableNumber, gross_margin_rate: nullableNumber, cost_ratio: nullableNumber,
    baseline_return_rate: nullableNumber, redemption_rate: nullableNumber, fixed_cost_vnd: nullableNumber,
    duration_days: nullableNumber, expected_purchase_count: nullableNumber,
    merchant_provided_fields: { type: 'array', items: { type: 'string', enum: [...promoFields] } },
    illustrative_margin: { type: 'boolean' },
  },
  read_store_guide: {
    guide: { type: 'string', enum: ['finance_perks', 'hkd_link', 'store_account'] },
  },
};
const anomalyDescription = 'Detect payment anomalies; this does not establish causes or orders. ' +
  'Pass lookback_weeks null (default 8) unless requested; values below 6 cannot meet the minimum baseline.';
const descriptions: Record<ToolName, string> = {
  get_kpis: 'Analyze payment values and transactions by day, hour, weekday or weekday-hour.',
  detect_anomaly: anomalyDescription,
  customers_at_risk: 'Find customers with long payment gaps; not churn causes or orders.',
  simulate_promo: 'Simulate conditional promotion economics, not actual or guaranteed profit.',
  read_store_guide:
    'Đọc nguyên văn hướng dẫn chính thức của MoMo cho cửa hàng. finance_perks: đặc quyền tài chính (Vay Nhanh Kinh Doanh, Ví Trả Sau Cửa Hàng, nâng hạn mức). hkd_link: cách liên kết tài khoản ngân hàng đứng tên Hộ Kinh Doanh, giấy tờ, phí, thời gian. store_account: quản lý cửa hàng, thêm nhân viên, phân quyền, đổi tài khoản nhận tiền, đăng nhập và bảo mật, hồ sơ doanh nghiệp. Gọi khi chủ cửa hàng hỏi về các chủ đề này; không dùng cho số liệu bán hàng.',
};
const versions: Record<ToolName, string> = {
  get_kpis: KPI_SERVICE_VERSION, detect_anomaly: ANOMALY_SERVICE_VERSION,
  customers_at_risk: CUSTOMERS_SERVICE_VERSION, simulate_promo: PROMO_SERVICE_VERSION,
  read_store_guide: STORE_GUIDES_VERSION,
};
export const TOOL_DEFINITIONS: FunctionToolDef[] = (Object.keys(properties) as ToolName[]).map((name) => ({
  type: 'function', name, description: descriptions[name], strict: true,
  parameters: {
    type: 'object', additionalProperties: false, properties: properties[name],
    required: Object.keys(properties[name]),
  },
}));

function validField(value: unknown, field: Field): boolean {
  const types = Array.isArray(field.type) ? field.type : [field.type];
  const matches = types.some((type) => {
    if (type === 'null') return value === null;
    if (type === 'array') return Array.isArray(value);
    if (type === 'integer') return typeof value === 'number' && Number.isInteger(value);
    if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
    return typeof value === type;
  });
  if (!matches || (field.enum && !field.enum.includes(value as string | null))) return false;
  if (field.pattern && (typeof value !== 'string' || !new RegExp(field.pattern).test(value))) return false;
  return !Array.isArray(value) || !field.items || value.every((item) => validField(item, field.items!));
}

function parseArgs(name: ToolName, raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const args = value as Record<string, unknown>;
    const fields = properties[name];
    if (Object.keys(args).length !== Object.keys(fields).length) return null;
    const valid = Object.entries(fields).every(([key, field]) =>
      Object.hasOwn(args, key) && validField(args[key], field));
    if (!valid) {
      return null;
    }
    return args;
  } catch {
    return null;
  }
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>;
    const entries = Object.keys(object).sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(object[key])}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

function primitive(value: unknown): number | string | boolean | null {
  return typeof value === 'string' || typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value)) ? value : null;
}

const displayNumber = (value: number) => new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 2,
}).format(value);

function bucketList(buckets: KpiData['series'], group: unknown): string {
  return buckets.map((bucket) => {
    const average = (group === 'hour' || group === 'weekday' || group === 'weekday_hour') &&
      bucket.avgTransactionCountPerObservedDay !== null
      ? `; ${displayNumber(bucket.avgTransactionCountPerObservedDay)} giao dịch/ngày` : '';
    return `- ${bucket.label} — ${displayNumber(bucket.paymentValue)} đ ` +
      `(${displayNumber(bucket.transactionCount)} giao dịch)${average}`;
  }).join('\n');
}

function displayDate(value: string | undefined): string | undefined {
  return value ? `${value.slice(8, 10)}/${value.slice(5, 7)}` : undefined;
}

export function compactEvidence(evidence: ToolEvidence): CompactEvidence {
  const d = evidence.result.data as Record<string, any> | null;
  const c = evidence.result.coverage as Record<string, unknown>;
  let values: Record<string, unknown> = {};
  if (evidence.toolName === 'get_kpis' && d) {
    const slot = deriveSlotBaseline(d as KpiData, evidence.result.coverage as unknown as KpiCoverage);
    values = {
      start_date: displayDate(d.effectiveWindow.startLocalDate),
      end_date_exclusive: displayDate(d.effectiveWindow.endLocalDateExclusive),
      baseline_start_date: displayDate(d.comparison?.baselineWindow.startLocalDate),
      baseline_end_date_exclusive: displayDate(d.comparison?.baselineWindow.endLocalDateExclusive),
      baseline_payment_value: d.comparison?.baseline.paymentValue,
      baseline_transaction_count: d.comparison?.baseline.transactionCount,
      baseline_average_payment_value: d.comparison?.baseline.averagePaymentValue,
      growth_rate_transaction_count: d.comparison?.growthRate.transactionCount,
      absolute_difference_transaction_count: d.comparison?.absoluteDifference.transactionCount,
      payment_value: d.totals.paymentValue, transaction_count: d.totals.transactionCount,
      average_payment_value: d.totals.averagePaymentValue,
      avg_payment_value_per_day: d.totals.avgPaymentValuePerObservedDay,
      avg_transaction_count_per_day: d.totals.avgTransactionCountPerObservedDay,
      identification_coverage: d.totals.identificationCoverage,
      observed_days: d.totals.observedDays,
      growth_rate_payment_value: d.comparison?.growthRate.paymentValue,
      absolute_difference_payment_value: d.comparison?.absoluteDifference.paymentValue,
      top_bucket: d.highlights.top[0]?.label, bottom_bucket: d.highlights.bottom[0]?.label,
      top_buckets: bucketList(d.highlights.top, evidence.normalizedArgs.group_by),
      bottom_buckets: bucketList(d.highlights.bottom, evidence.normalizedArgs.group_by),
      top_bucket_value: d.highlights.top[0]?.paymentValue,
      top_bucket_count: d.highlights.top[0]?.transactionCount,
      bottom_bucket_value: d.highlights.bottom[0]?.paymentValue,
      bottom_bucket_count: d.highlights.bottom[0]?.transactionCount,
      bottom_bucket_avg_count_per_day: d.highlights.bottom[0]?.avgTransactionCountPerObservedDay,
      q0: slot?.q0, A: slot?.A, slot_label: slot?.slotLabel,
    };
  } else if (evidence.toolName === 'customers_at_risk' && d) {
    values = {
      N: d.atRiskCount, A: d.referencePaymentValue, at_risk_count: d.atRiskCount,
      eligible_count: d.eligibleCount, reference_payment_value: d.referencePaymentValue,
      identification_coverage: c.identificationCoverage,
      top_item_alias: d.items[0]?.displayAlias,
      top_item_value: d.items[0]?.historicalPaymentValue,
      items: (d.items as AtRiskData['items']).map((item) =>
        `- ${item.displayAlias} — đã chi ${displayNumber(item.historicalPaymentValue)} đ, ` +
        `${displayNumber(item.recencyDays)} ngày chưa thấy giao dịch ` +
        `(chu kỳ ~${displayNumber(item.medianIntervalDays)} ngày)`).join('\n'),
    };
  } else if (evidence.toolName === 'detect_anomaly' && d) {
    values = {
      target_date: displayDate(d.targetDate), is_anomaly: d.isAnomaly, observed: d.observed,
      baseline_median: d.baselineMedian, z_score: d.zScore, relative_difference: d.relativeDifference,
      direction: d.direction, metric: d.metric,
      contributing_hours: (d.contributingHours as Array<{ label: string; difference: number }>)
        .map((hour) => `- ${hour.label}: chênh lệch ${displayNumber(hour.difference)} ` +
          (d.metric === 'payment_value' ? 'đ' : 'giao dịch')).join('\n'),
      top_contributing_hour: d.contributingHours?.[0]?.label ?? null,
      top_contributing_hour_difference: d.contributingHours?.[0]?.difference ?? null,
    };
  } else if (evidence.toolName === 'simulate_promo' && d) {
    values = {
      scenario_id: d.scenario.scenarioId, delta_vnd: d.outputs.deltaVnd, m_min: d.outputs.mMin,
      k_min: d.outputs.kMin, k: d.outputs.k, i: d.outputs.i, q1_min: d.outputs.q1Min,
      feasibility: d.feasibility,
    };
  } else if (evidence.toolName === 'read_store_guide' && d) {
    values = { guide: d.guide, title: d.title };
  }
  return {
    evidenceId: evidence.evidenceId, toolName: evidence.toolName, toolVersion: evidence.toolVersion,
    artifactVersion: evidence.artifactVersion, normalizedArgs: evidence.normalizedArgs,
    status: evidence.result.status,
    keyValues: Object.fromEntries(Object.entries(values).map(([key, value]) => [key, primitive(value)])),
  };
}

export interface RegistryDeps { hourly: HourlyRepo; customers: CustomerStatsRepo }
export interface ToolExecution {
  output: Record<string, unknown>;
  args: Record<string, unknown> | null;
  evidence: ToolEvidence | null;
  reusedFrom: string | null;
}

function failure(errorCode: string, message: string, args: Record<string, unknown> | null): ToolExecution {
  return { output: { ok: false, errorCode, message }, args, evidence: null, reusedFrom: null };
}

function bounded(value: unknown, key = ''): unknown {
  if (Array.isArray(value)) {
    const max = key === 'series' ? 31 : 20;
    if (value.length > max && key === 'series') return { bucket_count: value.length };
    return value.slice(0, max).map((item) => bounded(item));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, bounded(v, k)]));
  }
  return value;
}

export function projectedData(item: ToolEvidence): Record<string, unknown> {
  const projected = compactEvidence(item);
  const data: Record<string, unknown> = { ...projected.keyValues };
  if (item.toolName === 'customers_at_risk') {
    data.cohort_ref = item.evidenceId;
    const atRisk = item.result.data as AtRiskData | null;
    data.items = bounded(atRisk?.items ?? []);
    if (atRisk) {
      data.cohort_payment_value = atRisk.cohortPaymentTotal;
      data.window_days = daysBetween(
        atRisk.snapshotWindow.startLocalDate,
        atRisk.snapshotWindow.endLocalDateExclusive,
      );
      data.profile = bounded(atRisk.profile);
    }
  }
  if (item.toolName === 'get_kpis' && item.result.data) {
    const kpi = item.result.data as KpiData;
    data.series = bounded(kpi.series, 'series');
    data.highlights = bounded(kpi.highlights);
    data.comparison = bounded(kpi.comparison);
  }
  if (item.toolName === 'detect_anomaly' && item.result.data) {
    const anomaly = item.result.data as { contributingHours: unknown; absoluteDifference: number };
    data.contributingHours = bounded(anomaly.contributingHours);
    data.absoluteDifference = anomaly.absoluteDifference;
  }
  if (item.toolName === 'simulate_promo' && item.result.data) {
    const promo = item.result.data as PromoResult;
    data.scenario_ref = promo.scenario.scenarioId;
    data.outputs = promo.outputs;
    data.assumptions = promo.scenario.params;
  }
  if (item.toolName === 'read_store_guide' && item.result.data) {
    const guide = item.result.data as { guide: string; title: string; content: string };
    data.title = guide.title;
    data.content = guide.content;
  }
  return data;
}

export function createToolRegistry(
  ctx: RequestContext,
  state: ConversationState,
  deps: RegistryDeps,
  _userText = '',
) {
  const evidence: ToolEvidence[] = [];
  const referencedPriorEvidence: CompactEvidence[] = [];
  const memo = new Map<string, Promise<ToolExecution>>();
  const scenarios = new Map<string, PromoScenario>();

  function resolveEvidence(id: string, tool: ToolName): CompactEvidence | null {
    const current = evidence.find((item) => item.evidenceId === id && item.toolName === tool &&
      item.merchantId === ctx.merchantId && item.sessionId === ctx.sessionId &&
      item.artifactVersion === ctx.snapshot.version);
    const prior = state.priorEvidence.find((item) => item.evidenceId === id && item.toolName === tool &&
      item.artifactVersion === ctx.snapshot.version);
    const found = current ? compactEvidence(current) : prior;
    if (!found || !['success', 'partial'].includes(found.status)) return null;
    if (!current && !referencedPriorEvidence.some((item) => item.evidenceId === id)) {
      referencedPriorEvidence.push(found);
    }
    return found;
  }

  function resolveScenario(id: string): PromoScenario | null {
    const local = scenarios.get(id);
    if (local) return local;
    const localByEvidence = evidence.find(
      (item) =>
        item.toolName === 'simulate_promo' &&
        item.evidenceId === id &&
        item.result.data &&
        ['success', 'partial', 'insufficient_data', 'not_feasible'].includes(item.result.status),
    );
    if (localByEvidence) return (localByEvidence.result.data as PromoResult).scenario;
    const stored = state.scenarios.find(
      (item) =>
        item.scenario &&
        typeof item.scenario === 'object' &&
        Array.isArray(item.evidence) &&
        (item.scenarioId === id ||
          (item.evidence as CompactEvidence[]).some(
            (e) => e.toolName === 'simulate_promo' && e.evidenceId === id,
          )),
    );
    if (!stored || !stored.scenario || typeof stored.scenario !== 'object' ||
      !Array.isArray(stored.evidence)) {
      return null;
    }
    // Persistence stores a PromoResult snapshot; older in-memory callers may provide the scenario directly.
    const snapshot = stored.scenario as PromoScenario | PromoResult;
    const scenario = 'scenario' in snapshot ? snapshot.scenario : snapshot;
    if (!scenario || typeof scenario.scenarioId !== 'string' || stored.scenarioId !== scenario.scenarioId) {
      return null;
    }
    const verified = (stored.evidence as CompactEvidence[]).some((item) =>
      item.toolName === 'simulate_promo' &&
      (item.keyValues?.scenario_id === scenario.scenarioId || item.evidenceId === id) &&
      item.artifactVersion === ctx.snapshot.version &&
      ['success', 'partial', 'insufficient_data', 'not_feasible'].includes(item.status));
    if (!verified) return null;
    for (const item of stored.evidence as CompactEvidence[]) {
      if (item.toolName === 'simulate_promo' &&
        (item.keyValues?.scenario_id === scenario.scenarioId || item.evidenceId === id) &&
        item.artifactVersion === ctx.snapshot.version &&
        !referencedPriorEvidence.some((prior) => prior.evidenceId === item.evidenceId)) {
        referencedPriorEvidence.push(item);
      }
    }
    return scenario;
  }

  async function execute(name: string, raw: string): Promise<ToolExecution> {
    if (!Object.hasOwn(properties, name)) return failure('UNKNOWN_TOOL', 'Công cụ không tồn tại.', null);
    const tool = name as ToolName;
    const args = parseArgs(tool, raw);
    if (!args) return failure('INVALID_ARGUMENTS', 'Tham số công cụ không hợp lệ.', null);
    if (tool === 'simulate_promo') {
      args.merchant_provided_fields = [...new Set(args.merchant_provided_fields as string[])].sort();
    }
    const key = canonical([tool, versions[tool], ctx.merchantId, ctx.snapshot.version, args]);
    const existing = memo.get(key);
    if (existing) {
      const result = await existing;
      return { ...result, reusedFrom: result.evidence?.evidenceId ?? null };
    }
    const promise = run(tool, args);
    memo.set(key, promise);
    return promise;
  }

  async function run(tool: ToolName, args: Record<string, unknown>): Promise<ToolExecution> {
    let result: ServiceResult<unknown, any>;
    if (tool === 'get_kpis') {
      const input: KpiInput = {
        startDate: args.start_date as string, endDateExclusive: args.end_date_exclusive as string,
        groupBy: args.group_by as KpiInput['groupBy'],
        compareWith: args.compare_with as KpiInput['compareWith'],
        hourStart: args.hour_start as number | null,
        hourEndExclusive: args.hour_end_exclusive as number | null,
      };
      result = await getKpis(ctx, input, { hourly: deps.hourly, merchant: state.merchant });
    } else if (tool === 'detect_anomaly') {
      const input: AnomalyInput = {
        targetDate: args.target_date as string, metric: args.metric as AnomalyInput['metric'],
        lookbackWeeks: args.lookback_weeks as number | null,
        hourEndExclusive: args.hour_end_exclusive as number | null,
      };
      result = await detectAnomaly(ctx, input, { hourly: deps.hourly, merchant: state.merchant });
    } else if (tool === 'customers_at_risk') {
      const input: AtRiskInput = {
        limit: args.limit as number | null, sortBy: args.sort_by as AtRiskInput['sortBy'],
      };
      result = await getCustomersAtRisk(ctx, input, { ...deps, merchant: state.merchant });
    } else if (tool === 'read_store_guide') {
      const guideId = args.guide as StoreGuideId;
      const entry = getStoreGuide(guideId);
      if (!entry) {
        return failure('INVALID_ARGUMENTS', 'Hướng dẫn không tồn tại.', args);
      }
      result = {
        status: 'success',
        data: { guide: guideId, title: entry.title, content: entry.content },
        dataAsOf: ctx.snapshot.dataAsOf,
        artifactVersion: ctx.snapshot.version,
        coverage: {},
        assumptions: [],
        limitations: [],
        errorCode: null,
      };
    } else {
      let base = typeof args.scenario_ref === 'string' ? resolveScenario(args.scenario_ref) : null;
      if (args.scenario_ref && !base) return failure('MISSING_EVIDENCE', 'Không tìm thấy kịch bản.', args);
      const mode = (args.mode ?? base?.mode) as PromoInput['mode'];
      const ref = args.evidence_ref as string | null;
      let source: PromoInput['evidence'] = null;
      let slotEstimate: ReturnType<typeof trialSlotBaseline> | null = null;
      if (ref) {
        const item = resolveEvidence(ref, mode === 'happy_hour' ? 'get_kpis' : 'customers_at_risk');
        if (!item) return failure('MISSING_EVIDENCE', 'Cần dữ liệu phù hợp trước khi tính thử.', args);
        const v = item.keyValues;
        if (mode === 'targeted_retention' && typeof v.N === 'number' && typeof v.A === 'number') {
          source = { kind: 'cohort', evidenceId: ref, N: v.N, A: v.A };
        } else if (mode === 'happy_hour' && typeof v.q0 === 'number' && typeof v.A === 'number' &&
          typeof v.slot_label === 'string') {
          slotEstimate = trialSlotBaseline(v.q0, Number(args.duration_days ?? base?.params.H.value ?? 7),
            v.slot_label);
          source = { kind: 'time_slot', evidenceId: ref, q0: slotEstimate.q0, A: v.A,
            slotLabel: v.slot_label };
        }
        if (!source) return failure('MISSING_EVIDENCE', 'Dữ liệu chưa đủ để tính thử.', args);
      } else if (!base) {
        return failure('MISSING_EVIDENCE', 'Cần dữ liệu phù hợp trước khi tính thử.', args);
      }
      const overrides: PromoInput['overrides'] = {};
      const mappings = {
        discount_rate: 'd', gross_margin_rate: 'm', baseline_return_rate: 'b', redemption_rate: 'r',
        fixed_cost_vnd: 'F', duration_days: 'H', expected_purchase_count: 'q1',
      } as const;
      const supplied = args.merchant_provided_fields as string[];
      for (const [field, param] of Object.entries(mappings)) {
        const value = args[field];
        if (typeof value === 'number') {
          overrides[param as keyof typeof overrides] = {
            value, source: supplied.includes(field) ? 'merchant_provided' : 'assumed', rationale: null,
          };
        }
      }
      if (typeof args.cost_ratio === 'number') {
        if (args.gross_margin_rate !== null) {
          return failure('INVALID_ARGUMENTS', 'Chỉ cung cấp một cách tính biên lợi nhuận.', args);
        }
        const margin = marginFromCost({ costRatio: args.cost_ratio });
        if ('error' in margin) return failure('INVALID_ARGUMENTS', margin.error, args);
        overrides.m = {
          value: margin.m, source: supplied.includes('cost_ratio') ? 'merchant_provided' : 'assumed',
          rationale: 'Biên lợi nhuận suy ra từ tỷ lệ giá vốn.',
        };
      }
      if (!source && base?.mode === 'happy_hour' && typeof args.duration_days === 'number') {
        const previousDays = base.params.H.value;
        const previousCount = base.params.q0.value;
        if (previousDays && previousCount !== null) {
          slotEstimate = trialSlotBaseline(previousCount / previousDays, args.duration_days, 'đã chọn');
          const nextQ1 =
            args.expected_purchase_count === null &&
            base.params.q1.source === 'assumed' &&
            base.params.q1.value !== null
              ? { ...base.params.q1, value: base.params.q1.value * (args.duration_days / previousDays) }
              : base.params.q1;
          base = { ...base, params: { ...base.params, q0: {
            ...base.params.q0, value: slotEstimate.q0, rationale: slotEstimate.rationale,
          }, q1: nextQ1 } };
        }
      }
      result = simulatePromotion({
        scenarioId: crypto.randomUUID(), mode, base, evidence: source, overrides,
        illustrativeMargin: args.illustrative_margin as boolean,
      }, ctx);
      if (slotEstimate && result.data) {
        (result.data as PromoResult).scenario.params.q0.rationale = slotEstimate.rationale;
        const assumption = result.assumptions.find((entry) => entry.parameter === 'q0');
        if (assumption) assumption.rationale = slotEstimate.rationale;
      }
    }
    if (result.status === 'error') {
      const code = result.errorCode === 'INVALID_INPUT' ? 'INVALID_ARGUMENTS' :
        result.errorCode ?? 'TOOL_ERROR';
      return failure(code, result.limitations.join(' ') || 'Công cụ gặp lỗi.', args);
    }
    const item: ToolEvidence = {
      evidenceId: `ev_${crypto.randomUUID()}`, toolName: tool, toolVersion: versions[tool],
      merchantId: ctx.merchantId, sessionId: ctx.sessionId, conversationId: state.conversationId,
      artifactVersion: ctx.snapshot.version, normalizedArgs: args, result,
      createdAt: new Date().toISOString(),
    };
    evidence.push(item);
    const data = projectedData(item);
    if (tool === 'simulate_promo' && result.data) {
      const promo = result.data as PromoResult;
      scenarios.set(promo.scenario.scenarioId, promo.scenario);
    }
    return {
      output: {
        evidence_id: item.evidenceId, status: result.status, data,
        assumptions: result.assumptions, limitations: result.limitations, error_code: result.errorCode,
      },
      args, evidence: item, reusedFrom: null,
    };
  }
  return { execute, evidence, referencedPriorEvidence, resolveEvidence, resolveScenario };
}

