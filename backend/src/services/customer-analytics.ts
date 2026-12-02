import type { CustomerProfile } from '../api/dto';
import type { RequestContext, ServiceResult } from '../domain/context';
import { addDays, daysBetween, toLocalParts } from '../domain/dates';
import { buildHourSlots } from '../domain/heatmap';
import { assertFiniteDeep, median, safeDiv } from '../domain/metrics';
import type {
  CustomerStatsRepo,
  CustomerStatsRow,
  CustomerTransactionRow,
  HourlyRepo,
  MerchantProfile,
} from '../domain/ports';
export const CUSTOMERS_SERVICE_VERSION = 'customers-1.0.0';
export interface AtRiskInput {
  limit: number | null;
  sortBy: 'risk_ratio' | 'historical_payment_value' | null;
}
export interface AtRiskItem {
  customerId: string;
  displayAlias: string;
  paymentDays: number;
  transactionCount: number;
  historicalPaymentValue: number;
  medianIntervalDays: number;
  recencyDays: number;
  lastPaymentLocalDate: string;
  riskRatio: number;
}
export interface AtRiskData {
  items: AtRiskItem[];
  eligibleCount: number;
  atRiskCount: number;
  cohortPaymentTotal: number;
  cohortTransactionCount: number;
  referencePaymentValue: number | null;
  profile: CustomerProfile;
  ruleVersion: 'at-risk-rule-1';
  rule: string;
  referenceLocalDate: string;
  snapshotWindow: { startLocalDate: string; endLocalDateExclusive: string };
}
export interface AtRiskCoverage {
  identificationCoverage: number | null;
  identifiedCount: number;
  transactionCount: number;
}
function isEligible(row: CustomerStatsRow): boolean {
  return (
    row.paymentDays >= 3 &&
    row.intervalSampleCount >= 2 &&
    row.medianIntervalDays !== null &&
    row.medianIntervalDays > 0
  );
}

function toAtRiskItem(
  row: CustomerStatsRow,
  ctx: RequestContext,
  merchant: MerchantProfile,
): AtRiskItem {
  const lastPaymentLocalDate = toLocalParts(row.lastPaymentAt, merchant.timezone).localDate;
  const recencyDays = daysBetween(lastPaymentLocalDate, ctx.snapshot.referenceLocalDate);
  const medianIntervalDays = row.medianIntervalDays!;
  // §6.3: compare local calendar recency to the median payment interval.
  return {
    customerId: row.customerId,
    displayAlias: row.displayAlias,
    paymentDays: row.paymentDays,
    transactionCount: row.transactionCount,
    historicalPaymentValue: row.totalValue,
    medianIntervalDays,
    recencyDays,
    lastPaymentLocalDate,
    riskRatio: recencyDays / medianIntervalDays,
  };
}

function buildLocalFormatter(timezone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  });
}

function formatLocalDateHour(
  fmt: Intl.DateTimeFormat,
  isoUtc: string,
): { localDate: string; localHour: number } {
  const parts = Object.fromEntries(fmt.formatToParts(new Date(isoUtc)).map((p) => [p.type, p.value]));
  return { localDate: `${parts.year}-${parts.month}-${parts.day}`, localHour: Number(parts.hour) };
}

