import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiDataSource } from './ApiDataSource';
import { MerchantApiError } from '../DataSource';
import type { ChatStreamEvent } from '@/contracts';
import sessionFixture from '../mock/fixtures/merchant-api/session.json';
import overviewFixture from '../mock/fixtures/merchant-api/overview.json';
import ledgerTodayFixture from '../mock/fixtures/merchant-api/ledger-today.json';
import ledgerInsightFixture from '../mock/fixtures/merchant-api/ledger-insight-2026-11-23.json';
import chatTurnsFixture from '../mock/fixtures/merchant-api/chat-turns.json';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function sseResponse(chunks: string[], status = 200): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

describe('ApiDataSource (Moni P0 merchant API)', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gửi credentials include, JSON headers và parse thành công createSession / getOverview', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(sessionFixture))
      .mockResolvedValueOnce(jsonResponse(overviewFixture));

    const ds = new ApiDataSource('');
    const session = await ds.createSession();
    expect(session.snapshot.referenceLocalDate).toBe('2026-11-30');

    const overview = await ds.getOverview();
    expect(overview.data?.today.totals.paymentValue).toBe(8793000);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/session',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({ Accept: 'application/json' }),
      })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/merchant/overview',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      })
    );
  });

  it('truyền query params đúng cho getLedger và getLedgerInsight, và truyền AbortSignal', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(ledgerTodayFixture))
      .mockResolvedValueOnce(jsonResponse(ledgerInsightFixture));

    const controller = new AbortController();
    const ds = new ApiDataSource('https://demo.example.com/');

    const ledger = await ds.getLedger(
      {
        period: 'custom',
        startDate: '2026-11-01',
        endDateExclusive: '2026-11-30',
        selectedDate: '2026-11-23',
      },
      controller.signal
    );
    expect(ledger.data?.period).toBe('today');

    const insight = await ds.getLedgerInsight('2026-11-23', controller.signal);
    expect(insight.data?.targetDate).toBe('2026-11-23');

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://demo.example.com/api/merchant/ledger?period=custom&startDate=2026-11-01&endDateExclusive=2026-11-30&selectedDate=2026-11-23',
      expect.objectContaining({ signal: controller.signal, credentials: 'include' })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://demo.example.com/api/merchant/ledger/insight?kind=same_weekday&targetDate=2026-11-23',
      expect.objectContaining({ signal: controller.signal, credentials: 'include' })
    );
  });

  it('thực hiện đủ 4 endpoint hội thoại (createConversation, listConversations, getMessages, sendTurn)', async () => {
    const convId = '11111111-1111-4111-8111-111111111111';
    const reqId = '22222222-2222-4222-8222-222222222222';
    const turn = { ...chatTurnsFixture.turns[0].turn, conversationId: convId };

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ conversationId: convId, requestId: 'r1' }))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            {
              conversationId: convId,
              title: 'Hôm nay bán thế nào?',
              lastMessageAt: '2026-11-30T10:00:00Z',
              messageCount: 2,
            },
          ],
          nextCursor: null,
          requestId: 'r2',
        })
      )
      .mockResolvedValueOnce(
        jsonResponse({
          conversationId: convId,
          messages: [],
          nextCursor: null,
          requestId: 'r3',
        })
      )
      .mockResolvedValueOnce(jsonResponse(turn));

    const ds = new ApiDataSource('');
    const created = await ds.createConversation({
      source: 'overview',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(created.conversationId).toBe(convId);

    const list = await ds.listConversations('cursor-1');
    expect(list.items).toHaveLength(1);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/conversations?cursor=cursor-1',
      expect.any(Object)
    );

    const msgs = await ds.getMessages(convId);
    expect(msgs.conversationId).toBe(convId);

    const sent = await ds.sendTurn(convId, {
      clientRequestId: reqId,
      text: 'Hôm nay bán thế nào?',
    });
    expect(sent.answerText).toContain('8.793.000đ');
  });

  it('khi nhận 401 (trừ createSession): gọi createSession() 1 lần và retry request 1 lần', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(
          {
            errorCode: 'UNAUTHORIZED',
            message: 'Phiên đăng nhập hết hạn',
            retryable: true,
            requestId: 'req-401',
          },
          401
        )
      )
      .mockResolvedValueOnce(jsonResponse(sessionFixture))
      .mockResolvedValueOnce(jsonResponse(overviewFixture));

    const ds = new ApiDataSource('');
    const result = await ds.getOverview();
    expect(result.data?.today.totals.paymentValue).toBe(8793000);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toBe('/api/session');
    expect(fetchMock.mock.calls[2][0]).toBe('/api/merchant/overview');
  });

  it('khi retry sau 401 vẫn 401 -> ném MerchantApiError với status 401, không lặp vô hạn', async () => {
    const err401 = {
      errorCode: 'UNAUTHORIZED',
      message: 'Không hợp lệ',
      retryable: false,
      requestId: 'req-401-b',
    };
    fetchMock
      .mockResolvedValueOnce(jsonResponse(err401, 401))
      .mockResolvedValueOnce(jsonResponse(sessionFixture))
      .mockResolvedValueOnce(jsonResponse(err401, 401));

    const ds = new ApiDataSource('');
    await expect(ds.getOverview()).rejects.toMatchObject({
      name: 'MerchantApiError',
      errorCode: 'UNAUTHORIZED',
      httpStatus: 401,
      requestId: 'req-401-b',
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('createSession nhận 401 không tự gọi lại createSession', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          errorCode: 'UNAUTHORIZED',
          message: 'Origin không hợp lệ',
          retryable: false,
          requestId: 'req-sess-401',
        },
        401
      )
    );

    const ds = new ApiDataSource('');
    await expect(ds.createSession()).rejects.toBeInstanceOf(MerchantApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('lỗi mạng ném MerchantApiError NETWORK retryable=true', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const ds = new ApiDataSource('');
    await expect(ds.getOverview()).rejects.toMatchObject({
      name: 'MerchantApiError',
      errorCode: 'NETWORK',
      message: 'Không kết nối được máy chủ',
      httpStatus: null,
      retryable: true,
      requestId: null,
    });
  });

  it('lỗi schema Zod ném MerchantApiError BAD_RESPONSE với status và requestId', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ requestId: 'bad-1', wrong: true }, 200));

    const ds = new ApiDataSource('');
    await expect(ds.getOverview()).rejects.toMatchObject({
      name: 'MerchantApiError',
      errorCode: 'BAD_RESPONSE',
      httpStatus: 200,
      retryable: false,
      requestId: 'bad-1',
    });
  });

  it('truyền nguyên AbortError khi request bị huỷ', async () => {
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));

    const ds = new ApiDataSource('');
    await expect(ds.getOverview(controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
  });

  describe('sendTurnStream (SSE)', () => {
    const convId = '11111111-1111-4111-8111-111111111111';
    const reqBody = {
      clientRequestId: '22222222-2222-4222-8222-222222222222',
      text: 'Hôm nay bán thế nào?',
    };
    const sampleStepRunning = {
      stepId: 'call-1',
      toolName: 'get_kpis',
      label: 'Xem tiền khách trả qua MoMo · 30/11',
      detail: null,
      status: 'running',
      durationMs: null,
    };
    const sampleStepDone = {
      ...sampleStepRunning,
      detail: '8.793.000 đ',
      status: 'done',
      durationMs: 420,
    };
    const sampleTurn = {
      ...chatTurnsFixture.turns[0].turn,
      conversationId: convId,
      steps: [sampleStepDone],
    };

    it('parse SSE stream bị chia cắt qua nhiều chunk boundaries và bỏ qua event lỗi định dạng', async () => {
      const ev1 = `data: ${JSON.stringify({ type: 'turn_started', requestId: 'req-sse-1' })}\n\n`;
      const evBad = `data: {"not":"valid"}\n\ndata: {broken-json\n\n`;
      const ev2 = `data: ${JSON.stringify({ type: 'step', step: sampleStepRunning })}\n\n`;
      const ev3 = `data: ${JSON.stringify({ type: 'step', step: sampleStepDone })}\n\n`;
      const ev4 = `data: ${JSON.stringify({ type: 'checking' })}\n\n`;
      const ev5 = `data: ${JSON.stringify({ type: 'answer_delta', text: 'Hôm nay ' })}\n\n`;
      const ev6 = `data: ${JSON.stringify({ type: 'final', turn: sampleTurn })}\n\n`;
      const fullPayload = ev1 + evBad + ev2 + ev3 + ev4 + ev5 + ev6;

      // Split across arbitrary boundaries including inside JSON and inside \n\n
      const splitA = fullPayload.slice(0, 25);
      const splitB = fullPayload.slice(25, ev1.length + evBad.length + 12);
      const splitC = fullPayload.slice(ev1.length + evBad.length + 12, fullPayload.length - 10);
      const splitD = fullPayload.slice(fullPayload.length - 10);

      fetchMock.mockResolvedValueOnce(sseResponse([splitA, splitB, splitC, splitD]));

      const events: ChatStreamEvent[] = [];
      const ds = new ApiDataSource('');
      const turn = await ds.sendTurnStream(convId, reqBody, (ev) => events.push(ev));

      expect(turn.answerText).toBe(sampleTurn.answerText);
      expect(turn.steps).toHaveLength(1);
      expect(events.map((e) => e.type)).toEqual([
        'turn_started',
        'step',
        'step',
        'checking',
        'answer_delta',
        'final',
      ]);
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/conversations/${convId}/messages/stream`,
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          headers: expect.objectContaining({
            Accept: 'application/json',
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    it('event error trong stream ném MerchantApiError với code, message và retryable', async () => {
      const streamBody = [
        `data: ${JSON.stringify({ type: 'turn_started', requestId: 'req-err-1' })}\n\n`,
        `data: ${JSON.stringify({
          type: 'error',
          code: 'RATE_LIMITED',
          message: 'Moni đang bận, thử lại sau nhé.',
          retryable: true,
        })}\n\n`,
      ];
      fetchMock.mockResolvedValueOnce(sseResponse(streamBody));

      const ds = new ApiDataSource('');
      await expect(ds.sendTurnStream(convId, reqBody, () => undefined)).rejects.toMatchObject({
        name: 'MerchantApiError',
        errorCode: 'RATE_LIMITED',
        message: 'Moni đang bận, thử lại sau nhé.',
        retryable: true,
        requestId: 'req-err-1',
      });
    });

    it('404 hoặc 405 trên /messages/stream tự động fallback sang sendTurn và chỉ phát final', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse({ errorCode: 'NOT_FOUND', message: 'No route', retryable: false, requestId: 'r-404' }, 404))
        .mockResolvedValueOnce(jsonResponse(sampleTurn));

      const events: ChatStreamEvent[] = [];
      const ds = new ApiDataSource('');
      const turn = await ds.sendTurnStream(convId, reqBody, (ev) => events.push(ev));

      expect(turn.answerText).toBe(sampleTurn.answerText);
      expect(events).toEqual([{ type: 'final', turn: expect.objectContaining({ conversationId: convId }) }]);
      expect(fetchMock).toHaveBeenNthCalledWith(1, `/api/conversations/${convId}/messages/stream`, expect.any(Object));
      expect(fetchMock).toHaveBeenNthCalledWith(2, `/api/conversations/${convId}/messages`, expect.any(Object));
    });

    it('stream kết thúc không có final ném MerchantApiError retryable=true', async () => {
      fetchMock.mockResolvedValueOnce(
        sseResponse([`data: ${JSON.stringify({ type: 'turn_started', requestId: 'req-cut' })}\n\n`])
      );

      const ds = new ApiDataSource('');
      await expect(ds.sendTurnStream(convId, reqBody, () => undefined)).rejects.toMatchObject({
        name: 'MerchantApiError',
        retryable: true,
        requestId: 'req-cut',
      });
    });

    it('huỷ stream giữa chừng bằng AbortSignal trả về AbortError', async () => {
      const controller = new AbortController();
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        start(streamCtrl) {
          streamCtrl.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'turn_started', requestId: 'req-ab' })}\n\n`)
          );
        },
      });
      fetchMock.mockResolvedValueOnce(
        new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
      );

      const ds = new ApiDataSource('');
      const promise = ds.sendTurnStream(convId, reqBody, () => undefined, controller.signal);
      controller.abort();

      await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
    });
  });
});
