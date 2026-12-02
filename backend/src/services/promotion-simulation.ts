import type { PromoView } from '../api/dto';
import type { RequestContext, ServiceResult } from '../domain/context';
import { assertFiniteDeep, isFiniteNumber } from '../domain/metrics';
import type {
  PromoInput,
  PromoResult,
  PromoParamKey,
  ScenarioParam,
  PromoScenario,
} from '../domain/promo';
export const PROMO_SERVICE_VERSION = 'promo-1.0.0';
export type { PromoInput } from '../domain/promo';
const keys: PromoParamKey[] = ['N', 'A', 'b', 'r', 'd', 'm', 'F', 'H', 'q0', 'q1'];
const modeKeys: Record<PromoScenario['mode'], PromoParamKey[]> = {
  targeted_retention: ['N', 'A', 'b', 'r', 'd', 'm', 'F', 'H'],
  happy_hour: ['A', 'd', 'm', 'F', 'H', 'q0', 'q1'],
};
const units: Record<PromoParamKey, ScenarioParam['unit']> = {
  N: 'customers',
  A: 'vnd',
  b: 'rate',
  r: 'rate',
  d: 'rate',
  m: 'rate',
  F: 'vnd',
  H: 'days',
  q0: 'count',
  q1: 'count',
};
const assumed = 'Moni tạm tính';
const param = (
  key: PromoParamKey,
  value: number | null,
  source: ScenarioParam['source'],
  rationale: string,
): ScenarioParam => ({ value, unit: units[key], source, rationale });
function computeOutputs(
  mode: PromoScenario['mode'],
  values: Record<PromoParamKey, number | null>,
): PromoResult['outputs'] {
  const out: PromoResult['outputs'] = {
    k: null,
    i: null,
    delta: null,
    deltaVnd: null,
    mMin: null,
    kMin: null,
    q1Min: null,
  };
  if (mode === 'targeted_retention') {
    computeTargeted(values, out);
  } else {
    computeHappyHour(values, out);
  }
  return out;
}

type Params = Record<PromoParamKey, ScenarioParam>;
type Values = Record<PromoParamKey, number | null>;

function assembleParams(input: PromoInput, mode: PromoScenario['mode']): Params | null {
  const params = {} as Record<PromoParamKey, ScenarioParam>;
  for (const key of keys)
    params[key] = input.base
      ? { ...input.base.params[key] }
      : param(key, null, 'derived', 'không dùng trong chế độ này');
  if (!input.base) {
    for (const [key, value] of Object.entries({
      F: 0,
      H: 7,
      d: 0.1,
      m: 0.5,
      ...(mode === 'targeted_retention' ? { b: 0.2, r: 0.3 } : {}),
    }) as [PromoParamKey, number][])
      params[key] = param(key, value, 'assumed', assumed);
  }
  if (input.evidence) {
    const e = input.evidence;
    if (typeof e.evidenceId !== 'string' || !e.evidenceId) return null;
    params.A = param('A', e.A, 'derived', 'giá trị thanh toán tham chiếu, không phải giá bán');
    if (e.kind === 'cohort')
      params.N = param('N', e.N, 'observed', 'Số khách trong nhóm được ghi nhận.');
    else
      params.q0 = param(
        'q0',
        e.q0,
        'assumed',
        'Giả định số giao dịch thanh toán bằng số lượt mua trong khung giờ.',
      );
  }
  if (!input.base && mode === 'happy_hour' && params.q0.value !== null) {
    params.q1 = param('q1', params.q0.value * 1.3, 'assumed', assumed);
  }
  return params;
}

function applyOverrides(input: PromoInput, mode: PromoScenario['mode'], params: Params): boolean {
  const allowed = ['d', 'm', 'b', 'r', 'F', 'H', 'q1'];
  for (const [key, override] of Object.entries(input.overrides)) {
    if (
      !allowed.includes(key) ||
      !override ||
      !isFiniteNumber(override.value) ||
      !['assumed', 'merchant_provided'].includes(override.source) ||
      !(override.rationale === null || typeof override.rationale === 'string') ||
      (mode === 'happy_hour' && (key === 'b' || key === 'r')) ||
      (mode === 'targeted_retention' && key === 'q1')
    )
      return false;
    const k = key as PromoParamKey;
    params[k] = param(
      k,
      override.value,
      override.source,
      override.rationale ??
        (override.source === 'assumed' ? assumed : 'Thông tin do chủ cửa hàng cung cấp.'),
    );
  }
  return true;
}

