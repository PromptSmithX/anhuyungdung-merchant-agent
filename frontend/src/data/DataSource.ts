import type { ToolName } from '@/contracts';

export interface DataSource {
  getStores(): Promise<Array<{ id: string; name: string }>>;
  getTool<T extends ToolName>(storeId: string, tool: T, args?: unknown): Promise<unknown>;
}
