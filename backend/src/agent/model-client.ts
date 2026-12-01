import { ModelTransportError } from '../domain/ports';
import type { ModelClient, ModelItem, ModelRequest, ModelResponse } from '../domain/ports';

export interface OpenAIResponsesConfig {
  apiKey: string;
  model: string;
  includeEncryptedReasoning?: boolean;
  fetch?: typeof fetch;
}

function parseResponse(value: unknown): ModelResponse {
  if (!value || typeof value !== 'object') {
    throw new ModelTransportError('Invalid model response', false);
  }
  const body = value as Record<string, unknown>;
  const output = Array.isArray(body.output) ? body.output as ModelItem[] : [];
  const texts: string[] = [];
  const refusals: string[] = [];
  for (const item of output) {
    if (!Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (!part || typeof part !== 'object') continue;
      const content = part as Record<string, unknown>;
      if (content.type === 'output_text' && typeof content.text === 'string') texts.push(content.text);
      if (content.type === 'refusal' && typeof content.refusal === 'string') refusals.push(content.refusal);
    }
  }
  const usage = body.usage && typeof body.usage === 'object'
    ? body.usage as Record<string, unknown>
    : {};
  const status = body.status === 'completed' || body.status === 'incomplete' ? body.status : 'failed';
  return {
    id: typeof body.id === 'string' ? body.id : '',
    status,
    output,
    outputText: texts.length ? texts.join('') : null,
    refusal: refusals.length ? refusals.join('') : null,
    usage: {
      inputTokens: typeof usage.input_tokens === 'number' ? usage.input_tokens : 0,
      outputTokens: typeof usage.output_tokens === 'number' ? usage.output_tokens : 0,
    },
  };
}

export function createOpenAIResponsesClient(cfg: OpenAIResponsesConfig): ModelClient {
  return {
    async generate(req) {
      const body: Record<string, unknown> = {
        model: cfg.model,
        instructions: req.instructions,
        input: req.input,
        tools: req.tools,
        tool_choice: req.toolChoice,
        parallel_tool_calls: true,
        store: false,
        max_output_tokens: req.maxOutputTokens,
      };
      if (cfg.includeEncryptedReasoning !== false) body.include = ['reasoning.encrypted_content'];
      if (req.finalSchema) {
        body.text = {
          format: {
            type: 'json_schema', name: req.finalSchema.name, schema: req.finalSchema.schema, strict: true,
          },
        };
      }
      let response: Response;
      try {
        response = await (cfg.fetch ?? fetch)('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { Authorization: `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: req.signal,
        });
      } catch {
        throw new ModelTransportError('Model request failed', true);
      }
      if (!response.ok) {
        throw new ModelTransportError(`Model request failed (HTTP ${response.status})`,
          response.status === 429 || response.status >= 500);
      }
      try {
        return parseResponse(await response.json());
      } catch (error) {
        if (error instanceof ModelTransportError) throw error;
        throw new ModelTransportError('Invalid model response', false);
      }
    },
  };
}

export function createScriptedModelClient(steps: Array<ModelResponse | Error>): ModelClient & {
  requests: ModelRequest[];
} {
  const requests: ModelRequest[] = [];
  let index = 0;
  return {
    requests,
    async generate(req) {
      requests.push({ ...req, input: [...req.input], tools: [...req.tools] });
      const step = steps[index++];
      if (!step) throw new ModelTransportError('Scripted model exhausted', false);
      if (step instanceof Error) throw step;
      return step;
    },
  };
}
