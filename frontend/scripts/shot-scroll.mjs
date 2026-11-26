// Chụp 1 route ở viewport 414x896 @2x sau khi cuộn vùng [data-scroll] tới N pt (khớp ảnh gốc iPhone cuộn).
//   node scripts/shot-scroll.mjs <path> <out.png> [--scroll 425] [--width 414] [--height 896] [--wait 800]
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const [route = '/', out = 'shot.png'] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] ?? '').startsWith('--'));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] ?? true : def;
};
const width = Number(opt('width', 414));
const height = Number(opt('height', 896));
const scale = Number(opt('scale', width > 600 ? 1 : 2));
const waitMs = Number(opt('wait', 800));
const scrollTo = Number(opt('scroll', 0));

const browsers = [
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = browsers.find((p) => fs.existsSync(p));
if (!executablePath) throw new Error('Không tìm thấy Edge/Chrome. Đặt CHROME_PATH.');

const server = await createServer({ root, logLevel: 'error', server: { port: 0, strictPort: false } });
await server.listen();
const port = server.httpServer.address().port;
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, waitMs));
  if (scrollTo > 0) {
    await page.evaluate((y) => {
      const el = document.querySelector('[data-scroll]');
      if (el) el.scrollTop = y;
    }, scrollTo);
    await new Promise((r) => setTimeout(r, 300));
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await page.screenshot({ path: out });
  console.log(`saved ${out}`);
} finally {
  await browser.close();
  await server.close();
}