function validateParams(params: Params, values: Values, mode: PromoScenario['mode']): boolean {
  for (const key of keys) {
    const p = params[key];
    if (
      !p ||
      !['observed', 'derived', 'assumed', 'merchant_provided'].includes(p.source) ||
      p.unit !== units[key] ||
      typeof p.rationale !== 'string' ||
      (p.value !== null && !isFiniteNumber(p.value))
    )
      return false;
  }
  const { N, A, b, r, d, m, F, H, q0, q1 } = values;
  const rate = (v: number | null) => v !== null && v >= 0 && v <= 1;
  if (
    A === null ||
    A <= 0 ||
    F === null ||
    F < 0 ||
    H === null ||
    H <= 0 ||
    (d !== null && (!rate(d) || d === 1)) ||
    (m !== null && !rate(m)) ||
    (mode === 'targeted_retention' &&
      (N === null || !Number.isInteger(N) || N < 0 || !rate(b) || !rate(r))) ||
    (mode === 'happy_hour' && (q0 === null || q0 < 0 || (q1 !== null && q1 < 0)))
  )
    return false;
  return true;
}

function computeTargeted(values: Values, out: PromoResult['outputs']): void {
  const { N, A, b, r, d, m, F } = values;
  // Section 6.4: expected purchases.
  out.k = N! * r!;
  // Section 6.4: incremental purchases over baseline.
  out.i = N! * (r! - b!);
  if (d === null) return;
  // Section 6.4: incremental margin less discount and fixed cost.
  if (m !== null) {
    out.delta = A! * (out.i * m - out.k * d) - F!;
  }
  // Section 6.4: minimum margin requires a positive incremental rate and cohort.
  if (r! > b! && N! > 0) {
    out.mMin = (r! * d + F! / (A! * N!)) / (r! - b!);
  }
  // Section 6.4: minimum purchases requires margin greater than discount.
  if (m !== null && m > d && N! > 0) {
    out.kMin = Math.ceil((N! * b! * m + F! / A!) / (m - d) - 1e-9);
  }
}

function computeHappyHour(values: Values, out: PromoResult['outputs']): void {
  const { A, d, m, F, q0, q1 } = values;
  if (d === null) return;
  // Section 6.4: compare discounted margin to baseline margin.
  if (m !== null && q1 !== null) {
    out.delta = A! * (q1 * (m - d) - q0! * m) - F!;
  }
  // Section 6.4: round the minimum purchase count upward.
  if (m !== null && m > d) {
    out.q1Min = Math.ceil((q0! * m + F! / A!) / (m - d) - 1e-9);
  }
  // Section 6.4: minimum margin requires purchases above baseline.
  if (q1 !== null && q1 > q0!) {
    out.mMin = (q1 * d + F! / A!) / (q1 - q0!);
  }
}

function classifyFeasibility(
  mode: PromoScenario['mode'],
  values: Values,
  out: PromoResult['outputs'],
  result: ServiceResult<PromoResult>,
): PromoResult['feasibility'] {
  const { b, r, d, m } = values;
  let feasibility: PromoResult['feasibility'] = 'unknown_missing_margin';
  if (d !== null && ((mode === 'targeted_retention' && r! <= b!) || (m !== null && m <= d))) {
    feasibility = 'not_feasible';
    result.status = 'not_feasible';
    result.limitations.push('Các giả định hiện tại không tạo điều kiện khả thi để tăng lợi nhuận.');
  } else if (d !== null && m === null) {
    result.status = 'partial';
    result.limitations.push('Hãy cung cấp giá vốn và giá bán hoặc tỷ lệ giá vốn để tính biên lãi.');
  } else if (d !== null && out.delta !== null) {
    feasibility = out.delta > 0 ? 'profitable' : out.delta < 0 ? 'loss' : 'break_even';
  } else if (d !== null) {
    result.status = 'partial';
    result.limitations.push('Cần số lượt mua dự kiến để tính chênh lệch.');
  }
  return feasibility;
}

