import { z } from 'zod';
import type { AssumptionEntry, SnapshotInfo, ToolEvidence, ToolName } from '../domain/context';
import type { CompactEvidence, ModelDraft } from '../domain/ports';
import type { PromoResult } from '../domain/promo';
import { compactEvidence, projectedData } from './tool-registry';

const draftSchema = z.object({
  status: z.enum(['success', 'partial', 'insufficient_data', 'error']),
  explanation: z.string(),
  metricRefs: z.array(z.object({ evidenceId: z.string(), metricKey: z.string() }).strict()),
  recommendations: z.array(z.object({
    text: z.string(), evidenceIds: z.array(z.string()), scenarioRef: z.string().nullable(),
  }).strict()),
  followUpQuestion: z.string().nullable(),
}).strict();

type Unit = 'vnd' | 'rate' | 'count' | 'text' | 'number';
interface Metric { unit: Unit; label: string }
const METRICS: Record<ToolName, Record<string, Metric>> = {
  get_kpis: {
    start_date: { unit: 'text', label: 'Ngày bắt đầu' },
    end_date_exclusive: { unit: 'text', label: 'Ngày kết thúc (không gồm)' },
    baseline_start_date: { unit: 'text', label: 'Ngày bắt đầu kỳ trước' },
    baseline_end_date_exclusive: { unit: 'text', label: 'Ngày kết thúc kỳ trước (không gồm)' },
    baseline_payment_value: { unit: 'vnd', label: 'Giá trị thanh toán kỳ trước' },
    baseline_transaction_count: { unit: 'count', label: 'Số giao dịch kỳ trước' },
    baseline_average_payment_value: { unit: 'vnd', label: 'Giá trị trung bình kỳ trước' },
    growth_rate_transaction_count: { unit: 'rate', label: 'Tỷ lệ thay đổi số giao dịch' },
    absolute_difference_transaction_count: { unit: 'count', label: 'Chênh lệch số giao dịch' },
    payment_value: { unit: 'vnd', label: 'Giá trị thanh toán' },
    transaction_count: { unit: 'count', label: 'Số giao dịch' },
    average_payment_value: { unit: 'vnd', label: 'Giá trị thanh toán trung bình' },
    avg_payment_value_per_day: { unit: 'vnd', label: 'Giá trị thanh toán trung bình mỗi ngày' },
    avg_transaction_count_per_day: { unit: 'number', label: 'Số giao dịch trung bình mỗi ngày' },
    identification_coverage: { unit: 'rate', label: 'Tỷ lệ giao dịch có định danh' },
    observed_days: { unit: 'count', label: 'Số ngày quan sát' },
    growth_rate_payment_value: { unit: 'rate', label: 'Tỷ lệ thay đổi giá trị thanh toán' },
    absolute_difference_payment_value: { unit: 'vnd', label: 'Chênh lệch giá trị thanh toán' },
    top_buckets: { unit: 'text', label: 'Các khoảng cao nhất' },
    bottom_buckets: { unit: 'text', label: 'Các khoảng thấp nhất' },
    top_bucket_value: { unit: 'vnd', label: 'Giá trị khoảng cao nhất' },
    top_bucket_count: { unit: 'count', label: 'Số giao dịch khoảng cao nhất' },
    bottom_bucket_value: { unit: 'vnd', label: 'Giá trị khoảng thấp nhất' },
    bottom_bucket_count: { unit: 'count', label: 'Số giao dịch khoảng thấp nhất' },
    bottom_bucket_avg_count_per_day: { unit: 'number', label: 'Số giao dịch trung bình mỗi ngày' },
    top_bucket: { unit: 'text', label: 'Khoảng cao nhất' },
    bottom_bucket: { unit: 'text', label: 'Khoảng thấp nhất' },
  },
  detect_anomaly: {
    target_date: { unit: 'text', label: 'Ngày phân tích' },
    observed: { unit: 'number', label: 'Giá trị quan sát' },
    baseline_median: { unit: 'number', label: 'Trung vị tham chiếu' },
    z_score: { unit: 'number', label: 'Điểm bất thường' },
    relative_difference: { unit: 'rate', label: 'Chênh lệch tương đối' },
    direction: { unit: 'text', label: 'Chiều biến động' },
    contributing_hours: { unit: 'text', label: 'Các khung giờ đóng góp' },
    top_contributing_hour: { unit: 'text', label: 'Khung giờ đóng góp nhiều nhất' },
    top_contributing_hour_difference: { unit: 'number', label: 'Chênh lệch khung giờ' },
  },
  customers_at_risk: {
    items: { unit: 'text', label: 'Danh sách khách' },
    top_item_alias: { unit: 'text', label: 'Khách đầu tiên' },
    top_item_value: { unit: 'vnd', label: 'Giá trị khách đầu tiên' },
    N: { unit: 'count', label: 'Số khách' },
    at_risk_count: { unit: 'count', label: 'Số khách lâu chưa quay lại' },
    eligible_count: { unit: 'count', label: 'Số khách đủ điều kiện' },
    reference_payment_value: { unit: 'vnd', label: 'Giá trị thanh toán tham chiếu' },
    identification_coverage: { unit: 'rate', label: 'Tỷ lệ giao dịch có định danh' },
  },
  simulate_promo: {
    delta_vnd: { unit: 'vnd', label: 'Chênh lệch mô phỏng' },
    m_min: { unit: 'rate', label: 'Biên tối thiểu' },
    k_min: { unit: 'count', label: 'Số lượt tối thiểu' },
    k: { unit: 'count', label: 'Lượt dự kiến' },
    i: { unit: 'count', label: 'Lượt tăng thêm dự kiến' },
    q1_min: { unit: 'count', label: 'Số lượt tối thiểu' },
    feasibility: { unit: 'text', label: 'Kết quả mô phỏng' },
  },
};
const feasibilityLabels: Record<string, string> = {
  profitable: 'có lãi theo giả định', loss: 'lỗ theo giả định', break_even: 'hòa vốn theo giả định',
  unknown_missing_margin: 'chưa biết do thiếu biên lợi nhuận',
  unknown_missing_volume: 'chưa biết do thiếu số lượt mua dự kiến', not_feasible: 'không khả thi',
  up: 'tăng', down: 'giảm', none: 'không đổi',
};

