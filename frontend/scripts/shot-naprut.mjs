// Chụp các trạng thái màn /nap-rut: node scripts/shot-naprut.mjs <outDir> [--width 414] [--height 896]
// Xuất: naprut.png (không bàn phím), naprut_keypad.png (focus ô tiền), naprut_rut.png (tab Rút), naprut_confirm.png
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const outDir = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] ?? '').startsWith('--')) ?? path.join(root, '.shots/W2');
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const width = Number(opt('width', 414));
const height = Number(opt('height', 896));
const scale = Number(opt('scale', width > 600 ? 1 : 2));
const prefix = opt('prefix', 'naprut');

const browsers = [
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = browsers.find((p) => fs.existsSync(p));
if (!executablePath) throw new Error('Không tìm thấy Edge/Chrome. Đặt CHROME_PATH.');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const server = await createServer({ root, logLevel: 'error', server: { port: 0, strictPort: false } });
await server.listen();
const port = server.httpServer.address().port;
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.goto(`http://localhost:${port}/nap-rut`, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(600);
  const shot = async (name) => {
    await page.screenshot({ path: path.join(outDir, `${prefix}${name}.png`) });
    console.log('saved', name);
  };
  await shot('');
  await page.focus('input');
  await sleep(300);
  await shot('_keypad');
  await page.evaluate(() => document.activeElement?.blur());
  await page.click('[role=tab][data-state=inactive]');
  await sleep(400);
  await shot('_rut');
  // Luồng nạp: quay lại tab Nạp, nhập 100.000, mở sheet xác nhận
  const tabs = await page.$$('[role=tab]');
  await tabs[0].click();
  await sleep(200);
  await page.focus('input');
  await page.keyboard.type('100000');
  await sleep(200);
  await page.evaluate(() => document.activeElement?.blur());
  await sleep(200);
  await shot('_filled');
  const btns = await page.$$('button');
  for (const b of btns) {
    const t = await b.evaluate((e) => e.textContent?.trim());
    if (t === 'Nạp tiền') await b.click();
  }
  await sleep(500);
  await shot('_confirm');
} finally {
  await browser.close();
  await server.close();
}
