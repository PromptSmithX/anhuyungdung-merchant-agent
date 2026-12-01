import type { ToolRendererMap } from '@/features/chat';

/**
 * `/chat` giờ dùng P0 UiCard renderers trực tiếp qua `UiCardSlot`.
 * Các component phân tích cũ vẫn được giữ trong gallery, không đăng ký vào `/chat`.
 */
export const toolRegistry: ToolRendererMap = {};

export type ToolRegistry = typeof toolRegistry;
