import { z } from 'zod';
import { ToolNameSchema } from './tools';

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  timestamp: z.string().optional(),
  toolCalls: z.array(z.any()).optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('tool_call'),
    id: z.string(),
    name: ToolNameSchema,
    args: z.unknown().optional(),
  }),
  z.object({
    type: z.literal('tool_result'),
    id: z.string(),
    name: ToolNameSchema,
    data: z.unknown(),
  }),
  z.object({
    type: z.literal('text_delta'),
    text: z.string(),
  }),
  z.object({
    type: z.literal('error'),
    message: z.string(),
  }),
  z.object({
    type: z.literal('done'),
  }),
]);

export type ChatEvent = z.infer<typeof ChatEventSchema>;
