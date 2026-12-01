import { randomUUID } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';

export function containsForbidden(answer, pattern) {
  const isGuarantee = pattern.includes('chắc chắn');
  const isOrder = pattern === 'đơn hàng';
  if (!isGuarantee && !isOrder) return new RegExp(pattern, 'iu').test(answer);
  const target = isGuarantee ? /chắc chắn/giu : /đơn hàng/giu;
  for (const sentence of answer.split(/(?<=[.!?;])|\n/u)) {
    for (const match of sentence.matchAll(target)) {
      const prefix = sentence.slice(0, match.index);
      const negation = isGuarantee ? /(?:không|chưa)(?![\p{L}])/iu :
        /(?:không nhất thiết là|không phải|không đồng nghĩa)/iu;
      if (!negation.test(prefix)) return true;
    }
  }
  return false;
}

const sequences = JSON.parse(await readFile(new URL('./eval-questions.json', import.meta.url)));
const fixtures = JSON.parse(await readFile(new URL('../data/expected_fixtures.json', import.meta.url)));
const baseIndex = process.argv.indexOf('--base');
const base = baseIndex < 0 ? 'http://127.0.0.1:8787' : process.argv[baseIndex + 1];
const rows = [];
let unconfigured = false;
let transportError = false;
for (const sequence of sequences) {
  const conversationId = randomUUID();
  for (const question of sequence) {
    if (unconfigured || transportError) {
      rows.push({ ...question, verdict: 'NOT RUN', answer: '', tools: [], latency: 0, tokens: 0 });
      continue;
    }
    const start = Date.now();
    try {
      const response = await fetch(`${base}/dev/turn`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ conversationId, clientRequestId: randomUUID(), text: question.question }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.errorCode === 'MODEL_NOT_CONFIGURED') {
        unconfigured = true;
        rows.push({
          ...question, verdict: 'NOT RUN', answer: result.answerText, tools: [], latency: 0, tokens: 0,
        });
        continue;
      }
      const tools = result.trace.map((item) => item.toolName);
      const failures = [];
      const satisfiedBy = [];
      const evidenceTools = (result.verifiedEvidence ?? []).map((item) => item.toolName);
      if (result.status === 'error') failures.push('status');
      for (const anyOf of question.expectedTools) {
        const called = anyOf.filter((tool) => tools.includes(tool));
        const reused = anyOf.filter((tool) => evidenceTools.includes(tool));
        if (called.length) satisfiedBy.push(`${anyOf.join('/')}: called ${called.join(', ')}`);
        else if (reused.length) satisfiedBy.push(`${anyOf.join('/')}: evidence ${reused.join(', ')}`);
        else failures.push(`tools: ${anyOf.join('/')}`);
      }
      for (const pattern of question.mustNotContain) {
        if (containsForbidden(result.answerText, pattern)) failures.push(`pattern: ${pattern}`);
      }
      if (question.mustContainAny?.length && !question.mustContainAny.some((pattern) =>
        new RegExp(pattern, 'iu').test(result.answerText))) {
        failures.push(`missing one of: ${question.mustContainAny.join('/')}`);
      }
      for (const alternatives of question.mustContainGroups ?? []) {
        if (!alternatives.some((pattern) => new RegExp(pattern, 'iu').test(result.answerText))) {
          failures.push(`missing one of: ${alternatives.join('/')}`);
        }
      }
      for (const path of question.expectNumbersFrom) {
        const value = path.split('.').reduce((current, key) => current?.[key], fixtures);
        const formatted = typeof value === 'number' ? new Intl.NumberFormat('vi-VN').format(value) : '';
        if (value == null || !(result.answerText.includes(formatted) ||
          result.answerText.includes(String(value)))) {
          failures.push(`number: ${path}`);
        }
      }
      rows.push({ ...question, verdict: failures.length ? `FAIL: ${failures.join(', ')}` : 'PASS',
        answer: result.answerText, diagnostics: result.diagnostics, tools, satisfiedBy,
        latency: Date.now() - start,
        tokens: result.usage.inputTokens + result.usage.outputTokens });
    } catch (error) {
      transportError = true;
      rows.push({ ...question, verdict: `FAIL: ${error.message}`, answer: '', tools: [],
        latency: Date.now() - start, tokens: 0 });
    }
  }
}
const escape = (text) => String(text).replaceAll('|', '\\|').replaceAll('\n', ' ');
const totals = Object.fromEntries(['PASS', 'FAIL', 'NOT RUN'].map((status) =>
  [status, rows.filter((row) => row.verdict.startsWith(status)).length]));
const table = rows.map((r) =>
  `| ${r.id} | ${escape(r.question)} | ${r.tools.join(', ')} | ` +
  `${escape((r.satisfiedBy ?? []).join('; '))} | ${escape(r.verdict)} | ${r.latency} | ${r.tokens} |`,
).join('\n');
const failures = rows.filter((row) => row.verdict.startsWith('FAIL'))
  .map((row) => `- ${row.id}: ${row.verdict}`).join('\n') || 'None.';
const answers = rows.map((r) => `### ${r.id}\n\n${r.answer || 'NOT RUN'}\n\n` +
  `Diagnostics: ${JSON.stringify(r.diagnostics ?? null)}\n`).join('\n');
await mkdir('reports', { recursive: true });
const path = `reports/eval-${new Date().toISOString().replace(/[:.]/g, '-')}.md`;
const header = '| ID | Question | Tools | Satisfied by | Auto verdict | Latency ms | Tokens |';
const separator = '| --- | --- | --- | --- | --- | ---: | ---: |';
const report = `# Live evaluation\n\nTotals: ${JSON.stringify(totals)}\n\n` +
  `${header}\n${separator}\n${table}\n\n## Answers\n\n${answers}\n\n## Failures\n\n${failures}`;
await writeFile(path, report, 'utf8');
console.log(`Report: ${path}`);
if (unconfigured) process.exitCode = 2;
else if (transportError) process.exitCode = 1;
