import { z } from 'zod';
import type { UiCard } from '../api/dto';
import type { AssumptionEntry, SnapshotInfo, ToolEvidence, ToolName } from '../domain/context';
import type { CompactEvidence, ModelDraft } from '../domain/ports';
import type { PromoResult } from '../domain/promo';
import { compactEvidence, projectedData } from './tool-registry';
import { buildUiCards } from './ui-cards';

const draftSchema = z.object({
  status: z.enum(['success', 'partial', 'insufficient_data', 'error']),
  explanation: z.string(),
  metricRefs: z.array(z.object({ evidenceId: z.string(), metricKey: z.string() }).strict()),
  recommendations: z.array(z.object({
    text: z.string(), evidenceIds: z.array(z.string()), scenarioRef: z.string().nullable(),
  }).strict()),
  cardNotes: z.array(z.object({ evidenceId: z.string(), text: z.string() }).strict()).default([]),
  followUpQuestion: z.string().nullable(),
  // Suggestions are optional hints: malformed entries must never reject the answer.
  suggestedQuestions: z.preprocess(
    (value) => Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [],
    z.array(z.string()),
  ),
}).strict();

type Unit = 'vnd' | 'rate' | 'count' | 'text' | 'number';
interface Metric { unit: Unit; label: string }
const METRICS: Record<ToolName, Record<string, Metric>> = {
  get_kpis: {
    start_date: { unit: 'text', label: 'Ngày bắt đầu' },
    end_date_exclusive: { unit: 'text', label: 'Tính đến trước ngày' },
    baseline_start_date: { unit: 'text', label: 'Ngày bắt đầu kỳ trước' },
    baseline_end_date_exclusive: { unit: 'text', label: 'Kỳ trước tính đến trước ngày' },
    baseline_payment_value: { unit: 'vnd', label: 'Tiền khách trả qua MoMo kỳ trước' },
    baseline_transaction_count: { unit: 'count', label: 'Số lần khách trả tiền kỳ trước' },
    baseline_average_payment_value: { unit: 'vnd', label: 'Tiền khách trả mỗi lần qua MoMo kỳ trước' },
    growth_rate_transaction_count: { unit: 'rate', label: 'Số lần khách trả tiền so với kỳ trước' },
    absolute_difference_transaction_count: { unit: 'count', label: 'Số lần khách trả tiền tăng hoặc giảm' },
    payment_value: { unit: 'vnd', label: 'Tiền khách trả qua MoMo' },
    transaction_count: { unit: 'count', label: 'Số lần khách trả tiền' },
    average_payment_value: { unit: 'vnd', label: 'Tiền khách trả mỗi lần qua MoMo' },
    avg_payment_value_per_day: { unit: 'vnd', label: 'Tiền khách trả qua MoMo mỗi ngày' },
    avg_transaction_count_per_day: { unit: 'number', label: 'Số lần khách trả tiền mỗi ngày' },
    identification_coverage: { unit: 'rate', label: 'Tỷ lệ lần trả tiền nhận ra được khách' },
    observed_days: { unit: 'count', label: 'Số ngày có dữ liệu' },
    growth_rate_payment_value: { unit: 'rate', label: 'Tiền khách trả qua MoMo so với kỳ trước' },
    absolute_difference_payment_value: { unit: 'vnd', label: 'Tiền khách trả qua MoMo tăng hoặc giảm' },
    top_buckets: { unit: 'text', label: 'Những lúc đông nhất' },
    bottom_buckets: { unit: 'text', label: 'Những lúc vắng nhất' },
    top_bucket_value: { unit: 'vnd', label: 'Tiền khách trả qua MoMo lúc đông nhất' },
    top_bucket_count: { unit: 'count', label: 'Số lần khách trả tiền lúc đông nhất' },
    bottom_bucket_value: { unit: 'vnd', label: 'Tiền khách trả qua MoMo lúc vắng nhất' },
    bottom_bucket_count: { unit: 'count', label: 'Số lần khách trả tiền lúc vắng nhất' },
    bottom_bucket_avg_count_per_day: { unit: 'number', label: 'Số lần khách trả tiền mỗi ngày lúc vắng nhất' },
    top_bucket: { unit: 'text', label: 'Lúc đông nhất' },
    bottom_bucket: { unit: 'text', label: 'Lúc vắng nhất' },
  },
  detect_anomaly: {
    target_date: { unit: 'text', label: 'Ngày đang xem' },
    observed: { unit: 'number', label: 'Mức ghi nhận được' },
    baseline_median: { unit: 'number', label: 'Mức thường ngày' },
    z_score: { unit: 'number', label: 'Mức khác thường' },
    relative_difference: { unit: 'rate', label: 'So với mức thường ngày' },
    direction: { unit: 'text', label: 'Tăng hay giảm' },
    contributing_hours: { unit: 'text', label: 'Những khung giờ thay đổi nhiều' },
    top_contributing_hour: { unit: 'text', label: 'Khung giờ thay đổi nhiều nhất' },
    top_contributing_hour_difference: { unit: 'number', label: 'Mức tăng hoặc giảm trong khung giờ' },
  },
  customers_at_risk: {
    items: { unit: 'text', label: 'Danh sách khách' },
    top_item_alias: { unit: 'text', label: 'Khách đầu tiên' },
    top_item_value: { unit: 'vnd', label: 'Tiền khách đầu tiên đã trả qua MoMo' },
    N: { unit: 'count', label: 'Số khách' },
    at_risk_count: { unit: 'count', label: 'Số khách lâu chưa quay lại' },
    eligible_count: { unit: 'count', label: 'Số khách có đủ dữ liệu để xem' },
    reference_payment_value: { unit: 'vnd', label: 'Tiền khách thường trả qua MoMo' },
    identification_coverage: { unit: 'rate', label: 'Tỷ lệ lần trả tiền nhận ra được khách' },
  },
  simulate_promo: {
    delta_vnd: { unit: 'vnd', label: 'Tiền thu thêm hoặc bớt khi tính thử' },
    m_min: { unit: 'rate', label: 'Tỷ lệ lãi trên giá bán cần có' },
    k_min: { unit: 'count', label: 'Số lần mua ít nhất cần có' },
    k: { unit: 'count', label: 'Số lần mua dự kiến' },
    i: { unit: 'count', label: 'Số lần mua thêm dự kiến' },
    q1_min: { unit: 'count', label: 'Số lần mua ít nhất cần có' },
    feasibility: { unit: 'text', label: 'Kết quả tính thử' },
  },
  read_store_guide: {},
};
const feasibilityLabels: Record<string, string> = {
  profitable: 'có lãi theo giả định', loss: 'lỗ theo giả định', break_even: 'hòa vốn theo giả định',
  unknown_missing_margin: 'chưa biết vì chưa rõ bán hàng còn lãi bao nhiêu', not_feasible: 'chưa thể có lời với mức này',
  up: 'tăng', down: 'giảm', none: 'không đổi',
};

