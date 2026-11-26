import type { ReactNode } from 'react';
import { ToolRegistryContext, type ToolRendererMap } from '../toolRegistryContext';

export interface ToolRegistryProviderProps {
  value: ToolRendererMap;
  children: ReactNode;
}

export function ToolRegistryProvider({ value, children }: ToolRegistryProviderProps) {
  return <ToolRegistryContext.Provider value={value}>{children}</ToolRegistryContext.Provider>;
}