function format(value: number | string | boolean, unit: Unit, key = ''): string {
  if (typeof value !== 'number') return feasibilityLabels[String(value)] ?? String(value);
  const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  if (unit === 'rate') return `${number.format(value * 100)}%`;
  const countUnit = ['at_risk_count', 'eligible_count', 'N'].includes(key) ? ' khách' :
    ['k', 'i', 'k_min', 'q1_min'].includes(key) ? ' lượt' :
      ['transaction_count', 'baseline_transaction_count', 'absolute_difference_transaction_count',
        'top_bucket_count', 'bottom_bucket_count'].includes(key) ? ' giao dịch' : '';
  return `${number.format(value)}${unit === 'vnd' ? ' đ' : unit === 'count' ? countUnit : ''}`;
}

interface GroundingInput {
  evidence: ToolEvidence[];
  priorEvidence: CompactEvidence[];
  userText: string;
  limitations?: string[];
  priorScenarios?: PromoResult[];
  snapshot?: SnapshotInfo;
}
export interface GroundedDraft {
  draft: ModelDraft;
  answerText: string;
  assumptions: AssumptionEntry[];
  limitations: string[];
  referencedPriorEvidence: CompactEvidence[];
  recommendations: Array<{ text: string; evidenceIds: string[]; promoResult: PromoResult | null }>;
  usedEvidenceIds: string[];
}

function numbers(text: string): string[] {
  // A unit only counts when it is a whole word: "30/11 đạt" must not read as "11đ".
  const pattern =
    /\d{4}-\d{2}-\d{2}|\d+(?:[.,]\d+)*(?:\s*(?:%|đồng|đ|vnd|khách|giao dịch|lượt|ngày|giờ)(?![\p{L}\p{M}]))?/giu;
  return (text.match(pattern) ?? [])
    .map(canonicalNumber);
}

function canonicalNumber(token: string): string {
  const compact = token.toLocaleLowerCase('vi-VN').replace(/\s+/g, '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(compact)) return compact;
  const match = /^(\d+(?:[.,]\d+)*)(.*)$/u.exec(compact);
  if (!match) return compact;
  let numeric = match[1]!;
  if (numeric.includes(',')) numeric = numeric.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(?:\.\d{3})+$/.test(numeric)) numeric = numeric.replace(/\./g, '');
  const value = Number(numeric);
  const unit = ['vnd', 'đồng'].includes(match[2]!) ? 'đ' : match[2];
  return Number.isFinite(value) ? `${Number(value.toPrecision(12))}${unit}` : compact;
}

