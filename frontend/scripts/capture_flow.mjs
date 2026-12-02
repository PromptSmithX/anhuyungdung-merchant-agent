import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browsers = [
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = browsers.find((p) => fs.existsSync(p));
if (!executablePath) throw new Error('Không tìm thấy Edge/Chrome.');

const server = await createServer({ root, logLevel: 'error', server: { port: 0, strictPort: false } });
await server.listen();
const port = server.httpServer.address().port;
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 414, height: 896, deviceScaleFactor: 2 });

  // 1. Mở màn đề xuất
  const shotsDir = path.join(root, '.shots/T7');
  fs.mkdirSync(shotsDir, { recursive: true });
  await page.goto(`http://localhost:${port}/recommendations/rec-vip-winback`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(shotsDir, 'recommendation_detail_draft.png') });
  console.log('Saved recommendation_detail_draft.png');

  // 2. Click nút Duyệt
  const approveButton = await page.$('button.flex-2');
  if (approveButton) {
    await approveButton.click();
    await new Promise((r) => setTimeout(r, 800));

    // 3. Click Xác nhận duyệt trong sheet
    const confirmButton = await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.find((b) => b.textContent && b.textContent.includes('Xác nhận duyệt'));
    });
    if (confirmButton && confirmButton.click) {
      await confirmButton.click();
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  // 4. Chụp màn đề xuất sau khi duyệt
  await page.screenshot({ path: path.join(shotsDir, 'recommendation_detail_approved.png') });
  console.log('Saved recommendation_detail_approved.png');

  // 5. Quay về trang chủ
  await page.goto(`http://localhost:${port}/?approved=1`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(shotsDir, 'home_after_approval.png') });
  console.log('Saved home_after_approval.png');

  // 6. Chụp các màn khác
  await page.goto(`http://localhost:${port}/campaigns/cmp-2026-10`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(shotsDir, 'campaign_detail.png') });
  console.log('Saved campaign_detail.png');

  await page.goto(`http://localhost:${port}/customers`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(shotsDir, 'customers.png') });
  console.log('Saved customers.png');

  await page.goto(`http://localhost:${port}/insights`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(shotsDir, 'insights.png') });
  console.log('Saved insights.png');

} finally {
  await browser.close();
  await server.close();
}
