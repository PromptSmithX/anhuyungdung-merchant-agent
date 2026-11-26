import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router } from './router';
import { toolRegistry } from './toolRegistry';
import { ToolRegistryProvider } from '@/features/chat';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToolRegistryProvider value={toolRegistry}>
        <RouterProvider router={router} />
      </ToolRegistryProvider>
    </QueryClientProvider>
  );
}

export default App;
