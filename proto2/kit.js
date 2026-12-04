// Bộ đồ nghề dựng cảnh 3D chi tiết: vật liệu có phản chiếu, tường tấm + đinh tán, ống, màn hình có giao diện,
// hàng công tắc, đồng hồ, ghế, đồ lặt vặt. Mọi hàm nhận `p` (nhóm cha) trước.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const INK = '#17171c';
let seed = 20261127;
export const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const pick = (a) => a[Math.floor(rnd() * a.length)];

export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (!o.data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  return t;
}
// ---- vật liệu ----
export const paint = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...o });
export const metal = (color = '#9aa3b5', o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.85, ...o });
export const plastic = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0, ...o });
export const rubber = (color = '#1b1d24') => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
export const lit = (c, k = 1.6) => { const col = new THREE.Color(c).multiplyScalar(k); return new THREE.MeshBasicMaterial({ color: col }); };
export const screenMat = (map, k = 1.15, o = {}) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), ...o });
export const glass = (color = '#9fd4ff', opacity = 0.22) => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false });

// ---- hình cơ bản ----
export function mesh(p, geo, mat, x = 0, y = 0, z = 0, shadow = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) m.castShadow = m.receiveShadow = true; p.add(m); return m; }
export const box = (p, w, h, d, mat, x, y, z) => mesh(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
export const rbox = (p, w, h, d, mat, x, y, z, r = 0.03) => mesh(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z);
export const cyl = (p, r1, r2, h, mat, x, y, z, seg = 24) => mesh(p, new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
export const sph = (p, r, mat, x, y, z) => mesh(p, new THREE.SphereGeometry(r, 24, 16), mat, x, y, z);
export const torus = (p, R, r, mat, x, y, z) => mesh(p, new THREE.TorusGeometry(R, r, 14, 48), mat, x, y, z);
export const plane = (p, w, h, mat, x, y, z) => mesh(p, new THREE.PlaneGeometry(w, h), mat, x, y, z, false);
export const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// ---- chữ / nhãn ----
export const label = (text, w, h, o = {}) => canvasTex(w, h, (g) => {
  if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, w, h, o.radius || 0); g.fill(); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.bw || 8; g.strokeRect((o.bw || 8) / 2, (o.bw || 8) / 2, w - (o.bw || 8), h - (o.bw || 8)); }
  g.fillStyle = o.color || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = String(text).split('\n'), fs = o.size || Math.round(h * 0.55 / lines.length);
  g.font = o.font || `${o.weight || 800} ${fs}px "Segoe UI", sans-serif`;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.12 + (o.dy || 0)));
});
export function sign(p, text, w, h, x, y, z, o = {}) {
  const g = group(p, x, y, z);
  if (o.plate !== false) rbox(g, w + 0.04, h + 0.04, 0.02, o.frame || metal('#2a2f3b', { roughness: 0.5 }), 0, 0, -0.011, 0.008);
  plane(g, w, h, new THREE.MeshBasicMaterial({ map: label(text, Math.round(512 * Math.max(1, w / h)), Math.round(512 / Math.max(1, w / h) * (w / h >= 1 ? 1 : h / w)), o), color: o.dim || '#d8d8d8', transparent: !o.bg }), 0, 0, 0.001);
  return g;
}

