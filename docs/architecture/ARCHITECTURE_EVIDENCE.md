# Moni AI — Architecture Evidence

This file backs up the three diagrams in `docs/architecture/`. It maps each component to the source files, functions and configuration it comes from, so a judge or reviewer can check any box against the code.

| | |
|---|---|
| **Reviewed commit** | `a4765497faa54eb0d26ad1bc52bf43d0cd827d62` (`a476549`, branch `dev`, 2026-12-03 01:40 +07:00) — *fix(deploy): drop Pages-style _redirects* |
| **Why this commit** | It is the `dev` HEAD the demo was deployed from with `wrangler deploy --env demo` on 2026-12-03, after `8ce80a8` (D1 binding) and `a476549` (assets fix). No commits come after it, and the tracked source tree was clean during the review. |
| **Not checked** | The deployment version ID on Cloudflare was not compared with this commit. The review only read the code and made no calls to Cloudflare. |
| **Deployed environment** | Worker `moni-ai-demo` (`[env.demo]` in `backend/wrangler.toml`), Workers Static Assets from `frontend/dist`, D1 `moni-ai-production` |
| **Data** | Synthetic snapshot `snap-2026-11-30-v1`: merchant `m_annhien`, 180 days from 2026-06-04 to 2026-11-30, seed `20261201` |
| **Method** | Read the source. Ran `tests/integration/hero.test.ts` and `tests/services/promo.test.ts` (2 files, 29 tests, all passed). Recomputed the Diagram 03 numbers by bundling the real `promotion-simulation.ts` in a scratch directory. No application file was changed. |
| **Secrets** | Only secret **names** appear here (`OPENAI_API_KEY`, `SESSION_SECRET`). No values were read or exposed. |

## Deliverables

| File | Content |
|---|---|
| `solution-architecture.drawio` / `.svg` | Diagram 01: high-level solution architecture, 1920×1080 (16:9) |
| `ai-agent-architecture.drawio` / `.svg` | Diagram 02: AI agent orchestration lifecycle, 1920×1080 |
| `decision-refinement-sequence.drawio` / `.svg` | Diagram 03: end-to-end decision refinement sequence, 1920×2285 (portrait sequence) |
| `tools/build_diagrams.py`, `tools/diagramkit.py`, `tools/icons.json` | Generator that writes both formats from one spec, so they cannot drift apart |

**Editing.** Every node, connector, label, pill and icon is its own draw.io cell with absolute coordinates. Connectors are bound to their source and target cells and have orthogonal waypoints, so you can open the files directly in diagrams.net or draw.io Desktop and edit them.

**Re-exporting the SVGs after editing in draw.io.** Use *File → Export as → SVG*, untick *Include a copy of my diagram* if you want a smaller file, and keep *Transparent background* off. With the CLI: `drawio --export --format svg --output solution-architecture.svg solution-architecture.drawio`.

**Regenerating both formats from code.** Run `python docs/architecture/tools/build_diagrams.py` (Python 3, standard library only). This overwrites the `.drawio` and `.svg` files, so any manual draw.io edits will be lost.

**How the files were checked.** All three `.drawio` files are well-formed XML with unique cell IDs, and every connector points to an existing cell. They were not opened in draw.io itself because draw.io is not installed on this machine. The SVGs were rendered in headless Chrome and checked visually.

