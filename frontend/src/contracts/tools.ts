import { z } from 'zod';
import { CampaignStatusSchema } from './campaign';

// 1. morning_brief
export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in ISO format YYYY-MM-DD');

export const MorningBriefArgsSchema = z.object({
  date: IsoDateSchema.optional(),
}).optional();

export const BriefInsightSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  severity: z.enum(['info', 'warning', 'danger', 'success']).optional(),
  actionLabel: z.string().optional(),
  actionTarget: z.string().optional(),
  type: z.string().optional(),
});

export const MorningBriefOutputSchema = z.object({
  date: IsoDateSchema,
  summary: z.array(z.string()), // 3 dòng tóm tắt
  insights: z.array(BriefInsightSchema),
  recommendations: z.array(z.string()).optional(),
  isSimulated: z.literal(true),
});

// 2. get_kpis
export const GetKpisArgsSchema = z.object({
  period: z.enum(['today', 'yesterday', '7d', '30d']).optional(),
}).optional();

export const GetKpisOutputSchema = z.object({
  period: z.object({
    from: z.string(),
    to: z.string(),
  }),
  revenue: z.number(),
  orders: z.number(),
  aov: z.number(),
  vsPrevWeek: z.object({
    revenuePct: z.number(),
    ordersPct: z.number(),
    aovPct: z.number(),
  }),
  heatmap: z.array(z.array(z.number())), // 7 thứ × 24 giờ
  peakHours: z.array(z.number()),
  lowHours: z.array(z.number()),
  isSimulated: z.literal(true),
});

// 3. segment_customers
export const SegmentCustomersArgsSchema = z.object({}).optional();

export const CustomerSegmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  customerCount: z.number(),
  revenueSharePct: z.number(),
  aov: z.number(),
  description: z.string(),
});

export const SegmentCustomersOutputSchema = z.object({
  totalCustomers: z.number(),
  segments: z.array(CustomerSegmentSchema),
  isSimulated: z.literal(true),
});

// 4. customers_at_risk
export const CustomersAtRiskArgsSchema = z.object({
  thresholdDays: z.number().optional(),
  limit: z.number().optional(),
}).optional();

export const AtRiskCustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  pAlive: z.number(), // 0 đến 1 (xác suất còn tương tác / active)
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
  lastOrderDaysAgo: z.number(),
  totalSpent: z.number(),
  ordersCount: z.number(),
  suggestedAction: z.string().optional(),
});

export const CustomersAtRiskOutputSchema = z.object({
  totalAtRisk: z.number(),
  customers: z.array(AtRiskCustomerSchema),
  isSimulated: z.literal(true),
});

// 5. customer_value
export const CustomerValueArgsSchema = z.object({
  sortBy: z.enum(['clv', 'spend', 'risk']).optional(),
  limit: z.number().optional(),
}).optional();

export const ClvCustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  segment: z.string(),
  clvPredicted: z.number(),
  historicalSpend: z.number(),
  churnRiskPct: z.number(),
});

export const CustomerValueOutputSchema = z.object({
  customers: z.array(ClvCustomerSchema),
  distribution: z.object({
    top10PctRevenueShare: z.number(),
    averageClv: z.number(),
  }).optional(),
  isSimulated: z.literal(true),
});

// 6. forecast
export const ForecastArgsSchema = z.object({
  metric: z.enum(['revenue', 'orders']).optional(),
  horizonDays: z.number().optional(),
}).optional();

export const ForecastPointSchema = z.object({
  date: z.string(),
  actual: z.number().nullable().optional(),
  predicted: z.number(),
  lowerBound: z.number(),
  upperBound: z.number(),
});

export const ForecastOutputSchema = z.object({
  metric: z.string(),
  unit: z.string(),
  confidenceLevel: z.number(), // vd: 0.95
  points: z.array(ForecastPointSchema),
  trend: z.enum(['increasing', 'stable', 'decreasing']).optional(),
  summary: z.string().optional(),
  isSimulated: z.literal(true),
});

// 7. detect_anomaly
export const DetectAnomalyArgsSchema = z.object({
  period: z.string().optional(),
}).optional();

