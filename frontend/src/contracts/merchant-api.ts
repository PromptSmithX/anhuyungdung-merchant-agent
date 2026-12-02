// MIRROR of backend/src/api/dto.ts — LEAD-OWNED. Keep identical below this header; do not edit in feature tasks.
// Public HTTP contract between the Worker (/api/*) and the React app.
// LEAD-OWNED. Workers must not rename or remove fields; additive changes go through the lead.
// Mirrored 1:1 in frontend/src/contracts/merchant-api.ts — keep both files identical below the header.
// Conventions: camelCase; money in integer VND; rates are fractions (0.25 = 25%);
// dates are local YYYY-MM-DD in the snapshot timezone; "endDateExclusive" is exclusive.
// HTTP 200 for business results (incl. partial / insufficient_data / not_feasible);
// non-2xx bodies are ApiError.

import { z } from 'zod';

// ---------- primitives ----------

export const LocalDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');
export const ResultStatusSchema = z.enum([
  'success',
  'partial',
  'insufficient_data',
  'not_feasible',
  'error',
]);
export const SourceTypeSchema = z.enum(['observed', 'merchant_provided', 'assumed', 'derived']);
export const WindowSchema = z.object({
  startLocalDate: LocalDateSchema,
  endLocalDateExclusive: LocalDateSchema,
});

