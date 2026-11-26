import { z } from 'zod';

export const CampaignStatusSchema = z.enum([
  'draft',
  'approved',
  'rejected',
  'active',
  'completed',
]);

export type CampaignStatus = z.infer<typeof CampaignStatusSchema>;

export const CampaignDraftSchema = z.object({
  id: z.string(),
  title: z.string(),
  targetSegment: z.string(),
  targetCount: z.number(),
  discountPct: z.number(),
  validDays: z.number().optional(),
  messageTemplate: z.string().optional(),
  channel: z.string().optional(),
  expectedRoiPct: z.number().optional(),
  status: CampaignStatusSchema,
  isSimulated: z.literal(true),
});

export type CampaignDraft = z.infer<typeof CampaignDraftSchema>;
