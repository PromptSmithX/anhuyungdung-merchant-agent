import type { ToolName } from '../domain/context';
import { addDays, isLocalDate } from '../domain/dates';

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
  read_store_guide: 'Đọc hướng dẫn cho cửa hàng',
};

const GUIDE_LABELS: Record<string, string> = {
  finance_perks: 'Đọc hướng dẫn đặc quyền tài chính',
  hkd_link: 'Đọc hướng dẫn liên kết tài khoản hộ kinh doanh',
  store_account: 'Đọc hướng dẫn quản lý cửa hàng & tài khoản',
};

const GRANULARITY_LABELS: Record<string, string> = {
  hour: 'theo giờ',
  day: 'theo ngày',
  weekday: 'theo thứ',
  weekday_hour: 'theo thứ và giờ',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function formatShortDate(localDate: string): string {
  return `${localDate.slice(8, 10)}/${localDate.slice(5, 7)}`;
}

function formatInt(value: number): string {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Math.round(value));
}

function formatMoney(value: number): string {
  return `${formatInt(value)} đ`;
}

function formatPercent(rate: number): string {
  const pct = Math.round(rate * 1000) / 10;
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(pct);
}

function clampDetail(text: string): string {
  if (text.length <= 60) return text;
  return `${text.slice(0, 59).trimEnd()}…`;
}

function buildLabel(toolName: ToolName, args: Record<string, unknown> | null): string {
  const generic = GENERIC_LABELS[toolName] ?? 'Phân tích số liệu';
  if (!isRecord(args)) return generic;

  if (toolName === 'get_kpis') {
    const gran = typeof args.group_by === 'string' ? GRANULARITY_LABELS[args.group_by] : undefined;
    let datePart: string | null = null;
    if (isLocalDate(args.start_date)) {
      if (isLocalDate(args.end_date_exclusive) && args.start_date < args.end_date_exclusive) {
        const endInclusive = addDays(args.end_date_exclusive, -1);
        datePart =
          endInclusive === args.start_date
            ? formatShortDate(args.start_date)
            : `${formatShortDate(args.start_date)}–${formatShortDate(endInclusive)}`;
      } else {
        datePart = formatShortDate(args.start_date);
      }
    }
    const head = gran ? `${generic} ${gran}` : generic;
    return datePart ? `${head} · ${datePart}` : head;
  }

  if (toolName === 'detect_anomaly') {
    if (isLocalDate(args.target_date)) {
      return `Kiểm tra ngày ${formatShortDate(args.target_date)} có gì bất thường`;
    }
    return generic;
  }

  if (toolName === 'customers_at_risk') {
    return generic;
  }

  if (toolName === 'simulate_promo') {
    if (
      typeof args.discount_rate === 'number' &&
      Number.isFinite(args.discount_rate) &&
      args.discount_rate > 0 &&
      args.discount_rate < 1
    ) {
      return `${generic} giảm ${formatPercent(args.discount_rate)}%`;
    }
    return generic;
  }

  if (toolName === 'read_store_guide') {
    const guide = typeof args.guide === 'string' ? GUIDE_LABELS[args.guide] : undefined;
    return guide ?? generic;
  }

  return generic;
}

function buildDetail(toolName: ToolName, output: Record<string, unknown> | null | undefined): string | null {
  if (!isRecord(output)) return null;
  if (typeof output.errorCode === 'string' && output.errorCode.length > 0) return null;
  if (output.status === 'error' || output.status === 'insufficient_data') return null;

  const data = isRecord(output.data) ? output.data : null;
  if (!data) return null;

  if (toolName === 'get_kpis') {
    if (typeof data.top_bucket === 'string' && data.top_bucket.length > 0) {
      if (typeof data.top_bucket_count === 'number' && Number.isFinite(data.top_bucket_count)) {
        const candidate = `Cao nhất ${data.top_bucket} · ${formatInt(data.top_bucket_count)} lần trả`;
        return candidate.length <= 60 ? candidate : clampDetail(`Cao nhất ${data.top_bucket}`);
      }
      if (typeof data.top_bucket_value === 'number' && Number.isFinite(data.top_bucket_value)) {
        const candidate = `Cao nhất ${data.top_bucket} · ${formatMoney(data.top_bucket_value)}`;
        return candidate.length <= 60 ? candidate : clampDetail(`Cao nhất ${data.top_bucket}`);
      }
      return clampDetail(`Cao nhất ${data.top_bucket}`);
    }
    if (typeof data.payment_value === 'number' && Number.isFinite(data.payment_value)) {
      if (typeof data.transaction_count === 'number' && Number.isFinite(data.transaction_count)) {
        const candidate = `${formatMoney(data.payment_value)} · ${formatInt(data.transaction_count)} lần trả`;
        if (candidate.length <= 60) return candidate;
      }
      return clampDetail(formatMoney(data.payment_value));
    }
    return null;
  }

  if (toolName === 'detect_anomaly') {
    if (typeof data.is_anomaly !== 'boolean') return null;
    if (!data.is_anomaly) return 'Không thấy bất thường';
    const pct =
      typeof data.relative_difference === 'number' && Number.isFinite(data.relative_difference)
        ? ` ${formatPercent(Math.abs(data.relative_difference))}%`
        : '';
    if (data.direction === 'down') return clampDetail(`Giảm bất thường${pct}`);
    if (data.direction === 'up') return clampDetail(`Tăng bất thường${pct}`);
    return 'Có dấu hiệu bất thường';
  }

  if (toolName === 'customers_at_risk') {
    const count =
      typeof data.at_risk_count === 'number' && Number.isFinite(data.at_risk_count)
        ? data.at_risk_count
        : typeof data.N === 'number' && Number.isFinite(data.N)
          ? data.N
          : null;
    if (count !== null && count >= 0) return clampDetail(`${formatInt(count)} khách`);
    return null;
  }

  if (toolName === 'simulate_promo') {
    const outputs = isRecord(data.outputs) ? data.outputs : null;
    const deltaVnd =
      typeof data.delta_vnd === 'number' && Number.isFinite(data.delta_vnd)
        ? data.delta_vnd
        : typeof outputs?.deltaVnd === 'number' && Number.isFinite(outputs.deltaVnd)
          ? outputs.deltaVnd
          : null;
    if (deltaVnd !== null) {
      if (deltaVnd > 0) return clampDetail(`Ước tính lời ${formatMoney(deltaVnd)}`);
      if (deltaVnd < 0) return clampDetail(`Ước tính lỗ ${formatMoney(Math.abs(deltaVnd))}`);
      return 'Ước tính hòa vốn';
    }
    if (data.feasibility === 'not_feasible') return 'Không khả thi với mức giảm này';
    if (data.feasibility === 'unknown_missing_margin') return 'Cần thêm thông tin tiền lãi';
    return null;
  }

  if (toolName === 'read_store_guide') {
    if (typeof data.title === 'string' && data.title.trim().length > 0) {
      return clampDetail(data.title.trim());
    }
    return null;
  }

  return null;
}

export function describeToolStep(
  toolName: ToolName,
  args: Record<string, unknown> | null,
  output?: Record<string, unknown> | null,
): StepDescription {
  try {
    return {
      label: buildLabel(toolName, args),
      detail: buildDetail(toolName, output),
    };
  } catch {
    return { label: GENERIC_LABELS[toolName] ?? 'Phân tích số liệu', detail: null };
  }
}