export const ApiErrorSchema = z.object({
  errorCode: z.string(), // INVALID_INPUT | UNAUTHORIZED | NOT_FOUND | CONFLICT | RATE_LIMITED | MODEL_ERROR | UNAVAILABLE | ...
  message: z.string(), // Vietnamese, merchant-readable
  retryable: z.boolean(),
  requestId: z.string(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

/** Every dashboard response is wrapped in this envelope; `data` is null when status is error/insufficient. */
export function envelopeSchema<T extends z.ZodTypeAny>(data: T) {
  return z.object({
    status: ResultStatusSchema,
    dataAsOf: z.string(), // ISO UTC
    artifactVersion: z.string(),
    coverage: z.record(z.unknown()),
    limitations: z.array(z.string()),
    errorCode: z.string().nullable(),
    requestId: z.string(),
    data: data.nullable(),
  });
}

// ---------- snapshot / session ----------

export const SnapshotMetaSchema = z.object({
  artifactVersion: z.string(),
  timezone: z.string(),
  startLocalDate: LocalDateSchema,
  endLocalDateExclusive: LocalDateSchema,
  referenceLocalDate: LocalDateSchema, // demo "hôm nay" — NEVER use Date.now() for queries
  dataAsOf: z.string(),
  isSimulated: z.literal(true),
  label: z.string(), // e.g. "Dữ liệu mô phỏng · đến 30/11/2026"
});
export type SnapshotMeta = z.infer<typeof SnapshotMetaSchema>;

export const MerchantMetaSchema = z.object({
  displayName: z.string(),
  category: z.string(),
  openingHour: z.number().int(),
  closingHour: z.number().int(),
});

/** POST /api/session (no body). Sets an HttpOnly signed cookie; idempotent if cookie is valid. */
export const SessionResponseSchema = z.object({
  merchant: MerchantMetaSchema,
  snapshot: SnapshotMetaSchema,
  requestId: z.string(),
});
export type SessionResponse = z.infer<typeof SessionResponseSchema>;

// ---------- entry context (Context Bridge: portlet -> chat) ----------

export const EntrySourceSchema = z.enum([
  'overview',
  'growth',
  'ledger',
  'ledger_chart',
  'heatmap',
  'customers',
  'weekly_report',
]);
export const LedgerPeriodSchema = z.enum(['today', 'week', 'month', 'custom']);

export const EntryContextSchema = z.object({
  source: EntrySourceSchema,
  targetDate: LocalDateSchema.optional(),
  period: LedgerPeriodSchema.optional(),
  startDate: LocalDateSchema.optional(),
  endDateExclusive: LocalDateSchema.optional(),
  isoWeekday: z.number().int().min(1).max(7).optional(),
  hourStart: z.number().int().min(0).max(23).optional(),
  hourEndExclusive: z.number().int().min(1).max(24).optional(),
  artifactVersion: z.string(),
});
export type EntryContext = z.infer<typeof EntryContextSchema>;

// ---------- insight (template-built, never LLM) ----------

export const InsightSchema = z.object({
  insightKey: z.string(), // stable per (kind,targetDate,artifactVersion): typing animation runs once per key
  tone: z.enum(['positive', 'constructive', 'neutral', 'limited']),
  segments: z.array(z.object({ text: z.string(), bold: z.boolean() })).min(1),
  ctaLabel: z.string(), // e.g. "Khám phá cùng Moni"
  suggestedQuestion: z.string(), // prefilled in chat composer when opened from this card
  entryContext: EntryContextSchema,
});
export type Insight = z.infer<typeof InsightSchema>;

// ---------- KPI building blocks ----------

export const KpiTotalsSchema = z.object({
  paymentValue: z.number(),
  transactionCount: z.number().int(),
  averagePaymentValue: z.number().nullable(), // null ≠ 0
});

export const SameWeekdaySchema = z.object({
  targetDate: LocalDateSchema,
  isoWeekday: z.number().int().min(1).max(7),
  weekdayLabel: z.string(), // "Thứ Hai" … "Chủ Nhật"
  metric: z.literal('payment_value'),
  points: z
    .array(
      z.object({
        date: LocalDateSchema,
        paymentValue: z.number(),
        transactionCount: z.number().int(),
        role: z.enum(['baseline', 'target']),
      }),
    )
    .max(9), // ascending by date; target is last; never dates after targetDate
  excludedDates: z.array(z.object({ date: LocalDateSchema, reason: z.string() })),
  baselineMedian: z.number().nullable(), // dashed line label: "Trung vị", never "trung bình"
  relativeDifference: z.number().nullable(), // fraction vs median
  isAnomaly: z.boolean(),
  direction: z.enum(['up', 'down', 'none']),
});
export type SameWeekday = z.infer<typeof SameWeekdaySchema>;

export const HeatmapCellStateSchema = z.enum(['observed', 'zero', 'no_coverage', 'closed']);
export const HeatmapSchema = z.object({
  window: WindowSchema,
  rows: z.array(z.object({ isoWeekday: z.number().int().min(1).max(7), label: z.string() })), // T2..CN
  columns: z.array(
    z.object({
      hourStart: z.number().int(),
      hourEndExclusive: z.number().int(),
      label: z.string(), // "08h–11h"
    }),
  ),
  cells: z.array(
    z.object({
      isoWeekday: z.number().int().min(1).max(7),
      hourStart: z.number().int(),
      hourEndExclusive: z.number().int(),
      state: HeatmapCellStateSchema, // zero = observed with no payment; no_coverage = data gap; closed = outside hours
      paymentValue: z.number(), // sum over observed days in window
      transactionCount: z.number().int(),
      observedDays: z.number().int(), // denominator: days with full slot coverage
      avgPaymentValuePerObservedDay: z.number().nullable(),
      avgTransactionCountPerObservedDay: z.number().nullable(),
      intensity: z.number().min(0).max(1).nullable(), // server-normalised for colour ramp; null when not observed
    }),
  ),
  peak: z.object({ isoWeekday: z.number().int(), hourStart: z.number().int() }).nullable(),
  valueBasis: z.literal('avg_payment_value_per_observed_day'),
});
export type Heatmap = z.infer<typeof HeatmapSchema>;

export const CustomerAttentionSchema = z.object({
  atRiskCount: z.number().int(),
  eligibleCount: z.number().int(),
  identificationCoverage: z.number().nullable(), // fraction of transactions with identifiable payer
  identifiedCount: z.number().int(),
  transactionCount: z.number().int(),
  windowDays: z.number().int(), // 180 — fixed cohort snapshot, does NOT follow ledger filter
  snapshotWindow: WindowSchema,
  referencePaymentValue: z.number().nullable(),
  // v2: sum of the at-risk cohort's historical payment value ("Tổng giá trị từng thanh toán"); null if unknown
  cohortPaymentValue: z.number().nullable(),
  rule: z.string(), // Vietnamese explanation of recency > 2× median interval
});
export type CustomerAttention = z.infer<typeof CustomerAttentionSchema>;

// v2: optional distribution profile of the at-risk cohort (chat "Khách cần quan tâm" tab).
// Every list may be empty when the data cannot support it — UI hides that block.
export const ShareBucketSchema = z.object({
  key: z.string(), // stable id, e.g. "08-11" | "lt_50k" | "lt_30d"
  label: z.string(), // "08h–11h" | "Dưới 50.000đ" | "Dưới 30 ngày"
  share: z.number().min(0).max(1).nullable(), // fraction of the cohort's transactions (customers for recency)
  count: z.number().int(), // transactions (hour/value bands) or customers (recency bands)
});
export const CustomerProfileSchema = z.object({
  averagePaymentValue: z.number().nullable(), // cohort average per transaction
  typicalCycleDays: z.number().nullable(), // median of per-customer median interval
  hourShare: z.array(ShareBucketSchema).max(8), // by merchant opening-hour 3h slots (same as heatmap columns)
  valueBands: z.array(ShareBucketSchema).max(5),
  recencyBands: z.array(ShareBucketSchema).max(5), // count = customers
});
export type CustomerProfile = z.infer<typeof CustomerProfileSchema>;

// v2: "Khung giờ vàng hôm nay" — the hour slot with the largest growth vs the previous day.
export const GoldenHourSchema = z.object({
  date: LocalDateSchema, // = referenceLocalDate
  comparisonDate: LocalDateSchema, // the day before
  comparisonLabel: z.string(), // "so với hôm qua"
  hourStart: z.number().int(),
  hourEndExclusive: z.number().int(),
  label: z.string(), // "9h–11h"
  paymentValue: z.number(),
  previousPaymentValue: z.number(),
  growthRate: z.number().nullable(), // fraction; null when previous slot is 0
  buckets: z
    .array(
      z.object({
        hourStart: z.number().int(),
        hourEndExclusive: z.number().int(),
        label: z.string(), // "6–8h"
        paymentValue: z.number(),
        highlight: z.boolean(), // true only for the golden slot
      }),
    )
    .max(8),
});
export type GoldenHour = z.infer<typeof GoldenHourSchema>;

// ---------- GET /api/merchant/overview ----------

export const RecentPaymentSchema = z.object({
  transactionAt: z.string(), // ISO UTC
  localDate: LocalDateSchema,
  localTime: z.string(), // "16:42"
  amount: z.number(),
  channelLabel: z.string(), // e.g. "Nhận tiền qua QR"
});

export const OverviewDataSchema = z.object({
  snapshot: SnapshotMetaSchema,
  today: z.object({
    date: LocalDateSchema, // = snapshot.referenceLocalDate
    totals: KpiTotalsSchema,
    observedHours: z.number().int(),
    expectedHours: z.number().int(),
  }),
  month: z.object({
    label: z.string(), // "tháng 11"
    window: WindowSchema,
    totals: KpiTotalsSchema,
    previousMonthGrowthRate: z.number().nullable(), // only if comparable (same day-span); else null
    bars: z
      .array(z.object({ month: z.string(), label: z.string(), paymentValue: z.number(), partial: z.boolean() }))
      .max(6), // e.g. T08..T11
  }),
  insight: InsightSchema.nullable(), // v2: golden-hour insight when goldenHour != null, else same-weekday
  recentPayments: z.object({
    supported: z.boolean(), // false => show "Chưa hỗ trợ xem danh sách giao dịch trong bản demo"
    items: z.array(RecentPaymentSchema).max(10), // v2: UI shows 3, "Xem thêm" expands the rest
  }),
  goldenHour: GoldenHourSchema.nullable(), // v2: onboarding slide 1 + Moni card
  customers: CustomerAttentionSchema.nullable(), // v2: onboarding slide 2 (same 180-day cohort as ledger)
});
export const OverviewResponseSchema = envelopeSchema(OverviewDataSchema);
export type OverviewData = z.infer<typeof OverviewDataSchema>;
export type OverviewResponse = z.infer<typeof OverviewResponseSchema>;

// ---------- GET /api/merchant/ledger ----------
// query: period=today|week|month|custom; startDate & endDateExclusive required iff custom (≤180 days,
// inside snapshot); selectedDate optional (defaults to last observed date in window) — drives sameWeekday+insight.

export const LedgerQuerySchema = z.object({
  period: LedgerPeriodSchema,
  startDate: LocalDateSchema.optional(),
  endDateExclusive: LocalDateSchema.optional(),
  selectedDate: LocalDateSchema.optional(),
});
export type LedgerQuery = z.infer<typeof LedgerQuerySchema>;

export const LedgerDayBarSchema = z.object({
  date: LocalDateSchema,
  isoWeekday: z.number().int().min(1).max(7),
  label: z.string(), // "01/12"
  paymentValue: z.number(),
  transactionCount: z.number().int(),
  observed: z.boolean(),
});
export const LedgerWeekBarSchema = z.object({
  key: z.string(), // = startDate
  startDate: LocalDateSchema, // Monday
  endDateExclusive: LocalDateSchema,
  label: z.string(), // axis: "23–29/11" | "26/10–01/11"
  rangeLabel: z.string(), // "23/11 – 29/11"
  paymentValue: z.number(),
  transactionCount: z.number().int(),
  partial: z.boolean(), // window clipped by snapshot (current week)
});
export const LedgerMonthBarSchema = z.object({
  key: z.string(), // = monthKey
  monthKey: z.string(), // "2026-11"
  label: z.string(), // axis: "T11"
  monthLabel: z.string(), // "tháng 11"
  paymentValue: z.number(),
  transactionCount: z.number().int(),
  partial: z.boolean(),
});
export type LedgerDayBar = z.infer<typeof LedgerDayBarSchema>;
export type LedgerWeekBar = z.infer<typeof LedgerWeekBarSchema>;
export type LedgerMonthBar = z.infer<typeof LedgerMonthBarSchema>;

export const LedgerDataSchema = z.object({
  snapshot: SnapshotMetaSchema,
  period: LedgerPeriodSchema,
  window: WindowSchema,
  label: z.string(), // "Doanh thu hôm nay (30/11)" | "Doanh thu tuần này (24/11 – 30/11)" | ...
  totals: KpiTotalsSchema,
  daily: z.array(
    z.object({
      date: LocalDateSchema,
      paymentValue: z.number(),
      transactionCount: z.number().int(),
      observed: z.boolean(),
    }),
  ),
  selectedDate: LocalDateSchema,
  sameWeekday: SameWeekdaySchema.nullable(),
  insight: InsightSchema.nullable(),
  heatmap: HeatmapSchema.nullable(),
  customers: CustomerAttentionSchema.nullable(),
  // v2 comparison portlet. By period: today → recentDays, week → weeks, month → months; the other
  // two are null; custom → all null. Ascending; last item is the newest; never after referenceLocalDate.
  recentDays: z.array(LedgerDayBarSchema).max(14).nullable(), // 14 days ending at selectedDate
  weeks: z.array(LedgerWeekBarSchema).max(8).nullable(), // ISO weeks (Mon–Sun); current week partial
  months: z.array(LedgerMonthBarSchema).max(8).nullable(), // calendar months; current month partial
  // Default selection for week/month: `key` of the newest NON-partial bucket; null for today/custom.
  selectedBucketKey: z.string().nullable(),
});
export const LedgerResponseSchema = envelopeSchema(LedgerDataSchema);
export type LedgerData = z.infer<typeof LedgerDataSchema>;
export type LedgerResponse = z.infer<typeof LedgerResponseSchema>;

// ---------- GET /api/merchant/ledger/insight ----------
// v2 query: kind=recent_day|same_weekday&targetDate=YYYY-MM-DD
//           kind=week&startDate=YYYY-MM-DD (Monday)   kind=month&month=YYYY-MM
// Back-compat: only targetDate given => kind=same_weekday.
// Insight text is template-built (never LLM). CTA of ledger insights opens chat topic "simulation".

export const LedgerInsightKindSchema = z.enum(['recent_day', 'same_weekday', 'week', 'month']);
export type LedgerInsightKind = z.infer<typeof LedgerInsightKindSchema>;
export const LedgerInsightQuerySchema = z.object({
  kind: LedgerInsightKindSchema,
  targetDate: LocalDateSchema.optional(),
  startDate: LocalDateSchema.optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM').optional(),
});
export type LedgerInsightQuery = z.infer<typeof LedgerInsightQuerySchema>;

export const LedgerInsightDataSchema = z.object({
  kind: LedgerInsightKindSchema,
  // revenue portlet label: "Doanh thu ngày 01/12" | "Doanh thu tuần 23/11 – 29/11" | "Doanh thu tháng 11"
  label: z.string(),
  totals: KpiTotalsSchema.nullable(),
  targetDate: LocalDateSchema.nullable(), // null for week/month
  window: WindowSchema.nullable(),
  sameWeekday: SameWeekdaySchema.nullable(), // only for same_weekday
  insight: InsightSchema.nullable(),
});
export const LedgerInsightResponseSchema = envelopeSchema(LedgerInsightDataSchema);
export type LedgerInsightData = z.infer<typeof LedgerInsightDataSchema>;
export type LedgerInsightResponse = z.infer<typeof LedgerInsightResponseSchema>;

// ---------- chat: promo scenario (mirrors backend/src/domain/promo.ts) ----------

export const ScenarioParamSchema = z.object({
  value: z.number().nullable(),
  unit: z.enum(['customers', 'vnd', 'rate', 'days', 'count']),
  source: SourceTypeSchema,
  rationale: z.string(),
});
export const PromoParamKeySchema = z.enum(['N', 'A', 'b', 'r', 'd', 'm', 'F', 'H', 'q0', 'q1']);
export const PromoResultSchema = z.object({
  scenario: z.object({
    scenarioId: z.string(),
    previousScenarioId: z.string().nullable(),
    mode: z.enum(['targeted_retention', 'happy_hour']),
    formulaVersion: z.string(),
    evidenceRefs: z.array(z.string()),
    params: z.record(PromoParamKeySchema, ScenarioParamSchema),
  }),
  outputs: z.object({
    k: z.number().nullable(),
    i: z.number().nullable(),
    delta: z.number().nullable(),
    deltaVnd: z.number().nullable(),
    mMin: z.number().nullable(),
    kMin: z.number().nullable(),
    q1Min: z.number().nullable(),
  }),
  feasibility: z.enum(['profitable', 'loss', 'break_even', 'unknown_missing_margin', 'not_feasible']),
  thresholds: z.object({
    marginThresholdReachable: z.boolean().nullable(),
    purchaseThresholdReachable: z.boolean().nullable(),
  }),
  unresolvedParameters: z.array(PromoParamKeySchema),
  formulas: z.array(z.string()),
});
export type PromoResultDTO = z.infer<typeof PromoResultSchema>;

// ---------- chat: UI cards (bounded projection of verified evidence, built server-side) ----------

const CardBase = {
  evidenceId: z.string(),
  title: z.string(),
  // promo-explain: "Moni giải thích" under the card — 1–3 plain sentences written by the model,
  // numbers already substituted from verified evidence placeholders. null/absent => no block.
  explanation: z.string().nullable().optional(),
};

/** One label/value line in a promo view (values are display-ready strings, formatted server-side). */
export const PromoViewRowSchema = z.object({ label: z.string(), value: z.string() });
/** One side of the Trước/Sau khuyến mại comparison. */
export const PromoViewSideSchema = z.object({
  label: z.string(), // "Trước khuyến mại" | "Sau khuyến mại"
  amountVnd: z.number(), // money for the period (FE formats with lib/format)
  sub: z.string(), // "10 lượt · 0% giảm"
});
/**
 * promo-explain: merchant-friendly projection of a PromoResult, built server-side (FE never recomputes).
 * Mirrors the Stitch "Thử nghiệm Happy Hour" + "Trước/Sau khuyến mại" frames. Never uses the word "mô phỏng".
 */
export const PromoViewSchema = z.object({
  headline: z.string(), // "Thử nghiệm Happy Hour" | "Ưu đãi cho khách lâu chưa quay lại"
  badge: z.string(), // "Đề xuất"
  planRows: z.array(PromoViewRowSchema).max(4), // Khung giờ / Thời gian / Mức ưu đãi / Nhóm khách
  goal: z.string(), // shown after "Mục tiêu:"
  periodLabel: z.string(), // "Tính thử 1 ngày" | "Tính thử 7 ngày"
  before: PromoViewSideSchema,
  after: PromoViewSideSchema,
  deltaGrossProfitVnd: z.number(), // badge "+10.000đ lãi gộp" (green >= 0, red < 0)
  detailRows: z.array(PromoViewRowSchema).max(4), // Giá trị 1 lượt / Lãi gộp tạm tính / Chi phí thêm / Lãi gộp tối thiểu để hòa vốn
  assumptionNotes: z.array(z.string()).max(3), // "Lãi gộp 50%: Moni tạm tính."
  usesDefaults: z.boolean(), // true when Moni filled d/m/q1 with its own defaults
});
export type PromoView = z.infer<typeof PromoViewSchema>;

export const UiCardSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('kpi'),
    ...CardBase,
    window: WindowSchema,
    hourScope: z.object({ hourStart: z.number().int(), hourEndExclusive: z.number().int() }).nullable(),
    totals: KpiTotalsSchema,
    comparison: z
      .object({
        label: z.string(), // "so với Thứ Hai trước"
        paymentValueGrowthRate: z.number().nullable(),
        transactionCountGrowthRate: z.number().nullable(),
      })
      .nullable(),
  }),
  z.object({
    kind: z.literal('kpi_series'),
    ...CardBase,
    window: WindowSchema,
    groupBy: z.enum(['day', 'hour', 'weekday', 'weekday_hour']),
    metric: z.enum(['payment_value', 'transaction_count']),
    bars: z
      .array(
        z.object({
          key: z.string(),
          label: z.string(),
          value: z.number().nullable(),
          highlight: z.enum(['top', 'bottom']).nullable(),
        }),
      )
      .max(31), // server merges/limits; never more
    truncated: z.boolean(),
  }),
  z.object({
    kind: z.literal('same_weekday'),
    ...CardBase,
    data: SameWeekdaySchema,
  }),
  z.object({
    kind: z.literal('at_risk_summary'),
    ...CardBase,
    atRiskCount: z.number().int(),
    eligibleCount: z.number().int(),
    identificationCoverage: z.number().nullable(),
    referencePaymentValue: z.number().nullable(),
    aliases: z.array(z.string()).max(5), // display aliases only, never customer IDs
    cohortPaymentValue: z.number().nullable().optional(), // v2: "Tổng giá trị từng thanh toán"
    windowDays: z.number().int().nullable().optional(), // v2: 180
    profile: CustomerProfileSchema.nullable().optional(), // v2: distributions; absent on old history
  }),
  z.object({
    kind: z.literal('heatmap'), // v2: weekday × hour-slot grid (from a weekday_hour KPI result)
    ...CardBase,
    data: HeatmapSchema,
  }),
  z.object({
    kind: z.literal('promo_scenario'),
    ...CardBase,
    result: PromoResultSchema,
    view: PromoViewSchema.nullable().optional(), // promo-explain; absent on old history
  }),
]);
export type UiCard = z.infer<typeof UiCardSchema>;