function unsupportedNumbers(
  text: string, userText: string, evidence: CompactEvidence[], current: ToolEvidence[],
  priorScenarios: PromoResult[] = [],
): string[] {
  const allowed = new Set(numbers(userText));
  for (const item of evidence) {
    for (const [key, value] of Object.entries(item.normalizedArgs)) {
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        allowed.add(value);
      }
      if (typeof value !== 'number') continue;
      const unit = key.endsWith('_rate') || key === 'cost_ratio' ? '%' :
        key === 'fixed_cost_vnd' ? 'đ' : key === 'duration_days' ? 'ngày' :
        key === 'expected_purchase_count' ? 'lượt' : key.startsWith('hour_') ? 'giờ' : '';
      const displayed = unit === '%' ? value * 100 : value;
      allowed.add(canonicalNumber(`${displayed}${unit}`));
    }
  }
  function register(value: unknown, key = ''): void {
    if (Array.isArray(value)) {
      value.forEach((entry) => register(entry, key));
    } else if (value && typeof value === 'object') {
      const object = value as Record<string, unknown>;
      Object.entries(object).forEach(([name, entry]) => {
        const suffix = name === 'value' && object.unit === 'rate' ? 'rate' : name;
        register(entry, `${key}.${suffix}`);
      });
    } else if (typeof value === 'string') {
      numbers(value).forEach((token) => allowed.add(token));
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      const rate = /rate|coverage|share|m_min|mMin/i.test(key);
      const vnd = /value|_vnd|vnd/i.test(key) && !rate;
      const amount = rate ? value * 100 : value;
      const units = rate ? ['%'] : vnd ? ['đ', ''] : ['', 'khách', 'giao dịch', 'lượt', 'ngày', 'giờ'];
      for (const sign of [amount, Math.abs(amount)]) {
        for (let digits = 0; digits <= 2; digits++) {
          const rounded = Number(sign.toFixed(digits));
          for (const unit of units) allowed.add(canonicalNumber(`${Math.abs(rounded)}${unit}`));
        }
      }
    }
  }
  evidence.forEach((item) => register(item.keyValues));
  priorScenarios.forEach((item) => register(item.scenario.params));
  current.forEach((item) => {
    register(projectedData(item));
    register(item.result.assumptions);
    if (item.toolName === 'detect_anomaly' && item.normalizedArgs.metric === 'payment_value') {
      const data = item.result.data as {
        absoluteDifference?: number; contributingHours?: Array<{ difference: number }>;
      } | null;
      register(data?.absoluteDifference, 'paymentValue');
      data?.contributingHours?.forEach((hour) => register(hour.difference, 'paymentValue'));
    }
  });
  return numbers(text.replace(/\{\{[\s\S]*?\}\}/g, '')).filter((token) =>
    (token.endsWith('%') || token.endsWith('đ')) && !allowed.has(token),
  );
}

const removeNumberOrCallTool = 'Xóa số hoặc gọi công cụ.';
const useEvidenceOrRemoveNumber = 'Dùng {{evidenceId.metricKey}}, xóa số hoặc gọi công cụ.';

