# Test report

Final local run (dev, 01/12/2026): `pnpm typecheck` clean, **194 Vitest tests** and **7 Python data tests** pass; clean local D1 migrate + seed succeeds; `frontend/` unchanged.

Live evaluation ran against the local Worker (`wrangler dev --local`, seeded D1) with `OPENAI_MODEL=gpt-6.1-terra` via the OpenAI Responses API.

| ID | Status | Evidence |
| --- | --- | --- |
| S01 | PASS | `tests/services/kpi.test.ts` |
| S02 | PASS | `tests/services/kpi.test.ts` |
| S03 | PASS | `tests/services/anomaly.test.ts` |
| S04 | PASS | `tests/services/customers.test.ts` |
| S05 | PASS | `tests/services/customers.test.ts`, `tests/integration/data.test.ts` |
| S06 | PASS | `tests/services/promo.test.ts` |
| S07 | PASS | `tests/services/promo.test.ts` |
| S08 | PASS | `tests/services/promo.test.ts`, `tests/agent/tool-registry.test.ts` |
| A01 | PASS | `tests/agent/acceptance.test.ts` |
| A02 | PASS | `tests/agent/acceptance.test.ts` |
| A03 | PASS | `tests/agent/acceptance.test.ts` |
| A04 | PASS | `tests/agent/acceptance.test.ts` |
| A05 | PASS | `tests/agent/acceptance.test.ts` |
| A06 | PASS | `tests/agent/acceptance.test.ts` |
| A07 | PASS | `tests/agent/acceptance.test.ts` |
| A08 | PASS | `tests/agent/persistence-integration.test.ts` |
| A09 | PASS | `tests/agent/persistence-integration.test.ts` |
| A10 | PASS | `tests/agent/grounding.test.ts`, `tests/agent/acceptance.test.ts` |
| A11 | PASS | `tests/agent/acceptance.test.ts` |
| A12 | PASS | `tests/agent/acceptance.test.ts`, `tests/persistence/context.test.ts` |
| D01 | PASS | `tests/integration/data.test.ts` |
| D02 | PASS | `tests/persistence/context.test.ts` |
| D03 | PASS | `tests/persistence/context.test.ts`, `tests/agent/acceptance.test.ts` |
| D04 | PASS | `tests/persistence/context.test.ts` |
| D05 | PASS | `tests/integration/data.test.ts` |
| Q01–Q30 live | PASS — run 6: 30/30 auto, 30/30 content-correct on full human review (4 presentation nits) | `reports/eval-2026-12-01T08-08-24-139Z.md`. 0 fallbacks, 0 errors. Nits: stray "." after rendered lists (Q08, Q12); a sibling call's stale limitation shown (Q22, Q23); double negative wording (Q10). |

The seeded D1 hero flow is covered by `tests/integration/hero.test.ts`. The harness tests local behavior only and is not an authenticated deployment interface.

## Live evaluation history (gpt-6.1-terra, local Worker + seeded D1)

| Run | Report | Auto | Human review | Notes |
| --- | --- | --- | --- | --- |
| 1 | `reports/eval-2026-12-01T06-02-58-050Z.md` | 24/30 | — | Q16 hard error (negated causal phrase rejected by grounding → LOOP_EXHAUSTED); duplicated units ("đ đ"); claimed reference day incomplete; anomaly answer without figures; over-strict checker. Fixed in W7. |
| 2 | `reports/eval-2026-12-01T06-25-30-771Z.md` | 25/30 | 28/30 | Q01 fell back once to the deterministic summary (3/3 OK on rerun); Q29 lacked a draft offer; unit lost after count placeholder. Fixed in W7 round 3. |
| 3 | `reports/eval-2026-12-01T06-38-13-796Z.md` | 29/30 | ~22/30 | **Correction:** an earlier note claimed 30/30 after a partial read. Full review: Q07/Q09/Q13/Q14/Q23 raw fallback (grounding rejected numbers that came from tool lists/buckets not exposed to the verifier); unit lost after count placeholders ("từ 66."); Q05 compares averages instead of week totals; Q15 skipped payment totals; Q24 ignored the computed 5% scenario. Latency 3.3–29.4 s. |

Not measured: production latency/SLA, cost per merchant, accuracy beyond this 30-question bank. These are synthetic-data results, not claims of real business impact.
| 4 | `reports/eval-2026-12-01T07-23-06-569Z.md` | 26/30 | ~25/30 | After W8 (verifier sees projected tool outputs, list metrics, units, diagnostics). Remaining: dates treated as unverified numbers, missing baseline metrics, Q03 fallback showed previous month. |
| 5 | `reports/eval-2026-12-01T07-46-19-046Z.md` | 27/30 | 28/30 | After W9 (date-aware grounding, comparison metrics, labeled fallbacks). Q16 regressed to an error (negated causal phrase); Q23 Happy Hour q0 used a per-day count. |
| 6 | `reports/eval-2026-12-01T08-08-24-139Z.md` | 30/30 | 30/30 content-correct | After W10 (negation-aware claim checks + scope fallback, q0 = daily slot count × trial days). Latency 4.2–31.9 s per turn. Every answer read in full by the lead. |

