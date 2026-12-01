// Money/rate helpers. All amounts are integer VND; all rates are 0..1.

export type Vnd = number;   // integer VND
export type Rate = number;  // 0..1

export function isFiniteNumber(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

/** Returns null instead of NaN/Infinity. */
export function safeDiv(num: number, den: number): number | null {
  if (!isFiniteNumber(num) || !isFiniteNumber(den) || den === 0) return null;
  const v = num / den;
  return Number.isFinite(v) ? v : null;
}

export function roundVnd(x: number): Vnd {
  return Math.round(x);
}

export function isRate(x: unknown): x is Rate {
  return isFiniteNumber(x) && x >= 0 && x <= 1;
}

/** Deep check that a JSON-bound value contains no NaN/Infinity. */
export function assertFiniteDeep(value: unknown, path = '$'): void {
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error(`Non-finite number at ${path}`);
  }
  if (Array.isArray(value)) value.forEach((v, i) => assertFiniteDeep(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) assertFiniteDeep(v, `${path}.${k}`);
  }
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}
