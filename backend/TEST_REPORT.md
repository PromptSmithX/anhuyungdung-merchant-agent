# Test report

The local run passed 129 Vitest tests and seven Python data tests after the fixture correction. TypeScript typechecking passed. Live model evaluation was not run; the no-key runner produces NOT RUN rows.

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
| Q01–Q30 live | NOT RUN | No configured model key; no live claims made. |

The seeded D1 hero flow is covered by `tests/integration/hero.test.ts`. The harness tests local behavior only and is not an authenticated deployment interface.
