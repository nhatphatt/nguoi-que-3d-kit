// Đoạn thử 10 giây — bản 2: nhân vật nét mực tay (chars.js) + bối cảnh 3D dày chi tiết (kit.js).
// window.renderAt(t) vẽ đúng khung ở giây t (tất định) -> render_clip.mjs chụp từng khung.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { drawChar, merge, CAST, CW, CH, SEAT_Y, FOOT_Y } from './chars.js';
import * as K from './kit.js';
const { rnd, pick, canvasTex, paint, metal, plastic, rubber, lit, screenMat, glass, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;

const W = 1080, H = 1920;
export const DURATION = 10;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);
const SETS = { ext: new THREE.Group(), cabin: new THREE.Group(), control: new THREE.Group() };
Object.values(SETS).forEach((g) => scene.add(g));

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeBack = (k) => { k = clamp01(k); const c = 2.2; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const spot = (p, color, I, pos, tgt, o = {}) => { const l = new THREE.SpotLight(color, I, o.dist || 20, o.angle || 0.7, o.pen ?? 0.6, o.decay ?? 1.4); l.position.set(...pos); l.target.position.set(...tgt); if (o.shadow !== false) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.radius = 3; } p.add(l, l.target); return l; };
const point = (p, color, I, dist, x, y, z) => { const l = new THREE.PointLight(color, I, dist, 1.6); l.position.set(x, y, z); p.add(l); return l; };

// ---------- nhân vật ----------
const CHARS = [];
function makeChar(parent, base, variants, x, z, Hc, seatY = null) {
  const tex = {};
  for (const [k, o] of Object.entries({ idle: {}, ...variants })) {
    const spec = merge(base, o); if (seatY !== null) spec.pose.seated = true;
    tex[k] = canvasTex(CW, CH, (g) => drawChar(g, spec));
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / CH, Hc), new THREE.MeshBasicMaterial({ map: tex.idle, transparent: true, alphaTest: 0.5 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex.idle, alphaTest: 0.5 });
  m.castShadow = true;
  const baseY = seatY !== null ? seatY - (0.5 - SEAT_Y / CH) * Hc : Hc / 2 - (CH - FOOT_Y) / CH * Hc;
  m.position.set(x, baseY, z); parent.add(m);
  const c = { m, tex, baseY, Hc, seated: seatY !== null, phase: CHARS.length * 1.7, expr: 'idle', pop: -9, set(e) { this.expr = e; } };
  CHARS.push(c); return c;
}

// =====================================================================
// BỐI CẢNH 1 — ngoài tàu lặn, đáy biển
// =====================================================================
const E = SETS.ext;
E.add(new THREE.HemisphereLight('#7fbaff', '#0e2a45', 1.6));
const moon = new THREE.DirectionalLight('#a8d4ff', 1.7); moon.position.set(-4, 12, 5); E.add(moon);
// --- tàu lặn ---
const sub = group(E);
const hullTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f5b301'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,235,150' : '120,70,0'},${0.04 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 26, 2); }
  g.strokeStyle = 'rgba(90,55,0,.55)'; g.lineWidth = 3; for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = 'rgba(70,45,0,.6)'; for (let x = 0; x <= w; x += 128) for (let y = 16; y < h; y += 32) { g.beginPath(); g.arc(x + 10, y, 3, 0, 7); g.fill(); }
  for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h; const gr = g.createLinearGradient(x, y, x, y + 70); gr.addColorStop(0, 'rgba(110,60,10,.35)'); gr.addColorStop(1, 'rgba(110,60,10,0)'); g.fillStyle = gr; g.fillRect(x, y, 5 + rnd() * 7, 70); }
}, { repeat: [3, 2] });
const hullMat = new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.42, metalness: 0.25 }), dark = metal('#20242e', { roughness: 0.45 }), steel = metal('#aab3c2');
const hull = mesh(sub, new THREE.CapsuleGeometry(0.9, 2.6, 16, 40), hullMat); hull.rotation.z = Math.PI / 2;
[[-0.7, 0.3], [1.02, 0.1]].forEach(([x, w]) => { cyl(sub, 0.918, 0.918, w, x < 0 ? dark : paint('#eef0f5'), x, 0, 0, 48).rotation.z = Math.PI / 2; });
// bồn dằn hai bên + càng trượt
[-1, 1].forEach((s) => { const t = mesh(sub, new THREE.CapsuleGeometry(0.26, 2.2, 8, 20), paint('#e9eaf0', { roughness: 0.4, metalness: 0.3 }), -0.1, -0.62, s * 0.86); t.rotation.z = Math.PI / 2;
  [-0.9, 0.7].forEach((x) => torus(sub, 0.275, 0.03, dark, x, -0.62, s * 0.86).rotation.y = Math.PI / 2);
  const sk = cyl(sub, 0.045, 0.045, 3.0, steel, 0, -1.22, s * 0.62, 12); sk.rotation.z = Math.PI / 2; [-1.1, 1.1].forEach((x) => { cyl(sub, 0.035, 0.035, 0.5, steel, x, -1.0, s * 0.62, 10); sph(sub, 0.06, steel, x * 1.36, -1.22, s * 0.62); }); });
