import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SHOTS_DIR = __dirname;
const COMPARE_HTML = path.join(SHOTS_DIR, 'compare.html');
const OVERLAY_HTML = path.join(SHOTS_DIR, 'overlay.html');

async function run() {
  console.log('Launching Edge browser via Puppeteer...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1.5 });

  // --- 1. CAPTURE COMPARE SHOTS ---
  const compUrl = `file:///${COMPARE_HTML.replace(/\\/g, '/')}`;
  console.log(`Loading ${compUrl}...`);
  await page.goto(compUrl, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 800));

  console.log('Capturing compare-all.png...');
  const allPath = path.join(SHOTS_DIR, 'compare-all.png');
  await page.screenshot({ path: allPath, fullPage: true });
  console.log(`Captured compare-all.png (${fs.statSync(allPath).size} bytes)`);

  for (let g = 1; g <= 4; g++) {
    await page.evaluate((currentGroup) => {
      document.querySelectorAll('.card').forEach((c) => {
        const grp = parseInt(c.getAttribute('data-group') || '1', 10);
        c.style.display = grp === currentGroup ? 'flex' : 'none';
      });
      const badge = document.querySelector('.badge');
      if (badge) badge.textContent = `Nhóm ${currentGroup} / 4: MoMo SVG Icons`;
    }, g);

    await new Promise((r) => setTimeout(r, 300));
    const outPath = path.join(SHOTS_DIR, `compare-${g}.png`);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log(`Captured compare-${g}.png (${fs.statSync(outPath).size} bytes)`);
  }

  // Restore cards in compare.html
  await page.evaluate(() => {
    document.querySelectorAll('.card').forEach((c) => (c.style.display = 'flex'));
    const badge = document.querySelector('.badge');
    if (badge) badge.textContent = '58 Icons Đối Chiếu Trực Tiếp';
  });

  // --- 2. CAPTURE OVERLAY SHOTS (50% OPACITY) ---
  const overlayUrl = `file:///${OVERLAY_HTML.replace(/\\/g, '/')}`;
  console.log(`Loading ${overlayUrl}...`);
  await page.goto(overlayUrl, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 800));

  console.log('Capturing overlay-all.png...');
  const ovAllPath = path.join(SHOTS_DIR, 'overlay-all.png');
  await page.screenshot({ path: ovAllPath, fullPage: true });
  console.log(`Captured overlay-all.png (${fs.statSync(ovAllPath).size} bytes)`);

  // Group overlays
  for (let g = 1; g <= 4; g++) {
    await page.evaluate((currentGroup) => {
      document.querySelectorAll('.overlay-card').forEach((c) => {
        const grp = parseInt(c.getAttribute('data-group') || '1', 10);
        c.style.display = grp === currentGroup ? 'flex' : 'none';
      });
    }, g);

    await new Promise((r) => setTimeout(r, 300));
    const groupName = g === 1 ? 'overlay-header-brand.png' : (g === 2 ? 'overlay-grid-tab.png' : (g === 3 ? 'overlay-checklist-nav.png' : 'overlay-rewards-subtab.png'));
    const outPath = path.join(SHOTS_DIR, groupName);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log(`Captured ${groupName} (${fs.statSync(outPath).size} bytes)`);
  }

  await browser.close();
  console.log('All compare and overlay shots generated successfully!');
}

run().catch((err) => {
  console.error('Error capturing shots:', err);
  process.exit(1);
});
