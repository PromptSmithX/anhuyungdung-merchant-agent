import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toolSchemas } from '@/contracts';
import draftRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/draft_campaign.json';
import simRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/simulate_promo_15.json';
import cmpRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/measure_campaign.json';
import { promoRenderers } from './renderers';
import { usePromoSimulation } from './hooks/usePromoSimulation';
import { campaignRenderers } from '../campaign/renderers';

const draft = toolSchemas.draft_campaign.output.parse(draftRaw);
const sim = toolSchemas.simulate_promo.output.parse(simRaw);
const cmp = toolSchemas.measure_campaign.output.parse(cmpRaw);

function wrap(ui: React.ReactElement) {
  return <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('renderers', () => {
  it.each([false, true])('simulate_promo compact=%s', (compact) => {
    render(<promoRenderers.simulate_promo data={sim} compact={compact} />);
    expect(screen.getByText('Có lời')).toBeTruthy();
    expect(screen.getByText(/375\.000/)).toBeTruthy();
  });

  it.each([false, true])('draft_campaign compact=%s có Duyệt/Sửa/Bỏ', (compact) => {
    render(wrap(<promoRenderers.draft_campaign data={draft} compact={compact} />));
    expect(screen.getByText('Duyệt')).toBeTruthy();
    expect(screen.getByText('Sửa')).toBeTruthy();
    expect(screen.getByText('Bỏ')).toBeTruthy();
  });

  it.each([false, true])('measure_campaign compact=%s', (compact) => {
    render(<campaignRenderers.measure_campaign data={cmp} compact={compact} />);
    expect(screen.getByText(/\+22/)).toBeTruthy();
  });
});

describe('usePromoSimulation', () => {
  it('trả fixture theo mức giảm từ MockDataSource', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    function Probe() {
      const q = usePromoSimulation('tiem-banh-an-nhien', 20);
      return <span>{q.data ? `verdict:${q.data.verdict}` : 'loading'}</span>;
    }
    render(wrap(<Probe />));
    await vi.advanceTimersByTimeAsync(1000);
    await waitFor(() => expect(screen.getByText('verdict:breakeven')).toBeTruthy());
  });
});
