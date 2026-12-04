// node proto2/snap.mjs <trang-trong-proto2[?query]> <ten-anh> [w] [h]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const [pg, out, w = '1080', h = '1920'] = process.argv.slice(2);
const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } }); let err = 0;
page.on('console', (m) => { if (!/favicon|404/.test(m.text())) console.log('[page]', m.text()); });
page.on('pageerror', (e) => { err++; console.error('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')); });
await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${pg}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => { err++; console.error('timeout'); });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(ROOT, 'proto2', 'out', out), type: 'jpeg', quality: 92 }); console.log('ok', out);
await browser.close(); server.close(); process.exit(err ? 1 : 0);