export function simulatePromotion(
  input: PromoInput,
  ctx: RequestContext,
): ServiceResult<PromoResult> {
  const result: ServiceResult<PromoResult> = {
    status: 'success',
    data: null,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage: {},
    assumptions: [],
    limitations: ['Tính thử theo giả định, không phải dự báo hay kết quả thực tế.'],
    errorCode: null,
  };
  const finish = () => {
    assertFiniteDeep(result);
    return result;
  };
  const invalid = () => {
    result.status = 'error';
    result.errorCode = 'INVALID_INPUT';
    result.limitations.push('Thông số tính thử không hợp lệ.');
    return finish();
  };
  if (
    !input ||
    typeof input.scenarioId !== 'string' ||
    !input.scenarioId ||
    !input.overrides ||
    typeof input.illustrativeMargin !== 'boolean'
  )
    return invalid();
  const mode = input.base?.mode ?? input.mode;
  if (mode !== 'targeted_retention' && mode !== 'happy_hour') return invalid();
  if (input.base && input.mode !== null && input.mode !== mode) return invalid();
  if (
    (!input.base && !input.evidence) ||
    (input.evidence &&
      ((mode === 'targeted_retention' && input.evidence.kind !== 'cohort') ||
        (mode === 'happy_hour' && input.evidence.kind !== 'time_slot')))
  ) {
    result.status = 'insufficient_data';
    result.errorCode = 'MISSING_EVIDENCE';
    result.limitations.push('Cần dữ liệu nhóm khách hoặc khung giờ phù hợp để tính thử.');
    return finish();
  }
  const params = assembleParams(input, mode);
  if (params === null || !applyOverrides(input, mode, params)) return invalid();
  if (params.d.value === null) {
    params.d = param('d', 0.1, 'assumed', assumed);
  }
  if (params.m.value === null) {
    params.m = param('m', 0.5, 'assumed', assumed);
  }
  if (mode === 'happy_hour' && params.q1.value === null && params.q0.value !== null) {
    params.q1 = param('q1', params.q0.value * 1.3, 'assumed', assumed);
  }
  const scenario: PromoScenario = {
    scenarioId: input.scenarioId,
    previousScenarioId: input.base?.scenarioId ?? null,
    mode,
    formulaVersion: 'promo-formula-1',
    evidenceRefs: input.evidence
      ? [input.evidence.evidenceId]
      : [...(input.base?.evidenceRefs ?? [])],
    params,
  };
  const values = Object.fromEntries(keys.map((key) => [key, params[key].value])) as Values;
  if (!validateParams(params, values, mode)) return invalid();
  result.assumptions = modeKeys[mode]
    .filter((parameter) => params[parameter].source === 'assumed')
    .map((parameter) => ({ parameter, ...params[parameter] }));
  const { N, d, m, q1 } = values;
  if (d === null) {
    result.status = 'insufficient_data';
    result.errorCode = 'MISSING_DISCOUNT';
    result.limitations.push('Cần mức giảm giá để tính thử.');
  }
  const out = computeOutputs(mode, values);
  if (Object.values(out).some((value) => value !== null && !Number.isFinite(value)))
    return invalid();
  if (out.delta !== null) out.deltaVnd = Math.round(out.delta);
  const unresolved: PromoParamKey[] = [];
  if (d === null) unresolved.push('d');
  if (m === null && d !== null) unresolved.push('m');
  if (mode === 'happy_hour' && q1 === null && d !== null) unresolved.push('q1');
  const feasibility = classifyFeasibility(mode, values, out, result);
  const marginThresholdReachable = out.mMin === null ? null : out.mMin <= 1;
  const purchaseThresholdReachable =
    mode === 'targeted_retention' && out.kMin !== null ? out.kMin <= N! : null;
  if (marginThresholdReachable === false || purchaseThresholdReachable === false)
    result.limitations.push('Ngưỡng không đạt được theo giả định một lần mua/khách.');
  result.data = {
    scenario,
    outputs: out,
    feasibility,
    thresholds: { marginThresholdReachable, purchaseThresholdReachable },
    unresolvedParameters: unresolved,
    formulas:
      mode === 'targeted_retention'
        ? [
            'k = N*r',
            'i = N*(r-b)',
            'delta = A*(i*m-k*d)-F',
            'mMin = (r*d+F/(A*N))/(r-b)',
            'kMin = ceil((N*b*m+F/A)/(m-d))',
          ]
        : [
            'delta = A*(q1*(m-d)-q0*m)-F',
            'q1Min = ceil((q0*m+F/A)/(m-d))',
            'mMin = (q1*d+F/A)/(q1-q0)',
          ],
  };
  return finish();
}
export function marginFromCost(input: {
  costRatio?: number;
  costVnd?: number;
  sellingPriceVnd?: number;
}): { m: number } | { error: string } {
  if (input.costRatio !== undefined) {
    if (
      !isFiniteNumber(input.costRatio) ||
      input.costRatio < 0 ||
      input.costRatio > 1 ||
      input.costVnd !== undefined ||
      input.sellingPriceVnd !== undefined
    )
      return { error: 'Tỷ lệ giá vốn không hợp lệ.' };
    return { m: 1 - input.costRatio };
  }
  const { costVnd, sellingPriceVnd } = input;
  if (
    !isFiniteNumber(costVnd) ||
    !isFiniteNumber(sellingPriceVnd) ||
    sellingPriceVnd <= 0 ||
    costVnd < 0 ||
    costVnd > sellingPriceVnd
  )
    return { error: 'Giá vốn hoặc giá bán không hợp lệ.' };
  return { m: (sellingPriceVnd - costVnd) / sellingPriceVnd };
}