export const AssumptionEntrySchema = z.object({
  parameter: z.string(),
  value: z.union([z.number(), z.string()]).nullable(),
  unit: z.string(),
  source: SourceTypeSchema,
  rationale: z.string(),
});

// ---------- chat: turn ----------

/** POST /api/conversations/:id/messages response. TurnResult minus trace/usage/diagnostics, plus uiCards. */
// ---------- chat streaming (SSE) ----------

/** Agent tools the backend can call (mirrors backend ToolName). */
export const AgentToolNameSchema = z.enum(['get_kpis', 'detect_anomaly', 'customers_at_risk', 'simulate_promo', 'read_store_guide']);
/** Store guides readable by the read_store_guide tool. */
export const StoreGuideIdSchema = z.enum(['finance_perks', 'hkd_link', 'store_account']);
export type StoreGuideId = z.infer<typeof StoreGuideIdSchema>;
export type AgentToolName = z.infer<typeof AgentToolNameSchema>;

/**
 * One real tool call made by Moni during a turn, in merchant-friendly Vietnamese.
 * label: what Moni is doing, e.g. "Xem tiền khách trả qua MoMo theo giờ · 30/11".
 * detail: short result once done, e.g. "Cao nhất 16:00–17:00 · 14 lần trả"; null while running / unknown.
 */