// tháp + nắp + ăng-ten
cyl(sub, 0.44, 0.52, 0.7, hullMat, 0.05, 1.08, 0, 32); cyl(sub, 0.48, 0.48, 0.08, dark, 0.05, 1.46, 0, 32); cyl(sub, 0.3, 0.3, 0.07, steel, 0.05, 1.53, 0, 24);
K.valveWheel(sub, 0.2, 0.05, 1.6, 0, '#d62839').rotation.x = -Math.PI / 2;
cyl(sub, 0.022, 0.022, 0.95, steel, 0.38, 1.95, 0.12, 8); sph(sub, 0.06, lit('#ff3b3b', 2.4), 0.38, 2.45, 0.12).castShadow = false;
cyl(sub, 0.03, 0.03, 0.5, steel, -0.3, 1.72, -0.1, 8); box(sub, 0.22, 0.12, 0.1, dark, -0.3, 1.98, -0.1);
[-0.5, 0.6].forEach((x) => { const r = cyl(sub, 0.02, 0.02, 0.9, steel, x, 0.98, 0.34, 8); r.rotation.z = Math.PI / 2; });
// đuôi: vây + chân vịt có vành
[[0.75, 0.95, 0.08, 0.74, 0], [0.75, 0.95, 0.08, -0.74, 0], [0.75, 0.08, 0.95, 0, 0.74], [0.75, 0.08, 0.95, 0, -0.74]].forEach(([w, h, d, y, z]) => rbox(sub, w, h, d, paint('#e0900a', { roughness: 0.45 }), -2.05, y, z, 0.03));
const propG = group(sub, -2.42, 0, 0); cyl(propG, 0.13, 0.2, 0.32, dark, 0, 0, 0, 16).rotation.z = Math.PI / 2;
for (let i = 0; i < 4; i++) { const b = rbox(propG, 0.05, 1.0, 0.24, metal('#c8a24a', { roughness: 0.25 }), -0.08, 0, 0, 0.02); b.rotation.x = i * Math.PI / 4; b.rotation.y = 0.5; }
const shroud = torus(sub, 0.58, 0.06, dark, -2.5, 0, 0); shroud.rotation.y = Math.PI / 2; shroud.scale.z = 4;
// cửa sổ tròn có mặt nhân vật
const faceTex = (o) => canvasTex(512, 512, (g) => { g.fillStyle = '#2f4a70'; g.fillRect(0, 0, 512, 512); g.scale(0.82, 0.82); g.translate(312 - 450, 318 - 300); drawChar(g, merge(CAST.linhmoi, { pose: { seated: true, armL: 'none', armR: 'none' }, ...o })); });
const portFace = { calm: faceTex({ face: { eyes: 'happy', mouth: 'smile' } }), scared: faceTex({ face: { eyes: 'wide', mouth: 'o', sweat: true, browUp: 8 } }) };
const portMat = new THREE.MeshBasicMaterial({ map: portFace.calm, color: '#e6e6e6' });
mesh(sub, new THREE.CircleGeometry(0.42, 48), portMat, 0.72, 0.14, 0.905, false);
mesh(sub, new THREE.CircleGeometry(0.42, 48), glass('#bfe6ff', 0.16), 0.72, 0.14, 0.93, false);
torus(sub, 0.45, 0.075, dark, 0.72, 0.14, 0.9); for (let i = 0; i < 10; i++) cyl(sub, 0.022, 0.022, 0.05, steel, 0.72 + Math.cos(i * Math.PI / 5) * 0.45, 0.14 + Math.sin(i * Math.PI / 5) * 0.45, 0.975, 6).rotation.x = Math.PI / 2;
[-0.55, -1.25].forEach((x) => { torus(sub, 0.17, 0.04, dark, x, 0.22, 0.87); mesh(sub, new THREE.CircleGeometry(0.15, 24), lit('#7fe3ff', 1.25), x, 0.22, 0.872, false); });
plane(sub, 1.0, 0.26, new THREE.MeshBasicMaterial({ map: label('SỨA-07', 512, 128, { color: INK, size: 96, weight: 900 }), transparent: true, color: '#555' }), -0.9, -0.2, 0.905);
point(sub, '#ffd9a0', 4, 5, 0.8, 0.3, 2.0);
// mũi kính + đèn pha đôi + tay gắp
sph(sub, 0.5, glass('#bfe6ff', 0.3), 1.95, 0.05, 0).scale.set(0.8, 1, 1); torus(sub, 0.5, 0.05, dark, 1.86, 0.05, 0).rotation.y = Math.PI / 2;
const LAMP = [2.02, -0.5, 0.5];
const lenses = [-1, 1].map((s) => { const h = cyl(sub, 0.19, 0.25, 0.3, dark, 1.98, -0.5, s * 0.5, 24); h.rotation.z = Math.PI / 2; torus(sub, 0.2, 0.025, steel, 2.13, -0.5, s * 0.5).rotation.y = Math.PI / 2; const l = mesh(sub, new THREE.CircleGeometry(0.18, 24), new THREE.MeshBasicMaterial({ color: '#333' }), 2.135, -0.5, s * 0.5, false); l.rotation.y = Math.PI / 2; return l; });
const armG = group(sub, 1.7, -0.95, -0.3); cyl(armG, 0.04, 0.04, 0.7, steel, 0.3, -0.1, 0, 10).rotation.z = 1.2; cyl(armG, 0.035, 0.035, 0.5, steel, 0.78, -0.02, 0, 10).rotation.z = 2.0; sph(armG, 0.06, dark, 0.58, -0.22, 0); [-1, 1].forEach((s) => box(armG, 0.2, 0.03, 0.03, dark, 1.06, 0.1 + s * 0.05, 0).rotation.z = s * 0.3);
const beam = group(sub, LAMP[0] + 0.15, LAMP[1], 0);
[[2.4, 0.5], [1.3, 0.5], [2.4, -0.5], [1.3, -0.5]].forEach(([r, z]) => { const c = mesh(beam, new THREE.ConeGeometry(r, 16, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 8, 0, z, false); c.rotation.z = Math.PI / 2; });
const beamLight = new THREE.SpotLight('#fff0c0', 0, 46, 0.32, 0.6, 1); beamLight.position.set(2.2, -0.5, 0); beamLight.target.position.set(14, -3.4, 0); sub.add(beamLight, beamLight.target);
// bong bóng sau chân vịt
const BUB_N = 90, bubBase = new Float32Array(BUB_N * 4); for (let i = 0; i < BUB_N; i++) bubBase.set([rnd(), (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7, rnd()], i * 4);
const bubGeo = new THREE.BufferGeometry(); bubGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BUB_N * 3), 3));
const ringTex = canvasTex(64, 64, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(22, 22, 5, 0, 7); g.fill(); });
E.add(new THREE.Points(bubGeo, new THREE.PointsMaterial({ map: ringTex, size: 0.2, transparent: true, opacity: 0.8, depthWrite: false, color: '#cfeaff' })));
// --- đáy biển gợn sóng ---
const SEA_Y = -9, dune = (x, z) => 0.7 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + 0.3 * Math.sin(x * 0.37 + z * 0.29) + 0.12 * Math.sin(x * 1.1) * Math.sin(z * 0.9);
const sandGeo = new THREE.PlaneGeometry(150, 150, 120, 120); sandGeo.rotateX(-Math.PI / 2);
{ const p = sandGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, dune(p.getX(i), p.getZ(i))); sandGeo.computeVertexNormals(); }
const sandTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9b78a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = pick(['rgba(255,245,210,.5)', 'rgba(120,100,60,.45)', 'rgba(90,80,60,.3)']); g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.strokeStyle = 'rgba(120,100,60,.25)'; g.lineWidth = 5; for (let y = 0; y < h; y += 26) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + Math.sin(x / 40 + y) * 6; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } }, { repeat: [26, 26] });
mesh(E, sandGeo, new THREE.MeshStandardMaterial({ map: sandTex, color: '#5f8fc4', roughness: 1 }), 0, SEA_Y, 0);
const onSea = (x, z) => SEA_Y + dune(x, z);
function rock(x, z, s, col) { const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 7.1 + p.getY(i) * 3.3) * 0.5 + Math.sin(p.getZ(i) * 5.7) * 0.5) * 0.22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.75, p.getZ(i) * k); } g.computeVertexNormals(); const m = mesh(E, g, paint(col, { flatShading: true, roughness: 1 }), x, onSea(x, z) + s * 0.2, z); m.rotation.y = rnd() * 6; return m; }
const ROCK = ['#31506f', '#3d6288', '#274059', '#46607a'];
for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 60, z = (rnd() - 0.62) * 50; rock(x, z, 0.3 + rnd() * rnd() * 2.2, pick(ROCK)); }
for (let i = 0; i < 9; i++) { const x = -34 + i * 8.5 + rnd() * 3, z = -24 - rnd() * 14, hgt = 7 + rnd() * 12; const sp = mesh(E, new THREE.ConeGeometry(2.4 + rnd() * 2.5, hgt, 7), paint('#1d3550', { flatShading: true, roughness: 1 }), x, SEA_Y + hgt / 2 - 0.5, z); sp.rotation.y = rnd() * 3; } // vách đá xa
// san hô, bọt biển, rong
const CORAL = ['#ff6f91', '#ff9671', '#ffc75f', '#c56cf0', '#f78fb3', '#4bcffa'];
function branch(p, len, r, depth, mat) { const c = cyl(p, r * 0.7, r, len, mat, 0, len / 2, 0, 7); const tip = group(p, 0, len, 0); sph(tip, r * 0.85, mat, 0, 0, 0); if (depth > 0) for (let i = 0; i < 3; i++) { const b = group(tip); b.rotation.set((rnd() - 0.5) * 1.5, rnd() * 6, 0.45 + rnd() * 0.5); branch(b, len * 0.72, r * 0.72, depth - 1, mat); } return c; }
function coral(x, z, s) { const g = group(E, x, onSea(x, z) - 0.05, z); g.scale.setScalar(s); g.rotation.y = rnd() * 6; branch(g, 0.5, 0.09, 3, paint(pick(CORAL), { roughness: 0.7 })); }
function sponge(x, z, s) { const g = group(E, x, onSea(x, z), z), m = paint(pick(['#ffd23f', '#b56cff', '#ff8a5c']), { roughness: 0.8 }); for (let i = 0; i < 5; i++) { const h = (0.5 + rnd() * 0.9) * s, r = (0.1 + rnd() * 0.08) * s, t = mesh(g, new THREE.CylinderGeometry(r * 1.15, r * 0.8, h, 12, 1, true), m, (rnd() - 0.5) * 0.5 * s, h / 2, (rnd() - 0.5) * 0.5 * s); t.material.side = THREE.DoubleSide; t.rotation.set((rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4); } }
function brain(x, z, s) { const m = mesh(E, new THREE.IcosahedronGeometry(s, 2), paint(pick(['#e8a0bf', '#9ad0c2', '#f6c177']), { flatShading: true, roughness: 0.9 }), x, onSea(x, z) + s * 0.2, z); m.scale.y = 0.6; }
const KELP = [];
function kelp(x, z, hgt) { const g = group(E, x, onSea(x, z), z), n = Math.round(hgt / 0.45), m = paint(pick(['#1f8f5f', '#2aa56c', '#187a52']), { side: THREE.DoubleSide, roughness: 0.8 }); let cur = g; for (let i = 0; i < n; i++) { const seg = group(cur, 0, i ? 0.45 : 0, 0); const l = mesh(seg, new THREE.PlaneGeometry(0.24 * (1 - i / n * 0.6), 0.5), m, 0, 0.22, 0); l.rotation.y = i * 0.9; KELP.push({ seg, ph: x + i * 0.5 }); cur = seg; } }
function starfish(x, z) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.1 : 0.28; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const m = mesh(E, new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), paint(pick(['#ff7b54', '#ffb26b', '#e84a5f'])), x, onSea(x, z) + 0.03, z); m.rotation.set(-Math.PI / 2, 0, rnd() * 6); }
for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 40, z = (rnd() - 0.6) * 34, k = rnd(); if (z > 3.5 && x > -1) continue; if (k < 0.34) coral(x, z, 0.9 + rnd() * 1.5); else if (k < 0.55) sponge(x, z, 0.8 + rnd() * 1.2); else if (k < 0.72) brain(x, z, 0.3 + rnd() * 0.6); else if (k < 0.92) kelp(x, z, 1.6 + rnd() * 3.2); else starfish(x, z); }
// mỏ neo cũ + xích
{ const g = group(E, -4.5, onSea(-4.5, -5) + 0.9, -5); g.rotation.set(0.3, 0.6, 0.5); const rust = metal('#6b4a35', { roughness: 0.85, metalness: 0.4 }); cyl(g, 0.12, 0.12, 2.6, rust, 0, 0.4, 0, 10); const arc = mesh(g, new THREE.TorusGeometry(1.0, 0.12, 8, 24, Math.PI), rust, 0, 0.1, 0); arc.rotation.z = Math.PI; torus(g, 0.25, 0.07, rust, 0, 1.9, 0); box(g, 1.3, 0.14, 0.14, rust, 0, 1.45, 0); [-1, 1].forEach((s) => mesh(g, new THREE.ConeGeometry(0.22, 0.5, 4), rust, s * 1.0, 0.2, 0)); for (let i = 0; i < 9; i++) { const l = torus(E, 0.14, 0.04, rust, -4.2 + i * 0.3, onSea(-4.2 + i * 0.3, -3.6 + i * 0.14) + 0.06, -3.6 + i * 0.14); l.rotation.set(i % 2 ? Math.PI / 2 : 0.2, i * 0.4, 0); } }
// tia sáng từ mặt nước + đàn cá
const RAYS = []; for (let i = 0; i < 7; i++) { const r = plane(E, 2.5 + rnd() * 3, 60, new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: 0.03 + rnd() * 0.025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), -20 + i * 6.5 + rnd() * 3, 14, -14 - rnd() * 8); r.rotation.z = 0.28; RAYS.push(r); }
const fishTex = canvasTex(128, 64, (g) => { g.fillStyle = '#0d2238'; g.beginPath(); g.ellipse(56, 32, 44, 18, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(96, 32); g.lineTo(126, 10); g.lineTo(126, 54); g.fill(); g.fillStyle = '#9fd4ff'; g.beginPath(); g.arc(28, 28, 4, 0, 7); g.fill(); });
const FISH = []; for (let i = 0; i < 26; i++) { const f = plane(E, 0.7, 0.35, new THREE.MeshBasicMaterial({ map: fishTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 0, 0); FISH.push({ f, x: (rnd() - 0.5) * 30, y: -6 + rnd() * 10, z: -8 - rnd() * 10, v: 1.2 + rnd() * 1.2, ph: rnd() * 6 }); }
// tuyết biển
const SNOW_N = 1600, snowBase = new Float32Array(SNOW_N * 3), snowSpd = new Float32Array(SNOW_N);
for (let i = 0; i < SNOW_N; i++) { snowBase.set([(rnd() - 0.5) * 44, (rnd() - 0.5) * 36, (rnd() - 0.5) * 40], i * 3); snowSpd[i] = 0.8 + rnd() * 1.4; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowBase.slice(), 3));
const dotTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
E.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: dotTex, size: 0.13, transparent: true, opacity: 0.7, depthWrite: false, color: '#bfe3ff' })));
// những đôi mắt trong bóng tối
const EYES = [];
for (let i = 0; i < 46; i++) {
  const g = new THREE.Group(), r = 0.1 + rnd() * 0.26, mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.3, 0.7), transparent: true, opacity: 0, fog: false, depthWrite: false });
  [-1, 1].forEach((s) => { mesh(g, new THREE.CircleGeometry(r, 20), mat, s * r * 1.5, 0, 0, false).scale.y = 0.62; const p = mesh(g, new THREE.CircleGeometry(r * 0.2, 10), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, fog: false, depthWrite: false }), s * r * 1.5, 0, 0.01, false); p.scale.y = 2.4; p.userData.pupil = true; });
  g.position.set(-11 + rnd() * 22, -5 + rnd() * 13, -4 - rnd() * 12);
  if (Math.abs(g.position.x) < 3.4 && Math.abs(g.position.y) < 2.6) g.position.y += 4.8;
  E.add(g); EYES.push({ g, mat, delay: rnd() });
}