// ---- tường tấm có khe + đinh tán ----
export function panelWall(p, { w, h, cols, rows, color = '#3a4658', gap = 0.035, depth = 0.06, rivetColor = '#aeb7c7', x = 0, y = 0, z = 0, vary = 0.05, skip }) {
  const g = group(p, x, y, z);
  box(g, w, h, 0.05, paint('#12161d'), 0, 0, -0.03);                        // nền khe tối
  const pw = w / cols, ph = h / rows, base = new THREE.Color(color), spots = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (skip && skip(i, j)) continue;
    const c = base.clone().offsetHSL(0, 0, (rnd() - 0.5) * vary * 2);
    const px = -w / 2 + pw * (i + 0.5), py = -h / 2 + ph * (j + 0.5);
    rbox(g, pw - gap, ph - gap, depth, paint(c, { roughness: 0.55, metalness: 0.25 }), px, py, depth / 2, 0.018);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => spots.push([px + sx * (pw / 2 - gap - 0.045), py + sy * (ph / 2 - gap - 0.045)]));
  }
  const riv = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 8, 6), metal(rivetColor, { roughness: 0.4 }), spots.length), m4 = new THREE.Matrix4();
  spots.forEach(([sx, sy], i) => riv.setMatrixAt(i, m4.makeTranslation(sx, sy, depth + 0.004))); g.add(riv);
  return g;
}

// ---- ống: đi qua các điểm, có mặt bích và đai kẹp ----
export function pipe(p, pts, r, mat, o = {}) {
  const g = group(p), V = pts.map((a) => new THREE.Vector3(...a));
  const curve = new THREE.CatmullRomCurve3(V, false, 'catmullrom', o.tension ?? 0.08);
  const len = curve.getLength();
  mesh(g, new THREE.TubeGeometry(curve, Math.max(8, Math.round(len * 14)), r, 14, false), mat);
  const fl = o.flangeMat || metal('#7d8798'), up = new THREE.Vector3(0, 1, 0);
  const ring = (t, rr, hh, m) => { const c = cyl(g, rr, rr, hh, m, 0, 0, 0, 20); c.position.copy(curve.getPointAt(t)); c.quaternion.setFromUnitVectors(up, curve.getTangentAt(t).normalize()); return c; };
  if (o.flanges !== false) { ring(0.001, r * 1.55, r * 0.7, fl); ring(0.999, r * 1.55, r * 0.7, fl); }
  for (let i = 1; i <= (o.clamps ?? Math.floor(len / 1.1)); i++) ring(i / ((o.clamps ?? Math.floor(len / 1.1)) + 1), r * 1.22, r * 0.5, fl);
  return g;
}
export function valveWheel(p, R, x, y, z, color = '#d62839') {
  const g = group(p, x, y, z), m = paint(color, { roughness: 0.4 });
  torus(g, R, R * 0.14, m, 0, 0, 0); cyl(g, R * 0.2, R * 0.2, R * 0.3, m, 0, 0, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const s = box(g, R * 2, R * 0.13, R * 0.1, m, 0, 0, 0); s.rotation.z = i * Math.PI / 3; }
  cyl(g, R * 0.1, R * 0.1, R * 0.9, metal(), 0, 0, -R * 0.45, 10).rotation.x = Math.PI / 2;
  return g;
}
export function cable(p, a, b, sag, r = 0.016, color = '#15171d') {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().lerp(B, 0.5); M.y -= sag;
  return mesh(p, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 20, r, 8, false), rubber(color));
}

