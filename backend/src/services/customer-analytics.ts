import type { RequestContext, ServiceResult } from '../domain/context';
import { daysBetween, toLocalParts } from '../domain/dates';
import { assertFiniteDeep, safeDiv } from '../domain/metrics';
import type {
  CustomerStatsRepo,
  CustomerStatsRow,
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
  // §6.3: compute cohort reference value before applying the display limit.
  result.data = {
    items: items.slice(0, input.limit ?? 10),
    eligibleCount: eligible.length,
    atRiskCount: items.length,
    cohortPaymentTotal: total,
    cohortTransactionCount: count,
    referencePaymentValue: safeDiv(total, count),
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