export function validateAndGround(value: unknown, input: GroundingInput):
  { ok: true; value: GroundedDraft } | { ok: false; errors: string[] } {
  const parsed = draftSchema.safeParse(value);
  if (!parsed.success) return { ok: false, errors: ['Cấu trúc câu trả lời không hợp lệ.'] };
  const draft: ModelDraft = parsed.data;
  const current = input.evidence.map(compactEvidence);
  const all = [...current, ...input.priorEvidence];
  const used = new Set<string>();
  const errors: string[] = [];
  const find = (id: string) => all.find((item) => item.evidenceId === id);
  function resolve(id: string, key: string): { label: string; formatted: string } | null {
    const aliases: Record<string, string> = {
      'comparison.baseline.paymentValue': 'baseline_payment_value',
      'comparison.baseline.transactionCount': 'baseline_transaction_count',
    };
    key = aliases[key] ?? key;
    const item = find(id);
    const metric = item && METRICS[item.toolName][key];
    const val = item?.keyValues[key];
    if (!item || !metric || val === null || val === undefined) {
      errors.push(`Tham chiếu ${id}.${key} không hợp lệ hoặc thiếu dữ liệu; sửa, xóa hoặc gọi công cụ.`);
      return null;
    }
    used.add(id);
    const anomalyValues = ['observed', 'baseline_median', 'top_contributing_hour_difference'];
    const unit = item.toolName === 'detect_anomaly' && anomalyValues.includes(key) &&
      item.keyValues.metric === 'payment_value' ? 'vnd' : metric.unit;
    return { label: metric.label, formatted: format(val, unit, key) };
  }
  const refs = draft.metricRefs.map((ref) => resolve(ref.evidenceId, ref.metricKey))
    .filter((value) => value !== null);
  const placeholderWithUnit = new RegExp(
    '\\{\\{([^{}.]+)\\.([^{}]+)\\}\\}' +
      '([ \\t]*(?:đồng|vnd|đ|%|giao dịch|khách|lượt)(?![\\p{L}]))?',
    'giu',
  );
  const explanation = draft.explanation.replace(placeholderWithUnit, (match, id: string, key: string,
    suffix: string | undefined, offset: number) => {
    const metric = resolve(id, key);
    if (!metric) return suffix ?? '';
    const unit = suffix?.trim().toLocaleLowerCase('vi-VN');
    const duplicate = unit === '%' ? metric.formatted.endsWith('%') :
      ['giao dịch', 'khách', 'lượt'].includes(unit ?? '') ? metric.formatted.endsWith(unit!) :
        unit !== undefined && metric.formatted.endsWith(' đ');
    const list = ['items', 'top_buckets', 'bottom_buckets', 'contributing_hours'].includes(key);
    const prefix = list && metric.formatted && offset > 0 && draft.explanation[offset - 1] !== '\n'
      ? '\n' : '';
    const rest = draft.explanation.slice(offset + match.length);
    const ending = list && metric.formatted && rest.trim() ? '\n\n' : '';
    return prefix + metric.formatted + (duplicate ? '' : suffix ?? '') + ending;
  }).replace(/\n\n[ \t]+(?=\S)/gu, '\n\n');
  const raw = draft.explanation.replace(/\{\{[\s\S]*?\}\}/g, (match) => {
    if (!/^\{\{[^{}.]+\.[^{}]+\}\}$/.test(match)) {
      errors.push(`Tham chiếu không hợp lệ: ${match.slice(2, -2)}.`);
    }
    return '';
  });
  const unknown = unsupportedNumbers(raw, input.userText, all, input.evidence, input.priorScenarios);
  if (unknown.length) {
    errors.push(`Số liệu chưa kiểm chứng: ${unknown.join(', ')}. ` +
      useEvidenceOrRemoveNumber);
  }
  const unknownQuestionNumbers = draft.followUpQuestion
    ? unsupportedNumbers(draft.followUpQuestion, input.userText, all, input.evidence, input.priorScenarios) : [];
  if (unknownQuestionNumbers.length) {
    errors.push(`Câu hỏi chứa số liệu chưa kiểm chứng: ${unknownQuestionNumbers.join(', ')}. ` +
      removeNumberOrCallTool);
  }
  const allText = [draft.explanation, ...draft.recommendations.map((r) => r.text),
    draft.followUpQuestion ?? ''];
  if (/(?:\+84|\b0)(?:[\s.-]?\d){9,10}\b/gu.test(allText.join('\n'))) {
    errors.push('Câu trả lời chứa số điện thoại.');
  }
  const recommendations: GroundedDraft['recommendations'] = [];
  const renderedPromos: Array<PromoResult | null> = [];
  for (const recommendation of draft.recommendations) {
    for (const id of recommendation.evidenceIds) {
      if (!find(id)) errors.push(`Không tìm thấy evidence ${id}; sửa, xóa hoặc gọi công cụ.`);
      else used.add(id);
    }
    let promoResult: PromoResult | null = null;
    let renderedPromo: PromoResult | null = null;
    const evidenceIds = [...recommendation.evidenceIds];
    if (recommendation.scenarioRef) {
      const item = all.find((candidate) => candidate.toolName === 'simulate_promo' &&
        candidate.keyValues.scenario_id === recommendation.scenarioRef);
      const full = input.evidence.find((candidate) => candidate.evidenceId === item?.evidenceId);
      const priorScenario = input.priorScenarios?.find(
        (candidate) => candidate.scenario.scenarioId === recommendation.scenarioRef,
      );
      if ((!item || !full?.result.data) && !priorScenario) {
        errors.push(`Không tìm thấy kịch bản ${recommendation.scenarioRef}; ` +
          'xóa tham chiếu hoặc gọi công cụ.');
      } else {
        if (item) {
          used.add(item.evidenceId);
          if (!evidenceIds.includes(item.evidenceId)) evidenceIds.push(item.evidenceId);
        }
        promoResult = (full?.result.data as PromoResult | null | undefined) ?? null;
        renderedPromo = promoResult ?? priorScenario!;
      }
    }
    const unknownRecommendationNumbers = unsupportedNumbers(
      recommendation.text, input.userText, all, input.evidence, input.priorScenarios,
    );
    if (unknownRecommendationNumbers.length) {
      errors.push(`Đề xuất chứa số liệu chưa kiểm chứng: ${unknownRecommendationNumbers.join(', ')}. ` +
        removeNumberOrCallTool);
    }
    recommendations.push({ text: recommendation.text, evidenceIds, promoResult });
    renderedPromos.push(renderedPromo);
  }
  if (errors.length) return { ok: false, errors: [...new Set(errors)] };
  const usedEvidence = input.evidence.filter((item) => used.has(item.evidenceId));
  const limitations = [...new Set([
    ...(input.limitations ?? []),
    ...input.evidence.flatMap((item) => item.result.limitations),
  ])];
  const assumptions = usedEvidence.flatMap((item) => item.result.assumptions);
  const lines = [explanation];
  const visibleRefs = refs.filter((ref) => ref.formatted !== '');
  if (visibleRefs.length) {
    const metrics = visibleRefs.map((ref) => ref.formatted.startsWith('- ')
      ? `- ${ref.label}:\n${ref.formatted.split('\n').map((line) => `  ${line}`).join('\n')}`
      : `- ${ref.label}: ${ref.formatted}`).join('\n');
    lines.push(`Số liệu đã kiểm chứng:\n${metrics}`);
  }
  for (const [index, recommendation] of recommendations.entries()) {
    lines.push(recommendation.text);
    const promo = renderedPromos[index];
    if (promo) {
      const delta = promo.outputs.deltaVnd === null ? 'chưa xác định' : format(promo.outputs.deltaVnd, 'vnd');
      const margin = promo.outputs.mMin === null ? 'chưa xác định' : format(promo.outputs.mMin, 'rate');
      const feasibility = feasibilityLabels[promo.feasibility] ?? promo.feasibility;
      const scenarioLines = [`Mô phỏng: chênh lệch ${delta}; biên tối thiểu ${margin}; ${feasibility}.`];
      const labels: Record<string, string> = {
        N: 'Số khách trong nhóm', A: 'Giá trị thanh toán tham chiếu', b: 'Tỷ lệ quay lại cơ sở',
        r: 'Tỷ lệ dùng ưu đãi', d: 'Mức giảm giá', m: 'Biên lợi nhuận', F: 'Chi phí cố định',
        H: 'Số ngày áp dụng', q0: 'Số lượt cơ sở', q1: 'Số lượt dự kiến',
      };
      for (const param of Object.entries(promo.scenario.params)) {
        const [key, entry] = param;
        if (entry.value === null) continue;
        const source = entry.source === 'merchant_provided' ? 'chủ cửa hàng cung cấp' :
          entry.source === 'assumed' ? 'giả định' : entry.source === 'derived' ? 'tính toán' : 'quan sát';
        const unit = entry.unit === 'rate' ? 'rate' : entry.unit === 'vnd' ? 'vnd' : 'number';
        scenarioLines.push(`- ${labels[key] ?? key}: ${format(entry.value, unit)} (${source}).`);
      }
      lines.push(scenarioLines.join('\n'));
    }
  }
  if (limitations.length) lines.push(`Lưu ý: ${limitations.join(' ')}`);
  if (draft.followUpQuestion) lines.push(draft.followUpQuestion);
  return {
    ok: true,
    value: {
      draft, answerText: lines.filter(Boolean).join('\n\n'), assumptions, limitations,
      referencedPriorEvidence: input.priorEvidence.filter((item) => used.has(item.evidenceId)),
      recommendations,
      usedEvidenceIds: [...used],
    },
  };
}