// ---- giao diện màn hình ----
export function uiTex(kind, o = {}) {
  const acc = o.accent || '#39d5ff';
  return canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = o.bg || '#07101f'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 0, w, 40);
    g.fillStyle = acc; g.font = '700 22px Consolas, monospace'; g.textBaseline = 'middle'; g.fillText(o.title || kind.toUpperCase(), 14, 21);
    g.fillStyle = '#ffb21e'; g.fillText(o.right || '04:17', w - 86, 21);
    g.strokeStyle = 'rgba(120,190,255,.16)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h); g.stroke(); } for (let y = 40; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    if (kind === 'graph') { ['#39d5ff', '#7dffb0', '#ffb21e'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); let y = 150 + k * 60; for (let x = 0; x <= w; x += 16) { y += (rnd() - 0.5) * 34; y = Math.min(h - 20, Math.max(60, y)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); }
    else if (kind === 'bars') { for (let i = 0; i < 12; i++) { const v = 40 + rnd() * 250; g.fillStyle = v > 240 ? '#ff5468' : i % 3 ? acc : '#7dffb0'; g.fillRect(24 + i * 40, h - 20 - v, 26, v); } }
    else if (kind === 'list') { for (let i = 0; i < 9; i++) { g.fillStyle = i === 3 ? '#ff5468' : 'rgba(170,215,255,.75)'; g.fillRect(18, 60 + i * 34, 120 + rnd() * 220, 12); g.fillStyle = i % 2 ? '#7dffb0' : '#ffb21e'; g.fillRect(w - 96, 60 + i * 34, 70, 12); } }
    else if (kind === 'radar') { g.strokeStyle = acc; g.lineWidth = 3; for (let r = 40; r <= 160; r += 40) { g.beginPath(); g.arc(w / 2, 212, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(w / 2 - 170, 212); g.lineTo(w / 2 + 170, 212); g.moveTo(w / 2, 46); g.lineTo(w / 2, 378); g.stroke(); g.fillStyle = '#7dffb0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2 + (rnd() - 0.5) * 260, 212 + (rnd() - 0.5) * 240, 8, 0, 7); g.fill(); } }
    else if (kind === 'wave') { g.strokeStyle = '#7dffb0'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = 212 + Math.sin(x / 13) * 60 * Math.sin(x / 80) + (rnd() - 0.5) * 16; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    else if (kind === 'depth') { const gr = g.createLinearGradient(0, 40, 0, h); gr.addColorStop(0, '#1a6fb5'); gr.addColorStop(1, '#030a18'); g.fillStyle = gr; g.fillRect(0, 40, w, h); g.fillStyle = '#0b1626'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 20) g.lineTo(x, h - 40 - rnd() * 60 - (x > 300 ? 60 : 0)); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffd400'; g.beginPath(); g.ellipse(200, 250, 26, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#ffd400'; g.setLineDash([8, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(200, 60); g.lineTo(200, 240); g.stroke(); }
  });
}
export function monitor(p, tex, w, h, x, y, z, o = {}) {
  const g = group(p, x, y, z); g.rotation.set(o.rx || 0, o.ry || 0, 0);
  rbox(g, w + 0.07, h + 0.07, 0.07, plastic(o.body || '#1a1d26'), 0, 0, -0.036, 0.02);
  plane(g, w, h, screenMat(tex, o.k || 1.12), 0, 0, 0.001);
  sph(g, 0.008, lit('#39ff8a', 2.2), w / 2 - 0.02, -h / 2 - 0.018, 0.002).castShadow = false;
  if (o.stand) { cyl(g, 0.025, 0.03, o.stand, plastic('#1a1d26'), 0, -h / 2 - o.stand / 2, -0.05, 12); cyl(g, 0.13, 0.15, 0.02, plastic('#1a1d26'), 0, -h / 2 - o.stand, -0.05, 24); }
  return g;
}
// ---- bảng điều khiển ----
export function switchRow(p, n, x, y, z, dx = 0.09, o = {}) {
  const g = group(p, x, y, z); g.rotation.x = o.rx || 0;
  for (let i = 0; i < n; i++) {
    cyl(g, 0.02, 0.022, 0.012, metal('#b9c0cc'), i * dx, 0.006, 0, 12);
    const up = rnd() > 0.45, s = cyl(g, 0.008, 0.011, 0.055, metal('#dfe4ec', { roughness: 0.2 }), i * dx, 0.03, up ? -0.012 : 0.012, 8); s.rotation.x = up ? -0.45 : 0.45;
    sph(g, 0.011, lit(pick(['#39ff8a', '#39ff8a', '#ffb21e', '#ff4d5e', '#39d5ff']), up ? 2.0 : 0.25), i * dx, 0.008, -0.05).castShadow = false;
  }
  return g;
}
export function knob(p, r, x, y, z, color = '#20232c') { const g = group(p, x, y, z); cyl(g, r, r * 1.12, r * 0.9, plastic(color), 0, r * 0.45, 0, 20); box(g, r * 0.16, 0.004, r * 0.9, lit('#ffffff', 1), 0, r * 0.91, -r * 0.4).castShadow = false; g.rotation.y = rnd() * 5; return g; }
export function pushButton(p, r, x, y, z, color, on = true) { cyl(p, r * 1.25, r * 1.25, 0.012, metal('#8b93a3'), x, y + 0.006, z, 20); return cyl(p, r, r, 0.03, on ? lit(color, 1.7) : plastic(color), x, y + 0.02, z, 20); }
export function leverBig(p, x, y, z, color = '#d62839', tilt = -0.4) { const g = group(p, x, y, z); rbox(g, 0.1, 0.03, 0.2, metal('#565d6b'), 0, 0.015, 0, 0.01); const a = group(g, 0, 0.02, 0); a.rotation.x = tilt; cyl(a, 0.014, 0.014, 0.26, metal('#cfd5df', { roughness: 0.2 }), 0, 0.13, 0, 10); sph(a, 0.04, plastic(color), 0, 0.27, 0); return g; }
export function dialTex(text, o = {}) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = o.face || '#f5f1e4'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
    g.strokeStyle = '#2bb673'; g.lineWidth = 30; g.beginPath(); g.arc(256, 256, 200, Math.PI * 0.8, Math.PI * 1.7); g.stroke();
    g.strokeStyle = '#f2a007'; g.beginPath(); g.arc(256, 256, 200, Math.PI * 1.7, Math.PI * 2.02); g.stroke();
    g.strokeStyle = '#d62839'; g.beginPath(); g.arc(256, 256, 200, Math.PI * 2.02, Math.PI * 2.35); g.stroke();
    g.strokeStyle = INK; for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.8 + i * (Math.PI * 1.55 / 24), big = i % 4 === 0; g.lineWidth = big ? 9 : 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * (big ? 158 : 176), 256 + Math.sin(a) * (big ? 158 : 176)); g.lineTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218); g.stroke(); }
    g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 30px "Segoe UI"';
    for (let i = 0; i <= 6; i++) { const a = Math.PI * 0.8 + i * (Math.PI * 1.55 / 6); g.fillText(String(i), 256 + Math.cos(a) * 128, 266 + Math.sin(a) * 128); }
    g.font = '900 44px "Segoe UI"'; g.fillText(text, 256, 366); if (o.sub) { g.font = '800 28px "Segoe UI"'; g.fillText(o.sub, 256, 404); }
  });
}
export function gauge(p, r, tex, x, y, z, angle = 0) {
  const g = group(p, x, y, z);
  cyl(g, r * 1.14, r * 1.14, 0.09, metal('#b8893a', { roughness: 0.5 }), 0, 0, 0, 40).rotation.x = Math.PI / 2;
  cyl(g, r * 1.02, r * 1.02, 0.1, paint('#1c1f27'), 0, 0, 0, 40).rotation.x = Math.PI / 2;
  mesh(g, new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: tex, color: '#e2e2e2' }), 0, 0, 0.052, false);
  const n = group(g, 0, 0, 0.06); n.rotation.z = angle;
  mesh(n, new THREE.BoxGeometry(r * 0.07, r * 0.86, 0.006), new THREE.MeshBasicMaterial({ color: '#d62839' }), 0, r * 0.33, 0, false);
  mesh(n, new THREE.CircleGeometry(r * 0.11, 20), new THREE.MeshBasicMaterial({ color: INK }), 0, 0, 0.004, false);
  mesh(g, new THREE.CircleGeometry(r, 48), glass('#ffffff', 0.1), 0, 0, 0.075, false);
  for (let i = 0; i < 6; i++) sph(g, r * 0.05, metal('#7a5a22'), Math.cos(i * Math.PI / 3 + 0.5) * r * 1.08, Math.sin(i * Math.PI / 3 + 0.5) * r * 1.08, 0.05);
  g.userData.needle = n; return g;
}
// ---- cửa sổ tròn có vành bu lông ----
export function porthole(p, R, tex, x, y, z, frameColor = '#b8893a') {
  const g = group(p, x, y, z);
  mesh(g, new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tex }), 0, 0, 0.0, false);
  mesh(g, new THREE.CircleGeometry(R, 48), glass('#bfe6ff', 0.14), 0, 0, 0.03, false);
  torus(g, R + 0.05, 0.085, metal(frameColor, { roughness: 0.5 }), 0, 0, 0.03); torus(g, R + 0.17, 0.035, metal(frameColor, { roughness: 0.55 }), 0, 0, 0.0);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cyl(g, 0.03, 0.03, 0.05, metal('#6b4f1d'), Math.cos(a) * (R + 0.06), Math.sin(a) * (R + 0.06), 0.11, 6).rotation.x = Math.PI / 2; }
  return g;
}
// ---- đồ nội thất / lặt vặt ----
export function chair(p, x, z, ry = 0, color = '#2f3b57') {
  const g = group(p, x, 0, z); g.rotation.y = ry; const fab = paint(color, { roughness: 0.85 }), blk = plastic('#15171d');
  rbox(g, 0.56, 0.1, 0.52, fab, 0, 0.62, 0, 0.04); rbox(g, 0.54, 0.74, 0.1, fab, 0, 1.08, -0.26, 0.05); rbox(g, 0.34, 0.2, 0.09, fab, 0, 1.56, -0.27, 0.04);
  cyl(g, 0.035, 0.035, 0.42, metal(), 0, 0.36, 0, 12); for (let i = 0; i < 5; i++) { const l = box(g, 0.05, 0.04, 0.34, blk, 0, 0.1, 0); l.rotation.y = i * Math.PI * 2 / 5; l.translateZ(0.17); sph(g, 0.04, blk, Math.sin(i * Math.PI * 2 / 5) * 0.33, 0.04, Math.cos(i * Math.PI * 2 / 5) * 0.33); }
  [-1, 1].forEach((s) => { rbox(g, 0.06, 0.04, 0.34, blk, s * 0.31, 0.86, -0.02, 0.015); cyl(g, 0.015, 0.015, 0.22, metal(), s * 0.31, 0.74, -0.08, 8); });
  return g;
}
export function mug(p, x, y, z, color = '#e8eaf0') { const g = group(p, x, y, z); cyl(g, 0.045, 0.04, 0.1, plastic(color), 0, 0.05, 0, 20); cyl(g, 0.038, 0.038, 0.005, paint('#3b2415'), 0, 0.098, 0, 20); torus(g, 0.028, 0.008, plastic(color), 0.05, 0.05, 0); g.rotation.y = rnd() * 6; return g; }
export function keyboard(p, x, y, z, ry = 0) { const g = group(p, x, y, z); g.rotation.y = ry; rbox(g, 0.44, 0.022, 0.15, plastic('#20232c'), 0, 0.011, 0, 0.008);
  const k = new THREE.InstancedMesh(new THREE.BoxGeometry(0.024, 0.01, 0.024), plastic('#3a3f4c'), 56), m = new THREE.Matrix4(); for (let i = 0; i < 56; i++) k.setMatrixAt(i, m.makeTranslation(-0.195 + (i % 14) * 0.03, 0.026, -0.048 + Math.floor(i / 14) * 0.032)); g.add(k); return g; }
