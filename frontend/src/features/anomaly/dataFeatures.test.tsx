import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, cleanup, renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { MockDataSource } from '@/data';
import {
  GetKpisOutputSchema,
  MorningBriefOutputSchema,
  SegmentCustomersOutputSchema,
  CustomersAtRiskOutputSchema,
  CustomerValueOutputSchema,
  ForecastOutputSchema,
  DetectAnomalyOutputSchema,
} from '@/contracts';
import kpis from '@/data/mock/fixtures/tiem-banh-an-nhien/get_kpis.json';
import brief from '@/data/mock/fixtures/tiem-banh-an-nhien/morning_brief.json';
import segs from '@/data/mock/fixtures/tiem-banh-an-nhien/segment_customers.json';
import risk from '@/data/mock/fixtures/tiem-banh-an-nhien/customers_at_risk.json';
import clv from '@/data/mock/fixtures/tiem-banh-an-nhien/customer_value.json';
import fc from '@/data/mock/fixtures/tiem-banh-an-nhien/forecast.json';
import anom from '@/data/mock/fixtures/tiem-banh-an-nhien/detect_anomaly.json';
import { kpiRenderers, useKpis, formatHourRanges } from '../kpis';
import { briefRenderers, useMorningBrief } from '../brief';
import { segmentRenderers } from '../segments';
import { riskRenderers } from '../risk';
import { forecastRenderers } from '../forecast';
import { anomalyRenderers } from './index';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(cleanup);

describe('T5a renderers (compact + full)', () => {
  const cases = [
    ['get_kpis', kpiRenderers.get_kpis, GetKpisOutputSchema.parse(kpis), 'Chỉ số kinh doanh'],
    ['morning_brief', briefRenderers.morning_brief, MorningBriefOutputSchema.parse(brief), 'Bản tin sáng'],
    ['segment_customers', segmentRenderers.segment_customers, SegmentCustomersOutputSchema.parse(segs), 'Nhóm khách hàng'],
    ['customers_at_risk', riskRenderers.customers_at_risk, CustomersAtRiskOutputSchema.parse(risk), 'Khách sắp rời bỏ'],
    ['customer_value', riskRenderers.customer_value, CustomerValueOutputSchema.parse(clv), 'Giá trị khách hàng'],
    ['forecast', forecastRenderers.forecast, ForecastOutputSchema.parse(fc), 'Dự báo doanh thu'],
    ['detect_anomaly', anomalyRenderers.detect_anomaly, DetectAnomalyOutputSchema.parse(anom), 'Cảnh báo bất thường'],
  ] as const;

  for (const [name, Renderer, data, title] of cases) {
    for (const compact of [true, false]) {
      it(`${name} ${compact ? 'compact' : 'full'}`, () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const R = Renderer as (p: { data: any; compact?: boolean }) => ReactNode;
        render(<>{R({ data, compact })}</>);
        expect(screen.getAllByText(title).length).toBeGreaterThan(0);
      });
    }
  }
});

describe('formatHourRanges', () => {
  it('gộp giờ liền kề', () => {
    expect(formatHourRanges([10, 11, 16, 17, 18])).toEqual(['10h–12h', '16h–19h']);
  });
});

describe('hooks với MockDataSource (fake timers)', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {children}
    </QueryClientProvider>
  );

  it('useKpis và useMorningBrief trả dữ liệu', async () => {
    vi.useFakeTimers();
    const ds = new MockDataSource();
    const k = renderHook(() => useKpis({ dataSource: ds }), { wrapper });
    const b = renderHook(() => useMorningBrief({ dataSource: ds }), { wrapper });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    vi.useRealTimers();
    await waitFor(() => expect(k.result.current.data?.orders).toBe(58));
    await waitFor(() => expect(b.result.current.data?.summary).toHaveLength(3));
  });
});