**Icons.** The React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zod, Cloudflare and Python marks come from [simple-icons](https://simpleicons.org) 16.39.0 (CC0-1.0). The brand marks remain trademarks of their owners. simple-icons does not include an OpenAI mark, so OpenAI is shown as a labelled box and no logo was imitated.

---

## 1. Diagram 01: solution architecture → evidence

| Component (diagram label) | Evidence (source / config) |
|---|---|
| Merchant / Moni AI web app (React 19, TS, Vite 6, Tailwind 4, TanStack Query, Zod) | `frontend/package.json` (react ^19, vite ^6.2, tailwindcss ^4, @tanstack/react-query ^5, zod ^3, zustand, recharts, react-router 7) |
| Overview · Tổng quan | `frontend/src/screens/PartnerOverviewScreen.tsx`, `features/partner/hooks/useOverview.ts` → `GET /api/merchant/overview` |
| Ledger · Sổ thu chi (customers block) | `frontend/src/screens/PartnerLedgerScreen.tsx`, `features/partner/so-thu-chi/CustomerAttentionCard.tsx`, `hooks/useLedger.ts`, `hooks/useLedgerInsight.ts` |
| Chat with Moni | `frontend/src/screens/ChatScreen.tsx`, `features/chat/hooks/useMoniChat.ts`, cards in `features/chat/cards/*` |
| Insight CTA → chat with entryContext | `frontend/src/contracts/entry-link.ts:97` `chatHref()`; `PartnerLedgerScreen.tsx:280` `handleAskCustomers`; `PartnerOverviewScreen.tsx:178` |
| ApiDataSource (fetch + SSE, cookie, Zod DTOs) | `frontend/src/data/api/ApiDataSource.ts` (`credentials: 'include'` at line 139; SSE `getReader()` at line 372); selected by `VITE_DATA_SOURCE=api` in `frontend/src/data/index.ts` |
| Workers Static Assets · SPA fallback | `backend/wrangler.toml` `[env.demo.assets]`: `directory = "../frontend/dist"`, `not_found_handling = "single-page-application"`, `run_worker_first = ["/api/*", "/health"]` |
| Worker `moni-ai-demo` | `backend/wrangler.toml` `[env.demo] name = "moni-ai-demo"`; entry `backend/src/worker.ts:78` (`fetch` handler); composition root `createAppDeps()` at line 31 |
| Public API layer: router | `backend/src/api/router.ts:29` `handleApiRequest()`. Routes: `POST /api/session`, `GET /api/merchant/overview`, `GET /api/merchant/ledger`, `GET /api/merchant/ledger/insight`, `POST`/`GET /api/conversations`, `GET`/`POST /api/conversations/:id/messages`, `POST …/messages/stream`, `GET /health` |
| Signed session (HMAC-SHA256, HttpOnly) | `backend/src/api/session.ts`: `signSessionId`/`verifySignedValue` (WebCrypto HMAC-SHA256), cookie `moni_sid` with `HttpOnly; SameSite=Lax; Secure` (except on localhost) and a 7-day Max-Age; `authenticateSession()` at line 88 |
| Origin guard | `session.ts:76` `checkOriginForPost()`: `Origin` must equal the request origin (or the Vite dev origin); without `Origin` the request needs `Sec-Fetch-Site: same-origin` |
| Rate limits (IP · session · global) | `backend/src/api/rate-limit.ts`: `consumeRateLimit()` atomically upserts into D1 `api_usage`. Session creation: 30 per IP per hour. Chat turns: 30 per session per hour and 1,500 per day globally. Overridable through `SESSION_CREATE_LIMIT_PER_IP_PER_HOUR`, `TURN_LIMIT_PER_SESSION_PER_HOUR`, `TURN_LIMIT_GLOBAL_PER_DAY` |
| Input validation (Zod) | `backend/src/api/dto.ts` (e.g. `LedgerQuerySchema`, `SendTurnBodySchema`, `EntryContextSchema`) |
| Deterministic path: Dashboard controllers | `backend/src/api/dashboard.ts`: `handleOverview()` :355, `handleLedger()` :581, `handleLedgerInsight()` :886; helpers in `api/dashboard-v2.ts` |
| Insight composer (template text) | `backend/src/api/insight.ts`: `buildSameWeekdayInsight`, `buildRecentDayInsight`, `buildWeekInsight`, `buildMonthInsight`, `buildGoldenHourInsight` (string templates over service results, no model call) |
| LLM-driven path: chat API (SSE) | `backend/src/api/chat.ts:384` `handleSendMessageStream()` streams `turn_started`, `step`, `checking`, `answer_delta`, `final` and `error` events and uses `waitUntil`. `handleSendMessage()` :346 is the non-streaming route. Both enforce `enforceChatTurnLimit()` |
| Agent orchestrator | `backend/src/agent/orchestrator.ts:86` `runAgentTurn()` |
| Shared business services | `backend/src/services/payment-analytics.ts:104` `getKpis()`; `anomaly-detection.ts:43` `detectAnomaly()`; `customer-analytics.ts:198` `getCustomersAtRisk()`; `promotion-simulation.ts:215` `simulatePromotion()` |
| **Reuse by Dashboard + Agent** | Dashboard: `dashboard.ts` imports `getKpis` and `detectAnomaly`, and `dashboard-v2.ts:86` `buildCustomerAttention()` calls `getCustomersAtRisk()`. Agent: `agent/tool-registry.ts:284` `createToolRegistry().run()` calls the **same** functions. The Ledger's "48 / 444" and the agent's `N = 48` come from the same function on the same aggregates |
| Scoped repositories (persistence boundary) | `backend/src/repositories/*.repo.ts`: `hourly.repo.ts` (reads `agg_payment_hourly` filtered by merchant + `artifact_version`), `customer.repo.ts`, `merchant.repo.ts`, `payment.repo.ts` (bounded read of `fact_payment_transaction` for the ledger list), `context.repo.ts:71` (conversation memory, scope checks on `merchant_id` + `owner_session_id`) |
| Cloudflare D1 `moni-ai-production` | `wrangler.toml` `[[env.demo.d1_databases]] binding = "DB"`; schema `backend/migrations/0001_init.sql` (7 entities + 2 aggregates) and `0002_api_usage.sql` |
| OpenAI Responses API (external) | `backend/src/agent/model-client.ts:45` `createOpenAIResponsesClient()` calls `POST https://api.openai.com/v1/responses` with `tools`, `tool_choice`, `parallel_tool_calls: true`, `store: false`, `include: ['reasoning.encrypted_content']`, and a `json_schema` text format with `strict: true`. The model comes from `OPENAI_MODEL = "gpt-6.1-terra"` (`[env.demo.vars]`) |
| Offline data pipeline | `backend/scripts/seed.py` (stdlib only, seed `20261201`) writes `data/seed.sql` (facts + `agg_*`) and `data/expected_fixtures.json`. `scripts/reconcile.py` rebuilds the aggregates from facts on its own and compares them; `scripts/test_reconcile.py`. Manifest: `data/snapshot.manifest.json`. It is loaded once with `wrangler d1 execute` after the migrations, not as a runtime job |
| Snapshot / config consistency guard | `backend/src/config.ts`: `assertManifestConfig()` refuses to serve requests if `ARTIFACT_VERSION`, `DEMO_DATA_AS_OF` or `DEMO_MERCHANT_ID` differ from the manifest |

## 2. Diagram 02: AI agent orchestration → evidence

| Lifecycle step | Evidence |
|---|---|
| 1 · Merchant message (≤ 2,000 chars, `clientRequestId`, optional `entryContext`) | `orchestrator.ts:89–93` input checks; `api/dto.ts` `SendTurnBodySchema` |
| 2 · Trusted scope | `config.ts:58` `sessionRequestContext()`: `merchantId` comes from `DEMO_MERCHANT_ID` (server config), `sessionId = s_<verified cookie UUID>`, and the snapshot comes from the manifest. The model and request body cannot choose the merchant, session or snapshot |
| 3 · Replay guard | `orchestrator.ts:96` `contextRepo.findCommittedTurn()` (unique `(conversation_id, client_request_id)` in `ai_message`) |
| 4 · Context loader | `agent/context-loader.ts:108` `buildContextInput()` adds the merchant line, snapshot window, period presets, active scenario (each parameter's value + source), unresolved assumptions (last 10), prior evidence (8), and the last 12 messages. `sanitizeEntryContext()` :66 checks the UI hint against the snapshot and labels it as unverified |
| 5 · Bounded loop | `orchestrator.ts`: `maxModelCalls` defaults to 5 (`MAX_AGENT_ROUNDS`), `maxToolCalls` to 8 (`MAX_TOOL_CALLS`), concurrency to 3, wall time to 60 s with a 5 s reserve kept for persistence, and `maxOutputTokens` to 1500. When the budget is used up, `tool_choice` becomes `'none'` |
| Intent recognition & tool selection | Native function calling. There is no separate intent classifier: `SYSTEM_POLICY` (`agent/prompt.ts`) and `TOOL_DEFINITIONS` (`tool-registry.ts`) are sent on every round |
| Tool argument validation | `tool-registry.ts` `parseArgs()` re-checks every argument against the strict schema (exact key count, types, enums, date pattern). `execute()` returns `UNKNOWN_TOOL` or `INVALID_ARGUMENTS`. The budget gate is in `orchestrator.ts` (`BUDGET_EXCEEDED`). `resolveEvidence()` and `resolveScenario()` only accept evidence or scenarios from the same merchant, session and `artifact_version`. Calls are memoized on `canonical([tool, version, merchant, snapshot, args])` |
| Tool execution feedback loop | `orchestrator.ts`: every `function_call` gets a `function_call_output` appended to the transcript, then `continue` starts the next model round |
| Structured tool result | `tool-registry.ts` `run()` returns `{evidence_id, status, data, assumptions, limitations, error_code}` and records a `ToolEvidence` (`toolVersion`, `artifactVersion`, `merchantId`, `sessionId`, `conversationId`). `compactEvidence()` :145 builds the key values the model is allowed to cite |
| 6 · Output grounding | `agent/grounding.ts:242` `validateAndGround()`: Zod-parses the draft and resolves `{{evidenceId.metricKey}}` placeholders. `unsupportedNumbers()` rejects any `%` or `đ` value that is not found in the evidence, the user's text or the scenario parameters. It also checks that evidence and scenario refs exist, filters out phone numbers and de-duplicates suggested questions. `orchestrator.ts` recomputes the referenced prior scenarios with `simulatePromotion()` before grounding |
| Repair round / fallback | `orchestrator.ts`: one repair round, with the errors sent back as a user message. After that, `composeFallback()` (`grounding.ts:480`) builds the answer from evidence only, with status `partial` |
| UI cards | `agent/ui-cards.ts` `buildUiCards()` builds deterministic cards from evidence: `kpi`, `kpi_series`, `heatmap`, `same_weekday`, `at_risk_summary`, `promo_scenario` |
| 7 · Assumption management | `agent/turn-persistence.ts:13` `createCommitVerifiedTurn()`: every scenario parameter with source `assumed` or `merchant_provided` becomes an `ai_assumption` row. When a `merchant_provided` value differs from the previous scenario, the earlier unresolved assumption is resolved with `actual_value_json` and `resolved_by_message_id`. Scenarios are chained through `previous_scenario_id` |
| 8 · Atomic turn commit | `repositories/context.repo.ts` `commitTurn()` writes everything in one `db.batch([...])`: `ai_conversation` insert or update, user and assistant `ai_message`, `ai_assumption` inserts and updates, and `ai_recommendation` (immutable `scenario_json` / `evidence_json`). `expectedLastSequenceNo` plus `UNIQUE(conversation_id, sequence_no)` catches concurrent writes, and the recovery path in `turn-persistence.ts` handles conflicts and duplicates |
| 9 · Final response (SSE) | `api/chat.ts` `handleSendMessageStream()`; the frontend reader is in `ApiDataSource.ts` |

### The four P0 functional tools: implemented algorithms

| Tool → service | Algorithm (as coded) | Evidence |
|---|---|---|
| **T01 `get_kpis`** → `getKpis()` | Sums `payment_value` and `transaction_count` over `agg_payment_hourly` for the window and hour scope. Groups by `none` / `day` / `hour` / `weekday` / `weekday_hour`. Can compare with `previous_period` or `same_weekday_previous_week` (absolute difference and growth rate). Reports coverage (expected, observed and missing hours, clipping to the snapshot) | `services/payment-analytics.ts` (`kpi-1.0.0`) |
| **T02 `detect_anomaly`** → `detectAnomaly()` | Baseline is the same weekday in the last 8 weeks (4–12 allowed); only complete days count, and at least 6 are needed. Computes the median and MAD, then a robust **z = 0.6745·(x − median) / MAD**. **Flagged as an anomaly if \|z\| ≥ 3.5**. Lists the top 3 contributing hours. If MAD = 0, the result is `partial` and only describes the difference. The limitation always says the result does not establish a cause | `services/anomaly-detection.ts` (`anomaly-1.0.0`) |
| **T03 `customers_at_risk`** → `getCustomersAtRisk()` | A customer is eligible with ≥ 3 payment days, ≥ 2 interval samples and a median interval > 0. **risk ratio = recency days ÷ median payment interval**. The customer is **at risk if the ratio > 2**. `A` = cohort payment total ÷ cohort transaction count. Also returns identification coverage | `services/customer-analytics.ts` (`customers-1.0.0`) |
| **T04 `simulate_promo`** → `simulatePromotion()` | *targeted_retention*: k = N·r, i = N·(r − b), **Δ = A·(i·m − k·d) − F**, mMin = (r·d + F/(A·N))/(r − b), kMin = ⌈(N·b·m + F/A)/(m − d)⌉. *happy_hour*: **Δ = A·(q1·(m − d) − q0·m) − F**, q1Min, mMin. Each parameter is tagged with its source: `observed`, `derived`, `assumed` or `merchant_provided`. Missing values get "Moni tạm tính" defaults (d 0.1, m 0.5, b 0.2, r 0.3, F 0, H 7, q1 = 1.3·q0) tagged `assumed`. `marginFromCost()` derives m = 1 − cost ratio | `services/promotion-simulation.ts` (`promo-1.0.0`, `promo-formula-1`); `domain/promo.ts` |
| *Auxiliary* `read_store_guide` | Returns verbatim, versioned MoMo help text (`finance_perks`, `hkd_link`, `store_account`). It does not touch D1 and computes nothing | `agent/store-guides.ts` (`guides-2026-12-v1`) |

## 3. Diagram 03: decision refinement trace → evidence

**Source trace:** `backend/tests/integration/hero.test.ts`, test *"persists three seeded D1 hero turns and resolves margin without changing earlier scenarios"*. It runs `runAgentTurn()` three times against a D1 seeded from `data/seed.sql`. Repositories, services, grounding and persistence are all real code. **The model replies (the tool calls) are scripted in this test.** That is why the diagram attributes the tool choices to the trace and not to a live model run. Live-model behaviour on the same code path is covered separately by `backend/reports/eval-*.md` (run 6: 30/30 questions).

**Steps 1–2** follow the real UI wiring: the Ledger's `CustomerAttentionCard` (data from `buildCustomerAttention()` → `getCustomersAtRisk()`), then *"Hỏi Moni về nhóm khách này"* → `chatHref({source: 'customers'})` (`PartnerLedgerScreen.tsx:280`).

| Value | Provenance | Source |
|---|---|---|
| N = 48 customers at risk (444 eligible) | **Observed**: counted from aggregates | `expected_fixtures.json` `atRisk.at_risk_count` / `eligible_count`; asserted in `tests/integration/data.test.ts:92` |
| A = 50,258.69 đ (shown as 50,259 đ) | **Derived**: 98,306,000 đ ÷ 1,956 cohort payments | `expected_fixtures.json` `atRisk.reference_payment_value`; `data.test.ts:93` |
| Turn 1: d = 0.10 | Tagged **assumed** in this trace: the scripted call passes `discount_rate: 0.1` with `merchant_provided_fields: []` | `hero.test.ts` (`promo` fixture) |
| Turn 1: m = 0.50, b = 0.20, r = 0.30, F = 0, H = 7 | **Assumed** ("Moni tạm tính" defaults) | `promotion-simulation.ts` `assembleParams()` / `simulatePromotion()` |
| S1: Δ = +48,248 đ, mMin = 30 %, kMin = 12, *profitable* | **Derived** | recomputed: `A·(4.8·0.5 − 14.4·0.1) = A·0.96` |
| Turn 2: cost ratio 0.70 → m = 0.30 | **Merchant-provided** (`merchant_provided_fields: ['cost_ratio']`, `marginFromCost`) | `hero.test.ts` asserts `params.m.value ≈ 0.3` |
| S2 (previous S1): Δ = 0 đ, mMin = 30 % = m, kMin = 15, *break_even* | **Derived** | recomputed: `A·(4.8·0.3 − 14.4·0.1) = 0` |
| S1's `m` assumption resolved, actual 0.30, `resolved_by` = turn-2 user message | Persistence | asserted in `hero.test.ts` (`resolvedByMessageId === second.userMessageId`) |
| Turn 3: d = 0.05 | **Merchant-provided** | `hero.test.ts` |
| S3 (previous S2): Δ = +36,186 đ, mMin = 15 %, kMin = 12, *profitable* | **Derived** | recomputed: `A·(4.8·0.3 − 14.4·0.05) = A·0.72`; the test asserts the stored Δ equals a fresh recomputation |
| History: 6 messages, 3 recommendations; S1 still stores m = 0.5 *assumed*, d = 0.1 | Persistence (immutable rows) | asserted in `hero.test.ts` |
| "6 assumptions" in turn 1 | b, r, d, m, F, H are tagged `assumed`; N is `observed` and A is `derived`; q0 and q1 are unused in this mode | `turn-persistence.ts` assumption loop |

Recomputation output, from the real service bundled into a scratch directory with no repo changes:

```
T1 success profitable  deltaVnd=48248 mMin=0.30 kMin=12  prev=null
T2 success break_even  deltaVnd=0     mMin=0.30 kMin=15  prev=S1  m=0.3 (merchant_provided)
T3 success profitable  deltaVnd=36186 mMin=0.15 kMin=12  prev=S2  d=0.05 (merchant_provided)
```

The follow-up question asking for the real cost (turn 1) is required by `SYSTEM_POLICY` for live runs. The scripted trace leaves `followUpQuestion` set to `null`.

## 4. Configuration evidence (`backend/wrangler.toml`, `[env.demo]`)

| Key | Value |
|---|---|
| `name` / `workers_dev` | `moni-ai-demo` / `true` |
| `compatibility_date` / flags | `2026-11-01` / `nodejs_compat` |
| D1 binding | `DB` → `moni-ai-production`, `migrations_dir = "migrations"` |
| Vars | `OPENAI_MODEL=gpt-6.1-terra`, `DEMO_MERCHANT_ID=m_annhien`, `ARTIFACT_VERSION=snap-2026-11-30-v1`, `DEMO_DATA_AS_OF=2026-11-30T17:00:00Z`, `MAX_AGENT_ROUNDS=5`, `MAX_TOOL_CALLS=8`, `DEV_HARNESS=0` |
| Assets | `ASSETS` binding, `../frontend/dist`, SPA not-found handling, worker-first for `/api/*` and `/health` |
| Secrets (names only) | `OPENAI_API_KEY` (if missing, chat returns `MODEL_NOT_CONFIGURED`); `SESSION_SECRET` (if missing, `/api/session` and authenticated routes return 503) |
| Frontend build | `VITE_DATA_SOURCE=api` (no `VITE_*` secrets); `MockDataSource` exists only for offline UI development |
| Dev harness | `/dev/*` is served only when `DEV_HARNESS=1` **and** the host is localhost (`worker.ts:84–85`). It is off in the demo |

The top-level (non-`env`) section of `wrangler.toml` is local-only (`moni-ai-local`, placeholder database id, `workers_dev = false`).

## 5. Differences between the deployed implementation and the original design documents

The design documents are `Moni_AI_Backend_Architecture_Coding_Handoff_FINAL_v1.0.md` (§2 component view) and `Moni_AI_Integration_Plan_FINAL_v1.1_Source_Reviewed.md`.

| Topic | Design document | Deployed implementation |
|---|---|---|
| Dashboard | "Future dashboard adapter — out of scope" (dashed in §2.1) | **Implemented.** `dashboard.ts` controllers call the shared services directly, with no LLM, as the design intended for the future |
| Insight text | Not specified | Deterministic template sentences (`api/insight.ts`) with a CTA into chat. No LLM is used on the dashboard path |
| Entry point | Backend-only CLI / local harness | Public `/api/*` behind a signed session cookie, an origin guard and D1 rate limits. The harness is restricted to localhost and disabled in the demo |
| Tool count | "Four tools" | Four P0 analytical tools **plus** `read_store_guide`, an auxiliary tool that returns static, versioned help text and calculates nothing |
| Missing margin | Conditional result / "unknown missing margin" when the margin is unknown | Missing parameters are filled with **"Moni tạm tính" defaults tagged `assumed`** and shown on the card. `unknown_missing_margin` is effectively unreachable because d, m and q1 are defaulted before classification. The system prompt then asks for the real cost |
| Streaming | Not specified | SSE streaming endpoint with per-tool `step` events and a `checking` phase |
| Rate-limit storage | "request/turn rate limits" (mechanism unspecified) | New table `api_usage` (`migrations/0002_api_usage.sql`) in addition to the 7 + 2 tables in the design |
| Output fallback | Not specified | After one failed repair round, `composeFallback()` builds the answer from evidence only |
| Model | "No model ID assumed" | Pinned through config to `gpt-6.1-terra` |

## 6. Planned, out of scope or not implemented (deliberately not drawn)

- **Observability platform.** Not implemented (the design says "no new observability platform for MVP"). Per-turn `usage`, `trace` and `diagnostics` are stored inside `ai_message.context_snapshot`, and nothing is exported.
- **Real MoMo data, multi-merchant auth and identity provider.** Not implemented. The merchant is fixed by `DEMO_MERCHANT_ID` and the data is a synthetic snapshot.
- **Voucher sending, campaign execution and payments.** Not implemented. The system prompt forbids them: Moni drafts text only.
- **Online data pipeline, scheduled aggregation, KV, R2, Queues, Durable Objects, AI Gateway, vector store or RAG.** None of these are used.
- **Cleanup of rate-limit rows.** No TTL or cleanup was found in `api_usage`. Rows build up per window, which is fine at demo scale.

## 7. Observations made during the review (not changed, outside this task)

1. **Legacy prototype route.** `/recommendations/:id` (`RecommendationDetailScreen`, `useDraftCampaign`) and `useChatStream` call `ApiDataSource.getStores()`, `streamChat()` and `approveCampaign()` on `/api/stores/*`. The deployed Worker does not serve these routes and answers 404. They are not part of the Overview → Ledger → Chat flow drawn here.
2. **`illustrative_margin` has no effect.** The `simulate_promo` argument is checked to be a boolean but never changes the calculation.
3. **The turn-1 discount is tagged `assumed`.** In `hero.test.ts` the scripted call passes `d = 0.1` without marking it merchant-provided. In a live run the model is expected to put `discount_rate` in `merchant_provided_fields` when the merchant states the value. The S1 card in Diagram 03 marks this with an asterisk.