export const AnomalyItemSchema = z.object({
  id: z.string(),
  metric: z.string(),
  timestamp: z.string(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  expectedRange: z.object({
    min: z.number(),
    max: z.number(),
  }),
  actualValue: z.number(),
  deviationPct: z.number(),
  description: z.string(),
  possibleCauses: z.array(z.string()).optional(),
});

export const DetectAnomalyOutputSchema = z.object({
  hasAnomaly: z.boolean(),
  anomalies: z.array(AnomalyItemSchema),
  isSimulated: z.literal(true),
});

// 8. simulate_promo
export const SimulatePromoArgsSchema = z.object({
  discountPct: z.number().optional(),
  marginPct: z.number().optional(),
  aov: z.number().optional(),
}).optional();

export const SimulatePromoOutputSchema = z.object({
  discountPct: z.number(),
  marginPct: z.number(),
  aov: z.number(),
  expectedRedemptions: z.number(), // k
  expectedIncremental: z.number(), // i
  breakEvenRatio: z.number(), // d/m
  netProfit: z.number(),
  verdict: z.enum(['profit', 'breakeven', 'loss']),
  assumptions: z.array(z.string()), // Căn cứ
  isSimulated: z.literal(true),
});

// 9. draft_campaign
export const DraftCampaignArgsSchema = z.object({
  campaignId: z.string().optional(),
  targetSegment: z.string().optional(),
  discountPct: z.number().optional(),
}).optional();

export const DraftCampaignOutputSchema = z.object({
  id: z.string(),
  title: z.string(),
  targetSegment: z.string(),
  targetCount: z.number(),
  discountPct: z.number(),
  validDays: z.number(),
  messageTemplate: z.string(),
  channel: z.string().optional(),
  expectedRoiPct: z.number().optional(),
  simulation: SimulatePromoOutputSchema.optional(),
  status: CampaignStatusSchema,
  createdAt: z.string().optional(),
  isSimulated: z.literal(true),
});

// 10. measure_campaign
export const MeasureCampaignArgsSchema = z.object({
  campaignId: z.string().optional(),
}).optional();

export const CampaignGroupMetricsSchema = z.object({
  size: z.number(),
  converted: z.number(),
  conversionRate: z.number(),
  revenue: z.number(),
  aov: z.number(),
});

export const MeasureCampaignOutputSchema = z.object({
  id: z.string(),
  name: z.string(),
  period: z.object({
    from: z.string(),
    to: z.string(),
  }),
  treatmentGroup: CampaignGroupMetricsSchema, // nhóm nhận
  controlGroup: CampaignGroupMetricsSchema,   // nhóm đối chứng
  uplift: z.object({
    conversionRateDiffPct: z.number(),
    revenueIncremental: z.number(),
    roiPct: z.number(),
    pValue: z.number().optional(),
  }),
  cost: z.number(),
  roiPct: z.number(),
  isSimulated: z.literal(true),
});

// Tool schemas registry
export const toolSchemas = {
  morning_brief: {
    args: MorningBriefArgsSchema,
    output: MorningBriefOutputSchema,
  },
  get_kpis: {
    args: GetKpisArgsSchema,
    output: GetKpisOutputSchema,
  },
  segment_customers: {
    args: SegmentCustomersArgsSchema,
    output: SegmentCustomersOutputSchema,
  },
  customers_at_risk: {
    args: CustomersAtRiskArgsSchema,
    output: CustomersAtRiskOutputSchema,
  },
  customer_value: {
    args: CustomerValueArgsSchema,
    output: CustomerValueOutputSchema,
  },
  forecast: {
    args: ForecastArgsSchema,
    output: ForecastOutputSchema,
  },
  detect_anomaly: {
    args: DetectAnomalyArgsSchema,
    output: DetectAnomalyOutputSchema,
  },
  simulate_promo: {
    args: SimulatePromoArgsSchema,
    output: SimulatePromoOutputSchema,
  },
  draft_campaign: {
    args: DraftCampaignArgsSchema,
    output: DraftCampaignOutputSchema,
  },
  measure_campaign: {
    args: MeasureCampaignArgsSchema,
    output: MeasureCampaignOutputSchema,
  },
} as const;

export const ToolNameSchema = z.enum([
  'morning_brief',
  'get_kpis',
  'segment_customers',
  'customers_at_risk',
  'customer_value',
  'forecast',
  'detect_anomaly',
  'simulate_promo',
  'draft_campaign',
  'measure_campaign',
]);

export type ToolName = keyof typeof toolSchemas;
export type ToolOutput<T extends ToolName> = z.infer<(typeof toolSchemas)[T]['output']>;
export type ToolArgs<T extends ToolName> = z.infer<(typeof toolSchemas)[T]['args']>;
