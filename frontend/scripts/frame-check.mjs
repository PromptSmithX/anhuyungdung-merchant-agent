// Kiểm khung: chụp các route ở desktop, đo TabBar/sticky/toast so với mép khung, mở toast "Sắp ra mắt".
//   node scripts/frame-check.mjs [outDir]
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] ?? path.join(root, '.shots/W1');
fs.mkdirSync(outDir, { recursive: true });
const browsers = [
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = browsers.find((p) => fs.existsSync(p));
const routes = [
  ['home', '/'],
  ['chat', '/chat'],
  ['rec', '/recommendations/rec-vip-winback'],
  ['campaign', '/campaigns/cmp-2026-10'],
  ['insights', '/insights'],
  ['customers', '/customers'],
  ['assistant', '/assistant'],
];
const sizes = [
  [1440, 900],
  [1280, 720],
];

const server = await createServer({ root, logLevel: 'error', server: { port: 0 } });
await server.listen();
const port = server.httpServer.address().port;
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const rect = (el) => {
  const r = el.getBoundingClientRect();
  return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) };
};
try {
  const page = await browser.newPage();
  for (const [w, h] of sizes) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    for (const [name, route] of routes) {
      await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle0', timeout: 60000 });
      await new Promise((r) => setTimeout(r, name === 'assistant' ? 100 : 700));
      await page.screenshot({ path: path.join(outDir, `${name}_${w}.png`) });
      const m = await page.evaluate(() => {
        const frame = document.querySelector('main');
        const nav = document.querySelector('nav[aria-label="Thanh điều hướng"]');
        const foot = document.querySelector('main footer');
        const r = (el) => {
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return { l: Math.round(b.left), r: Math.round(b.right), b: Math.round(b.bottom) };
        };
        return { frame: r(frame), nav: r(nav), footer: r(foot) };
      });
      console.log(w, name, JSON.stringify(m));
    }
    // Toast trên Trang chủ
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    const clicked = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('main button')].find((b) => /Chuyển tiền|Thanh toán/i.test(b.textContent ?? ''));
      btn?.click();
      return !!btn;
    });
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(outDir, `home_toast_${w}.png`) });
    const t = await page.evaluate(() => {
      const el = document.querySelector('li[data-state="open"]');
      const frame = document.querySelector('main').getBoundingClientRect();
      const b = el?.getBoundingClientRect();
      return { clicked: !!el, text: el?.textContent, toast: b && { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top) }, frame: { l: Math.round(frame.left), r: Math.round(frame.right) } };
    });
    console.log(w, 'toast', clicked, JSON.stringify(t));
  }
} finally {
  await browser.close();
  await server.close();
}
