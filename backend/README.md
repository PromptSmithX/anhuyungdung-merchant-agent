# Moni AI backend

This backend analyzes synthetic MoMo payment aggregates and supports conditional promotion simulations. It cannot dispatch messages or vouchers.

The domain modules define context, dates, periods, metrics, ports and promotion types. Repositories implement scoped D1 access; services implement payment, anomaly, customer and promotion calculations. The agent modules provide model access, tool adapters, grounding, orchestration, context loading and turn persistence, using 5 agent tools (`get_kpis`, `detect_anomaly`, `customers_at_risk`, `simulate_promo`, and `read_store_guide`, which reads 3 short store guides sent whole with no RAG). `src/worker.ts` composes them for the local development harness.

## Local setup

From `backend/` (Node 24 and pnpm):

```sh
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm test
python -m unittest discover -s scripts -p "test_*.py"
pnpm dev
node scripts/harness.mjs
node scripts/eval-live.mjs
```

Copy `.dev.vars.example` to `.dev.vars`, set `DEV_HARNESS` to `1`, and supply an API key and model only for a live run. The example contains variable names and no credentials. The configured `OPENAI_MODEL` must be available to the key; live evaluation on 01/12/2026 used `gpt-6.1-terra` (30/30 on human review, see TEST_REPORT.md); pin a model only after re-running the eval against it. The default Wrangler configuration keeps the harness disabled. Alternatively, the no-key local check used `pnpm dev --var DEV_HARNESS:1`; the harness reported `MODEL_NOT_CONFIGURED` and empty histories for each scenario. `eval-live.mjs` writes a report under `reports/` and exits 2 when the model is not configured. Its automatic checks are screening aids, not a replacement for human evaluation.

Runtime configuration names: `DB`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `SESSION_SECRET`, `DEMO_MERCHANT_ID`, `ARTIFACT_VERSION`, `DEMO_DATA_AS_OF`, `MAX_AGENT_ROUNDS`, `MAX_TOOL_CALLS`, `DEV_HARNESS`. Keep credentials in local ignored vars or Worker secrets.

## Public API (local)

Copy `.dev.vars.example` to `.dev.vars` and set `SESSION_SECRET` (any long random string for local cookie signing) and optionally `OPENAI_API_KEY` (without it, chat returns `503 MODEL_NOT_CONFIGURED` while dashboard endpoints still work).

```sh
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Routes:
- `GET /health` — D1 health check (`HealthResponseSchema`)
- `POST /api/session` — issues signed `HttpOnly` `moni_sid` cookie + merchant/snapshot metadata (idempotent; requires same-origin or localhost Vite dev `Origin`)
- `GET /api/merchant/overview` — today + 4-month summary, insight, and 5 recent payments (no LLM)
- `GET /api/merchant/ledger?period=today|week|month|custom&startDate&endDateExclusive&selectedDate` — ledger totals, daily series, same-weekday baseline, insight, 3h weekday heatmap, and fixed 180-day customer attention summary (no LLM)
- `GET /api/merchant/ledger/insight?targetDate=YYYY-MM-DD` — same-weekday series + insight for a target date
- `POST /api/conversations` — allocates a conversation UUID
- `GET /api/conversations?cursor&limit` — lists conversations owned by the caller's session and merchant
- `GET /api/conversations/:id/messages?cursor&limit` — returns UI-safe message history (404 if unknown or foreign session)
- `POST /api/conversations/:id/messages` — runs a grounded agent turn (subject to origin guard and rate limits)
- `POST /api/conversations/:id/messages/stream` — runs a grounded agent turn over SSE (`step`, `checking`, `answer_delta`, `final`, `error`)

The manifest describes snapshot `snap-2026-11-30-v1`, Asia/Ho_Chi_Minh, from 2026-06-04 inclusive to 2026-12-01 exclusive, with reference date 2026-11-30 and data cutoff 2026-11-30T17:00:00Z. It has two synthetic merchants and an ingestion gap on 2026-09-10 at hours 11–13 for the primary merchant.

See [IMPLEMENTATION_NOTES.md](IMPLEMENTATION_NOTES.md) for constraints and deviations, and [TEST_REPORT.md](TEST_REPORT.md) for measured coverage and remaining checks. Future integration needs trusted session authentication, rate and cost limits, safe logging, and a separately agreed UI contract. The local development endpoints must not be deployed as a public API.