// =====================================================================
// BỐI CẢNH 2 — khoang lái tàu lặn
// =====================================================================
const C = SETS.cabin;
C.add(new THREE.HemisphereLight('#cfe0ff', '#1a2233', 0.5));
spot(C, '#ffe2b8', 15, [1.4, 3.6, 3.6], [0, 1.4, 0], { angle: 0.8, dist: 14 });
point(C, '#2ee6ff', 5, 6, -1.7, 2.7, -0.4); point(C, '#ff9d4d', 3.5, 5, 1.6, 1.0, 0.2);
const BZ = -1.5;                                                   // vách sau
K.panelWall(C, { w: 6.4, h: 4.8, cols: 8, rows: 6, color: '#3d5566', x: 0, y: 2.4, z: BZ - 0.06 });
[-1, 1].forEach((s) => { const w = K.panelWall(C, { w: 5, h: 4.8, cols: 5, rows: 6, color: '#35495a', x: s * 2.0, y: 2.4, z: 1 }); w.rotation.y = -s * Math.PI / 2; });
mesh(C, new THREE.PlaneGeometry(6, 6), metal('#2a323d', { roughness: 0.55 }), 0, 0, 1).rotation.x = -Math.PI / 2;
box(C, 6.4, 0.3, 6, paint('#1a2029'), 0, 4.2, 1);
[-1.95, 0, 1.95].forEach((x) => { rbox(C, 0.16, 4.3, 0.2, paint('#e2572b', { roughness: 0.45, metalness: 0.2 }), x, 2.1, BZ + 0.1, 0.03); for (let y = 0.5; y < 4; y += 0.5) sph(C, 0.022, metal('#7a2c12'), x, y, BZ + 0.205); }); // sườn tàu
rbox(C, 6.4, 0.22, 0.26, paint('#e2572b', { roughness: 0.45, metalness: 0.2 }), 0, 3.95, BZ + 0.13, 0.03); rbox(C, 6.4, 0.16, 0.2, paint('#28303b'), 0, 0.08, BZ + 0.1, 0.03);
K.ceilingLight(C, 1.3, 0.24, 0.2, 4.0, 0.2, '#fff1d6', 1.5);
// cửa sổ tròn nhìn ra biển
const seaTex = canvasTex(512, 512, (g) => { const r = g.createRadialGradient(256, 150, 20, 256, 256, 330); r.addColorStop(0, '#1b6fae'); r.addColorStop(0.6, '#0a2c52'); r.addColorStop(1, '#030914'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(210,235,255,.75)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 2.5, 0, 7); g.fill(); } g.fillStyle = '#06182c'; [[150, 300, 1], [330, 210, 0.7], [380, 360, 0.5]].forEach(([x, y, s]) => { g.beginPath(); g.ellipse(x, y, 46 * s, 18 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 40 * s, y); g.lineTo(x + 70 * s, y - 20 * s); g.lineTo(x + 70 * s, y + 20 * s); g.fill(); }); });
K.porthole(C, 0.5, seaTex, 0.78, 2.92, BZ + 0.02);
// cụm đồng hồ
const GAUGE = new THREE.Vector3(-0.78, 3.0, BZ + 0.06);
const depthGauge = K.gauge(C, 0.38, K.dialTex('ĐỘ SÂU', { sub: '×1000 m' }), GAUGE.x, GAUGE.y, GAUGE.z, 1.9);
const needle = depthGauge.userData.needle;
K.gauge(C, 0.17, K.dialTex('O₂'), -1.3, 2.36, BZ + 0.06, 0.6); K.gauge(C, 0.17, K.dialTex('PIN'), -1.3, 1.92, BZ + 0.06, -0.4); K.gauge(C, 0.14, K.dialTex('°C'), -0.9, 2.3, BZ + 0.06, 1.1);
K.sign(C, 'ĐỘ SÂU', 0.5, 0.13, GAUGE.x, GAUGE.y - 0.56, BZ + 0.03, { bg: '#17171c', color: '#ffd400', size: 84 });
// ống + van + dây
K.pipe(C, [[-1.62, 0.1, BZ + 0.24], [-1.62, 3.3, BZ + 0.24], [-1.3, 3.62, BZ + 0.24], [1.9, 3.62, BZ + 0.24]], 0.07, metal('#c9a227', { roughness: 0.3 }));
K.pipe(C, [[-1.82, 0.1, BZ + 0.2], [-1.82, 3.8, BZ + 0.2]], 0.05, metal('#8b93a7'));
K.pipe(C, [[1.66, 0.1, BZ + 0.22], [1.66, 1.5, BZ + 0.22], [1.44, 1.75, BZ + 0.22], [1.44, 3.5, BZ + 0.22]], 0.055, paint('#3f7fd1', { metalness: 0.4, roughness: 0.35 }));
const valve = K.valveWheel(C, 0.2, -1.62, 1.45, BZ + 0.42); K.valveWheel(C, 0.14, 0.2, 3.62, BZ + 0.4, '#2f7fd6');
K.cable(C, [-1.0, 4.0, BZ + 0.3], [1.2, 4.0, BZ + 0.3], 0.3); K.cable(C, [0.3, 4.0, BZ + 0.3], [1.9, 3.3, BZ + 0.3], 0.35, 0.012, '#d62839');
// màn sonar nhỏ, bảng công tắc, biển báo, lặt vặt trên vách
K.monitor(C, K.uiTex('radar', { title: 'SONAR' }), 0.52, 0.39, 1.22, 2.02, BZ + 0.12);
{ const pn = group(C, 1.22, 1.5, BZ + 0.08); rbox(pn, 0.6, 0.36, 0.06, metal('#2b313d', { roughness: 0.5 }), 0, 0, 0, 0.015); const r1 = K.switchRow(pn, 5, -0.2, 0.06, 0.035, 0.1); r1.rotation.x = Math.PI / 2; const r2 = K.switchRow(pn, 5, -0.2, -0.1, 0.035, 0.1); r2.rotation.x = Math.PI / 2; }
K.sign(C, '⚠ ÁP SUẤT CAO', 0.62, 0.17, 0.15, 3.3, BZ + 0.03, { bg: '#ffd400', color: INK, size: 70, border: INK });
K.vent(C, 0.5, 0.3, -0.1, 0.55, BZ + 0.04); K.extinguisher(C, 1.78, 0.2, BZ + 0.36);
K.stickyNote(C, 'Nhớ:\nKHÔNG\nbật đèn!', 0.62, 2.22, BZ + 0.03, -0.08); K.stickyNote(C, 'Mẹ gọi\n3 lần', 0.4, 2.36, BZ + 0.031, 0.12, '#ff9ecb');
plane(C, 0.34, 0.46, new THREE.MeshBasicMaterial({ map: canvasTex(256, 348, (g, w, h) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b6fae'; g.fillRect(12, 12, w - 24, 190); g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(128, 110, 70, 32, 0, 0, 7); g.fill(); g.fillStyle = INK; g.font = '900 34px "Segoe UI"'; g.textAlign = 'center'; g.fillText('LẶN AN TOÀN', 128, 250); g.font = '700 22px "Segoe UI"'; g.fillText('200 ngày không sự cố', 128, 292); g.fillStyle = '#d62839'; g.fillRect(40, 310, 176, 8); }), color: '#c8c8c8' }), 0.35, 1.5, BZ + 0.03).rotation.z = 0.03;
// ghế lái + bàn lái
K.chair(C, 0, -0.1, 0, '#3a4a6b');
const DESK_Y = 1.0;
rbox(C, 3.7, 0.94, 0.95, paint('#2c3644', { roughness: 0.5, metalness: 0.3 }), 0, 0.47, 0.78, 0.04);
rbox(C, 3.8, 0.07, 1.05, paint('#8f9aa8', { roughness: 0.5, metalness: 0.1 }), 0, DESK_Y - 0.035, 0.78, 0.02);
box(C, 3.7, 0.05, 0.02, new THREE.MeshBasicMaterial({ map: K.hazardTex(1024, 32), color: '#bdbdbd' }), 0, 0.9, 1.265);
for (let i = 0; i < 4; i++) K.vent(C, 0.5, 0.36, -1.35 + i * 0.9, 0.42, 1.26);
// tấm nghiêng hai bên người lái: công tắc + màn hình
[-1, 1].forEach((s) => { const pn = group(C, s * 1.12, DESK_Y + 0.13, 0.42); pn.rotation.x = -0.62; rbox(pn, 1.3, 0.05, 0.42, metal('#262c37', { roughness: 0.5 }), 0, 0, 0, 0.015);
  K.switchRow(pn, 6, -0.5, 0.025, 0.1, 0.09); K.switchRow(pn, 6, -0.5, 0.025, -0.04, 0.09); [0.18, 0.34, 0.5].forEach((x, i) => K.knob(pn, 0.04, x, 0.025, 0.08)); [0.18, 0.3, 0.42, 0.54].forEach((x, i) => K.pushButton(pn, 0.026, x, 0.025, -0.07, ['#3ddc97', '#ffd23f', '#4cc9f0', '#ff5468'][i], i !== 1)); });
K.monitor(C, K.uiTex('depth', { title: 'ĐÁY BIỂN', right: '3812m' }), 0.5, 0.375, -1.2, DESK_Y + 0.5, 0.3, { ry: 0.35, rx: -0.12, stand: 0.14 });
// cần lái + đồ trên bàn
const yoke = group(C, -0.32, DESK_Y, 0.9); yoke.scale.setScalar(0.8); cyl(yoke, 0.05, 0.07, 0.16, rubber(), 0, 0.08, 0, 14); const yk = group(yoke, 0, 0.18, 0); yk.rotation.x = -0.5; cyl(yk, 0.022, 0.022, 0.2, metal(), 0, 0.08, 0, 10); const wheel = mesh(yk, new THREE.TorusGeometry(0.15, 0.024, 10, 28, Math.PI * 1.3), rubber('#15171d'), 0, 0.22, 0); wheel.rotation.z = -Math.PI * 0.15;
K.leverBig(C, -0.74, DESK_Y, 0.86, '#d62839', -0.5); K.leverBig(C, -0.6, DESK_Y, 0.86, '#2f7fd6', 0.3);
K.mug(C, -0.95, DESK_Y, 1.05, '#ff8a1f'); K.papers(C, -1.45, DESK_Y, 0.98, 0.4);
{ const d = group(C, 0.34, DESK_Y, 1.05); d.rotation.y = -0.5; sph(d, 0.07, plastic('#ffd23f'), 0, 0.06, 0).scale.set(1.2, 0.85, 1); sph(d, 0.05, plastic('#ffd23f'), 0.05, 0.14, 0); mesh(d, new THREE.ConeGeometry(0.02, 0.05, 8), plastic('#ff7b1c'), 0.105, 0.135, 0).rotation.z = -Math.PI / 2; sph(d, 0.008, plastic(INK), 0.085, 0.158, 0.03); sph(d, 0.008, plastic(INK), 0.085, 0.158, -0.03); } // vịt cao su
// hộp công tắc ĐÈN
const SW = new THREE.Vector3(0.9, DESK_Y, 0.86);
rbox(C, 0.74, 0.14, 0.5, metal('#1e222b', { roughness: 0.45 }), SW.x, SW.y + 0.07, SW.z, 0.02);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(C, 0.018, 0.018, 0.012, metal('#b9c0cc'), SW.x + a * 0.32, SW.y + 0.146, SW.z + b * 0.2, 6));
const swTop = plane(C, 0.6, 0.2, new THREE.MeshBasicMaterial({ map: canvasTex(768, 256, (g, w, h) => { g.drawImage(K.hazardTex(768, 256).image, 0, 0); g.fillStyle = '#ffd400'; g.fillRect(26, 26, w - 52, h - 52); g.fillStyle = INK; g.font = '900 150px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ĐÈN PHA', w / 2, h / 2 + 8); }), color: '#c4c4c4' }), SW.x, SW.y + 0.142, SW.z + 0.13); swTop.rotation.x = -Math.PI / 2;
cyl(C, 0.15, 0.16, 0.03, metal('#8b93a3'), SW.x, SW.y + 0.155, SW.z - 0.09, 32);
const swBtnMat = new THREE.MeshStandardMaterial({ color: '#c81e2a', roughness: 0.3, emissive: '#000000' });
const swBtn = cyl(C, 0.115, 0.115, 0.1, swBtnMat, SW.x, SW.y + 0.21, SW.z - 0.09, 32);
const swLight = point(C, '#ffe680', 0, 3, SW.x, SW.y + 0.5, SW.z);
K.switchRow(C, 4, SW.x - 0.14, DESK_Y, SW.z + 0.33, 0.1); K.stickyNote(C, 'ĐỪNG\nBẤM', SW.x + 0.5, DESK_Y + 0.003, SW.z + 0.05, 0).rotation.set(-Math.PI / 2, 0, 0.3);
// tay bấm nút (nét mực như tay nhân vật)
const armMat = new THREE.MeshBasicMaterial({ color: INK });
const arm = mesh(C, new THREE.CylinderGeometry(0.014, 0.014, 1, 10), armMat, 0, 0, 0, true), hand = mesh(C, new THREE.SphereGeometry(0.026, 14, 14), armMat, 0, 0, 0, true);
const SHOULDER = new THREE.Vector3(0.18, 1.34, 0.03);
function poseArm(tip) { const d = tip.clone().sub(SHOULDER), len = d.length(); arm.position.copy(SHOULDER).addScaledVector(d, 0.5); arm.scale.set(1, len, 1); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); hand.position.copy(tip); }
const guy = makeChar(C, merge(CAST.linhmoi, { pose: { armL: 'desk', armR: 'desk' } }), {
  scared: { pose: { armL: 'desk', armR: 'chin' }, face: { eyes: 'wide', mouth: 'o', sweat: true, browUp: 8, lookY: -6 } },
  smirk: { pose: { armL: 'desk', armR: 'chin', tilt: 0.05 }, face: { eyes: 'lid', mouth: 'smirk', brow: -9, look: 12 } },
  grin: { pose: { armL: 'shrug', armR: 'shrug', tilt: -0.04 }, face: { eyes: 'happy', mouth: 'laugh', blush: true } },
  press: { pose: { armL: 'desk', armR: 'none', tilt: 0.07 }, face: { eyes: 'lid', mouth: 'smirk', brow: -9, look: 30, lookY: 14 } },
}, 0, 0.02, 2.5, 0.67);

// =====================================================================
// BỐI CẢNH 3 — phòng điều khiển tàu mẹ
// =====================================================================
const R = SETS.control;
R.add(new THREE.HemisphereLight('#b9c4ff', '#1a1838', 0.45));
spot(R, '#ffffff', 24, [1.5, 5.2, 5.5], [0, 1, 0.5], { dist: 22 });
spot(R, '#8fb4ff', 14, [-3.5, 4.8, 3], [-1.8, 1, 0], { shadow: false, dist: 14 });
const redRim = point(R, '#ff4d5e', 0, 9, 0, 3.2, -2.6);
const WZ = -4.2;
K.panelWall(R, { w: 12, h: 5.6, cols: 12, rows: 6, color: '#27305a', x: 0, y: 2.8, z: WZ });
[-1, 1].forEach((s) => { const w = K.panelWall(R, { w: 16, h: 5.6, cols: 12, rows: 6, color: '#222a50', x: s * 4.7, y: 2.8, z: 2 }); w.rotation.y = -s * Math.PI / 2; });
const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a3c96'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { g.fillStyle = pick(['#8f92e8', '#262866', '#c9cbff', '#5557b8']); g.fillRect(rnd() * w, rnd() * h, 3, 3); } }, { repeat: [5, 6] });
mesh(R, new THREE.PlaneGeometry(9.4, 20), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6 }), 0, 0, 2).rotation.x = -Math.PI / 2;
// trần: dầm + đèn + ống gió
box(R, 9.4, 0.2, 20, paint('#141834'), 0, 5.7, 2);
[-2, 1.5, 5].forEach((z) => { rbox(R, 9.4, 0.3, 0.3, metal('#2c3360', { roughness: 0.5 }), 0, 5.45, z, 0.03); });
[[-1.6, 0], [1.6, 0], [0, 3.4], [-1.8, 6], [1.8, 6]].forEach(([x, z]) => K.ceilingLight(R, 1.5, 0.3, x, 5.56, z, '#e8f0ff', 1.35));
K.pipe(R, [[-4.4, 5.25, -3.4], [4.4, 5.25, -3.4]], 0.16, metal('#566089', { roughness: 0.45 }), { clamps: 5 });
// màn hình lớn có khung + băng đồng hồ + đèn báo động
rbox(R, 7.5, 4.4, 0.2, plastic('#0a0c18'), 0, 2.6, WZ + 0.16, 0.05);
const screenTex = canvasTex(1536, 1024, (g, w, h) => {
  g.fillStyle = '#0c1335'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,.42)'; g.lineWidth = 3; for (let r = 90; r < 900; r += 90) { g.beginPath(); g.arc(w / 2, h * 0.62, r, 0, 7); g.stroke(); }
  for (let a = 0; a < 12; a++) { g.beginPath(); g.moveTo(w / 2, h * 0.62); g.lineTo(w / 2 + Math.cos(a * Math.PI / 6) * 1000, h * 0.62 + Math.sin(a * Math.PI / 6) * 1000); g.stroke(); }
  g.fillStyle = 'rgba(57,213,255,.8)'; g.font = '700 26px Consolas, monospace'; ['000', '030', '060', '090', '120', '150'].forEach((s, i) => g.fillText(s, w / 2 + Math.cos(-Math.PI / 2 + i * Math.PI / 6) * 400 - 20, h * 0.62 + Math.sin(-Math.PI / 2 + i * Math.PI / 6) * 400));
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, 0, w, 64); g.fillStyle = '#39d5ff'; g.font = '700 34px Consolas, monospace'; g.fillText('SONAR · TÀU MẸ HẢI ÂU', 24, 44); g.fillStyle = '#7dffb0'; g.fillText('● TRỰC TUYẾN', w - 300, 44);
  [[60, 110], [w - 360, 110]].forEach(([x, y]) => { g.fillStyle = 'rgba(8,16,40,.85)'; g.fillRect(x, y, 300, 190); g.strokeStyle = 'rgba(57,213,255,.6)'; g.strokeRect(x, y, 300, 190); for (let i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#ff5468' : 'rgba(170,215,255,.8)'; g.fillRect(x + 16, y + 20 + i * 27, 90 + rnd() * 160, 10); } });
});
plane(R, 7.1, 4.0, screenMat(screenTex, 1.08), 0, 2.6, WZ + 0.265);
const SCR_Z = WZ + 0.27;
const blips = [[-0.8, 2.2], [0.9, 2.7], [0.4, 1.6], [-0.3, 3.3]].map(([x, y]) => mesh(R, new THREE.CircleGeometry(0.05, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.2, 1.2), transparent: true }), x, y, SCR_Z + 0.004, false));
const sweep = group(R, 0, 2.12, SCR_Z + 0.006); plane(sweep, 0.03, 1.45, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2, 2.4), transparent: true, opacity: 0.7 }), 0, 0.725, 0);
const clockTex = canvasTex(1024, 96, (g, w, h) => { g.fillStyle = '#07080f'; g.fillRect(0, 0, w, h); g.font = '700 50px Consolas, monospace'; g.fillStyle = '#ffb21e'; g.textBaseline = 'middle'; g.fillText('SÂU 3812m', 24, h / 2 + 3); g.fillText('04:17:38', 400, h / 2 + 3); g.fillText('382 atm', 760, h / 2 + 3); });
rbox(R, 3.7, 0.44, 0.12, plastic('#0a0c18'), 0, 5.03, WZ + 0.2, 0.03); plane(R, 3.5, 0.33, screenMat(clockTex, 1.25), 0, 5.03, WZ + 0.265);
const beacons = [-2.4, 2.4].map((x) => { cyl(R, 0.1, 0.12, 0.08, metal('#2a2f3b'), x, 5.0, WZ + 0.3, 16).rotation.x = Math.PI / 2; const b = sph(R, 0.11, new THREE.MeshBasicMaterial({ color: '#501018' }), x, 5.0, WZ + 0.4); b.castShadow = false; return b; });
[-2.9, 2.9].forEach((x, i) => { K.monitor(R, K.uiTex(i ? 'bars' : 'graph', { title: i ? 'NĂNG LƯỢNG' : 'ÁP SUẤT' }), 0.9, 0.68, x, 0.0, 0, {}).visible = false; });
// băng lệnh
const banner = group(R, 0, 3.3, SCR_Z + 0.03);
const plateTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#e11d2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd7da'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = '#ffd400'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(48 + i * 30, 76); g.lineTo(70 + i * 30, 76); g.lineTo(56 + i * 30, 42); g.lineTo(34 + i * 30, 42); g.fill(); } g.fillStyle = '#ffe9ea'; g.font = '700 30px Consolas, monospace'; g.textBaseline = 'middle'; g.fillText('LỆNH TÀU MẸ · MÃ 0417', 280, 60); });
const plate = plane(banner, 3.1, 1.55, screenMat(plateTex, 0.92), 0, 0, 0);
const lineTex = (s) => label(s, 1024, 200, { font: 'italic 900 112px "Segoe UI", sans-serif', dy: 6 });
const line1 = plane(banner, 2.8, 0.547, screenMat(lineTex('ĐÊM NAY'), 1.3, { transparent: true }), 0, 0.2, 0.02);
const line2 = plane(banner, 2.8, 0.547, screenMat(lineTex('KHÔNG BẬT ĐÈN'), 1.3, { transparent: true }), 0, -0.36, 0.02);
// bàn trực
function desk(x, z, text, items) {
  rbox(R, 2.3, 0.94, 0.9, paint('#2b2f45', { roughness: 0.5, metalness: 0.25 }), x, 0.47, z, 0.04); rbox(R, 2.42, 0.08, 1.02, paint('#aab0c2', { roughness: 0.45 }), x, 1.0, z, 0.025);
  box(R, 2.3, 0.03, 0.02, lit('#39d5ff', 1.6), x, 0.9, z + 0.455).castShadow = false;
  rbox(R, 0.86, 0.22, 0.02, plastic('#11131f'), x, 0.7, z + 0.46, 0.01); plane(R, 0.8, 0.18, new THREE.MeshBasicMaterial({ map: label(text, 256, 60, { font: '800 36px "Segoe UI"' }), transparent: true }), x, 0.7, z + 0.472);
  [-0.8, 0.8].forEach((dx) => K.vent(R, 0.42, 0.24, x + dx, 0.36, z + 0.455));
  items(x, 1.04, z);
}
desk(-1.75, 0.6, 'SONAR', (x, y, z) => {
  K.monitor(R, K.uiTex('wave', { title: 'ÂM THANH' }), 0.46, 0.3, x - 0.72, y + 0.2, z + 0.12, { rx: -0.9, ry: 0.2 }); K.keyboard(R, x - 0.1, y, z + 0.28, 0.1);
  K.mug(R, x + 0.52, y, z + 0.3, '#39d5ff'); K.papers(R, x + 0.86, y, z + 0.1, -0.3); K.pushButton(R, 0.11, x + 0.28, y + 0.01, z + 0.0, '#5fffc0'); K.plant(R, x - 1.02, y, z - 0.25, 1.3); K.switchRow(R, 5, x + 0.5, y, z - 0.2, 0.09);
});
desk(2.1, 0.2, 'LÁI', (x, y, z) => {
  K.pushButton(R, 0.12, x - 0.66, y + 0.01, z + 0.12, '#ff8a5c'); K.leverBig(R, x - 0.3, y, z + 0.2, '#d62839', -0.5); K.leverBig(R, x - 0.16, y, z + 0.2, '#f2c230', 0.2);
  rbox(R, 0.46, 0.34, 0.46, plastic('#ffd91a'), x - 0.1, y + 0.17, z - 0.12, 0.03); ['#f2c230', '#e2453c', '#3b82f6', '#f5f5f5', '#2bb673'].forEach((c, i) => rbox(R, 0.085, 0.4, 0.46, paint(c), x + 0.42 + i * 0.1, y + 0.2, z - 0.05, 0.01)); K.mug(R, x - 0.9, y, z + 0.3, '#ffffff');
});
K.chair(R, -2.3, -0.02, 0, '#31406b'); K.chair(R, -1.15, -0.12, 0, '#31406b'); K.chair(R, 2.2, -0.5, 0, '#31406b');
[[-0.6, 1.9], [1.6, 2.5]].forEach(([x, z]) => { torus(R, 0.42, 0.035, lit('#ffd21a', 1.5), x, 0.04, z).rotation.x = Math.PI / 2; cyl(R, 0.36, 0.42, 0.07, metal('#1b1d2a', { roughness: 0.3 }), x, 0.035, z, 40); });
K.cable(R, [-0.7, 0.03, 1.1], [0.9, 0.03, 0.9], 0, 0.03); K.extinguisher(R, -3.6, 0, -3.6);
{ const bin = cyl(R, 0.2, 0.16, 0.42, metal('#565d6b', { roughness: 0.5 }), 0.8, 0.21, 0.1, 18); for (let i = 0; i < 4; i++) sph(R, 0.07, paint('#f4f1e6', { flatShading: true }), 0.8 + (rnd() - 0.5) * 0.2, 0.42, 0.1 + (rnd() - 0.5) * 0.2); }
const opA = makeChar(R, merge(CAST.sonar, { pose: { armL: 'desk', armR: 'desk' }, face: { look: 14 } }), { shock: { pose: { armL: 'desk', armR: 'chin' }, face: { eyes: 'wide', mouth: 'open', browUp: 8, look: 24 } }, side: { face: { eyes: 'wide', mouth: 'flat', look: 28 } } }, -2.3, 0.12, 2.3, 0.67);
const opB = makeChar(R, merge(CAST.lai, { pose: { armL: 'desk', armR: 'desk' }, face: { look: 10 } }), { sigh: { pose: { armL: 'desk', armR: 'facepalm' }, face: { eyes: 'closed', mouth: 'wavy' } } }, -1.15, 0.02, 2.3, 0.67);
const opC = makeChar(R, merge(CAST.thuyentruong, { pose: { armL: 'desk', armR: 'desk' }, face: { look: -18 } }), {}, 2.2, -0.36, 2.3, 0.67);
const boss = makeChar(R, merge(CAST.chihuy, { pose: { armL: 'hip', armR: 'down', legs: 'stand' }, face: { look: -6 } }),
  { point: { pose: { armL: 'hip', armR: 'up', legs: 'wide', tilt: -0.03 }, face: { eyes: 'dot', mouth: 'shout', brow: 12, look: -4 } } }, 0.55, 1.7, 2.9);

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const BG = { ext: ['#052040', 0.021, 0.2], cabin: ['#0c1420', 0, 0.26], control: ['#0b0d1c', 0, 0.28] };
const V = (a) => new THREE.Vector3(...a);
const SHOTS = [
  { t: 0.00, set: 'ext', cam: [[6.4, 1.6, 6.8], [0.2, 0.1, 0], [4.9, 0.9, 5.4], [0.2, 0.1, 0]], beam: 1 },
  { t: 0.80, set: 'ext', cam: [[6, -5.2, 15], [0.5, -4.6, 0], [5, -5.6, 13], [0.5, -4.4, 0]], beam: 1 },
  { t: 1.70, set: 'cabin', cam: [[0.3, 1.95, 3.9], [0, 2.02, 0], [0.14, 1.92, 3.25], [0, 2.02, 0]], on() { guy.set('scared'); } },
  { t: 2.50, set: 'cabin', cam: [[GAUGE.x + 0.12, GAUGE.y - 0.04, 0.4], [GAUGE.x, GAUGE.y - 0.04, GAUGE.z], [GAUGE.x + 0.02, GAUGE.y - 0.04, -0.15], [GAUGE.x, GAUGE.y - 0.04, GAUGE.z]], on(lt) { guy.m.visible = false; needle.rotation.z = lerp(1.9, -2.15, easeOut(lt / 0.8)) + Math.sin(lt * 60) * 0.02; } },
  { t: 3.50, set: 'control', cam: [[0.45, 2.2, 7.7], [0.2, 2.3, -3], [0.45, 2.15, 6.8], [0.2, 2.3, -3]], on(lt) { boss.set(lt > 0.25 ? 'point' : 'idle'); if (lt > 0.25 && boss.pop < 3.5) boss.pop = 3.75; } },
  { t: 4.60, set: 'control', cam: [[0, 3.25, 3.6], [0, 3.25, -4], [0, 3.27, 2.9], [0, 3.27, -4]], on() { boss.m.visible = false; } },
  { t: 6.10, set: 'control', cam: [[-1.72, 1.8, 5.0], [-1.72, 1.86, 0], [-1.72, 1.78, 4.5], [-1.72, 1.86, 0]], on(lt) { opA.set(lt > 0.3 ? 'shock' : 'side'); opB.set('sigh'); boss.m.visible = false; if (lt > 0.3 && opA.pop < 6.1) opA.pop = 6.4; } },
  { t: 6.90, set: 'cabin', cam: [[0.16, 1.82, 2.6], [0, 1.8, 0], [0.1, 1.8, 2.1], [0, 1.8, 0]], on(lt) { guy.set(lt > 0.42 ? 'grin' : 'smirk'); if (lt > 0.42 && guy.pop < 6.9) guy.pop = 7.32; } },
  { t: 7.80, set: 'cabin', cam: [[SW.x + 0.55, 1.78, 2.05], [SW.x - 0.05, 1.12, SW.z], [SW.x + 0.34, 1.62, 1.78], [SW.x - 0.05, 1.12, SW.z]], on() { guy.set('press'); } },
  { t: 8.60, set: 'ext', cam: [[5.2, 1.0, 5.8], [0.3, 0.4, 0], [8.6, 2.7, 11.6], [0.3, 1.0, 0]], ease: 'lin' },
];
const PRESS = 8.28, BEAM_ON = 8.72;
const CUTS = SHOTS.map((s) => s.t);

