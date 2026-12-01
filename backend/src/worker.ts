// Backend composition root. Wired fully in stage W6; no public routes.
export interface Env {
  DB: D1Database;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL: string;
  DEMO_MERCHANT_ID: string;
  ARTIFACT_VERSION: string;
  DEMO_DATA_AS_OF: string;
  MAX_AGENT_ROUNDS: string;
  MAX_TOOL_CALLS: string;
  DEV_HARNESS: string;
}

export default {
  async fetch(): Promise<Response> {
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
