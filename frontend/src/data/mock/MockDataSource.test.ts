import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MockDataSource } from './MockDataSource';
import type { ChatMessage, CampaignDraft } from '@/contracts';

describe('MockDataSource', () => {
  let ds: MockDataSource;

  beforeEach(() => {
    // Disable delay for fast execution in standard tests
    ds = new MockDataSource({ disableDelay: true });
  });

  it('getStores trả về danh sách 3 cửa hàng hợp lệ', async () => {
    const stores = await ds.getStores();
    expect(stores).toHaveLength(3);
    expect(stores[0].id).toBe('tiem-banh-an-nhien');
    expect(stores[0].name).toBe('Tiệm Bánh An Nhiên');
  });

  it('getTool trả về đúng tool và có isSimulated = true', async () => {
    const brief = await ds.getTool('tiem-banh-an-nhien', 'morning_brief');
    expect(brief.isSimulated).toBe(true);
    expect(brief.date).toBe('2026-11-24');
    expect(brief.summary.length).toBeGreaterThanOrEqual(3);

    const kpis = await ds.getTool('tiem-banh-an-nhien', 'get_kpis');
    expect(kpis.isSimulated).toBe(true);
    expect(kpis.revenue).toBe(14500000);
  });

  it('getTool simulate_promo với tham số discountPct lấy đúng file mức giảm', async () => {
    const promo10 = await ds.getTool('tiem-banh-an-nhien', 'simulate_promo', { discountPct: 10 });
    expect(promo10.discountPct).toBe(10);
    expect(promo10.isSimulated).toBe(true);

    const promo20 = await ds.getTool('tiem-banh-an-nhien', 'simulate_promo', { discountPct: 20 });
    expect(promo20.discountPct).toBe(20);
    expect(promo20.verdict).toBe('breakeven');
  });

  it('approveCampaign cập nhật trạng thái trong bộ nhớ', async () => {
    const draft: CampaignDraft = {
      id: 'rec-vip-winback',
      title: 'Ưu đãi giữ chân 12 khách VIP',
      targetSegment: '12 khách VIP sắp rời bỏ',
      targetCount: 12,
      discountPct: 15,
      validDays: 7,
      status: 'draft',
      isSimulated: true,
    };

    const status = await ds.approveCampaign('tiem-banh-an-nhien', draft);
    expect(status).toBe('approved');

    // Sau khi duyệt, getTool draft_campaign trả về status = 'approved'
    const fetchedDraft = await ds.getTool('tiem-banh-an-nhien', 'draft_campaign');
    expect(fetchedDraft.status).toBe('approved');
  });

  describe('streamChat keyword routing', () => {
    it('chọn kịch bản customers_at_risk khi từ khoá chứa "rời bỏ"', async () => {
      const messages: ChatMessage[] = [
        { id: '1', role: 'user', content: 'Có khách VIP nào sắp rời bỏ không?' },
      ];

      const events = [];
      for await (const event of ds.streamChat('tiem-banh-an-nhien', messages)) {
        events.push(event);
      }

      expect(events.length).toBeGreaterThan(0);
      const toolCall = events.find((e) => e.type === 'tool_call');
      expect(toolCall).toBeDefined();
      if (toolCall?.type === 'tool_call') {
        expect(toolCall.name).toBe('customers_at_risk');
      }
      expect(events[events.length - 1].type).toBe('done');
    });

    it('chọn kịch bản simulate_promo khi từ khoá chứa "khuyến mãi"', async () => {
      const messages: ChatMessage[] = [
        { id: '1', role: 'user', content: 'Mô phỏng chương trình khuyến mãi 15%' },
      ];

      const events = [];
      for await (const event of ds.streamChat('tiem-banh-an-nhien', messages)) {
        events.push(event);
      }

      const toolCall = events.find((e) => e.type === 'tool_call');
      expect(toolCall).toBeDefined();
      if (toolCall?.type === 'tool_call') {
        expect(toolCall.name).toBe('simulate_promo');
      }
    });

    it('chọn kịch bản mặc định khi không khớp từ khoá nào', async () => {
      const messages: ChatMessage[] = [
        { id: '1', role: 'user', content: 'Xin chào bạn' },
      ];

      const events = [];
      for await (const event of ds.streamChat('tiem-banh-an-nhien', messages)) {
        events.push(event);
      }

      // Default script does not have tool_call, only text_delta and done
      const toolCall = events.find((e) => e.type === 'tool_call');
      expect(toolCall).toBeUndefined();

      const textDeltas = events.filter((e) => e.type === 'text_delta');
      expect(textDeltas.length).toBeGreaterThan(0);
      expect(events[events.length - 1].type).toBe('done');
    });
  });

  describe('streamChat với AbortSignal và fake timers', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('dừng stream khi AbortSignal kích hoạt giữa chừng', async () => {
      // MockDataSource with timer delay active
      const delayedDs = new MockDataSource({ minDelay: 200, maxDelay: 200 });
      const controller = new AbortController();

      const messages: ChatMessage[] = [
        { id: '1', role: 'user', content: 'Phân tích nguy cơ rời bỏ của khách' },
      ];

      const iterator = delayedDs.streamChat('tiem-banh-an-nhien', messages, controller.signal)[Symbol.asyncIterator]();

      // Start first step
      const step1Promise = iterator.next();
      await vi.advanceTimersByTimeAsync(300);
      const step1 = await step1Promise;
      expect(step1.done).toBe(false);
      expect(step1.value.type).toBe('tool_call');

      // Now abort before step 2 finishes
      const step2Promise = iterator.next();
      controller.abort();
      await vi.advanceTimersByTimeAsync(300);
      const step2 = await step2Promise;

      // Iteration should be terminated
      expect(step2.done).toBe(true);
    });
  });

  describe('Moni P0 merchant API methods', () => {
    it('createSession và getOverview trả về dữ liệu khớp snapshot 30/11', async () => {
      const session = await ds.createSession();
      expect(session.merchant.displayName).toBe('Tiệm Bánh An Nhiên');
      expect(session.snapshot.referenceLocalDate).toBe('2026-11-30');
      expect(session.snapshot.isSimulated).toBe(true);

      const overview = await ds.getOverview();
      expect(overview.status).toBe('success');
      expect(overview.data?.today.totals.paymentValue).toBe(8793000);
      expect(overview.data?.today.totals.transactionCount).toBe(66);
      expect(overview.data?.insight?.insightKey).toContain('2026-11-30');
    });

    it('getLedger hỗ trợ các kỳ và hoán đổi sameWeekday/insight theo selectedDate khi có fixture', async () => {
      const week = await ds.getLedger({ period: 'week' });
      expect(week.data?.period).toBe('week');
      expect(week.data?.selectedDate).toBe('2026-11-30');

      const swapped = await ds.getLedger({ period: 'month', selectedDate: '2026-11-23' });
      expect(swapped.data?.period).toBe('month');
      expect(swapped.data?.selectedDate).toBe('2026-11-23');
      expect(swapped.data?.sameWeekday?.targetDate).toBe('2026-11-23');
      expect(swapped.data?.insight?.entryContext.targetDate).toBe('2026-11-23');
    });

    it('getLedgerInsight trả về fixture nếu có hoặc insufficient_data nếu thiếu dữ liệu', async () => {
      const found = await ds.getLedgerInsight('2026-11-16');
      expect(found.status).toBe('success');
      expect(found.data?.sameWeekday?.targetDate).toBe('2026-11-16');

      const missing = await ds.getLedgerInsight('2026-06-05');
      expect(missing.status).toBe('insufficient_data');
      expect(missing.data).toBeNull();
      expect(missing.limitations.length).toBeGreaterThan(0);
    });

    it('chat flow: createConversation -> sendTurn (keyword + fallback) -> getMessages -> listConversations', async () => {
      const created = await ds.createConversation({
        source: 'overview',
        artifactVersion: 'snap-2026-11-30-v1',
      });
      expect(created.conversationId).toMatch(/^[0-9a-f-]{36}$/i);

      const turn1 = await ds.sendTurn(created.conversationId, {
        clientRequestId: '11111111-1111-4111-8111-111111111111',
        text: 'Hôm nay bán thế nào?',
      });
      expect(turn1.conversationId).toBe(created.conversationId);
      expect(turn1.answerText).toContain('8.793.000đ');
      expect(turn1.uiCards).toHaveLength(1);

      const turn2 = await ds.sendTurn(created.conversationId, {
        clientRequestId: '22222222-2222-4222-8222-222222222222',
        text: 'Câu hỏi không khớp từ khóa nào cả',
      });
      expect(turn2.status).toBe('insufficient_data');
      expect(turn2.conversationId).toBe(created.conversationId);

      const history = await ds.getMessages(created.conversationId);
      expect(history.messages).toHaveLength(4);
      expect(history.messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant']);

      const list = await ds.listConversations();
      expect(list.items.some((item) => item.conversationId === created.conversationId)).toBe(true);
    });

    it('sendTurnStream phát tuần tự turn_started -> step(running->done) -> checking -> answer_delta -> final và hỗ trợ abort', async () => {
      const created = await ds.createConversation();
      const events: Array<{ type: string }> = [];
      let streamedText = '';

      const turn = await ds.sendTurnStream(
        created.conversationId,
        {
          clientRequestId: '33333333-3333-4333-8333-333333333333',
          text: 'Hôm nay bán thế nào?',
        },
        (ev) => {
          events.push(ev);
          if (ev.type === 'answer_delta') streamedText += ev.text;
        }
      );

      expect(turn.steps.length).toBeGreaterThanOrEqual(1);
      expect(streamedText).toBe(turn.answerText);
      expect(events[0].type).toBe('turn_started');
      expect(events.some((e) => e.type === 'checking')).toBe(true);
      expect(events[events.length - 1].type).toBe('final');

      const controller = new AbortController();
      controller.abort();
      await expect(
        ds.sendTurnStream(
          created.conversationId,
          {
            clientRequestId: '44444444-4444-4444-8444-444444444444',
            text: 'Khung giờ nào mạnh?',
          },
          () => undefined,
          controller.signal
        )
      ).rejects.toMatchObject({ name: 'AbortError' });
    });
  });
});