let WORDS = [];
const cap = document.getElementById('cap');
function caption(t) {
  let w = null; for (const x of WORDS) if (t >= x.start - 0.02) w = x;
  if (!w || t > w.end + 0.35) { cap.textContent = ''; return; }
  cap.textContent = w.w; cap.style.transform = `scale(${lerp(0.78, 1, easeBack((t - w.start + 0.02) / 0.1))})`;
}

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.5, 1.22));
composer.addPass(new OutputPass());

const snowPos = snowGeo.attributes.position, bubPos = bubGeo.attributes.position;
window.renderAt = (t) => {
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t - 1e-6) si = i;
  const sh = SHOTS[si], t1 = si + 1 < SHOTS.length ? SHOTS[si + 1].t : DURATION, lt = t - sh.t;
  for (const [k, g] of Object.entries(SETS)) g.visible = k === sh.set;
  scene.background = new THREE.Color(BG[sh.set][0]);
  scene.fog = BG[sh.set][1] ? new THREE.FogExp2(BG[sh.set][0], BG[sh.set][1]) : null;
  scene.environmentIntensity = BG[sh.set][2];
  CHARS.forEach((c) => { c.expr = 'idle'; c.m.visible = true; });
  arm.visible = hand.visible = false;
  if (sh.on) sh.on(lt);
  const u = lt / (t1 - sh.t), k = sh.ease === 'lin' ? u : lerp(u, easeOut(u), 0.6);
  camera.position.lerpVectors(V(sh.cam[0]), V(sh.cam[2]), k);
  camera.lookAt(V(sh.cam[1]).lerp(V(sh.cam[3]), k));
  CHARS.forEach((c) => {
    if (c.m.material.map !== c.tex[c.expr]) { c.m.material.map = c.tex[c.expr]; c.m.customDepthMaterial.map = c.tex[c.expr]; }
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.08 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.007 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.y = c.baseY + (sy - 1) * c.Hc * (c.seated ? 0.15 : 0.5);
    c.m.lookAt(camera.position.x, c.m.position.y, camera.position.z);
  });
  if (sh.set === 'ext') {
    sub.position.y = Math.sin(t * 1.3) * 0.12; sub.rotation.z = -0.06 + Math.sin(t * 0.9) * 0.02; propG.rotation.x = t * 14;
    const on = sh.beam ? 1 : (t >= BEAM_ON ? Math.min(1, (t - BEAM_ON) / 0.06) * (0.85 + 0.15 * Math.sin((t - BEAM_ON) * 40) * Math.exp(-(t - BEAM_ON) * 6)) : 0);
    beam.visible = on > 0; beam.children.forEach((c) => { c.material.opacity = 0.05 * on; });
    beamLight.intensity = 520 * on; lenses.forEach((l) => l.material.color.setRGB(0.2 + 2.9 * on, 0.2 + 2.7 * on, 0.25 + 2.0 * on));
    portMat.map = si === 9 && t > BEAM_ON + 0.75 ? portFace.scared : portFace.calm;
    for (let i = 0; i < SNOW_N; i++) snowPos.array[i * 3 + 1] = ((snowBase[i * 3 + 1] + t * snowSpd[i] + 18) % 36 + 36) % 36 - 18;
    snowPos.needsUpdate = true;
    for (let i = 0; i < BUB_N; i++) { const a = (bubBase[i * 4] + t * (0.35 + bubBase[i * 4 + 3] * 0.3)) % 1; bubPos.setXYZ(i, -2.7 - a * 2.2 + Math.sin(a * 9 + i) * 0.1, sub.position.y + bubBase[i * 4 + 1] * (0.3 + a) + a * a * 3.2, bubBase[i * 4 + 2] * (0.3 + a)); }
    bubPos.needsUpdate = true;
    KELP.forEach((k2) => { k2.seg.rotation.z = Math.sin(t * 1.1 + k2.ph) * 0.09; });
    FISH.forEach((o) => { o.f.position.set(((o.x - t * o.v + 15) % 30 + 30) % 30 - 15, o.y + Math.sin(t * 2 + o.ph) * 0.2, o.z); });
    RAYS.forEach((r, i) => { r.material.opacity = (0.035 + 0.015 * Math.sin(t * 0.8 + i * 2)) * (si === 9 ? 0.5 : 1); });
    EYES.forEach((e) => {
      const a = si === 9 ? ramp(t, BEAM_ON + 0.25 + e.delay * 0.7, BEAM_ON + 0.4 + e.delay * 0.7) : 0;
      e.mat.opacity = a * (0.85 + 0.15 * Math.sin(t * 9 + e.delay * 20)); e.g.children.forEach((c) => { if (c.userData.pupil) c.material.opacity = a; });
      e.g.scale.setScalar(0.6 + 0.4 * easeBack(a)); e.g.quaternion.copy(camera.quaternion);
    });
  }
  if (sh.set === 'cabin') {
    valve.rotation.z = t * 0.6;
    if (si !== 3) needle.rotation.z = (t < 2.5 ? 1.9 : -2.15) + Math.sin(t * 50) * 0.015;
    const pressed = t >= PRESS;
    swBtn.position.y = SW.y + (pressed ? 0.178 : 0.21);
    swBtnMat.emissive.setRGB(...(pressed ? [1.5, 0.9, 0.12] : [0, 0, 0])); swLight.intensity = pressed ? 0.7 : 0;
    if (si === 8) {
      arm.visible = hand.visible = true;
      const btn = new THREE.Vector3(SW.x, SW.y + 0.285, SW.z - 0.09), hover = btn.clone().add(new THREE.Vector3(-0.07, 0.3, 0.02)), rest = new THREE.Vector3(0.5, 1.25, 0.5);
      const tip = lt < 0.3 ? rest.lerp(hover, easeOut(lt / 0.3)) : hover.lerp(btn, ramp(t, PRESS - 0.1, PRESS) ** 2);
      if (pressed) tip.y = btn.y - 0.032 + 0.02 * ramp(t, PRESS + 0.15, PRESS + 0.3);
      poseArm(tip);
    }
  }
  if (sh.set === 'control') {
    sweep.rotation.z = -t * 2.2;
    blips.forEach((b, i) => { b.material.opacity = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.3)); });
    const inB = si >= 5; banner.visible = inB;
    const flash = 0.82 + 0.18 * Math.sin(t * 14);
    beacons.forEach((b, i) => b.material.color.setRGB(...(inB ? [2.6 * (0.5 + 0.5 * Math.sin(t * 12 + i * 3.14)), 0.12, 0.16] : [0.3, 0.06, 0.08])));
    if (inB) {
      banner.scale.setScalar(Math.max(0.001, easeBack((t - 4.6) / 0.16)));
      const a1 = (t - 4.68) / 0.14, a2 = (t - 5.3) / 0.14;
      line1.visible = a1 > 0; line1.scale.setScalar(lerp(1.5, 1, easeOut(a1))); line2.visible = a2 > 0; line2.scale.setScalar(lerp(1.5, 1, easeOut(a2)));
      plate.material.color.setScalar(0.92 * flash); redRim.intensity = 9 * flash;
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
