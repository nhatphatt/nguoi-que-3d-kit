// Chụp đoạn thử theo từng khung (tất định) rồi ghép bằng ffmpeg.
// node proto2/render_clip.mjs sheet        -> out/sheet.jpg (giữa mỗi shot + vài mốc)
// node proto2/render_clip.mjs video        -> out/frames/*.jpg + out/clip_silent.mp4
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'proto2', 'out');
const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const FPS = 30, mode = process.argv[2] || 'sheet', PAGE = process.argv[3] || 'clip.html', TAG = PAGE.replace('.html', '');

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let errors = 0;
page.on('console', (m) => { if (!/PCFSoft|favicon/.test(m.text())) console.log('[page]', m.text()); });
page.on('pageerror', (e) => { errors++; console.error('[pageerror]', e.message, (e.stack || '').split(String.fromCharCode(10)).slice(0, 5).join(' | ')); });
await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${PAGE}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
const { CUTS, DURATION } = await page.evaluate(() => ({ CUTS: window.CUTS, DURATION: window.DURATION }));

const dir = path.join(OUT, (mode === 'video' ? 'frames_' : 'sheet_') + TAG);
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const shoot = async (t, name) => {
  await page.evaluate((tt) => window.renderAt(tt), t);
  await page.screenshot({ path: path.join(dir, name), type: 'jpeg', quality: 93 });
};
if (mode === 'video') {
  const n = Math.round(DURATION * FPS);
  for (let i = 0; i < n; i++) { await shoot(i / FPS, `f${String(i).padStart(4, '0')}.jpg`); if (i % 60 === 0) console.log('frame', i, '/', n); }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(OUT, TAG + '_silent.mp4')]);
  console.log('ok silent', n, 'frames');
} else {
  const ts = [];
  CUTS.forEach((c, i) => { const e = i + 1 < CUTS.length ? CUTS[i + 1] : DURATION; ts.push(c + 0.05, c + (e - c) * 0.6); });
  ts.push(8.4, 9.2, 9.6, 9.95);
  ts.sort((a, b) => a - b);
  for (let i = 0; i < ts.length; i++) await shoot(ts[i], `s${String(i).padStart(2, '0')}.jpg`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(dir, 's%02d.jpg'), '-vf', 'scale=360:640,tile=6x4', '-frames:v', '1', path.join(OUT, 'sheet_' + TAG + '.jpg')]);
  console.log('ok sheet.jpg', ts.map((t) => t.toFixed(2)).join(' '));
}
await browser.close(); server.close();
if (errors) process.exit(1);