export function papers(p, x, y, z, ry = 0) { const g = group(p, x, y, z); g.rotation.y = ry; const t = canvasTex(128, 180, (c, w, h) => { c.fillStyle = '#fbfaf3'; c.fillRect(0, 0, w, h); c.fillStyle = '#6b7280'; for (let i = 0; i < 11; i++) c.fillRect(12, 16 + i * 14, 40 + rnd() * 64, 4); c.fillStyle = '#e11d48'; c.fillRect(12, 16, 50, 6); });
  for (let i = 0; i < 3; i++) { const s = mesh(g, new THREE.BoxGeometry(0.21, 0.003, 0.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), i * 0.012, 0.002 + i * 0.004, i * 0.008); s.rotation.y = (rnd() - 0.5) * 0.3; } return g; }
export function extinguisher(p, x, y, z) { const g = group(p, x, y, z); mesh(g, new THREE.CapsuleGeometry(0.075, 0.3, 6, 18), plastic('#d62839'), 0, 0.23, 0); cyl(g, 0.03, 0.04, 0.07, metal('#20232c'), 0, 0.49, 0, 12); box(g, 0.13, 0.018, 0.03, metal('#20232c'), 0.04, 0.53, 0); plane(g, 0.1, 0.1, new THREE.MeshBasicMaterial({ map: label('!', 64, 64, { bg: '#fff', color: '#d62839', size: 54 }), color: '#ccc' }), 0, 0.25, 0.079); box(g, 0.2, 0.05, 0.02, metal('#565d6b'), 0, 0.2, -0.08); return g; }
export function plant(p, x, y, z, s = 1) { const g = group(p, x, y, z); g.scale.setScalar(s); cyl(g, 0.09, 0.07, 0.14, paint('#c96f3b'), 0, 0.07, 0, 16); cyl(g, 0.085, 0.085, 0.01, paint('#3b2a1a'), 0, 0.141, 0, 16);
  for (let i = 0; i < 9; i++) { const l = mesh(g, new THREE.SphereGeometry(0.05, 8, 6), paint(pick(['#2f9e5b', '#3fbf6f', '#23804a']), { flatShading: true }), 0, 0.15, 0); l.scale.set(0.55, 3.2 + rnd() * 1.6, 0.18); l.rotation.set((rnd() - 0.5) * 1.3, rnd() * 6, (rnd() - 0.5) * 1.3); l.translateY(0.12); } return g; }