export const ChatStepSchema = z.object({
  stepId: z.string(), // = tool call_id; the same id is sent for running and done/failed
  toolName: AgentToolNameSchema,
  label: z.string(),
  detail: z.string().nullable(),
  status: z.enum(['running', 'done', 'failed']),
  durationMs: z.number().int().nonnegative().nullable(),
});
export type ChatStep = z.infer<typeof ChatStepSchema>;

export const ChatTurnSchema = z.object({
  status: z.enum(['success', 'partial', 'insufficient_data', 'error']),
  conversationId: z.string(),
  userMessageId: z.string().nullable(),
  assistantMessageId: z.string().nullable(),
  answerText: z.string(), // plain text / light markdown — never rendered as HTML
  uiCards: z.array(UiCardSchema).max(6),
  scenarioSnapshots: z.array(PromoResultSchema),
  assumptions: z.array(AssumptionEntrySchema),
  limitations: z.array(z.string()),
  followUpQuestion: z.string().nullable(),
  // 0–3 contextual next questions the merchant might ask (generated per turn, grounded, never repeats asked questions)
  suggestedQuestions: z.array(z.string()).max(3).default([]),
  // real tool calls made for this turn (also returned for history replay); [] for old turns
  steps: z.array(ChatStepSchema).default([]),
  persisted: z.boolean(), // false => do NOT show as saved; keep user bubble with retry
  retryable: z.boolean(),
  errorCode: z.string().nullable(),
  requestId: z.string(),
  dataAsOf: z.string(),
  artifactVersion: z.string(),
});
export type ChatTurn = z.infer<typeof ChatTurnSchema>;

