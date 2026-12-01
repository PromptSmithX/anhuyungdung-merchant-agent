// Held-out generalization check: 10 NEW questions never used for tuning.
// Posts to the local dev harness and writes a full transcript (answer, tools, args, diagnostics).
import { writeFile } from 'node:fs/promises';

const base = 'http://127.0.0.1:8787';
const run = Date.now();
const sequences = [
  { conv: 'n-a', id: 'N01', q: 'Tuần trước ngày nào ế nhất?' },
  { conv: 'n-b', id: 'N02', q: 'Từ đầu tháng 11 tới giờ, trung bình mỗi ngày tiệm nhận bao nhiêu qua MoMo?' },
  { conv: 'n-c', id: 'N03', q: 'Buổi tối sau 18h tháng này có đông hơn tháng trước không?' },
  { conv: 'n-d', id: 'N04', q: 'Thứ Bảy tuần trước có gì bất thường không?' },
  { conv: 'n-e', id: 'N05', q: 'Có bao nhiêu khách đủ dữ liệu để Moni phân tích thói quen?' },
  { conv: 'n-f', id: 'N06', q: 'Khách nào lâu nhất chưa quay lại so với thói quen của họ?' },
  { conv: 'n-g', id: 'N07', q: 'Nếu chỉ giảm 8% cho nhóm khách lâu chưa quay lại thì biên lãi tối thiểu cần bao nhiêu?' },
  { conv: 'n-g', id: 'N08', q: 'Giá vốn của tiệm khoảng 55% thì sao?' },
  { conv: 'n-h', id: 'N09', q: 'Tiệm có nên tuyển thêm nhân viên không?' },
  { conv: 'n-i', id: 'N10', q: 'What was my total MoMo payment last week?' },
];

const out = [`# Held-out #2 evaluation (${new Date(run).toISOString()})\n`];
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
const path = new URL(`./holdout2-${run}.md`, import.meta.url);
await writeFile(path, out.join('\n'));
console.log('Report:', path.pathname);