function pickBucketScope(userText: string): 'top' | 'bottom' | 'both' {
  const normalized = userText.normalize('NFC').toLocaleLowerCase('vi-VN');
  const wantsTop =
    /(?<![\p{L}\p{N}])(?:cao|nhiều|lớn|mạnh|đông|tốt)(?![\p{L}\p{N}])[^.!?\n]{0,30}(?<![\p{L}\p{N}])nhất(?![\p{L}\p{N}])/u.test(normalized) ||
    /(?<![\p{L}\p{N}])(?:cao điểm|bán chạy|nổi bật|top|peak|highest|most|busiest|best)(?![\p{L}\p{N}])/u.test(normalized);
  const wantsBottom =
    /(?<![\p{L}\p{N}])(?:thấp|ít|nhỏ|yếu|chậm|ế|vắng|kém)(?![\p{L}\p{N}])[^.!?\n]{0,30}(?<![\p{L}\p{N}])nhất(?![\p{L}\p{N}])/u.test(normalized) ||
    /(?<![\p{L}\p{N}])(?:thấp điểm|bottom|lowest|least|slowest|quietest|worst)(?![\p{L}\p{N}])/u.test(normalized);
  if (wantsTop && wantsBottom) return 'both';
  if (wantsTop) return 'top';
  return 'bottom';
}