export const SendTurnBodySchema = z.object({
  clientRequestId: z.string().uuid(), // generated once per submit; retries reuse it with the same text
  text: z.string().trim().min(1).max(2000),
  entryContext: EntryContextSchema.optional(),
});
export type SendTurnBody = z.infer<typeof SendTurnBodySchema>;

/**
 * POST /api/conversations/:id/messages/stream — same body as SendTurnBody, response is text/event-stream.
 * Each SSE message is one line `data: <json ChatStreamEvent>` followed by a blank line.
 * Order: turn_started → (step running → step done|failed)* → checking? → answer_delta* → final.
 * On failure: error (instead of final), then the stream closes. answer_delta text is only sent AFTER grounding
 * passed; concatenating all deltas equals final.turn.answerText. Idempotent replay sends final immediately.
 */
export const ChatStreamEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('turn_started'), requestId: z.string() }),
  z.object({ type: z.literal('step'), step: ChatStepSchema }),
  z.object({ type: z.literal('checking') }),
  z.object({ type: z.literal('answer_delta'), text: z.string() }),
  z.object({ type: z.literal('final'), turn: ChatTurnSchema }),
  z.object({
    type: z.literal('error'),
    code: z.string(), // same codes as the JSON endpoint's ApiError (RATE_LIMITED, NOT_FOUND, UNAVAILABLE, MODEL_ERROR, ...)
    message: z.string(),
    retryable: z.boolean(),
  }),
]);
export type ChatStreamEvent = z.infer<typeof ChatStreamEventSchema>;

