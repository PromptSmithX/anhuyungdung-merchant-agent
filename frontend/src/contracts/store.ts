import { z } from 'zod';

export const StoreSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['bakery', 'spa', 'coffee']),
  category: z.string().optional(),
  address: z.string().optional(),
  avatar: z.string().optional(),
});

export type StoreSummary = z.infer<typeof StoreSummarySchema>;
