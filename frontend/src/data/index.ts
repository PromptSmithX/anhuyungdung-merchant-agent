import type { DataSource } from './DataSource';
import { MockDataSource } from './mock/MockDataSource';
import { ApiDataSource } from './api/ApiDataSource';

export * from './DataSource';
export * from './mock/MockDataSource';
export * from './api/ApiDataSource';

export function createDataSource(
  source: string | undefined = import.meta.env.VITE_DATA_SOURCE
): DataSource {
  if (source === 'api') {
    return new ApiDataSource();
  }
  return new MockDataSource();
}

export const dataSource: DataSource = createDataSource();
export default dataSource;
