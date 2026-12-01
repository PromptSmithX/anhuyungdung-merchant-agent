import { z } from 'zod';
import type { AssumptionEntry, ToolEvidence, ToolName } from '../domain/context';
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
    payment_value: { unit: 'vnd', label: 'Giá trị thanh toán' },
    transaction_count: { unit: 'count', label: 'Số giao dịch' },
    average_payment_value: { unit: 'vnd', label: 'Giá trị thanh toán trung bình' },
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
  unknown_missing_margin: 'chưa biết do thiếu biên lợi nhuận', not_feasible: 'không khả thi',
  up: 'tăng', down: 'giảm', none: 'không đổi',
};

function format(value: number | string | boolean, unit: Unit, key = ''): string {
  if (typeof value !== 'number') return feasibilityLabels[String(value)] ?? String(value);
  const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  if (unit === 'rate') return `${number.format(value * 100)}%`;
  const countUnit = ['at_risk_count', 'eligible_count', 'N'].includes(key) ? ' khách' :
    ['k', 'i', 'k_min', 'q1_min'].includes(key) ? ' lượt' :
      ['transaction_count', 'top_bucket_count', 'bottom_bucket_count'].includes(key) ? ' giao dịch' : '';
  return `${number.format(value)}${unit === 'vnd' ? ' đ' : unit === 'count' ? countUnit : ''}`;
}

interface GroundingInput {
  evidence: ToolEvidence[];
  priorEvidence: CompactEvidence[];
  userText: string;
  limitations?: string[];
  priorScenarios?: PromoResult[];
}
export interface GroundedDraft {
  draft: ModelDraft;
  answerText: string;
  assumptions: AssumptionEntry[];
  limitations: string[];
  referencedPriorEvidence: CompactEvidence[];
  recommendations: Array<{ text: string; evidenceIds: string[]; promoResult: PromoResult | null }>;
}

function numbers(text: string): string[] {
  const pattern = /\d{4}-\d{2}-\d{2}|\d+(?:[.,]\d+)*(?:\s*(?:%|đ|vnd|khách|giao dịch|lượt|ngày|giờ))?/giu;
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
  const unit = match[2] === 'vnd' ? 'đ' : match[2];
  return Number.isFinite(value) ? `${Number(value.toPrecision(12))}${unit}` : compact;
}

function unsupportedNumbers(
  text: string, userText: string, evidence: CompactEvidence[], current: ToolEvidence[],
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
  return numbers(text).filter((token) => !allowed.has(token));
}

const denialAtEnd = new RegExp(
  '(?:không phải|không chắc chắn|chưa thể kết luận|chưa có (?:bằng chứng|dữ liệu)|chưa|không)' +
    '\\s*(?:cho thấy\\s*)?$',
  'iu',
);
const removeNumberOrCallTool = 'Xóa số hoặc gọi công cụ.';
const useEvidenceOrRemoveNumber = 'Dùng {{evidenceId.metricKey}}, xóa số hoặc gọi công cụ.';