export function ceilingLight(p, w, d, x, y, z, color = '#fff6e0', k = 2.2) { const g = group(p, x, y, z); rbox(g, w + 0.08, 0.08, d + 0.08, metal('#3a4150', { roughness: 0.5 }), 0, 0, 0, 0.02); box(g, w, 0.02, d, lit(color, k), 0, -0.045, 0).castShadow = false; return g; }
export function vent(p, w, h, x, y, z) { const g = group(p, x, y, z); rbox(g, w, h, 0.04, metal('#565d6b', { roughness: 0.5 }), 0, 0, 0, 0.01); box(g, w - 0.06, h - 0.06, 0.02, paint('#0c0e13'), 0, 0, 0.012); const n = Math.floor((h - 0.06) / 0.045); for (let i = 0; i < n; i++) { const s = box(g, w - 0.07, 0.012, 0.04, metal('#7d8798', { roughness: 0.45 }), 0, -h / 2 + 0.05 + i * 0.045, 0.03); s.rotation.x = 0.5; } return g; }
export function hazardTex(w = 256, h = 64) { return canvasTex(w, h, (g) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, w, h); g.fillStyle = '#17171c'; for (let x = -h; x < w + h; x += 44) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 22, h); g.lineTo(x + 22 + h, 0); g.lineTo(x + h, 0); g.fill(); } }); }
export function stickyNote(p, text, x, y, z, rz = 0, color = '#ffe66d') { const m = plane(p, 0.16, 0.16, new THREE.MeshBasicMaterial({ map: label(text, 256, 256, { bg: color, color: INK, font: '700 44px "Ink Free", "Segoe Print", "Comic Sans MS"' }), color: '#cfcfcf' }), x, y, z); m.rotation.z = rz; return m; }
