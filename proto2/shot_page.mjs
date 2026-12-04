// Chụp nguyên một trang thử:  node proto2/shot_page.mjs turn_test.html out/turn_test.jpg
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
let errors = 0; page.on('pageerror', (e) => { errors++; console.error('[pageerror]', e.message, e.stack); }); page.on('console', (m) => console.log('[page]', m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${process.argv[2]}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 20000 }).catch(() => { errors++; console.error('not ready'); });
await page.screenshot({ path: path.join(ROOT, 'proto2', process.argv[3]), type: 'jpeg', quality: 90, fullPage: true });
await browser.close(); server.close(); console.log(errors ? 'LOI' : 'ok'); process.exit(errors ? 1 : 0);
