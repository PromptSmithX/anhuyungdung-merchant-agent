import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SHOTS_DIR = __dirname;
const HTML_FILE = path.join(SHOTS_DIR, 'compare.html');

async function run() {
  console.log('Launching Edge browser via Puppeteer...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1.5 });

  const fileUrl = `file:///${HTML_FILE.replace(/\\/g, '/')}`;
  console.log(`Loading ${fileUrl}...`);
  await page.goto(fileUrl, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 1000));

  // 1. Screenshot compare-all.png
  console.log('Capturing compare-all.png (full page)...');
  const allPath = path.join(SHOTS_DIR, 'compare-all.png');
  await page.screenshot({
    path: allPath,
    fullPage: true,
  });
  console.log(`Captured compare-all.png (${fs.statSync(allPath).size} bytes)`);

  // 2. Capture groups 1 to 4
  for (let g = 1; g <= 4; g++) {
    console.log(`Configuring view for compare-${g}.png...`);
    await page.evaluate((currentGroup) => {
      const cards = document.querySelectorAll('.card');
      cards.forEach((c) => {
        const grp = parseInt(c.getAttribute('data-group') || '1', 10);
        if (grp === currentGroup) {
          c.style.display = 'flex';
        } else {
          c.style.display = 'none';
        }
      });
      const badge = document.querySelector('.badge');
      if (badge) {
        badge.textContent = `Nhóm ${currentGroup} / 4: MoMo SVG Icons`;
      }
    }, g);

    await new Promise((r) => setTimeout(r, 400));

    const outPath = path.join(SHOTS_DIR, `compare-${g}.png`);
    await page.screenshot({
      path: outPath,
      fullPage: true,
    });
    console.log(`Captured compare-${g}.png (${fs.statSync(outPath).size} bytes)`);
  }

  // Restore all cards visible in compare.html for browser viewing
  await page.evaluate(() => {
    document.querySelectorAll('.card').forEach((c) => (c.style.display = 'flex'));
    const badge = document.querySelector('.badge');
    if (badge) badge.textContent = '58 / 50 Icons Đạt Chuẩn Ref';
  });

  await browser.close();
  console.log('All comparison shots generated successfully!');
}

run().catch((err) => {
  console.error('Error capturing shots:', err);
  process.exit(1);
});
