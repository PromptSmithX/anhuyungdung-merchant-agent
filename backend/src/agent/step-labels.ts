import type { ToolName } from '../domain/context';

/**
 * Turns one real tool call into merchant-friendly Vietnamese for the chat "steps" UI.
 *
 * Contract (lead-owned signature; the backend worker completes the details):
 * - Pure: reads only the parsed tool args and (optionally) the tool output object. Never reads the user's question
 *   and never uses keyword/regex rules on free text.
 * - label: what Moni is doing, plain words for tiểu thương (no "giao dịch", no English, no tool names), e.g.
 *     get_kpis          → "Xem tiền khách trả qua MoMo theo giờ · 30/11"  (granularity + date/range from args)
 *     detect_anomaly    → "Kiểm tra ngày 30/11 có gì bất thường"
 *     customers_at_risk → "Tìm khách lâu chưa quay lại"
 *     simulate_promo    → "Tính thử khuyến mãi giảm 5%"
 * - detail: a short result summary (≤ 60 chars) taken from structured output fields when done, e.g.
 *     "Cao nhất 16:00–17:00 · 14 lần trả", "3 khách", "Không thấy bất thường"; null when unknown, running,
 *     or the output carries an errorCode. Money formatted like "2.725.000 đ".
 * - Must never throw: unknown/missing fields fall back to the generic label and detail null.
 */
export interface StepDescription {
  label: string;
  detail: string | null;
}

const GENERIC_LABELS: Record<ToolName, string> = {
  get_kpis: 'Xem tiền khách trả qua MoMo',
  detect_anomaly: 'Kiểm tra số liệu có gì bất thường',
  customers_at_risk: 'Tìm khách lâu chưa quay lại',
  simulate_promo: 'Tính thử khuyến mãi',
};

export function describeToolStep(
  toolName: ToolName,
  args: Record<string, unknown> | null,
  output?: Record<string, unknown> | null,
): StepDescription {
  void args;
  void output;
  // TODO(worker B): enrich label from args and detail from output per the contract above.
  return { label: GENERIC_LABELS[toolName] ?? 'Phân tích số liệu', detail: null };
}