function buildCustomerProfile(
  items: AtRiskItem[],
  cohortPaymentTotal: number,
  cohortTransactionCount: number,
  txRows: CustomerTransactionRow[],
  ctx: RequestContext,
  merchant: MerchantProfile,
): CustomerProfile {
  const averagePaymentValue = safeDiv(cohortPaymentTotal, cohortTransactionCount);
  const rawMedian = median(items.map((x) => x.medianIntervalDays));
  const typicalCycleDays = rawMedian === null ? null : Math.round(rawMedian);

  let recencyBands: CustomerProfile['recencyBands'] = [];
  if (items.length > 0) {
    let lt30 = 0;
    let d30To60 = 0;
    let gt60 = 0;
    for (const item of items) {
      if (item.recencyDays < 30) lt30++;
      else if (item.recencyDays <= 60) d30To60++;
      else gt60++;
    }
    recencyBands = [
      { key: 'lt_30d', label: 'Dưới 30 ngày', count: lt30, share: safeDiv(lt30, items.length) },
      { key: '30_60d', label: 'Từ 30–60 ngày', count: d30To60, share: safeDiv(d30To60, items.length) },
      { key: 'gt_60d', label: 'Trên 60 ngày', count: gt60, share: safeDiv(gt60, items.length) },
    ];
  }

  let hourShare: CustomerProfile['hourShare'] = [];
  let valueBands: CustomerProfile['valueBands'] = [];

  if (items.length > 0 && txRows.length > 0) {
    const fmt = buildLocalFormatter(merchant.timezone);
    const slots = buildHourSlots(merchant.openingHour, merchant.closingHour);
    const slotCounts = new Array<number>(slots.length).fill(0);
    let lt50k = 0;
    let mid50To150k = 0;
    let gte150k = 0;
    let txCount = 0;

    for (const tx of txRows) {
      const { localDate, localHour } = formatLocalDateHour(fmt, tx.transactionAt);
      if (
        localDate < ctx.snapshot.startLocalDate ||
        localDate >= ctx.snapshot.endLocalDateExclusive
      ) {
        continue;
      }
      txCount++;
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i]!;
        if (localHour >= slot.hourStart && localHour < slot.hourEndExclusive) {
          slotCounts[i]!++;
          break;
        }
      }
      if (tx.amountVnd < 50_000) lt50k++;
      else if (tx.amountVnd < 150_000) mid50To150k++;
      else gte150k++;
    }

    if (txCount > 0) {
      if (slots.length > 0) {
        hourShare = slots.map((slot, i) => {
          const count = slotCounts[i]!;
          return {
            key: slot.key,
            label: slot.label,
            count,
            share: safeDiv(count, txCount),
          };
        });
      }
      valueBands = [
        { key: 'lt_50k', label: 'Dưới 50.000đ', count: lt50k, share: safeDiv(lt50k, txCount) },
        {
          key: '50k_150k',
          label: 'Từ 50.000đ đến dưới 150.000đ',
          count: mid50To150k,
          share: safeDiv(mid50To150k, txCount),
        },
        {
          key: 'gte_150k',
          label: 'Từ 150.000đ trở lên',
          count: gte150k,
          share: safeDiv(gte150k, txCount),
        },
      ];
    }
  }

  return {
    averagePaymentValue,
    typicalCycleDays,
    hourShare,
    valueBands,
    recencyBands,
  };
}

