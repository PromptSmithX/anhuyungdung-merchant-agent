// Chụp ảnh 1 route hoặc 1 gallery ở viewport iPhone 414x896 @2x (cùng tỉ lệ với screenshot gốc 828px).
// Dùng:
//   node scripts/shot.mjs <path> <out.png> [--selector CSS] [--full] [--height 896] [--wait ms]
// Ví dụ:
//   node scripts/shot.mjs "/dev/gallery?only=patterns/TabBar&bare=1" docs/shots/x/tabbar.png --full
//   node scripts/shot.mjs / docs/shots/T4/home.png --full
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
const full = args.includes('--full');
const width = Number(opt('width', 414));
const height = Number(opt('height', 896));
const scale = Number(opt('scale', width > 600 ? 1 : 2));
const waitMs = Number(opt('wait', 800));
const selector = opt('selector', null);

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
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  if (selector) {
    const el = await page.$(selector);
    if (!el) throw new Error(`Không thấy selector ${selector}`);
    await el.screenshot({ path: out });
  } else {
    await page.screenshot({ path: out, fullPage: full });
  }
  console.log(`saved ${out}`);
} finally {
  await browser.close();
  await server.close();
}
