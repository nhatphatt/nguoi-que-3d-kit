// Tìm vật thể tại một điểm màn hình: node proto2/pick_dbg.mjs ep3.html <t> <x 0..1> <y 0..1>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '..'), CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => { const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); }).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://127.0.0.1:${server.address().port}/proto2/${process.argv[2]}`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const r = await page.evaluate(([t, x, y]) => { window.renderAt(t); const { scene, camera, THREE } = window.__dbg, rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
  return rc.intersectObjects(scene.children, true).filter((h) => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }).slice(0, 4).map((h) => ({ d: +h.distance.toFixed(1), type: h.object.type, geo: h.object.geometry?.type, n: h.object.geometry?.attributes?.position?.count, mat: h.object.material?.type, col: h.object.material?.color?.getHexString?.(), p: h.point.toArray().map((v) => +v.toFixed(1)), inst: h.instanceId })); }, process.argv.slice(3).map(Number));
console.log(JSON.stringify(r, null, 0)); await browser.close(); server.close();
