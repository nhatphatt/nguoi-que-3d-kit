// Đoạn thử 10 giây: cảnh 3D (Three.js + bloom) + nhân vật 2D viền đậm, dựng theo dòng thời gian tất định.
// window.renderAt(t) vẽ đúng khung ở giây t -> render.mjs chụp từng khung.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920, INK = '#16161d';
export const DURATION = 10;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);
const SETS = { ext: new THREE.Group(), cabin: new THREE.Group(), control: new THREE.Group() };
Object.values(SETS).forEach((g) => scene.add(g));

// ---------- tiện ích ----------
let seed = 20261127;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeBack = (k) => { k = clamp01(k); const c = 2.2; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const ramp = (t, a, b) => clamp01((t - a) / (b - a));

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const lit = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });
const glow = (map, k = 1.2, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, color: new THREE.Color(k, k, k), ...o });
function add(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (shadow) m.castShadow = m.receiveShadow = true;
  parent.add(m); return m;
}
const box = (p, w, h, d, mat, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const label = (text, w, h, o = {}) => canvasTex(w, h, (g) => {
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = o.color || '#fff'; g.font = o.font || `800 ${Math.round(h * 0.55)}px "Segoe UI", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + (o.dy || 0));
});

// ---------- nhân vật 2D ----------
function drawChar(g, w, h, o) {
  const cx = w / 2;
  g.lineCap = g.lineJoin = 'round';
  const limb = (pts, lw = 15) => {
    g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    g.stroke();
  };
  const headY = 250, headR = 150, bodyTop = 400, bodyH = o.seated ? 250 : 330, bodyW = 200;
  if (!o.seated) {
    limb([[cx - 45, bodyTop + bodyH - 20], [cx - 60, 860], [cx - 52, 985], [cx - 62, 995], [cx - 85, 1000]]);
    limb([[cx + 45, bodyTop + bodyH - 20], [cx + 70, 850], [cx + 58, 985], [cx + 66, 995], [cx + 88, 1000]]);
  }
  (o.arms || []).forEach((a) => limb(a.map(([x, y]) => [cx + x, bodyTop + y])));
  g.beginPath(); g.roundRect(cx - bodyW / 2, bodyTop, bodyW, bodyH, 95);
  g.fillStyle = o.shirt; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  g.save(); g.clip();
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(cx + 30, bodyTop, bodyW, bodyH);
  if (o.stripe) { g.fillStyle = o.stripe; g.fillRect(cx - bodyW, bodyTop + 150, bodyW * 2, 26); }
  g.restore();
  if (o.tie) {
    g.fillStyle = '#eef1f7'; g.beginPath(); g.moveTo(cx - 34, bodyTop + 6); g.lineTo(cx, bodyTop + 70); g.lineTo(cx + 34, bodyTop + 6); g.fill();
    g.fillStyle = o.tie; g.beginPath(); g.moveTo(cx - 12, bodyTop + 16); g.lineTo(cx + 12, bodyTop + 16); g.lineTo(cx + 16, bodyTop + 150); g.lineTo(cx, bodyTop + 175); g.lineTo(cx - 16, bodyTop + 150); g.fill();
    g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  }
  if (o.badge) { g.fillStyle = '#ffd24a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(cx + 52, bodyTop + 80, 20, 0, 7); g.fill(); g.stroke(); }
  if (o.tag) {
    g.save(); g.translate(cx + 8, bodyTop + 92); g.rotate(-0.07);
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-78, -24, 156, 48, 6); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = '900 28px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.tag, 0, 2);
    g.restore();
  }
  g.beginPath(); g.arc(cx, headY, headR, 0, 7); g.fillStyle = '#fdfdfb'; g.fill();
  g.save(); g.clip();
  g.fillStyle = 'rgba(40,50,120,.11)'; g.beginPath(); g.arc(cx + 80, headY + 46, headR, 0, 7); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.ellipse(cx - 8, headY - 122, 172, 76, -0.08, 0, 7); g.fill();
  if (o.tuft) { g.beginPath(); g.ellipse(cx + 60, headY - 92, 70, 44, 0.5, 0, 7); g.fill(); }
  g.restore();
  g.lineWidth = 13; g.strokeStyle = INK; g.beginPath(); g.arc(cx, headY, headR, 0, 7); g.stroke();
  if (o.headset) {
    g.lineWidth = 16; g.strokeStyle = '#2a2d3a'; g.beginPath(); g.arc(cx, headY, headR + 14, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.fillStyle = '#2a2d3a';
    [-1, 1].forEach((s) => { g.beginPath(); g.roundRect(cx + s * (headR + 2) - 22, headY - 50, 44, 100, 18); g.fill(); });
    g.lineWidth = 8; g.beginPath(); g.moveTo(cx - headR - 4, headY + 40); g.quadraticCurveTo(cx - headR, headY + 120, cx - 70, headY + 112); g.stroke();
    g.beginPath(); g.arc(cx - 66, headY + 112, 11, 0, 7); g.fill();
  }
  const ex = 52, ey = headY - 5, look = o.look || 0, lookY = o.lookY || 0;
  [-1, 1].forEach((s) => {
    const x = cx + s * ex + look;
    if (o.eyes === 'wide') {
      g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 35, 0, 7); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(x + look * 0.3, ey + lookY, 13, 0, 7); g.fill();
    } else if (o.eyes === 'happy') {
      g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(x, ey + 12, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    } else {
      g.fillStyle = INK; g.beginPath(); g.ellipse(x, ey + lookY, 15, 17, 0, 0, 7); g.fill();
      if (o.eyes === 'lid') { g.fillStyle = '#e6e6ec'; g.fillRect(x - 34, ey - 34, 68, 30); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 32, ey - 5); g.lineTo(x + 32, ey - 5); g.stroke(); }
    }
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath();
    const by = ey - (o.eyes === 'wide' ? 60 : 44) - (o.browUp || 0);
    g.moveTo(x - 30, by - (o.brow || 0) * s); g.lineTo(x + 30, by + (o.brow || 0) * s); g.stroke();
  });
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath();
  const mx = cx + look, my = headY + 70;
  if (o.mouth === 'open') { g.fillStyle = '#5a1620'; g.ellipse(mx, my, 24, 30, 0, 0, 7); g.fill(); g.stroke(); }
  else if (o.mouth === 'smirk') { g.moveTo(mx - 26, my - 2); g.quadraticCurveTo(mx + 12, my + 16, mx + 42, my - 18); g.stroke(); }
  else if (o.mouth === 'grin') {
    g.fillStyle = '#fff'; g.moveTo(mx - 46, my - 12); g.quadraticCurveTo(mx, my + 52, mx + 46, my - 12); g.closePath(); g.fill(); g.stroke();
  } else if (o.mouth === 'o') { g.fillStyle = '#5a1620'; g.arc(mx, my + 4, 13, 0, 7); g.fill(); g.stroke(); }
  else { g.moveTo(mx - 22, my); g.lineTo(mx + 22, my); g.stroke(); }
  if (o.sweat) { g.fillStyle = '#7fd4ff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 118, headY - 70); g.quadraticCurveTo(cx - 146, headY - 22, cx - 118, headY - 14); g.quadraticCurveTo(cx - 92, headY - 22, cx - 118, headY - 70); g.fill(); g.stroke(); }
}

const CHARS = [];
function makeChar(parent, base, exprs, x, z, height) {
  const tex = {};
  for (const [k, o] of Object.entries({ idle: {}, ...exprs })) tex[k] = canvasTex(640, 1024, (g, w, h) => drawChar(g, w, h, { ...base, ...o }));
  const mat = new THREE.MeshBasicMaterial({ map: tex.idle, transparent: true, alphaTest: 0.5, color: '#f3f3f5' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(height * 640 / 1024, height), mat);
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex.idle, alphaTest: 0.5 });
  m.castShadow = true;
  // ngồi: đáy thân (y=650/1024 của ảnh) nằm ở mặt ghế 0.75
  const baseY = base.seated ? 0.75 - height * (1024 - 650) / 1024 + height / 2 : height / 2 - 0.02;
  m.position.set(x, baseY, z); parent.add(m);
  const c = { m, tex, baseY, phase: CHARS.length * 1.7, expr: 'idle', pop: -9,
    set(e) { this.expr = e; } };
  CHARS.push(c); return c;
}

// =====================================================================
// BỐI CẢNH 1 — ngoài tàu lặn, đáy biển
// =====================================================================
const E = SETS.ext;
E.add(new THREE.HemisphereLight('#7fb4ff', '#0a1830', 1.5));
const moon = new THREE.DirectionalLight('#a8d0ff', 2.2); moon.position.set(-3, 10, 4); E.add(moon);
const sub = new THREE.Group(); E.add(sub);
const hull = add(sub, new THREE.CapsuleGeometry(0.9, 2.6, 12, 32), std('#f2b705', { roughness: 0.45 })); hull.rotation.z = Math.PI / 2;
const band = add(sub, new THREE.CylinderGeometry(0.915, 0.915, 0.28, 40), std('#20232e', { roughness: 0.5 }), -0.55); band.rotation.z = Math.PI / 2;
const band2 = add(sub, new THREE.CylinderGeometry(0.915, 0.915, 0.12, 40), std('#e8eaf0'), 1.0); band2.rotation.z = Math.PI / 2;
add(sub, new THREE.CylinderGeometry(0.42, 0.5, 0.75, 28), std('#f2b705', { roughness: 0.45 }), 0.15, 1.1, 0);
add(sub, new THREE.CylinderGeometry(0.46, 0.46, 0.1, 28), std('#20232e'), 0.15, 1.5, 0);
add(sub, new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), std('#20232e'), 0.3, 1.9, 0);
add(sub, new THREE.SphereGeometry(0.07, 12, 12), lit(2.4, 0.3, 0.2), 0.3, 2.32, 0, false);
// vây + chân vịt
box(sub, 0.7, 0.9, 0.08, std('#d99a00'), -2.0, 0.7, 0); box(sub, 0.7, 0.08, 1.9, std('#d99a00'), -2.0, 0, 0);
const prop = new THREE.Group(); prop.position.set(-2.35, 0, 0); sub.add(prop);
add(prop, new THREE.CylinderGeometry(0.14, 0.2, 0.3, 16), std('#20232e')).rotation.z = Math.PI / 2;
for (let i = 0; i < 3; i++) { const b = box(prop, 0.05, 1.1, 0.26, std('#8b93a7', { metalness: 0.6, roughness: 0.3 }), -0.1, 0, 0); b.rotation.x = i * Math.PI / 3; }
// cửa sổ tròn có mặt nhân vật
const NEW_GUY = { shirt: '#ff8a1f', stripe: '#ffe14a', hair: '#7a4a21', tuft: true, tag: 'LÍNH MỚI', seated: true,
  arms: [[[-80, 60], [-150, 140], [-120, 215]], [[80, 60], [150, 140], [120, 215]]] };
const faceTex = (o) => canvasTex(512, 512, (g) => { g.fillStyle = '#35507a'; g.fillRect(0, 0, 512, 512); g.translate(256 - 320, 256 - 262); drawChar(g, 640, 1024, { ...NEW_GUY, arms: [], ...o }); });
const portFace = { calm: faceTex({ eyes: 'happy', mouth: 'smirk' }), scared: faceTex({ eyes: 'wide', mouth: 'o', sweat: true }) };
const portMat = new THREE.MeshBasicMaterial({ map: portFace.calm, color: '#d9d9d9' });
add(sub, new THREE.CircleGeometry(0.4, 40), portMat, 0.75, 0.12, 0.905, false);
add(sub, new THREE.TorusGeometry(0.42, 0.07, 14, 40), std('#20232e', { metalness: 0.5, roughness: 0.35 }), 0.75, 0.12, 0.9);
add(sub, new THREE.TorusGeometry(0.2, 0.04, 12, 32), std('#20232e'), -0.9, 0.2, 0.86);
add(sub, new THREE.CircleGeometry(0.18, 24), lit(0.5, 1.3, 1.6), -0.9, 0.2, 0.862, false);
const subGlow = new THREE.PointLight('#ffd9a0', 3, 6); subGlow.position.set(0.8, 0.3, 2.2); sub.add(subGlow);
// đèn pha + luồng sáng
const lampHead = add(sub, new THREE.CylinderGeometry(0.2, 0.26, 0.3, 24), std('#20232e'), 2.05, -0.45, 0.45); lampHead.rotation.z = Math.PI / 2;
const lampLens = add(sub, new THREE.CircleGeometry(0.19, 24), lit(3, 2.8, 2.2), 2.21, -0.45, 0.45, false); lampLens.rotation.y = Math.PI / 2;
const beamMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const beam = new THREE.Group(); beam.position.set(2.2, -0.45, 0.45); sub.add(beam);
[[2.6, 0.07], [1.4, 0.07]].forEach(([r, op]) => { const m = beamMat.clone(); m.opacity = op; const c = add(beam, new THREE.ConeGeometry(r, 14, 40, 1, true), m, 7, 0, 0, false); c.rotation.z = Math.PI / 2; });
const beamLight = new THREE.SpotLight('#fff0c0', 0, 40, 0.3, 0.5, 1); beamLight.position.set(2.2, -0.45, 0.45); beamLight.target.position.set(12, -2.2, 0.45); sub.add(beamLight, beamLight.target);
// đáy biển
const sand = add(E, new THREE.PlaneGeometry(120, 120), std('#3a6c9c', { roughness: 1 }), 0, -9, 0); sand.rotation.x = -Math.PI / 2;
for (let i = 0; i < 46; i++) {
  const s = 0.4 + rnd() * 1.6;
  const r = add(E, new THREE.IcosahedronGeometry(s, 0), std(['#2c4f74', '#3f6f9c', '#1f3a58'][i % 3], { flatShading: true, roughness: 1 }), (rnd() - 0.5) * 44, -9 + s * 0.25, (rnd() - 0.6) * 40);
  r.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
}
for (let i = 0; i < 18; i++) { // rong biển
  const hgt = 1.2 + rnd() * 2.4;
  add(E, new THREE.ConeGeometry(0.16, hgt, 6), std(['#1f7a5a', '#2a9d6f', '#c2417a'][i % 3], { flatShading: true }), (rnd() - 0.5) * 30, -9 + hgt / 2, (rnd() - 0.6) * 26);
}
// tuyết biển
const SNOW_N = 1800, snowBase = new Float32Array(SNOW_N * 3), snowSpd = new Float32Array(SNOW_N);
for (let i = 0; i < SNOW_N; i++) { snowBase[i * 3] = (rnd() - 0.5) * 44; snowBase[i * 3 + 1] = (rnd() - 0.5) * 36; snowBase[i * 3 + 2] = (rnd() - 0.5) * 40; snowSpd[i] = 0.8 + rnd() * 1.4; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowBase.slice(), 3));
const snowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
E.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: snowTex, size: 0.14, transparent: true, opacity: 0.75, depthWrite: false, color: '#bfe3ff' })));
// những đôi mắt trong bóng tối
const EYES = [];
const eyeMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.3, 0.7), toneMapped: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
for (let i = 0; i < 46; i++) {
  const g = new THREE.Group(), r = 0.1 + rnd() * 0.26, mat = eyeMat();
  [-1, 1].forEach((s) => {
    const e = add(g, new THREE.CircleGeometry(r, 20), mat, s * r * 1.5, 0, 0, false); e.scale.y = 0.62;
    const p = add(g, new THREE.CircleGeometry(r * 0.2, 10), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, fog: false, depthWrite: false }), s * r * 1.5, 0, 0.01, false); p.scale.y = 2.4;
    p.userData.pupil = true;
  });
  g.position.set(-11 + rnd() * 22, -6 + rnd() * 14, -4 - rnd() * 12);
  if (Math.abs(g.position.x) < 3.2 && Math.abs(g.position.y) < 2.4) g.position.y += 4.5; // không đè lên tàu
  E.add(g); EYES.push({ g, mat, delay: rnd() });
}

// =====================================================================
// BỐI CẢNH 2 — khoang lái tàu lặn
// =====================================================================
const C = SETS.cabin;
C.add(new THREE.HemisphereLight('#bcd3ff', '#141a2c', 0.75));
const cabKey = new THREE.SpotLight('#ffe7c4', 22, 14, 0.9, 0.7, 1.3); cabKey.position.set(1.2, 4, 4); cabKey.target.position.set(0, 1.2, 0); cabKey.castShadow = true; cabKey.shadow.mapSize.set(2048, 2048); cabKey.shadow.bias = -0.0005; C.add(cabKey, cabKey.target);
const cabRim = new THREE.PointLight('#2ee6ff', 3, 6); cabRim.position.set(-1.6, 2.6, -0.6); C.add(cabRim);
const wallTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2c4a5e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b3243'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#6f93a8'; [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
});
wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(4, 3);
box(C, 8, 6, 0.3, std('#ffffff', { map: wallTex, roughness: 0.6 }), 0, 3, -1.75);
const cabFloor = add(C, new THREE.PlaneGeometry(8, 8), std('#1d2733', { roughness: 0.5 }), 0, 0, 1); cabFloor.rotation.x = -Math.PI / 2;
box(C, 8, 0.5, 0.5, std('#e2572b'), 0, 3.9, -1.5);
// ống + van
[[-1.75, '#8b93a7'], [-1.5, '#c9a227']].forEach(([x, c]) => add(C, new THREE.CylinderGeometry(0.07, 0.07, 6, 12), std(c, { metalness: 0.5, roughness: 0.35 }), x, 3, -1.5));
const valve = add(C, new THREE.TorusGeometry(0.2, 0.045, 10, 24), std('#d62839'), -1.62, 1.6, -1.35);
// cửa sổ tròn
const seaTex = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 90, 10, 128, 128, 150); r.addColorStop(0, '#12406b'); r.addColorStop(1, '#030914'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(200,230,255,.7)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * 256, rnd() * 256, 3, 3); });
add(C, new THREE.CircleGeometry(0.52, 40), new THREE.MeshBasicMaterial({ map: seaTex }), 0.95, 2.55, -1.58, false);
add(C, new THREE.TorusGeometry(0.55, 0.09, 14, 40), std('#c9a227', { metalness: 0.6, roughness: 0.3 }), 0.95, 2.55, -1.56);
for (let i = 0; i < 8; i++) add(C, new THREE.SphereGeometry(0.035, 8, 8), std('#3a2f10'), 0.95 + Math.cos(i * Math.PI / 4) * 0.55, 2.55 + Math.sin(i * Math.PI / 4) * 0.55, -1.47);
// đồng hồ độ sâu
const GAUGE = new THREE.Vector3(-0.72, 2.6, -1.55);
const dialTex = canvasTex(512, 512, (g) => {
  g.fillStyle = '#f5f1e4'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#d62839'; g.lineWidth = 34; g.beginPath(); g.arc(256, 256, 196, -0.15, 1.15); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 9;
  for (let i = 0; i <= 12; i++) { const a = Math.PI * 0.8 + i * (Math.PI * 1.55 / 12); g.beginPath(); g.moveTo(256 + Math.cos(a) * 170, 256 + Math.sin(a) * 170); g.lineTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); g.stroke(); }
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 46px "Segoe UI"'; g.fillText('ĐỘ SÂU', 256, 372); g.font = '800 34px "Segoe UI"'; g.fillText('×1000 m', 256, 414);
});
add(C, new THREE.CylinderGeometry(0.5, 0.5, 0.12, 40), std('#20232e', { metalness: 0.4 }), GAUGE.x, GAUGE.y, GAUGE.z).rotation.x = Math.PI / 2;
add(C, new THREE.CircleGeometry(0.44, 40), new THREE.MeshBasicMaterial({ map: dialTex, color: '#dcdcdc' }), GAUGE.x, GAUGE.y, GAUGE.z + 0.065, false);
const needle = new THREE.Group(); needle.position.set(GAUGE.x, GAUGE.y, GAUGE.z + 0.08); C.add(needle);
add(needle, new THREE.BoxGeometry(0.035, 0.36, 0.01), new THREE.MeshBasicMaterial({ color: '#d62839' }), 0, 0.15, 0, false);
add(needle, new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: INK }), 0, 0, 0.01, false);
// bàn lái
box(C, 3.4, 0.95, 0.9, std('#2a3340'), 0, 0.475, 0.75);
box(C, 3.5, 0.08, 1.0, std('#e9edf2', { roughness: 0.4 }), 0, 0.99, 0.75);
[['#3ddc97', -1.1], ['#ffd23f', -0.8], ['#4cc9f0', -0.5]].forEach(([c, x]) => { const col = new THREE.Color(c).multiplyScalar(1.5); add(C, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20), lit(col.r, col.g, col.b), x, 1.06, 0.85, false); });
const lever = add(C, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10), std('#8b93a7', { metalness: 0.6 }), -0.95, 1.22, 0.5); lever.rotation.z = -0.35;
add(C, new THREE.SphereGeometry(0.075, 16, 16), std('#d62839'), -0.877, 1.42, 0.5);
// hộp công tắc ĐÈN
const SW = new THREE.Vector3(0.82, 1.03, 0.82);
box(C, 0.72, 0.16, 0.5, std('#20232e'), SW.x, SW.y + 0.08, SW.z);
const swLabel = add(C, new THREE.PlaneGeometry(0.5, 0.15), new THREE.MeshBasicMaterial({ map: label('ĐÈN', 256, 80, { bg: '#ffd400', color: INK, font: '900 60px "Segoe UI"', dy: 4 }), color: '#cfcfcf' }), SW.x, SW.y + 0.162, SW.z + 0.15, false); swLabel.rotation.x = -Math.PI / 2;
const swBtnMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.08, 0.08), toneMapped: false });
const swBtn = add(C, new THREE.CylinderGeometry(0.11, 0.11, 0.1, 32), swBtnMat, SW.x, SW.y + 0.21, SW.z - 0.08, false);
add(C, new THREE.TorusGeometry(0.125, 0.02, 10, 32), std('#8b93a7', { metalness: 0.6 }), SW.x, SW.y + 0.17, SW.z - 0.08).rotation.x = Math.PI / 2;
const swLight = new THREE.PointLight('#ffe680', 0, 3); swLight.position.set(SW.x, SW.y + 0.45, SW.z); C.add(swLight);
// cánh tay bấm nút (nét đen như tay nhân vật)
const armMat = new THREE.MeshBasicMaterial({ color: INK });
const arm = add(C, new THREE.CylinderGeometry(0.03, 0.03, 1, 10), armMat, 0, 0, 0, false);
const hand = add(C, new THREE.SphereGeometry(0.05, 14, 14), armMat, 0, 0, 0, false);
const SHOULDER = new THREE.Vector3(0.28, 1.25, 0.06);
function poseArm(tip) {
  const d = tip.clone().sub(SHOULDER), len = d.length();
  arm.position.copy(SHOULDER).addScaledVector(d, 0.5); arm.scale.set(1, len, 1);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); hand.position.copy(tip);
}
const guy = makeChar(C, NEW_GUY, {
  scared: { eyes: 'wide', mouth: 'o', sweat: true, lookY: -8, browUp: 6 },
  smirk: { eyes: 'lid', mouth: 'smirk', brow: -7, look: 8 },
  grin: { eyes: 'happy', mouth: 'grin' },
  press: { eyes: 'lid', mouth: 'smirk', brow: -7, look: 22, arms: [[[-80, 60], [-150, 140], [-120, 215]]] },
}, 0, 0, 2.4);

// =====================================================================
// BỐI CẢNH 3 — phòng điều khiển tàu mẹ
// =====================================================================
const R = SETS.control;
R.add(new THREE.HemisphereLight('#b9c4ff', '#1a1838', 0.55));
const key = new THREE.SpotLight('#ffffff', 26, 22, 0.7, 0.6, 1.4); key.position.set(1.5, 6, 4.5); key.target.position.set(0, 1, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; R.add(key, key.target);
const redRim = new THREE.PointLight('#ff4d5e', 0, 9); redRim.position.set(0, 3.2, -2.6); R.add(redRim);
const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3d3f9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#8f92e8', '#262866', '#c9cbff'][i % 3]; g.fillRect(rnd() * w, rnd() * h, 3, 3); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 5);
const rFloor = add(R, new THREE.PlaneGeometry(16, 20), std('#ffffff', { map: floorTex, roughness: 0.55 }), 0, 0, 2); rFloor.rotation.x = -Math.PI / 2;
box(R, 16, 7, 0.3, std('#232a52'), 0, 3.5, -4.2);
box(R, 0.3, 7, 16, std('#1c2146'), -4.6, 3.5, 0); box(R, 0.3, 7, 16, std('#1c2146'), 4.6, 3.5, 0);
const ceilTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3f3690'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8f86e6'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); });
ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping; ceilTex.repeat.set(8, 8);
const ceil = add(R, new THREE.PlaneGeometry(16, 20), new THREE.MeshBasicMaterial({ map: ceilTex }), 0, 6.2, 2, false); ceil.rotation.x = Math.PI / 2;
box(R, 9.4, 0.5, 0.5, std('#0f1226'), 0, 5.6, -3.9);
add(R, new THREE.BoxGeometry(9.4, 0.07, 0.1), lit(0.4, 1.9, 2.3), 0, 5.3, -3.62, false);
const clockTex = canvasTex(1024, 96, (g, w, h) => { g.fillStyle = '#07080f'; g.fillRect(0, 0, w, h); g.font = '700 50px Consolas, monospace'; g.fillStyle = '#ffb21e'; g.textBaseline = 'middle'; g.fillText('SÂU 3812m', 24, h / 2 + 3); g.fillText('04:17:38', 400, h / 2 + 3); g.fillText('382 atm', 760, h / 2 + 3); });
add(R, new THREE.PlaneGeometry(3.5, 0.33), glow(clockTex, 1.25), 0, 4.95, -3.98, false);
const screenTex = canvasTex(1536, 1024, (g, w, h) => {
  g.fillStyle = '#0d1436'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,.38)'; g.lineWidth = 3;
  for (let r = 90; r < 900; r += 90) { g.beginPath(); g.arc(w / 2, h * 0.62, r, 0, 7); g.stroke(); }
  for (let a = 0; a < 12; a++) { g.beginPath(); g.moveTo(w / 2, h * 0.62); g.lineTo(w / 2 + Math.cos(a * Math.PI / 6) * 1000, h * 0.62 + Math.sin(a * Math.PI / 6) * 1000); g.stroke(); }
});
box(R, 7.4, 4.3, 0.15, std('#0a0c18'), 0, 2.6, -4.0);
add(R, new THREE.PlaneGeometry(7.1, 4.0), glow(screenTex, 1.05), 0, 2.6, -3.91, false);
// chấm sonar nhấp nháy + tia quét
const blips = [[-0.8, 2.2], [0.9, 2.7], [0.4, 1.6], [-0.3, 3.3]].map(([x, y]) => add(R, new THREE.CircleGeometry(0.05, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.2, 1.2), toneMapped: false, transparent: true }), x, y, -3.9, false));
const sweep = new THREE.Group(); sweep.position.set(0, 2.12, -3.895); R.add(sweep);
add(sweep, new THREE.PlaneGeometry(0.03, 1.45), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2, 2.4), toneMapped: false, transparent: true, opacity: 0.7 }), 0, 0.725, 0, false);
// băng lệnh: nền đỏ + 2 dòng chữ hiện lần lượt
const banner = new THREE.Group(); banner.position.set(0, 3.25, -3.86); R.add(banner);
const plateTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e11d2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd7da'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40);
  g.fillStyle = '#ffd400'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(48 + i * 30, 76); g.lineTo(70 + i * 30, 76); g.lineTo(56 + i * 30, 42); g.lineTo(34 + i * 30, 42); g.fill(); }
  g.fillStyle = '#ffe9ea'; g.font = '700 30px Consolas, monospace'; g.textBaseline = 'middle'; g.fillText('LỆNH TÀU MẸ · MÃ 0417', 280, 60);
});
add(banner, new THREE.PlaneGeometry(3.1, 1.55), glow(plateTex, 0.9), 0, 0, 0, false);
const lineTex = (s) => label(s, 1024, 200, { font: 'italic 900 112px "Segoe UI", sans-serif', dy: 6 });
const line1 = add(banner, new THREE.PlaneGeometry(2.8, 0.547), glow(lineTex('ĐÊM NAY'), 1.12, { transparent: true }), 0, 0.2, 0.02, false);
const line2 = add(banner, new THREE.PlaneGeometry(2.8, 0.547), glow(lineTex('KHÔNG BẬT ĐÈN'), 1.12, { transparent: true }), 0, -0.36, 0.02, false);
// bàn + đồ
function desk(x, z, text) {
  box(R, 2.3, 0.95, 0.9, std('#2b2f45'), x, 0.475, z); box(R, 2.4, 0.09, 1.0, std('#eef0f6', { roughness: 0.4 }), x, 1.0, z);
  add(R, new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: label(text, 256, 64, { bg: '#11131f', font: '800 34px "Segoe UI"' }) }), x, 0.78, z + 0.46, false);
}
desk(-1.75, 0.6, 'SONAR'); desk(2.1, 0.2, 'LÁI');
[[1.45, 0.3, [2.4, 0.9, 0.5]], [-1.0, 0.75, [0.5, 2.2, 1.6]]].forEach(([x, z, c]) => { box(R, 0.42, 0.06, 0.42, std('#f4f4f4'), x, 1.08, z); add(R, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 32), lit(...c), x, 1.14, z, false); });
['#f2c230', '#e2453c', '#3b82f6', '#f5f5f5'].forEach((c, i) => box(R, 0.09, 0.42, 0.5, std(c), 2.55 + i * 0.11, 1.26, 0.15));
box(R, 0.5, 0.36, 0.5, std('#ffd91a', { emissive: '#3a2f00' }), 1.95, 1.23, 0.15);
// màn hình nhỏ trên bàn sonar
[[-0.6, 1.9], [1.6, 2.4]].forEach(([x, z]) => { const ring = add(R, new THREE.TorusGeometry(0.42, 0.035, 12, 48), lit(1.5, 1.2, 0.1), x, 0.04, z, false); ring.rotation.x = Math.PI / 2; add(R, new THREE.CylinderGeometry(0.36, 0.42, 0.07, 40), std('#1b1d2a', { roughness: 0.3, metalness: 0.6 }), x, 0.035, z); });
const opA = makeChar(R, { shirt: '#3b78d8', hair: '#c9622b', seated: true, headset: true, badge: true, look: 14, eyes: 'dot',
  arms: [[[-80, 60], [-150, 150], [-110, 215]], [[80, 60], [140, 150], [95, 215]]] },
  { shock: { eyes: 'wide', mouth: 'open', browUp: 8, look: 20 }, side: { eyes: 'wide', mouth: 'flat', look: 26 } }, -2.3, 0.1, 2.3);
const opB = makeChar(R, { shirt: '#5d6577', hair: '#23232b', seated: true, headset: true, badge: true, eyes: 'lid', look: 10,
  arms: [[[-80, 60], [-140, 160], [-100, 215]], [[80, 60], [130, 150], [90, 215]]] },
  { sigh: { eyes: 'lid', mouth: 'flat', brow: 7, look: 18 } }, -1.15, 0.0, 2.3);
const boss = makeChar(R, { shirt: '#f4f5f8', tie: '#31456e', hair: '#23232b', headset: true, eyes: 'lid', mouth: 'flat', look: -6,
  arms: [[[-88, 70], [-150, 150], [-95, 250]], [[88, 70], [150, 160], [100, 250]]] },
  { point: { eyes: 'dot', mouth: 'open', brow: 8, look: -4, arms: [[[-88, 70], [-150, 150], [-95, 250]], [[88, 70], [185, 30], [150, -110]]] } }, 0.55, 1.7, 2.75);

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const BG = { ext: ['#04142b', 0.02], cabin: ['#0c1420', 0], control: ['#0b0d1c', 0] };
const V = (a) => new THREE.Vector3(...a);
const SHOTS = [
  { t: 0.00, set: 'ext', cam: [[6.6, 1.9, 6.6], [0.4, 0.1, 0], [5.0, 1.1, 5.2], [0.4, 0.1, 0]], beam: 1 },
  { t: 0.80, set: 'ext', cam: [[5, -4.6, 15.5], [0.5, -4.4, 0], [4.2, -4.9, 13.6], [0.5, -4.2, 0]], beam: 1 },
  { t: 1.70, set: 'cabin', cam: [[0.25, 1.8, 3.5], [0, 1.85, 0], [0.12, 1.78, 2.9], [0, 1.85, 0]], on() { guy.set('scared'); } },
  { t: 2.50, set: 'cabin', cam: [[GAUGE.x + 0.1, GAUGE.y, 0.5], GAUGE.toArray(), [GAUGE.x, GAUGE.y, -0.05], GAUGE.toArray()], on(lt) { guy.m.visible = false; needle.rotation.z = lerp(1.9, -2.15, easeOut(lt / 0.8)) + Math.sin(lt * 60) * 0.02; } },
  { t: 3.50, set: 'control', cam: [[0.45, 2.15, 7.6], [0.2, 2.2, -3], [0.45, 2.1, 6.7], [0.2, 2.2, -3]], on(lt) { boss.set(lt > 0.25 ? 'point' : 'idle'); if (lt > 0.25 && boss.pop < 3.5) boss.pop = 3.75; } },
  { t: 4.60, set: 'control', cam: [[0, 3.2, 3.6], [0, 3.2, -4], [0, 3.22, 2.9], [0, 3.22, -4]], on() { boss.m.visible = false; } },
  { t: 6.10, set: 'control', cam: [[-1.76, 1.75, 5.0], [-1.76, 1.72, 0], [-1.76, 1.73, 4.55], [-1.76, 1.72, 0]], on(lt) { opA.set(lt > 0.3 ? 'shock' : 'side'); opB.set('sigh'); if (lt > 0.3 && opA.pop < 6.1) opA.pop = 6.4; } },
  { t: 6.90, set: 'cabin', cam: [[0.16, 1.74, 2.45], [0, 1.7, 0], [0.1, 1.73, 1.95], [0, 1.7, 0]], on(lt) { guy.set(lt > 0.42 ? 'grin' : 'smirk'); if (lt > 0.42 && guy.pop < 6.9) guy.pop = 7.32; } },
  { t: 7.80, set: 'cabin', cam: [[SW.x + 0.5, 1.75, 2.0], [SW.x, 1.08, SW.z], [SW.x + 0.3, 1.6, 1.75], [SW.x, 1.08, SW.z]], on() { guy.set('press'); } },
  { t: 8.60, set: 'ext', cam: [[5.2, 1.0, 5.6], [0.4, 0.4, 0], [8.5, 2.6, 11.5], [0.4, 1.0, 0]], ease: 'lin' },
];
const PRESS = 8.28, BEAM_ON = 8.72;
export const CUTS = SHOTS.map((s) => s.t);

let WORDS = [];
const cap = document.getElementById('cap');
function caption(t) {
  let w = null;
  for (const x of WORDS) if (t >= x.start - 0.02) w = x;
  if (!w || t > w.end + 0.35) { cap.textContent = ''; return; }
  cap.textContent = w.w;
  cap.style.transform = `scale(${lerp(0.78, 1, easeBack((t - w.start + 0.02) / 0.1))})`;
}

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.55, 1.02));
composer.addPass(new OutputPass());

const snowPos = snowGeo.attributes.position;
window.renderAt = (t) => {
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t - 1e-6) si = i;
  const sh = SHOTS[si], t1 = si + 1 < SHOTS.length ? SHOTS[si + 1].t : DURATION, lt = t - sh.t;
  for (const [k, g] of Object.entries(SETS)) g.visible = k === sh.set;
  scene.background = new THREE.Color(BG[sh.set][0]);
  scene.fog = BG[sh.set][1] ? new THREE.FogExp2(BG[sh.set][0], BG[sh.set][1]) : null;
  // mặc định mỗi khung
  CHARS.forEach((c) => { c.expr = 'idle'; c.m.visible = true; });
  arm.visible = hand.visible = false;
  if (sh.on) sh.on(lt);
  // máy quay: đẩy chậm liên tục, không đứng yên
  const k = sh.ease === 'lin' ? lt / (t1 - sh.t) : lerp(lt / (t1 - sh.t), easeOut(lt / (t1 - sh.t)), 0.6);
  camera.position.lerpVectors(V(sh.cam[0]), V(sh.cam[2]), k);
  camera.lookAt(V(sh.cam[1]).lerp(V(sh.cam[3]), k));
  // nhân vật: đổi biểu cảm, nhún nhẹ, nảy khi đổi mặt, luôn quay về máy quay
  CHARS.forEach((c) => {
    if (c.m.material.map !== c.tex[c.expr]) { c.m.material.map = c.tex[c.expr]; c.m.customDepthMaterial.map = c.tex[c.expr]; }
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const cutPop = 0.035 * Math.exp(-10 * lt) * Math.cos(22 * lt);
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + cutPop;
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    const hgt = c.m.geometry.parameters.height;
    c.m.position.y = c.baseY + (sy - 1) * hgt * 0.5 * (c.baseY < hgt / 2 - 0.1 ? 0.3 : 1);
    c.m.lookAt(camera.position.x, c.m.position.y, camera.position.z);
  });
  // --- ngoài tàu ---
  if (sh.set === 'ext') {
    sub.position.y = Math.sin(t * 1.3) * 0.12; sub.rotation.z = -0.07 + Math.sin(t * 0.9) * 0.02;
    prop.rotation.x = t * 14;
    const on = sh.beam ? 1 : (t >= BEAM_ON ? Math.min(1, (t - BEAM_ON) / 0.06) * (0.85 + 0.15 * Math.sin((t - BEAM_ON) * 40) * Math.exp(-(t - BEAM_ON) * 6)) : 0);
    beam.visible = on > 0; beam.children.forEach((c, i) => { c.material.opacity = 0.07 * on; });
    beamLight.intensity = 400 * on; lampLens.material.color.setRGB(0.25 + 2.8 * on, 0.25 + 2.6 * on, 0.3 + 1.9 * on);
    portMat.map = si === 9 && t > BEAM_ON + 0.75 ? portFace.scared : portFace.calm;
    for (let i = 0; i < SNOW_N; i++) snowPos.array[i * 3 + 1] = ((snowBase[i * 3 + 1] + t * snowSpd[i] + 18) % 36 + 36) % 36 - 18;
    snowPos.needsUpdate = true;
    EYES.forEach((e) => {
      const a = si === 9 ? ramp(t, BEAM_ON + 0.25 + e.delay * 0.7, BEAM_ON + 0.4 + e.delay * 0.7) : 0;
      const blink = a * (0.85 + 0.15 * Math.sin(t * 9 + e.delay * 20));
      e.mat.opacity = blink; e.g.children.forEach((c) => { if (c.userData.pupil) c.material.opacity = a; });
      e.g.scale.setScalar(0.6 + 0.4 * easeBack(a)); e.g.quaternion.copy(camera.quaternion);
    });
  }
  // --- khoang lái ---
  if (sh.set === 'cabin') {
    valve.rotation.z = t * 0.6;
    if (si !== 3) needle.rotation.z = -2.15 + Math.sin(t * 50) * 0.015;
    const pressed = t >= PRESS;
    swBtn.position.y = SW.y + (pressed ? 0.175 : 0.21);
    swBtnMat.color.setRGB(...(pressed ? [1.7, 1.3, 0.25] : [0.55, 0.08, 0.08]));
    swLight.intensity = pressed ? 1.1 : 0;
    if (si === 8) {
      arm.visible = hand.visible = true;
      const btn = new THREE.Vector3(SW.x, SW.y + 0.3, SW.z - 0.08), hover = btn.clone().add(new THREE.Vector3(-0.06, 0.34, 0.02));
      const k2 = lt < 0.3 ? easeOut(lt / 0.3) * 0 : ramp(t, PRESS - 0.1, PRESS);
      const rest = new THREE.Vector3(0.5, 1.2, 0.45);
      const tip = lt < 0.3 ? rest.clone().lerp(hover, easeOut(lt / 0.3)) : hover.clone().lerp(btn, k2 * k2);
      if (pressed) tip.y = btn.y - 0.035 + 0.02 * ramp(t, PRESS + 0.15, PRESS + 0.3);
      poseArm(tip);
    }
  }
  // --- phòng điều khiển ---
  if (sh.set === 'control') {
    sweep.rotation.z = -t * 2.2;
    blips.forEach((b, i) => { b.material.opacity = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.3)); });
    const inB = si >= 5;
    banner.visible = inB;
    if (inB) {
      banner.scale.setScalar(Math.max(0.001, easeBack((t - 4.6) / 0.16)));
      const a1 = (t - 4.68) / 0.14, a2 = (t - 5.3) / 0.14;
      line1.visible = a1 > 0; line1.scale.setScalar(lerp(1.5, 1, easeOut(a1)));
      line2.visible = a2 > 0; line2.scale.setScalar(lerp(1.5, 1, easeOut(a2)));
      const flash = 0.82 + 0.18 * Math.sin(t * 14);
      banner.children[0].material.color.setScalar(flash); redRim.intensity = 7 * flash;
    } else redRim.intensity = 0;
  }
  caption(t);
  composer.render();
};

const res = await fetch('./out/words.json').then((r) => r.json()).catch(() => ({ words: [] }));
WORDS = res.words;
window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;