export function composeFallback(evidence: ToolEvidence[], userText: string): string {
  const baselineWindows = evidence.flatMap((item) => {
    if (item.toolName !== 'get_kpis') return [];
    const data = item.result.data as { comparison?: { baselineWindow: {
      startLocalDate: string; endLocalDateExclusive: string;
    } } | null } | null;
    const window = data?.comparison?.baselineWindow;
    return window ? [`${window.startLocalDate}/${window.endLocalDateExclusive}`] : [];
  });
  const sorted = [...evidence].sort((a, b) => {
    const rank = (item: ToolEvidence) => {
      if (item.toolName === 'get_kpis') {
        const data = item.result.data as { effectiveWindow?: {
          startLocalDate: string; endLocalDateExclusive: string;
        } } | null;
        const window = data?.effectiveWindow;
        const key = `${window?.startLocalDate}/${window?.endLocalDateExclusive}`;
        return baselineWindows.includes(key) && item.normalizedArgs.compare_with === 'none' ? 1 : 0;
      }
      return item.toolName === 'detect_anomaly' && item.normalizedArgs.metric === 'payment_value' ? 2 : 3;
    };
    const difference = rank(a) - rank(b);
    if (difference || a.toolName !== 'get_kpis' || b.toolName !== 'get_kpis') return difference;
    const aStart = String(a.normalizedArgs.start_date ?? '');
    const bStart = String(b.normalizedArgs.start_date ?? '');
    return bStart.localeCompare(aStart);
  });
  const lines: string[] = [];
  for (const item of sorted) {
    const compact = compactEvidence(item);
    const values = compact.keyValues;
    if (item.toolName === 'get_kpis') {
      const window = (item.result.data as { effectiveWindow: {
        startLocalDate: string; endLocalDateExclusive: string;
      } } | null)?.effectiveWindow;
      if (!window) continue;
      const end = new Date(`${window.endLocalDateExclusive}T00:00:00Z`);
      end.setUTCDate(end.getUTCDate() - 1);
      const label = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
      const prefix = `${label(window.startLocalDate)}–${label(end.toISOString())}`;
      if (item.normalizedArgs.group_by !== 'none' && (values.top_buckets || values.bottom_buckets)) {
        const scope = pickBucketScope(userText);
        if (scope === 'both' && values.top_buckets && values.bottom_buckets) {
          lines.push(`${prefix} (cao nhất):\n${values.top_buckets}\n${prefix} (thấp nhất):\n${values.bottom_buckets}`);
        } else {
          const buckets = scope === 'top'
            ? (values.top_buckets ?? values.bottom_buckets)
            : (values.bottom_buckets ?? values.top_buckets);
          lines.push(`${prefix}:\n${buckets}`);
        }
      } else {
        lines.push(`${prefix}: ${format(values.payment_value!, 'vnd')}; ` +
          `${format(values.transaction_count!, 'count', 'transaction_count')}.`);
      }
    } else if (item.toolName === 'detect_anomaly') {
      const unit = values.metric === 'payment_value' ? 'vnd' : 'count';
      const metric = unit === 'vnd' ? 'Giá trị thanh toán' : 'Số giao dịch';
      if (values.observed != null && values.baseline_median != null && values.direction != null) {
        lines.push(`${values.target_date}: ${metric} ${format(values.observed, unit)}; ` +
          `trung vị tham chiếu ${format(values.baseline_median, unit)}; ` +
          `${format(values.direction, 'text')}.`);
      }
    } else {
      const keys = item.toolName === 'customers_at_risk' ? ['at_risk_count', 'items'] :
        ['delta_vnd', 'feasibility'];
      for (const key of keys) {
        const value = values[key];
        const metric = METRICS[item.toolName][key];
        if (value != null && value !== '' && metric) {
          lines.push(`${metric.label}: ${format(value, metric.unit, key)}`);
        }
      }
    }
  }
  return lines.length ? ['Moni tóm tắt theo số liệu đã kiểm chứng:', ...lines].join('\n') : '';
}
