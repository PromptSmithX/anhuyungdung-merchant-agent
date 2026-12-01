import type { SourceType } from './context';
export type PromoMode = 'targeted_retention' | 'happy_hour';
export type PromoParamKey = 'N' | 'A' | 'b' | 'r' | 'd' | 'm' | 'F' | 'H' | 'q0' | 'q1';
export interface ScenarioParam {
  value: number | null;
  unit: 'customers' | 'vnd' | 'rate' | 'days' | 'count';
  source: SourceType;
  rationale: string;
}
export interface PromoScenario {
  scenarioId: string;
  previousScenarioId: string | null;
  mode: PromoMode;
  formulaVersion: string;
  evidenceRefs: string[];
  params: Record<PromoParamKey, ScenarioParam>;
}
export type PromoOverride = {
  value: number;
  source: 'merchant_provided' | 'assumed';
  rationale: string | null;
};
export interface PromoInput {
  scenarioId: string;
  mode: PromoMode | null;
  base: PromoScenario | null;
  evidence:
    | { kind: 'cohort'; evidenceId: string; N: number; A: number }
    | { kind: 'time_slot'; evidenceId: string; q0: number; A: number; slotLabel: string }
    | null;
  overrides: Partial<Record<'d' | 'm' | 'b' | 'r' | 'F' | 'H' | 'q1', PromoOverride>>;
  illustrativeMargin: boolean;
}
export interface PromoResult {
  scenario: PromoScenario;
  outputs: {
    k: number | null;
    i: number | null;
    delta: number | null;
    deltaVnd: number | null;
    mMin: number | null;
    kMin: number | null;
    q1Min: number | null;
  };
  feasibility: 'profitable' | 'loss' | 'break_even' | 'unknown_missing_margin' | 'unknown_missing_volume' | 'not_feasible';
  thresholds: {
    marginThresholdReachable: boolean | null;
    purchaseThresholdReachable: boolean | null;
  };
  unresolvedParameters: PromoParamKey[];
  formulas: string[];
}
