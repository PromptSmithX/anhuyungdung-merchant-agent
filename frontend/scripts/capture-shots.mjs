import http from 'http';
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const distDir = path.join(frontendDir, 'dist');
const taskName = process.argv[2] || 'T1';
const shotsDir = path.join(frontendDir, 'docs', 'shots', taskName);

fs.mkdirSync(shotsDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  let filePath = path.join(distDir, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading file');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

const PORT = 4173;
server.listen(PORT, async () => {
  console.log(`Server listening on port ${PORT}`);

  try {
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 414, height: 896, deviceScaleFactor: 2 });

    const routes = [
      { name: 'home.png', path: '/' },
      { name: 'gallery.png', path: '/dev/gallery' },
      { name: 'chat.png', path: '/chat' },
      { name: 'insights.png', path: '/insights' },
    ];

    for (const route of routes) {
      console.log(`Capturing ${route.path}...`);
      await page.goto(`http://localhost:${PORT}${route.path}`, { waitUntil: 'networkidle0' });
      const outPath = path.join(shotsDir, route.name);
      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`Captured ${route.name} (${fs.statSync(outPath).size} bytes)`);
    }

    await browser.close();
    console.log('Screenshots captured successfully.');
  } catch (err) {
    console.error('Error taking screenshots:', err);
  } finally {
    server.close(() => {
      console.log('Server stopped.');
      process.exit(0);
    });
  }
});
