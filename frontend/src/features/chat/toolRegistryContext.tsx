import { createContext, useContext, type ReactNode } from 'react';

export interface ToolRendererProps {
  // Dữ liệu tool đã qua schema ở tầng data; renderer tự ép kiểu theo tool của mình.
  data: never;
  compact?: boolean;
}

export type ToolRenderer = (props: ToolRendererProps) => ReactNode;
export type ToolRendererMap = Record<string, ToolRenderer | undefined>;

export const ToolRegistryContext = createContext<ToolRendererMap>({});

export function ToolRegistryProvider({
  value,
  children,
}: {
  value: ToolRendererMap;
  children: ReactNode;
}) {
  return <ToolRegistryContext.Provider value={value}>{children}</ToolRegistryContext.Provider>;
}

export function useToolRegistry(): ToolRendererMap {
  return useContext(ToolRegistryContext);
}
