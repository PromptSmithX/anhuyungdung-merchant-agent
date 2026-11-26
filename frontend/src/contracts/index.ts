import { z } from 'zod';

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

export type ToolName = z.infer<typeof ToolNameSchema>;
