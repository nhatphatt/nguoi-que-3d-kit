// Dựng song song: node render_par.mjs ep14b.html 3   -> mỗi tiến trình một trình duyệt, các khung xen kẽ, bỏ qua khung đã có
// (xoá out/<tag>/frames trước nếu muốn dựng lại từ đầu). Xong thì ghép silent.mp4.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '..'), PAGE = process.argv[2], N = Number(process.argv[3] || 3), K = process.argv[4], TAG = PAGE.replace('.html', ''), OUT = path.join(ROOT, 'proto2', 'out', TAG), DIR = path.join(OUT, 'frames'), FPS = 30;
if (K === undefined) {
  fs.mkdirSync(DIR, { recursive: true });
  const codes = await Promise.all(Array.from({ length: N }, (_, k) => new Promise((r) => { const p = spawn(process.execPath, [import.meta.filename, PAGE, String(N), String(k)], { stdio: 'inherit' }); p.on('exit', r); })));
  const D = JSON.parse(fs.readFileSync(path.join(OUT, 'timeline.json'), 'utf8')).duration, n = Math.min(Math.round(D * FPS), Math.round(Number(process.env.END || 1e9) * FPS)), miss = [];
  for (let i = 0; i < n; i++) if (!fs.existsSync(path.join(DIR, `f${String(i).padStart(5, '0')}.jpg`))) miss.push(i);
  console.log('exit', codes.join(','), 'missing', miss.length);
  if (miss.length) process.exit(1);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(DIR, 'f%05d.jpg'), '-frames:v', String(n), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  console.log('ok silent', n);
} else {
  const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.gltf': 'model/gltf+json' };
  const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(res); }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const b = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${PAGE}`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 500000 }); await page.evaluate(() => document.fonts.ready);
  const n = Math.min(Math.round((await page.evaluate(() => window.DURATION)) * FPS), Math.round(Number(process.env.END || 1e9) * FPS));
  // mỗi tiến trình nhận từng khối 15 khung (đỡ phải đổi bối cảnh liên tục)
  for (let i = 0; i < n; i++) { if (Math.floor(i / 15) % N !== Number(K)) continue; const f = path.join(DIR, `f${String(i).padStart(5, '0')}.jpg`); if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue; await page.evaluate((t) => window.renderAt(t), i / FPS); await page.screenshot({ path: f + '.tmp', type: 'jpeg', quality: 93 }); fs.renameSync(f + '.tmp', f); if (i % 150 === 0) console.log('frame', i, '/', n); }
  await b.close(); server.close();
}
