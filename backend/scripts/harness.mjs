import { randomUUID } from 'node:crypto';

const args = process.argv.slice(2);
function option(name, fallback) {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
}
const base = option('--base', 'http://127.0.0.1:8787');
const selected = option('--scenario', 'all');
const scenarios = {
  multi: ['Tuần này bán thế nào, có khách quen lâu chưa quay lại không?'],
  hero: [
    'Tìm nhóm khách lâu chưa quay lại rồi thử giảm 10% trong 7 ngày xem có đáng không',
    'Giá vốn khoảng 70% giá bán', 'Nếu giảm 5% thì sao?', 'So giúp chị 5%, 10%, 15%',
  ],
  happy: ['Giờ thấp điểm nên giảm giá thế nào nếu không biết khách là ai?'],
};
if (selected !== 'all' && !Object.hasOwn(scenarios, selected)) throw new Error('Unknown scenario');

async function json(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
}
for (const [name, turns] of Object.entries(scenarios)) {
  if (selected !== 'all' && selected !== name) continue;
  const conversationId = randomUUID();
  console.log(`\n=== ${name} ===`);
  for (const text of turns) {
    const result = await json(`${base}/dev/turn`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId, clientRequestId: randomUUID(), text }),
    });
    console.log(`Question: ${text}\nStatus: ${result.status} ${result.errorCode ?? ''}`);
    console.log(`Answer: ${result.answerText}\nFollow-up: ${result.followUpQuestion ?? '—'}`);
    console.table(result.trace.map(({ toolName, status, errorCode, durationMs }) =>
      ({ toolName, status, errorCode, durationMs })));
  }
  const history = await json(`${base}/dev/history?${new URLSearchParams({ conversationId })}`);
  console.log('History:', JSON.stringify({
    messages: history.messages.length, recommendations: history.recommendations.length,
    assumptions: history.assumptions,
  }, null, 2));
}