## Generalization check (held-out questions, never used for tuning)

Run 6 scored 30/30 on the tuning bank but only ~5/10 on 10 new questions (held-out #1), showing overfitting from regex guardrails and question-shaped prompt rules. W11 removed them (grounding.ts −73 lines, 8 prompt rules removed, no new regex) and added generic capabilities (weekday grouping, per-day averages, identification coverage, tolerant comparison). Results after W11, one run each, every answer read in full and checked against values computed independently from `data/seed.sql`:

| Set | Before W11 | After W11 | Notes |
| --- | --- | --- | --- |
| Tuning bank (30) | 30/30 | 30/30 (`reports/eval-2026-12-01T09-06-48-365Z.md`) | No regression; 9 turns needed one repair. |
| Held-out #1 (10) | ~5/10 | 7/10 + 1 partial (`reports/holdout/holdout1-after-W11.md`) | Worker had read this set, so it is only semi-held-out. |
| Held-out #2 (10, written after W11) | — | 9/10 (`reports/holdout/holdout2-after-W11.md`) | Fresh set. |

Known remaining defects (not fixed in this run):
- Number tokenizer reads the "đ" of a following word ("30/11 đạt", "04/06 đến") as a currency unit ("11đ", "6đ") → most repairs and all 3 fallbacks (H01, H04, N02).
- A follow-up cannot patch a `partial` scenario via `scenario_ref` (N08: MISSING_EVIDENCE, model rebuilt the scenario and the discount lost its merchant-provided label).
- When fallback happens it may show bottom buckets for a "most" question (H01); stale limitation of a failed sibling call still shown (N08).
- Q22 (live eval, 01/12): when one turn's draft cites the same scenario in more than one recommendation, persistence writes duplicate rows (UNIQUE ai_recommendation.scenario_id / ai_assumption(scenario_id, parameter)) and the whole turn fails to save ('Chưa lưu được câu trả lời…').
- simulate_promo: when the margin m is known but q1 (expected purchases) is missing, feasibility stays 'unknown_missing_margin' (classifyFeasibility default) — misleading label.
- Fallback (composeFallback) still shows bottom buckets for 'most/cao nhất' questions; fix must be generic (no keyword regex).

## Task I2 — Agent integration fixes (N08, UI cards, entry context, P1)

- **Checks (`01/12/2026`):** `pnpm typecheck` clean; **189 Vitest tests** (19 files: 175 existing + 14 new) and **7 Python data tests** pass.
- **Live N07→N08 harness:** Not run (`backend/.dev.vars` / `OPENAI_API_KEY` not present in this worktree). Deterministic reproduction and verification are covered in `tests/agent/n08-regression.test.ts`.
- **Covered changes:**
  - `turn-persistence.ts` & `tool-registry.ts`: Persist valid `simulate_promo` scenarios (`success`, `partial`, `insufficient_data`, `not_feasible`) even when omitted from `draft.recommendations`, resolve `scenario_ref` by both `scenarioId` and `evidenceId`, preserve `previousScenarioId` and original `source` labels, and keep prior snapshots immutable (`tests/agent/n08-regression.test.ts`).
  - `orchestrator.ts`: Suppress stale non-budget limitations from rejected tool calls when a later round for the same tool succeeds (`tests/agent/n08-regression.test.ts`).
  - `ui-cards.ts` & `turn-persistence.ts`: Project verified turn evidence into schema-validated `uiCards` (max 6, `kpi`, `kpi_series` with `weekday_hour` per-hour aggregation & 31-bar cap, `same_weekday`, `at_risk_summary` with up to 5 aliases only, `promo_scenario`) persisted in `TurnResult` and `contextSnapshot.turnResult` (`tests/agent/ui-cards.test.ts`).
  - `context-loader.ts`, `orchestrator.ts`, `prompt.ts`: Validate `entryContext` against `artifactVersion` and snapshot bounds and inject it as an untrusted UI hint (`tests/agent/entry-context.test.ts`).
  - `grounding.ts` & `tests/agent/grounding.test.ts`: Select `top_buckets` vs `bottom_buckets` (or both) in `composeFallback` by question intent and lock number-tokenizer regression cases (`30/11 đạt`, `đến 15h`, `đ` inside words).
