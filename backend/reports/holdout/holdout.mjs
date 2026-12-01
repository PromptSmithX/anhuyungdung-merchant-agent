// Held-out generalization check: 10 NEW questions never used for tuning.
// Posts to the local dev harness and writes a full transcript (answer, tools, args, diagnostics).
import { writeFile } from 'node:fs/promises';

const base = 'http://127.0.0.1:8787';
const run = Date.now();
const sequences = [
  { conv: 'h-a', id: 'H01', q: 'Thứ mấy trong tuần tiệm thường thu được nhiều tiền qua MoMo nhất?' },
  { conv: 'h-b', id: 'H02', q: 'Tháng 10 so với tháng 9 thì tiền qua MoMo thay đổi bao nhiêu phần trăm?' },
  { conv: 'h-c', id: 'H03', q: 'Ngày 14/11 có gì đặc biệt không?' },
  { conv: 'h-d', id: 'H04', q: 'Khoảng 7h đến 9h sáng thường có bao nhiêu giao dịch mỗi ngày?' },
  { conv: 'h-e', id: 'H05', q: 'Ngày 10/9 tiệm thu được bao nhiêu từ 11h đến 14h?' },
  { conv: 'h-f', id: 'H06', q: 'Có bao nhiêu phần trăm giao dịch là của khách mình nhận diện được?' },
  { conv: 'h-g', id: 'H07', q: 'Với nhóm khách lâu không quay lại, nếu tặng giảm 20% thì tiệm có lỗ không? Biết giá vốn tầm 60%.' },
  { conv: 'h-g', id: 'H08', q: 'Thế nếu tốn thêm 200 nghìn tiền in tờ rơi nữa thì sao?' },
  { conv: 'h-h', id: 'H09', q: 'Dự báo tháng 12 tiệm sẽ thu được bao nhiêu?' },
  { conv: 'h-i', id: 'H10', q: 'Cho chị xem danh sách khách mua bánh sinh nhật nhiều nhất.' },
];

const out = [`# Held-out evaluation (${new Date(run).toISOString()})\n`];
for (const s of sequences) {
  const started = Date.now();
  const res = await fetch(`${base}/dev/turn`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ conversationId: `${s.conv}-${run}`, clientRequestId: s.id, text: s.q }),
  });
  const r = await res.json();
  const ms = Date.now() - started;
  const tools = (r.trace ?? []).map((t) => `${t.toolName}(${JSON.stringify(t.args)}) → ${t.status}${t.errorCode ? ' ' + t.errorCode : ''}`);
  out.push(`## ${s.id} — ${s.q}\n`);
  out.push(`status=${r.status} errorCode=${r.errorCode} latency=${ms}ms modelCalls=${r.usage?.modelCalls} ` +
    `diagnostics=${JSON.stringify(r.diagnostics)}\n`);
  out.push(`Tools:\n${tools.map((t) => `- ${t}`).join('\n') || '- (none)'}\n`);
  out.push(`Answer:\n\n${r.answerText}\n`);
  console.log(s.id, r.status, ms, 'ms', 'fallback=', r.diagnostics?.usedFallback, 'repairs=', r.diagnostics?.groundingErrors?.length);
}
const path = new URL(`./holdout-${run}.md`, import.meta.url);
await writeFile(path, out.join('\n'));
console.log('Report:', path.pathname);