function unsafeClaims(text: string): string[] {
  const unconditional = [
    /doanh thu toàn bộ/iu, /lợi nhuận thực tế\s*(?:là|đạt|bằng)/iu,
    /\d+\s*(?:đơn hàng|đơn|sản phẩm|sku)/iu,
    /(?:sản phẩm|sku).{0,20}(?:bán chạy|bán chậm|doanh thu)/iu,
    /(?:\+84|\b0)(?:[\s.-]?\d){9,10}\b/u,
  ];
  const claims = [
    /vì khách|nguyên nhân là|do giá cao/giu,
    /(?:chắc chắn|đảm bảo).{0,40}(?:có lãi|sinh lời|tăng doanh thu)/giu,
    /(?:tăng|giảm|biến động).{0,30}(?:do|vì|bởi vì)\s/giu,
  ];
  const found = unconditional.flatMap((pattern) => text.match(pattern)?.[0] ?? []);
  for (const clause of text.split(/(?<=[.!?;])|\n/u)) {
    for (const pattern of claims) {
      for (const match of clause.matchAll(pattern)) {
        const prefix = clause.slice(0, match.index);
        const denied = denialAtEnd.test(prefix) ||
          /(?:không phải|chưa có (?:bằng chứng|dữ liệu)|chưa thể kết luận).{0,100}$/iu.test(prefix);
        if (!denied && !clause.trim().endsWith('?')) found.push(match[0].trim());
      }
    }
  }
  return found;
}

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
  const placeholder = /\{\{([^{}.]+)\.([^{}.]+)\}\}/g;
  const placeholderWithUnit = new RegExp(
    '\\{\\{([^{}.]+)\\.([^{}.]+)\\}\\}' +
      '(\\s*(?:đồng|vnd|đ|%|giao dịch|khách|lượt)(?![\\p{L}]))?',
    'giu',
  );
  const explanation = draft.explanation.replace(placeholderWithUnit, (_match, id: string, key: string,
    suffix: string | undefined) => {
    const metric = resolve(id, key);
    if (!metric) return suffix ?? '';
    const unit = suffix?.trim().toLocaleLowerCase('vi-VN');
    const duplicate = unit === '%' ? metric.formatted.endsWith('%') :
      ['giao dịch', 'khách', 'lượt'].includes(unit ?? '') ? metric.formatted.endsWith(unit!) :
        unit !== undefined && metric.formatted.endsWith(' đ');
    return metric.formatted + (duplicate ? '' : suffix ?? '');
  });
  const raw = draft.explanation.replace(placeholder, '');
  if (/\{\{|\}\}/.test(raw)) errors.push(`Tham chiếu không hợp lệ: ${raw}. Dùng {{evidenceId.metricKey}}.`);
  const unknown = unsupportedNumbers(raw, input.userText, all, input.evidence);
  if (unknown.length) {
    errors.push(`Số liệu chưa kiểm chứng: ${unknown.join(', ')}. ` +
      useEvidenceOrRemoveNumber);
  }
  if (draft.followUpQuestion && unsupportedNumbers(draft.followUpQuestion, input.userText, all, input.evidence).length) {
    const unknownQuestionNumbers = unsupportedNumbers(draft.followUpQuestion, input.userText, all, input.evidence);
    errors.push(`Câu hỏi chứa số liệu chưa kiểm chứng: ${unknownQuestionNumbers.join(', ')}. ` +
      removeNumberOrCallTool);
  }
  const allText = [draft.explanation, ...draft.recommendations.map((r) => r.text),
    draft.followUpQuestion ?? ''];
  const claims = unsafeClaims(allText.join('\n'));
  if (claims.length) {
    errors.push(`Khẳng định không được hỗ trợ: ${claims.join(', ')}. Xóa hoặc diễn đạt là chưa biết.`);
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
        const scenarioText = `${draft.explanation} ${recommendation.text}`;
        const scenarioClaim = scenarioText.match(/sẽ có lãi|nên áp dụng ngay|sinh lời chắc/iu)?.[0];
        if (renderedPromo.feasibility !== 'profitable' && scenarioClaim) {
          errors.push(`Không thể khẳng định "${scenarioClaim}"; xóa hoặc diễn đạt là chưa biết.`);
        }
      }
    }
    if (unsupportedNumbers(recommendation.text, input.userText, all, input.evidence).length) {
      const unknownRecommendationNumbers = unsupportedNumbers(recommendation.text, input.userText, all, input.evidence);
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
  if (refs.length) {
    const metrics = refs.map((r) => `- ${r.label}: ${r.formatted}`).join('\n');
    lines.push(`Số liệu đã kiểm chứng:\n${metrics}`);
  }
  for (const [index, recommendation] of recommendations.entries()) {
    lines.push(recommendation.text);
    const promo = renderedPromos[index];
    if (promo) {
      const delta = promo.outputs.deltaVnd === null ? 'chưa xác định' : format(promo.outputs.deltaVnd, 'vnd');
      const margin = promo.outputs.mMin === null ? 'chưa xác định' : format(promo.outputs.mMin, 'rate');
      const scenarioLines = [`Mô phỏng: chênh lệch ${delta}; biên tối thiểu ${margin}.`];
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
    },
  };
}

export function composeFallback(evidence: ToolEvidence[], _userText: string): string {
  const latest = new Map<ToolName, ToolEvidence>();
  for (const item of evidence) latest.set(item.toolName, item);
  const lines: string[] = [];
  for (const item of latest.values()) {
    const compact = compactEvidence(item);
    const keys = compact.toolName === 'get_kpis'
      ? compact.keyValues.bottom_buckets ? ['bottom_buckets'] : ['payment_value', 'transaction_count']
      : compact.toolName === 'detect_anomaly' ? ['observed', 'direction', 'contributing_hours']
        : compact.toolName === 'customers_at_risk' ? ['at_risk_count', 'items']
          : ['delta_vnd', 'feasibility'];
    for (const key of keys) {
      const value = compact.keyValues[key];
      const metric = METRICS[compact.toolName][key];
      if (value !== null && value !== undefined && value !== '' && metric) {
        const unit = compact.toolName === 'detect_anomaly' && key === 'observed' &&
          compact.keyValues.metric === 'payment_value' ? 'vnd' : metric.unit;
        lines.push(`${metric.label}: ${format(value, unit, key)}${metric.unit === 'text' ? '' : '.'}`);
      }
    }
  }
  return lines.length ? ['Moni tóm tắt theo số liệu đã kiểm chứng:', ...lines].join('\n') : '';
}
