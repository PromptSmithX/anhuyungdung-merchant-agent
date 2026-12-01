# Implementation notes (Step zero record)

Source spec: `Moni_AI_Backend_Architecture_Coding_Handoff_FINAL_v1.0.md` (repo root).

## Repository inspection (01/12/2026)
- Root contains only `frontend/` (React 19 + Vite + pnpm, vitest, zod) and docs. No root `package.json`,
  no Wrangler config, no SQL/ERD/migrations, no existing Worker. `frontend/AGENTS.md` forbids backend code in `frontend/`.
- Decision: isolated `backend/` workspace with its own `package.json`/`pnpm-lock.yaml` (pnpm, same as frontend).
  This is the only lockfile in `backend/`; the frontend lockfile is untouched.
- Synthetic business category reuses the frontend mock: bakery, fake name "Tiệm Bánh An Nhiên".

## Stack actually used
- Cloudflare Workers + D1 (Wrangler 4.169), TypeScript 5.7 strict.
- Tests: Vitest 4 + `@cloudflare/vitest-plugin` (tests run in workerd with an isolated local D1; migrations
  applied in `tests/setup.ts`).
- Offline data: Python 3 standard library (`sqlite3`, `random`, `unittest`).

## Layout
```
backend/
  migrations/            D1 schema (additive)
  data/                  snapshot manifest, generated seed SQL, expected fixtures
  scripts/               offline Python seed/aggregate/reconcile + TS harness/eval
  src/domain/            shared contracts (context, metrics, dates, ports)
  src/repositories/      parameterized D1 SQL only
  src/services/          4 deterministic services (no LLM)
  src/agent/             model client, tool registry, orchestrator, grounding, persistence glue
  src/worker.ts          composition root (no public routes)
  tests/
```

## Deviations from the handoff
- Own lockfile under `backend/` (no root workspace existed).
- `@cloudflare/vitest-pool-workers` is deprecated; using its successor `@cloudflare/vitest-plugin`.
- Snapshot "hôm nay" = `referenceLocalDate` 2026-11-30 (last complete day in the 180-day window 2026-06-04 → 2026-12-01 exclusive).
