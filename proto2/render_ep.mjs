// Chụp tập theo từng khung (tất định) rồi ghép bằng ffmpeg — chạy nhiều trang song song.
// node proto2/render_ep.mjs sheet ep1.html            -> out/<tag>/sheet_NN.jpg (2 khung mỗi cảnh)
// node proto2/render_ep.mjs at ep1.html 3.2 10.5 ...  -> out/<tag>/at_<t>.jpg
// node proto2/render_ep.mjs video ep1.html [N=3]      -> out/<tag>/frames/*.jpg + out/<tag>/silent.mp4
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.gltf': 'model/gltf+json' };
const FPS = 30, mode = process.argv[2] || 'sheet', PAGE = process.argv[3] || 'ep1.html', TAG = PAGE.replace('.html', '');
const OUT = path.join(ROOT, 'proto2', 'out', TAG);
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
let errors = 0;
async function open() {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', (m) => { if (!/PCFSoft|favicon|GPU stall/.test(m.text())) console.log('[page]', m.text()); });
  page.on('pageerror', (e) => { errors++; console.error('[pageerror]', e.message, (e.stack || '').split(String.fromCharCode(10)).slice(0, 4).join(' | ')); });
  await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${PAGE}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const shoot = async (page, t, file, q = 93) => { await page.evaluate((tt) => window.renderAt(tt), t); await page.screenshot({ path: file, type: 'jpeg', quality: q }); };
const first = await open();
const { CUTS, DURATION } = await first.evaluate(() => ({ CUTS: window.CUTS, DURATION: window.DURATION }));
if (mode === 'video') {
  const N = Number(process.argv[4] || 3), dir = process.env.EP_FRAMES || path.join(OUT, 'frames'), n = Math.round(DURATION * FPS);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const pages = [first]; for (let i = 1; i < N; i++) pages.push(await open());
  let next = 0, done = 0;
  await Promise.all(pages.map(async (page) => { for (;;) { const i = next++; if (i >= n) return; await shoot(page, i / FPS, path.join(dir, `f${String(i).padStart(5, '0')}.jpg`)); if (++done % 150 === 0) console.log('frame', done, '/', n); } }));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  console.log('ok silent', n, 'frames');
} else if (mode === 'range') {   // dựng lại một quãng giây [a, b) vào thư mục frames có sẵn rồi ghép lại
  const dir = process.env.EP_FRAMES || path.join(OUT, 'frames'), a = Math.floor(Number(process.argv[4]) * FPS), b = Math.min(Math.round(DURATION * FPS), Math.ceil(Number(process.argv[5]) * FPS));
  for (let i = a; i < b; i++) await shoot(first, i / FPS, path.join(dir, `f${String(i).padStart(5, '0')}.jpg`));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  console.log('ok range', a, b);
} else if (mode === 'cuts') {   // dựng lại riêng khung ngay sau mỗi chỗ cắt (tránh chồng hai cảnh) rồi ghép lại
  const dir = path.join(OUT, 'frames'), list = [...new Set(CUTS.filter((c) => c > 0).map((c) => Math.ceil(c * FPS - 1e-6)))];
  for (const i of list) await shoot(first, i / FPS, path.join(dir, `f${String(i).padStart(5, '0')}.jpg`));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  console.log('ok cuts', list.length);
} else if (mode === 'at') {
  for (const a of process.argv.slice(4)) { await shoot(first, Number(a), path.join(OUT, `at_${a}.jpg`), 88); console.log('at', a); }
} else {
  const dir = path.join(OUT, 'sheet'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const from = Number(process.argv[4] || 0), to = Number(process.argv[5] || 999), ts = [];
  CUTS.forEach((c, i) => { if (i < from || i > to) return; const e = i + 1 < CUTS.length ? CUTS[i + 1] : DURATION; ts.push(c + Math.min(0.2, (e - c) * 0.2), c + (e - c) * 0.85); });
  for (let i = 0; i < ts.length; i++) await shoot(first, ts[i], path.join(dir, `s${String(i).padStart(3, '0')}.jpg`), 85);
  for (const f of fs.readdirSync(OUT)) if (/^sheet_\d+\.jpg$/.test(f)) fs.rmSync(path.join(OUT, f));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(dir, 's%03d.jpg'), '-vf', 'scale=432:768,tile=6x2:padding=4', path.join(OUT, 'sheet_%02d.jpg')]);
  console.log('ok sheets; shots', from, '..', Math.min(to, CUTS.length - 1), 'times', ts.map((t) => t.toFixed(2)).join(' '));
}
await browser.close(); server.close();
if (errors) process.exit(1);