function format(value: number | string | boolean, unit: Unit, key = ''): string {
  if (typeof value !== 'number') return feasibilityLabels[String(value)] ?? String(value);
  const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  if (unit === 'rate') return `${number.format(value * 100).replace(/^-/, '−')}%`;
  const countUnit = ['at_risk_count', 'eligible_count', 'N'].includes(key) ? ' khách' :
    ['k', 'i', 'k_min', 'q1_min'].includes(key) ? ' lần mua' :
      ['transaction_count', 'baseline_transaction_count', 'absolute_difference_transaction_count',
        'top_bucket_count', 'bottom_bucket_count'].includes(key) ? ' lần' : '';
  return `${number.format(value)}${unit === 'vnd' ? ' đ' : unit === 'count' ? countUnit : ''}`;
}

interface GroundingInput {
  evidence: ToolEvidence[];
  priorEvidence: CompactEvidence[];
  userText: string;
  priorUserTexts?: string[];
  limitations?: string[];
  priorScenarios?: PromoResult[];
  snapshot?: SnapshotInfo;
}
export interface GroundedDraft {
  draft: ModelDraft;
  answerText: string;
  suggestedQuestions: string[];
  assumptions: AssumptionEntry[];
  limitations: string[];
  referencedPriorEvidence: CompactEvidence[];
  recommendations: Array<{ text: string; evidenceIds: string[]; promoResult: PromoResult | null }>;
  usedEvidenceIds: string[];
  cardNotes: Map<string, string>;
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

const PROMO_FIXED_CAVEAT = 'Tính thử theo giả định, không phải dự báo hay kết quả thực tế.';
const AT_RISK_RULE_LIMITATION =
  'Đây là quy tắc ưu tiên theo kinh nghiệm, không phải xác suất rời bỏ; người thanh toán có thể không phải người mua. Giá trị thanh toán tham chiếu không phải giá giỏ hàng.';
const NON_COVERAGE_LIMITATIONS = new Set([
  PROMO_FIXED_CAVEAT,
  AT_RISK_RULE_LIMITATION,
  'Kết quả chỉ đánh dấu mức độ khác biệt, không xác định nguyên nhân.',
  'Ngưỡng không đạt được theo giả định một lần mua/khách.',
]);

/** Filters turn limitations so card-owned caveats and non-coverage notes do not repeat below UI cards. */
export function filterTurnLimitations(
  baseLimitations: readonly string[],
  evidence: readonly ToolEvidence[],
  uiCards: readonly UiCard[],
): string[] {
  const hasPromoViewCard = uiCards.some((card) => card.kind === 'promo_scenario' && Boolean(card.view));
  const hasAtRiskCard = uiCards.some((card) => card.kind === 'at_risk_summary');
  const evidenceLimitations = evidence.flatMap((item) =>
    item.result.limitations.filter((message) => {
      if (hasAtRiskCard && message === AT_RISK_RULE_LIMITATION) return false;
      if (hasPromoViewCard) {
        if (item.toolName === 'simulate_promo' && message === PROMO_FIXED_CAVEAT) return false;
        if (NON_COVERAGE_LIMITATIONS.has(message)) return false;
      }
      return true;
    }),
  );
  return [...new Set([...baseLimitations, ...evidenceLimitations])];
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
  function lookupMetric(id: string, key: string): { label: string; formatted: string } | null {
    const aliases: Record<string, string> = {
      'comparison.baseline.paymentValue': 'baseline_payment_value',
      'comparison.baseline.transactionCount': 'baseline_transaction_count',
    };
    key = aliases[key] ?? key;
    const item = find(id);
    const metric = item && METRICS[item.toolName][key];
    const val = item?.keyValues[key];
    if (!item || !metric || val === null || val === undefined) {
      return null;
    }
    const anomalyValues = ['observed', 'baseline_median', 'top_contributing_hour_difference'];
    const unit = item.toolName === 'detect_anomaly' && anomalyValues.includes(key) &&
      item.keyValues.metric === 'payment_value' ? 'vnd' : metric.unit;
    return { label: metric.label, formatted: format(val, unit, key) };
  }
  function resolve(id: string, key: string): { label: string; formatted: string } | null {
    const metric = lookupMetric(id, key);
    if (!metric) {
      errors.push(`Tham chiếu ${id}.${key} không hợp lệ hoặc thiếu dữ liệu; sửa, xóa hoặc gọi công cụ.`);
      return null;
    }
    used.add(id);
    return metric;
  }
  const refs = draft.metricRefs.map((ref) => resolve(ref.evidenceId, ref.metricKey))
    .filter((value) => value !== null);
  const placeholderWithUnit = new RegExp(
    '\\{\\{([^{}.]+)\\.([^{}]+)\\}\\}' +
      '([ \\t]*(?:đồng|vnd|đ|%|giao dịch|khách|lượt|lần mua|lần|mua)(?![\\p{L}]))?',
    'giu',
  );
  function substitutePlaceholders(
    rawText: string,
    onResolve: (id: string, key: string) => { label: string; formatted: string } | null,
    onBadSyntax: (match: string) => void,
  ): { substituted: string; stripped: string } {
    const substituted = rawText.replace(placeholderWithUnit, (match, id: string, key: string,
      suffix: string | undefined, offset: number) => {
      const metric = onResolve(id, key);
      if (!metric) return suffix ?? '';
      const unit = suffix?.trim().toLocaleLowerCase('vi-VN');
      const duplicate = unit === '%' ? metric.formatted.endsWith('%') :
        unit === 'giao dịch' && metric.formatted.endsWith(' lần') ? true :
          ['lượt', 'lần', 'lần mua', 'mua'].includes(unit ?? '') && metric.formatted.endsWith(' lần mua') ? true :
        ['giao dịch', 'khách', 'lượt', 'lần'].includes(unit ?? '') ? metric.formatted.endsWith(unit!) :
          unit !== undefined && metric.formatted.endsWith(' đ');
      const list = ['items', 'top_buckets', 'bottom_buckets', 'contributing_hours'].includes(key);
      const prefix = list && metric.formatted && offset > 0 && rawText[offset - 1] !== '\n'
        ? '\n' : '';
      const rest = rawText.slice(offset + match.length);
      const ending = list && metric.formatted && rest.trim() ? '\n\n' : '';
      // Only remove a negative sign directly after the direction word tăng/giảm;
      // this prevents "giảm -x%" without inferring trends or changing other values.
      const directionBefore = /(?:^|[^\p{L}\p{M}])(?:giảm|tăng)\s+$/iu.test(
        rawText.slice(0, offset),
      );
      const formatted = directionBefore ? metric.formatted.replace(/^[-−](?=\d)/u, '') : metric.formatted;
      return prefix + formatted + (duplicate ? '' : suffix ?? '') + ending;
    }).replace(/\n\n[ \t]+(?=\S)/gu, '\n\n');
    const stripped = rawText.replace(/\{\{[\s\S]*?\}\}/g, (match) => {
      if (!/^\{\{[^{}.]+\.[^{}]+\}\}$/.test(match)) {
        onBadSyntax(match);
      }
      return '';
    });
    return { substituted, stripped };
  }
  const { substituted: explanation, stripped: raw } = substitutePlaceholders(
    draft.explanation,
    resolve,
    (match) => errors.push(`Tham chiếu không hợp lệ: ${match.slice(2, -2)}.`),
  );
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
  const normalizeQuestion = (text: string) => text.trim().toLocaleLowerCase('vi-VN').replace(/\s+/gu, ' ');
  const seenQuestions = new Set([
    input.userText, ...(input.priorUserTexts ?? []), draft.followUpQuestion ?? '',
  ].map(normalizeQuestion));
  const suggestedQuestions: string[] = [];
  for (const candidate of parsed.data.suggestedQuestions) {
    const question = candidate.trim();
    const normalized = normalizeQuestion(question);
    if (!question || question.length > 80 || seenQuestions.has(normalized) ||
      unsupportedNumbers(question, input.userText, all, input.evidence, input.priorScenarios).length) continue;
    seenQuestions.add(normalized);
    suggestedQuestions.push(question);
    if (suggestedQuestions.length === 3) break;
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
  const cardNotes = new Map<string, string>();
  for (const note of draft.cardNotes) {
    if (!find(note.evidenceId) || !note.text.trim()) continue;
    let invalidNote = false;
    const noteIds = new Set<string>([note.evidenceId]);
    const { substituted, stripped } = substitutePlaceholders(
      note.text,
      (id, key) => {
        const metric = lookupMetric(id, key);
        if (!metric) {
          invalidNote = true;
          return null;
        }
        noteIds.add(id);
        return metric;
      },
      () => {
        invalidNote = true;
      },
    );
    if (invalidNote) continue;
    if (unsupportedNumbers(stripped, input.userText, all, input.evidence, input.priorScenarios).length) continue;
    if (/(?:\+84|\b0)(?:[\s.-]?\d){9,10}\b/gu.test(substituted)) continue;
    for (const id of noteIds) used.add(id);
    if (!cardNotes.has(note.evidenceId)) {
      cardNotes.set(note.evidenceId, substituted.trim());
    }
  }
  const usedEvidence = input.evidence.filter((item) => used.has(item.evidenceId));
  const uiCards = buildUiCards(input.evidence, used, cardNotes);
  const limitations = filterTurnLimitations(input.limitations ?? [], input.evidence, uiCards);
  const assumptions = usedEvidence.flatMap((item) => item.result.assumptions);
  const hasUiCards = uiCards.length > 0;
  const lines = [explanation];
  if (hasUiCards) {
    for (const recommendation of recommendations) {
      if (recommendation.text) lines.push(recommendation.text);
    }
  } else {
    const visibleRefs = refs.filter((ref) => ref.formatted !== '');
    if (visibleRefs.length) {
      const metrics = visibleRefs.map((ref) => ref.formatted.startsWith('- ')
        ? `- ${ref.label}:\n${ref.formatted.split('\n').map((line) => `  ${line}`).join('\n')}`
        : `- ${ref.label}: ${ref.formatted}`).join('\n');
      lines.push(`Số liệu Moni dựa vào:\n${metrics}`);
    }
    for (const [index, recommendation] of recommendations.entries()) {
      lines.push(recommendation.text);
      const promo = renderedPromos[index];
      if (promo) {
        const delta = promo.outputs.deltaVnd === null ? 'chưa xác định' : format(promo.outputs.deltaVnd, 'vnd');
        const margin = promo.outputs.mMin === null ? 'chưa xác định' : format(promo.outputs.mMin, 'rate');
        const feasibility = feasibilityLabels[promo.feasibility] ?? promo.feasibility;
        const scenarioLines = [`Tính thử: tiền thu thêm hoặc bớt khoảng ${delta}; cần lãi ít nhất ${margin} trên giá bán thì mới có lời; ${feasibility}.`];
        const labels: Record<string, string> = {
          N: 'Số khách trong nhóm', A: 'Tiền khách thường trả qua MoMo', b: 'Tỷ lệ khách vẫn quay lại khi không có ưu đãi',
          r: 'Tỷ lệ khách dùng ưu đãi', d: 'Mức giảm giá', m: 'Tỷ lệ lãi trên giá bán', F: 'Chi phí chạy ưu đãi',
          H: 'Số ngày áp dụng', q0: 'Số lần mua mỗi ngày hiện tại', q1: 'Số lần mua mỗi ngày dự kiến',
        };
        for (const param of Object.entries(promo.scenario.params)) {
          const [key, entry] = param;
          if (entry.value === null) continue;
          const source = entry.source === 'merchant_provided' ? 'chủ cửa hàng cung cấp' :
            entry.source === 'assumed' ? 'tạm giả sử' : entry.source === 'derived' ? 'tính từ dữ liệu' : 'theo dữ liệu';
          const unit = entry.unit === 'rate' ? 'rate' : entry.unit === 'vnd' ? 'vnd' : 'number';
          scenarioLines.push(`- ${labels[key] ?? key}: ${format(entry.value, unit)} (${source}).`);
        }
        lines.push(scenarioLines.join('\n'));
      }
    }
    if (limitations.length) lines.push(`Lưu ý: ${limitations.join(' ')}`);
  }
  return {
    ok: true,
    value: {
      draft, answerText: lines.filter(Boolean).join('\n\n'), suggestedQuestions, assumptions, limitations,
      referencedPriorEvidence: input.priorEvidence.filter((item) => used.has(item.evidenceId)),
      recommendations,
      usedEvidenceIds: [...used],
      cardNotes,
    },
  };
}

export function composeFallback(evidence: ToolEvidence[], _userText: string): {
  answerText: string; suggestedQuestions: string[];
} {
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
      if (item.normalizedArgs.group_by !== 'none' && values.bottom_buckets) {
        lines.push(`${prefix}:\n${values.bottom_buckets}`);
      } else {
        lines.push(`${prefix}: ${format(values.payment_value!, 'vnd')}; ` +
          `${format(values.transaction_count!, 'count', 'transaction_count')}.`);
      }
    } else if (item.toolName === 'detect_anomaly') {
      const unit = values.metric === 'payment_value' ? 'vnd' : 'count';
      const metric = unit === 'vnd' ? 'Tiền khách trả qua MoMo' : 'Số lần khách trả tiền';
      if (values.observed != null && values.baseline_median != null && values.direction != null) {
        lines.push(`${values.target_date}: ${metric} ${format(values.observed, unit)}; ` +
          `mức thường ngày ${format(values.baseline_median, unit)}; ` +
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
  return {
    answerText: lines.length ? ['Số liệu Moni dựa vào:', ...lines].join('\n') : '',
    suggestedQuestions: [],
  };
}