export interface PromoViewContext {
  slotLabel?: string | null;
  hourScope?: { hourStart: number; hourEndExclusive: number } | null;
}

function formatVnd(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}${Math.abs(rounded).toLocaleString('vi-VN')}đ`;
}

function formatPct(rate: number): string {
  const pct = Number((rate * 100).toFixed(1));
  return `${pct.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
}

function formatCount(value: number): string {
  const rounded = Number(value.toFixed(1));
  return rounded.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
}

function formatSlotLabel(result: PromoResult, context?: PromoViewContext): string | null {
  if (context?.hourScope) {
    return `${context.hourScope.hourStart}h–${context.hourScope.hourEndExclusive}h`;
  }
  const raw =
    context?.slotLabel ??
    /trong khung\s+([^\s×]+)/u.exec(result.scenario.params.q0.rationale)?.[1] ??
    null;
  if (!raw || raw === 'đã chọn') return null;
  return raw.replace(/(\d{1,2}):00/g, '$1h').replace(/\s*-\s*/g, '–');
}

/** Projects a PromoResult into a merchant-friendly card view (never uses "mô phỏng"). */
export function buildPromoView(result: PromoResult, context?: PromoViewContext): PromoView {
  const { scenario, outputs } = result;
  const { mode, params } = scenario;
  const A = params.A.value ?? 0;
  const d = params.d.value ?? 0;
  const m = params.m.value ?? 0;
  const F = params.F.value ?? 0;
  const H = params.H.value ?? 1;
  const N = params.N.value ?? 0;
  const b = params.b.value ?? 0;
  const r = params.r.value ?? 0;
  const q0 = params.q0.value ?? 0;
  const q1 = params.q1.value ?? 0;

  const usesDefaults =
    params.d.source === 'assumed' ||
    params.m.source === 'assumed' ||
    (mode === 'happy_hour' && params.q1.source === 'assumed');

  const marginLabel =
    params.m.source === 'merchant_provided' ? 'Lãi gộp chị cho biết' : 'Lãi gộp tạm tính';
  const detailRows: PromoView['detailRows'] = [
    {
      label: mode === 'happy_hour' ? 'Giá trị 1 lượt mua' : 'Tiền khách thường trả mỗi lần',
      value: formatVnd(A),
    },
    { label: marginLabel, value: formatPct(m) },
    { label: 'Chi phí làm thêm', value: formatVnd(F) },
    ...(outputs.mMin !== null
      ? [{ label: 'Lãi gộp tối thiểu để có lời', value: formatPct(outputs.mMin) }]
      : []),
  ];

  const assumptionNotes: string[] = [];
  if (mode === 'targeted_retention') {
    if (params.b.source === 'assumed') {
      assumptionNotes.push(`Không có ưu đãi, khoảng ${formatPct(b)} khách tự quay lại: Moni tạm tính.`);
    }
    if (params.r.source === 'assumed') {
      assumptionNotes.push(`Có ưu đãi, khoảng ${formatPct(r)} khách quay lại: Moni tạm tính.`);
    }
  }
  const mAssumed = params.m.source === 'assumed';
  const dAssumed = params.d.source === 'assumed';
  if (mAssumed && dAssumed) {
    assumptionNotes.push(`Lãi gộp ${formatPct(m)} và mức giảm ${formatPct(d)}: Moni tạm tính.`);
  } else if (mAssumed) {
    assumptionNotes.push(`Lãi gộp ${formatPct(m)}: Moni tạm tính.`);
  } else if (dAssumed) {
    assumptionNotes.push(`Mức giảm ${formatPct(d)}: Moni tạm tính.`);
  }
  if (mode === 'happy_hour' && params.q1.source === 'assumed') {
    if (q0 > 0 && q1 > q0) {
      assumptionNotes.push(`Lượt mua tăng thêm ${formatPct((q1 - q0) / q0)} khi có ưu đãi: Moni tạm tính.`);
    } else {
      const perDayQ1 = H > 0 ? q1 / H : q1;
      assumptionNotes.push(`Lượt mua dự kiến ${formatCount(perDayQ1)} lượt/ngày khi có ưu đãi: Moni tạm tính.`);
    }
  }
  if (params.F.source === 'assumed' && F > 0 && assumptionNotes.length < 3) {
    assumptionNotes.push(`Chi phí làm thêm ${formatVnd(F)}: Moni tạm tính.`);
  }

  if (mode === 'happy_hour') {
    const days = H > 0 ? H : 1;
    const perDayQ0 = q0 / days;
    const perDayQ1 = q1 / days;
    const slot = formatSlotLabel(result, context);
    const planRows: PromoView['planRows'] = [
      ...(slot ? [{ label: 'Khung giờ thử nghiệm', value: slot }] : []),
      { label: 'Thời gian thử nghiệm', value: `${formatCount(H)} ngày` },
      { label: 'Mức ưu đãi', value: formatPct(d) },
    ];
    return {
      headline: 'Thử nghiệm Happy Hour',
      badge: 'Đề xuất',
      planRows,
      goal: 'Tăng số lượt khách trả tiền trong khung giờ vắng khách.',
      periodLabel: 'Tính thử 1 ngày',
      before: {
        label: 'Trước khuyến mại',
        amountVnd: Math.round(perDayQ0 * A),
        sub: `${formatCount(perDayQ0)} lượt · 0% giảm`,
      },
      after: {
        label: 'Sau khuyến mại',
        amountVnd: Math.round(perDayQ1 * A * (1 - d)),
        sub: `${formatCount(perDayQ1)} lượt · giảm ${formatPct(d)}`,
      },
      deltaGrossProfitVnd: outputs.delta !== null ? Math.round(outputs.delta / days) : 0,
      detailRows,
      assumptionNotes: assumptionNotes.slice(0, 3),
      usesDefaults,
    };
  }

  const daysText = `${formatCount(H)} ngày`;
  return {
    headline: 'Ưu đãi cho khách lâu chưa quay lại',
    badge: 'Đề xuất',
    planRows: [
      { label: 'Nhóm khách', value: `${formatCount(N)} khách` },
      { label: 'Thời gian thử nghiệm', value: daysText },
      { label: 'Mức ưu đãi', value: `${formatPct(d)} cho lần mua tới` },
    ],
    goal: `Kéo thêm khách quen quay lại mua trong ${daysText}.`,
    periodLabel: `Tính thử ${daysText}`,
    before: {
      label: 'Không có ưu đãi',
      amountVnd: Math.round(N * b * A),
      sub: `khoảng ${formatCount(Math.round(N * b))} khách quay lại`,
    },
    after: {
      label: 'Có ưu đãi',
      amountVnd: Math.round(N * r * A * (1 - d)),
      sub: `khoảng ${formatCount(Math.round(N * r))} khách · giảm ${formatPct(d)}`,
    },
    deltaGrossProfitVnd: outputs.deltaVnd ?? (outputs.delta !== null ? Math.round(outputs.delta) : 0),
    detailRows,
    assumptionNotes: assumptionNotes.slice(0, 3),
    usesDefaults,
  };
}