export async function getCustomersAtRisk(
  ctx: RequestContext,
  input: AtRiskInput,
  deps: { customers: CustomerStatsRepo; hourly: HourlyRepo; merchant: MerchantProfile },
): Promise<ServiceResult<AtRiskData, AtRiskCoverage>> {
  const coverage: AtRiskCoverage = {
    identificationCoverage: null,
    identifiedCount: 0,
    transactionCount: 0,
  };
  const result: ServiceResult<AtRiskData, AtRiskCoverage> = {
    status: 'success',
    data: null,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage,
    assumptions: [],
    limitations: [
      'Đây là quy tắc ưu tiên theo kinh nghiệm, không phải xác suất rời bỏ; người thanh toán có thể không phải người mua. Giá trị thanh toán tham chiếu không phải giá giỏ hàng.',
    ],
    errorCode: null,
  };
  if (
    !input ||
    !(
      input.limit === null ||
      (Number.isInteger(input.limit) && input.limit >= 1 && input.limit <= 20)
    ) ||
    ![null, 'risk_ratio', 'historical_payment_value'].includes(input.sortBy)
  ) {
    result.status = 'error';
    result.errorCode = 'INVALID_INPUT';
    result.limitations.push('Giới hạn hoặc cách sắp xếp không hợp lệ.');
    assertFiniteDeep(result);
    return result;
  }
  let rows: CustomerStatsRow[];
  let hours: Awaited<ReturnType<HourlyRepo['getHourly']>>;
  try {
    [rows, hours] = await Promise.all([
      deps.customers.getCustomerStats({
        merchantId: ctx.merchantId,
        artifactVersion: ctx.snapshot.version,
      }),
      deps.hourly.getHourly({
        merchantId: ctx.merchantId,
        artifactVersion: ctx.snapshot.version,
        startLocalDate: ctx.snapshot.startLocalDate,
        endLocalDateExclusive: ctx.snapshot.endLocalDateExclusive,
        hourStart: deps.merchant.openingHour,
        hourEndExclusive: deps.merchant.closingHour,
      }),
    ]);
  } catch {
    result.status = 'error';
    result.errorCode = 'DATA_ACCESS_ERROR';
    result.limitations.push('Không thể tải dữ liệu khách hàng lúc này; vui lòng thử lại.');
    assertFiniteDeep(result);
    return result;
  }
  for (const h of hours) {
    coverage.identifiedCount += h.identifiedCount;
    coverage.transactionCount += h.transactionCount;
  }
  coverage.identificationCoverage = safeDiv(coverage.identifiedCount, coverage.transactionCount);
  if (!rows.length || !coverage.identifiedCount) {
    result.status = 'insufficient_data';
    result.errorCode = 'NO_CUSTOMER_IDENTITY';
    result.limitations.push(
      'Chưa đủ giao dịch có định danh khách; có thể phân tích theo khung giờ thay thế.',
    );
    assertFiniteDeep(result);
    return result;
  }
  const eligible = rows.filter(isEligible);
  const items = eligible
    .map((row) => toAtRiskItem(row, ctx, deps.merchant))
    .filter((item) => item.riskRatio > 2);
  items.sort(
    (a, b) =>
      (input.sortBy === 'historical_payment_value'
        ? b.historicalPaymentValue - a.historicalPaymentValue
        : b.riskRatio - a.riskRatio) || a.customerId.localeCompare(b.customerId),
  );
  const total = items.reduce((s, x) => s + x.historicalPaymentValue, 0);
  const count = items.reduce((s, x) => s + x.transactionCount, 0);
  let txRows: CustomerTransactionRow[] = [];
  if (items.length > 0 && deps.customers.getCustomerTransactions) {
    try {
      txRows = await deps.customers.getCustomerTransactions({
        merchantId: ctx.merchantId,
        customerIds: [...new Set(items.map((x) => x.customerId))],
        startUtc: `${addDays(ctx.snapshot.startLocalDate, -1)}T00:00:00Z`,
        endUtcExclusive: `${addDays(ctx.snapshot.endLocalDateExclusive, 1)}T00:00:00Z`,
      });
    } catch {
      result.status = 'error';
      result.errorCode = 'DATA_ACCESS_ERROR';
      result.limitations.push('Không thể tải dữ liệu khách hàng lúc này; vui lòng thử lại.');
      assertFiniteDeep(result);
      return result;
    }
  }
  const profile = buildCustomerProfile(items, total, count, txRows, ctx, deps.merchant);
  // §6.3: compute cohort reference value before applying the display limit.
  result.data = {
    items: items.slice(0, input.limit ?? 10),
    eligibleCount: eligible.length,
    atRiskCount: items.length,
    cohortPaymentTotal: total,
    cohortTransactionCount: count,
    referencePaymentValue: safeDiv(total, count),
    profile,
    ruleVersion: 'at-risk-rule-1',
    rule: 'Khách có ít nhất 3 ngày thanh toán, 2 khoảng cách và số ngày gần đây vượt gấp đôi chu kỳ trung vị.',
    referenceLocalDate: ctx.snapshot.referenceLocalDate,
    snapshotWindow: {
      startLocalDate: ctx.snapshot.startLocalDate,
      endLocalDateExclusive: ctx.snapshot.endLocalDateExclusive,
    },
  };
  if (coverage.identificationCoverage !== null && coverage.identificationCoverage < 0.3) {
    result.status = 'partial';
    result.limitations.push(
      'Tỷ lệ giao dịch có định danh thấp; nhóm này không đại diện cho toàn bộ khách.',
    );
  }
  if (!items.length)
    result.limitations.push('Chưa có khách phù hợp; có thể xem phân tích theo khung giờ.');
  assertFiniteDeep(result);
  return result;
}
