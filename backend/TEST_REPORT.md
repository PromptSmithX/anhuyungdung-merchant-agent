# Test report

Final local run (dev, 01/12/2026): `pnpm typecheck` clean, **153 Vitest tests** and **7 Python data tests** pass; clean local D1 migrate + seed succeeds; `frontend/` unchanged.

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
| Q01–Q30 live | PARTIAL — run 3: 29/30 auto, ~22/30 on full human review | `reports/eval-2026-12-01T06-38-13-796Z.md`. Q07, Q09, Q13, Q14, Q23 fell back to the raw deterministic summary; Q05/Q15/Q24 weak. Fix in progress (W8). |

The seeded D1 hero flow is covered by `tests/integration/hero.test.ts`. The harness tests local behavior only and is not an authenticated deployment interface.

## Live evaluation history (gpt-6.1-terra, local Worker + seeded D1)

| Run | Report | Auto | Human review | Notes |
| --- | --- | --- | --- | --- |
| 1 | `reports/eval-2026-12-01T06-02-58-050Z.md` | 24/30 | — | Q16 hard error (negated causal phrase rejected by grounding → LOOP_EXHAUSTED); duplicated units ("đ đ"); claimed reference day incomplete; anomaly answer without figures; over-strict checker. Fixed in W7. |
| 2 | `reports/eval-2026-12-01T06-25-30-771Z.md` | 25/30 | 28/30 | Q01 fell back once to the deterministic summary (3/3 OK on rerun); Q29 lacked a draft offer; unit lost after count placeholder. Fixed in W7 round 3. |
| 3 | `reports/eval-2026-12-01T06-38-13-796Z.md` | 29/30 | ~22/30 | **Correction:** an earlier note claimed 30/30 after a partial read. Full review: Q07/Q09/Q13/Q14/Q23 raw fallback (grounding rejected numbers that came from tool lists/buckets not exposed to the verifier); unit lost after count placeholders ("từ 66."); Q05 compares averages instead of week totals; Q15 skipped payment totals; Q24 ignored the computed 5% scenario. Latency 3.3–29.4 s. |

Not measured: production latency/SLA, cost per merchant, accuracy beyond this 30-question bank. These are synthetic-data results, not claims of real business impact.
