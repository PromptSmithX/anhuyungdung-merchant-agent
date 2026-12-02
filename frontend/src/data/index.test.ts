import { describe, it, expect } from 'vitest';
import { createDataSource, ApiDataSource, MockDataSource } from './index';

describe('createDataSource', () => {
  it('mặc định hoặc mock trả về MockDataSource', () => {
    expect(createDataSource(undefined)).toBeInstanceOf(MockDataSource);
    expect(createDataSource('mock')).toBeInstanceOf(MockDataSource);
  });

  it('khi VITE_DATA_SOURCE=api trả về ApiDataSource và không fallback sang MockDataSource', () => {
    const ds = createDataSource('api');
    expect(ds).toBeInstanceOf(ApiDataSource);
    expect(ds).not.toBeInstanceOf(MockDataSource);
  });
});