// ---------- conversations ----------

/** POST /api/conversations body. Returns a server UUID; the DB row is created on the first committed turn. */
export const CreateConversationBodySchema = z.object({ entryContext: EntryContextSchema.optional() });
export const CreateConversationResponseSchema = z.object({
  conversationId: z.string().uuid(),
  requestId: z.string(),
});

/** GET /api/conversations?cursor&limit — only the caller's session + merchant. */
export const ConversationListResponseSchema = z.object({
  items: z.array(
    z.object({
      conversationId: z.string(),
      title: z.string(), // first user message, truncated
      lastMessageAt: z.string(),
      messageCount: z.number().int(),
    }),
  ),
  nextCursor: z.string().nullable(),
  requestId: z.string(),
});
export type ConversationListResponse = z.infer<typeof ConversationListResponseSchema>;

export const ChatMessageDTOSchema = z.object({
  messageId: z.string(),
  role: z.enum(['user', 'assistant']),
  sequenceNo: z.number().int(),
  createdAt: z.string(),
  text: z.string(),
  clientRequestId: z.string().nullable(),
  turn: ChatTurnSchema.nullable(), // assistant only: immutable snapshot replayed from history
});
export type ChatMessageDTO = z.infer<typeof ChatMessageDTOSchema>;

/** GET /api/conversations/:id/messages?cursor&limit — unknown/foreign id => 404. Ascending sequence. */
export const MessageHistoryResponseSchema = z.object({
  conversationId: z.string(),
  messages: z.array(ChatMessageDTOSchema),
  nextCursor: z.string().nullable(),
  requestId: z.string(),
});
export type MessageHistoryResponse = z.infer<typeof MessageHistoryResponseSchema>;

// ---------- GET /health ----------
export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  artifactVersion: z.string(),
  db: z.enum(['ok', 'error']),
});
