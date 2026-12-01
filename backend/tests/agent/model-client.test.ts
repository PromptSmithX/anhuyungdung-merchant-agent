import { describe, expect, it, vi } from 'vitest';
import { createOpenAIResponsesClient, createScriptedModelClient } from '../../src/agent/model-client';
import { ModelTransportError } from '../../src/domain/ports';
import type { ModelRequest, ModelResponse } from '../../src/domain/ports';

function request(): ModelRequest {
  return {
    instructions: 'policy',
    input: [{ type: 'function_call_output', call_id: 'call-1', output: '{}' }],
    tools: [{ type: 'function', name: 'get_kpis', description: 'KPI', parameters: {}, strict: true }],
    toolChoice: 'auto',
    finalSchema: { name: 'answer', schema: { type: 'object' } },
    maxOutputTokens: 500,
    signal: new AbortController().signal,
  };
}

describe('model clients', () => {
  it('sends Responses API fields and preserves output items and call IDs', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 'resp', status: 'completed',
      output: [
        { type: 'reasoning', encrypted_content: 'opaque' },
        { type: 'message', content: [{ type: 'output_text', text: 'hello' }] },
      ],
      usage: { input_tokens: 10, output_tokens: 5 },
    }), { status: 200 }));
    const client = createOpenAIResponsesClient({ apiKey: 'secret', model: 'model', fetch: mockFetch });
    const result = await client.generate(request());
    const init = mockFetch.mock.calls[0]?.[1];
    const body = JSON.parse(String(init?.body)) as Record<string, any>;
    expect(body.tools[0]).toMatchObject({ type: 'function', name: 'get_kpis', strict: true });
    expect(body.input[0].call_id).toBe('call-1');
    expect(body).toMatchObject({ store: false, parallel_tool_calls: true, tool_choice: 'auto' });
    expect(body.text.format).toMatchObject({ type: 'json_schema', name: 'answer', strict: true });
    expect(body.include).toEqual(['reasoning.encrypted_content']);
    expect(result.output[0]).toEqual({ type: 'reasoning', encrypted_content: 'opaque' });
    expect(result.outputText).toBe('hello');
    expect(result.usage).toEqual({ inputTokens: 10, outputTokens: 5 });
  });

  it('classifies transport errors without exposing the key', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error('secret'));
    const client = createOpenAIResponsesClient({ apiKey: 'secret', model: 'model', fetch: mockFetch });
    const error = await client.generate(request()).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ModelTransportError);
    expect((error as ModelTransportError).retryable).toBe(true);
    expect((error as Error).message).not.toContain('secret');
  });

  it('classifies HTTP errors and can omit encrypted reasoning', async () => {
    const mockFetch = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('secret', { status: 429 }))
      .mockResolvedValueOnce(new Response('secret', { status: 400 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: 'incomplete', status: 'incomplete', output: [],
      }), { status: 200 }));
    const client = createOpenAIResponsesClient({
      apiKey: 'secret', model: 'model', fetch: mockFetch, includeEncryptedReasoning: false,
    });
    const retryable = await client.generate(request()).catch((caught: unknown) => caught);
    const permanent = await client.generate(request()).catch((caught: unknown) => caught);
    expect((retryable as ModelTransportError).retryable).toBe(true);
    expect((permanent as ModelTransportError).retryable).toBe(false);
    expect((permanent as Error).message).not.toContain('secret');
    await expect(client.generate(request())).resolves.toMatchObject({ status: 'incomplete' });
    const body = JSON.parse(String(mockFetch.mock.calls[2]?.[1]?.body)) as Record<string, unknown>;
    expect(body).not.toHaveProperty('include');
  });

  it('forwards the request abort signal and maps refusal output', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 'refused', status: 'completed',
      output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'No' }] }],
    }), { status: 200 }));
    const client = createOpenAIResponsesClient({ apiKey: 'secret', model: 'model', fetch: mockFetch });
    const req = request();
    await expect(client.generate(req)).resolves.toMatchObject({ refusal: 'No', outputText: null });
    expect(mockFetch.mock.calls[0]?.[1]?.signal).toBe(req.signal);
  });

  it('records scripted requests and throws scripted errors in order', async () => {
    const response: ModelResponse = {
      id: 'one', status: 'completed', output: [], outputText: null, refusal: null,
      usage: { inputTokens: 0, outputTokens: 0 },
    };
    const client = createScriptedModelClient([response, new Error('scripted')]);
    await expect(client.generate(request())).resolves.toEqual(response);
    await expect(client.generate(request())).rejects.toThrow('scripted');
    expect(client.requests).toHaveLength(2);
  });
});
