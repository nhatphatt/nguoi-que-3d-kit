// Tập 8 "Ngủ gật cầm bi". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep8_update.js.
// window.renderAt(t) vẽ đúng khung ở giây t (tất định) -> render_ep.mjs chụp từng khung.
// Máy quay: luôn chuyển động, góc thấp ống rộng, có tiền cảnh, xen cực rộng/cực cận, lia nhanh giữa vài cảnh.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { Water } from 'three/addons/objects/Water.js';
import { drawChar, merge, blendSpec, lerpPts, LEGSET, ARMSET, setStyle, CW, CH, SEAT_Y, FOOT_Y, BASE_H } from './chars3.js';
import * as K from './kit.js';
import * as Wd from './world.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { ONG, PHU, KH, THU, kit } from './ep8_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep8/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { xuong: new THREE.Group(), lab: new THREE.Group() };
Object.values(SETS).forEach((g) => scene.add(g));

const clamp01 = (x) => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
const easeOut = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeBack = (k) => { k = clamp01(k); const c = 2.2; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// ---------- nhân vật ----------
const CHARS = []; let GY = () => 0;
// Moi nhan vat mot canvas, VE LAI MOI KHUNG: dang/bieu cam tron muot (from -> expr theo k), dau va than xoay gia 3D theo
// diem dang nhin (focus) so voi may quay, chan buoc khi di.
function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {
  const specs = {};
  for (const [k, o] of Object.entries({ idle: {}, ...variants })) { const spec = merge(base, o); if (seatY !== null) spec.pose.seated = true; specs[k] = spec; }
  const tex = canvasTex(CW, CH, (g) => drawChar(g, specs.idle)), ctx = tex.image.getContext('2d');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.castShadow = true; parent.add(m);
  const footD = (FOOT_Y - CH / 2) / BASE_H * Hc, off = seatY !== null ? seatY + (SEAT_Y - CH / 2) / BASE_H * Hc : footD;
  const c = { m, tex, ctx, specs, off, footD, Hc, seated: seatY !== null, phase: CHARS.length * 1.7, expr: 'idle', pop: -9, x: 0, y: 0, z: 0, hop: 0, hopF: 13, lean: 0, on: false, y0: 0, o: {},
    show(x, z, expr = 'idle', o = {}) { this.on = true; this.x = x; this.z = z; this.y = o.y ?? GY(x, z); this.expr = expr; this.hop = o.hop || 0; this.hopF = o.hopF || 13; this.lean = o.lean || 0; this.o = o; return this; } };
  CHARS.push(c); return c;
}
// doi dang muot: truoc moc t0 la a, sau do tron sang b trong d giay
const sw = (lt, t0, a, b, d = 0.26) => (lt < t0 ? [a, {}] : [b, { from: a, k: (lt - t0) / d }]);

// ---------- bầu trời, biển, mưa, chớp (dùng chung) ----------
// troi that (anh 360 do cua Poly Haven): vom troi + anh sang moi truong; mat troi trong anh duoc xoay ve dung huong den
const SKYF = { day: 'kloofendal_48d_partly_cloudy_puresky', drizzle: 'kloofendal_overcast_puresky', dusk: 'qwantani_sunset_puresky', night: 'qwantani_night_puresky', storm: 'overcast_soil_puresky', dawn: 'kloofendal_misty_morning_puresky' };
const SKY = {}; { const TLs = new THREE.TextureLoader(), HL = new HDRLoader(), pm = new THREE.PMREMGenerator(renderer);
  await Promise.all(Object.entries(SKYF).map(async ([k, f]) => {
    const tex = await TLs.loadAsync(`./assets/ph/hdri/${f}_top.jpg`); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const hdr = await HL.loadAsync(`./assets/ph/hdri/${f}_1k.hdr`); hdr.mapping = THREE.EquirectangularReflectionMapping; const env = pm.fromEquirectangular(hdr).texture; hdr.dispose();
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 140; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(tex.image, 0, 0, 512, 140); const px = g.getImageData(0, 0, 512, 140).data;
    let best = -1, bx = 0, by = 0; for (let y = 2; y < 126; y++) for (let x = 0; x < 512; x++) { const i = (y * 512 + x) * 4, l = px[i] + px[i + 1] + px[i + 2]; if (l > best) { best = l; bx = x; by = y; } }
    const hz = [0, 0, 0]; for (let x = 0; x < 512; x++) { const i = (124 * 512 + x) * 4; hz[0] += px[i]; hz[1] += px[i + 1]; hz[2] += px[i + 2]; }
    const phi = (bx / 512) * Math.PI * 2, th = (by / 140) * 0.55 * Math.PI;
    SKY[k] = { tex, env, az: Math.atan2(Math.sin(phi) * Math.sin(th), -Math.cos(phi) * Math.sin(th)), el: Math.PI / 2 - th, hz: new THREE.Color().setRGB(hz[0] / 512 / 255, hz[1] / 512 / 255, hz[2] / 512 / 255, THREE.SRGBColorSpace) };
  })); }
const skyMat = new THREE.MeshBasicMaterial({ map: SKY.day.tex, side: THREE.BackSide, fog: false, depthWrite: false });
const sky = new THREE.Mesh(new THREE.SphereGeometry(1900, 64, 32, 0, Math.PI * 2, 0, 0.55 * Math.PI), skyMat); sky.renderOrder = -10; scene.add(sky);
const glare = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,250,235,.7)'); r.addColorStop(0.4, 'rgba(255,240,210,.16)'); r.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); glare.scale.setScalar(420); scene.add(glare);
// mat nuoc phan chieu (Water cua three.js) + ban do phap tuyen song tu sinh
const waterNor = canvasTex(512, 512, (g, w, h) => { const N = 26, ws = Array.from({ length: N }, () => { const kx = Math.round((rnd() - 0.5) * 22), ky = Math.round((rnd() - 0.5) * 22) || 1; return [kx, ky, rnd() * 6.28, 1 / (1 + Math.hypot(kx, ky))]; }); const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let dx = 0, dy = 0; for (const [kx, ky, ph, a] of ws) { const c = Math.cos((kx * x + ky * y) / w * 6.2832 + ph) * a; dx += c * kx; dy += c * ky; } const i = (y * w + x) * 4, l = Math.hypot(dx * 0.22, dy * 0.22, 1); img.data[i] = (dx * 0.22 / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy * 0.22 / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, { data: true });
waterNor.wrapS = waterNor.wrapT = THREE.RepeatWrapping;
const sea = new Water(new THREE.PlaneGeometry(6000, 6000), { textureWidth: 1024, textureHeight: 1024, waterNormals: waterNor, sunDirection: new THREE.Vector3(0, 1, 0), sunColor: 0xffffff, waterColor: 0x0a4a66, distortionScale: 2.2, fog: true });
sea.rotation.x = -Math.PI / 2; sea.material.uniforms.size.value = 1.1; sea.material.fragmentShader = sea.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.06;'); scene.add(sea);
const wave = (x, z, t, a) => a * 0.1 * (Math.sin(x * 0.42 + t * 1.5) + Math.sin(z * 0.5 - t * 1.2));
const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#fff', '#888', 1); scene.add(hemi);
const RAIN_N = 2600, rainBase = new Float32Array(RAIN_N * 4); for (let i = 0; i < RAIN_N; i++) rainBase.set([(rnd() - 0.5) * 44, rnd() * 26, (rnd() - 0.5) * 44, 0.7 + rnd() * 0.6], i * 4);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN_N * 6), 3));
const rainMat = new THREE.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.5, fog: false });
const rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; scene.add(rain);
const bolts = [1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 120), new THREE.MeshBasicMaterial({ map: Wd.boltTex(i), transparent: true, depthWrite: false, fog: false, color: new THREE.Color(2.4, 2.6, 3.2) })); m.visible = false; scene.add(m); return m; });
// sun: [mau, cuong do, huong phuong vi mong muon (x,z)]; skyK: nhan sang troi; env: cuong do anh sang moi truong
const MOOD = {
  day: { sky: 'day', skyK: [1, 1, 1], sun: ['#fff0d2', 3.1, [-14, 20]], hemi: 0.12, fog: 0.0035, sea: '#0f86b8', dist: 5, tint: '#ffffff', lamp: 0, env: 0.95, rain: 0, wave: 1, glare: 1 },
  drizzle: { sky: 'drizzle', skyK: [0.72, 0.76, 0.82], sun: ['#dfe6f0', 1.1, [-10, 14]], hemi: 0.2, fog: 0.007, sea: '#4d7688', dist: 6, tint: '#e2e6ee', lamp: 0, env: 0.8, rain: 90, wave: 1.3, glare: 0 },
  dusk: { sky: 'dusk', skyK: [1.05, 0.95, 0.95], sun: ['#ff9a4c', 3.4, [30, -24]], hemi: 0.1, fog: 0.003, sea: '#34558c', dist: 5, tint: '#ffd9c2', lamp: 0.5, env: 0.9, rain: 0, wave: 1.1, glare: 0.9 },
  night: { sky: 'night', skyK: [0.34, 0.5, 0.95], sun: ['#8fb0ff', 1.3, [16, -20]], hemi: 0.3, fog: 0.005, sea: '#0b2350', dist: 5, tint: '#aab6e6', lamp: 1, env: 1.1, rain: 0, wave: 1.25, glare: 0 },
  storm: { sky: 'storm', skyK: [0.13, 0.15, 0.24], sun: ['#7f95d6', 0.8, [10, -16]], hemi: 0.3, fog: 0.008, sea: '#08142c', dist: 12, tint: '#98a4d0', lamp: 1, env: 0.16, rain: 900, wave: 2.6, glare: 0 },
  dawn: { sky: 'storm', skyK: [1.0, 0.86, 0.76], sun: ['#ffd2a0', 1.6, [-26, 26]], hemi: 0.15, fog: 0.009, sea: '#3f5560', dist: 9, tint: '#ece4e0', lamp: 0, env: 0.7, rain: 0, wave: 1.6, glare: 0 },
  cut: { sky: null, skyK: [1, 1, 1], sun: ['#ffffff', 2.2, [-6, 10]], hemi: 0.7, fog: 0, sea: null, dist: 0, tint: '#ffffff', lamp: 0, env: 0.5, rain: 0, wave: 0, glare: 0 },
};
const SUN_EL = { day: null, drizzle: 1.0, dusk: 0.2, night: 0.9, storm: 0.9, dawn: 0.5, cut: 1.0 };   // goc cao mat troi (rad); null = lay theo anh troi


const O3D = false;
// ====== tập 8 "Ngủ gật cầm bi": xưởng phát minh ban đêm + phòng nghiên cứu giấc ngủ ======  (FILE SINH bởi p97: sửa ep8_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });   // kiểu RicksClips: đầu nhỏ hơn, thân dài, viền nâu sẫm
MOOD.xuong = { ...MOOD.dusk, sky: 'night', skyK: [0.3, 0.4, 0.8], sun: ['#8fa6ff', 0.3, [8, 14]], hemi: 0.55, hemiC: '#8d84e6', hemiG: '#4b3f6e', fog: 0, env: 0.12, tint: '#fff3e2', lamp: 1, rain: 0, glare: 0 }; SUN_EL.xuong = 0.95;
MOOD.mo = { ...MOOD.xuong, sun: ['#9a86ff', 0.5, [8, 14]], hemi: 0.6, hemiC: '#a58cff', env: 0.16, tint: '#cfc2ff' }; SUN_EL.mo = 0.95;
MOOD.sang = { ...MOOD.xuong, sun: ['#fff0d2', 2.4, [8, 14]], hemi: 0.6, env: 0.55, tint: '#fff6e6' }; SUN_EL.sang = 0.8;
MOOD.lab = { ...MOOD.day, sun: ['#9fb4ff', 0.35, [-6, 14]], hemi: 0.5, hemiC: '#8f9cff', hemiG: '#3c3f78', fog: 0, env: 0.2, tint: '#f1f4ff', lamp: 1, glare: 0, lamp: 0 }; SUN_EL.lab = 1.0;
const DUM = new THREE.Object3D();
const hash = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (a, b) => hash(a * 57 + b * 131, 7), u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 9, y * 2.1 + 4) * 0.3 + vn(x * 4.3 + 2, y * 4.3 + 7) * 0.15;
// ---------- lớp phủ gộp khung con (nhoè chuyển động + độ sâu trường ảnh) ----------
const NSUB = Number(new URLSearchParams(location.search).get('n') || 16), SHUT = 0.6 / 30;
const LENSP = Array.from({ length: NSUB }, (_, i) => { const r = Math.sqrt((i + 0.5) / NSUB), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; });
let SUB = null, SUBI = 0;
const lensP = (n, i) => { const r = Math.sqrt((i + 0.5) / n), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; };
// số khung con theo tốc độ máy quay: lia nhanh 14, vừa 8, gần đứng yên 5 (dựng nhanh hơn nhiều so với luôn 16)
function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }
function ktK(sh, u) { const lt = sh.t + u * sh.dur, kt = sh.kt, n = kt.length; if (lt <= kt[0]) return 0; for (let i = 0; i < n - 1; i++) if (lt < kt[i + 1]) { let f = (lt - kt[i]) / (kt[i + 1] - kt[i]); const e = sh.ke && sh.ke[i]; f = e === 'io' ? smooth(f) : e === 'out' ? easeOut(f) : e === 'in' ? f * f : f; return (i + f) / (n - 1); } return 1; }
function pchip(T, Y, t) { const n = T.length; if (t <= T[0]) return Y[0]; if (t >= T[n - 1]) return Y[n - 1]; let i = 0; while (t > T[i + 1]) i++;
  const h = (j) => T[j + 1] - T[j], dl = (j) => (Y[j + 1] - Y[j]) / h(j), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = dl(j - 1), b = dl(j); if (a * b <= 0) return 0; const w1 = 2 * h(j) + h(j - 1), w2 = h(j) + 2 * h(j - 1); return (w1 + w2) / (w1 / a + w2 / b); };
  const hh = h(i), s = (t - T[i]) / hh, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * Y[i] + (s3 - 2 * s2 + s) * hh * m(i) + (-2 * s3 + 3 * s2) * Y[i + 1] + (s3 - s2) * hh * m(i + 1); }
function camKT(sh, u) { const lt = sh.t + u * sh.dur, P = (c, a) => pchip(sh.kt, sh.kf.map((k) => k[c][a]), lt); return [new THREE.Vector3(P(0, 0), P(0, 1), P(0, 2)), new THREE.Vector3(P(1, 0), P(1, 1), P(1, 2)), ktK(sh, u)]; }
const arrAt = (a, k) => { const x = clamp01(k) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)); return lerp(a[i], a[i + 1], x - i); };
function lensJit(sh, k, cl) { if (CAMH) { camera.position.y += CAMH; cl.y += CAMH; camera.lookAt(cl); } if (!SUB || !sh.kap) return; const ap = arrAt(sh.kap, k); if (ap <= 0) return; const fd = sh.kfd ? arrAt(sh.kfd, k) : camera.position.distanceTo(cl);
  camera.updateMatrixWorld(); const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), U = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), F = camera.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()), fd);
  camera.position.addScaledVector(R, SUB[0] * ap).addScaledVector(U, SUB[1] * ap); camera.lookAt(F); }



// =====================================================================
// TẬP 8 "Ngủ gật cầm bi": xưởng phát minh ban đêm (SETS.xuong) + phòng nghiên cứu giấc ngủ ở Paris (SETS.lab)
// =====================================================================
let CAMH = 0;
const _v = new THREE.Vector3();
const puffTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.55, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const spr = (p, col, op = 1, add = false, map = puffTex) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); p.add(s); return s; };
const ctex = (w, h, fn, rep) => { const t = canvasTex(w, h, fn); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 16; return t; };
const pm = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, ...o });
const bm = (map, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k) });
const ry = (m, a) => { m.rotation.y = a; return m; };
const noSh = (m) => { m.castShadow = false; return m; };
const emo = (ch) => canvasTex(160, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '112px "Segoe UI Emoji"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, w / 2, h / 2 + 8); });
const txt = (s, w, h, o = {}) => canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, o.r ?? 18); g.fill(); } g.fillStyle = o.color || '#17171c'; g.font = o.font || `900 ${Math.round(h * 0.6)}px "Segoe UI"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 4, w - 28); });
const BRASS = metal('#c9a04a', { roughness: 0.35 }), IRON = metal('#3a3352', { roughness: 0.55 }), STEEL = metal('#b9c0cc', { roughness: 0.25 }), COPPER = metal('#c9713a', { roughness: 0.4 }), DARKW = paint('#4d2725', { roughness: 0.8 }), MIDW = paint('#7a5232', { roughness: 0.8 }), LITEW = paint('#a87a4a', { roughness: 0.8 });

const coneTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const lightCone = (p, x, yTop, z, h, r, col, op) => { const m = mesh(p, new THREE.CylinderGeometry(0.12, r, h, 40, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), x, yTop - h / 2, z, false); m.userData.noInk = true; m.renderOrder = 3; return m; };
const spotAt = (p, x, y, z, col, I, ang, sh) => { const s = new THREE.SpotLight(col, O3D ? I * 4.6 : I, 18, ang, 0.8, O3D ? 2 : 1.2); s.position.set(x, y, z); s.target.position.set(x, 0, z); if (sh) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; } p.add(s, s.target); return s; };
// ------------------------------ XƯỞNG ------------------------------
const X = SETS.xuong;
{ // sàn ván, thảm, tường
  const fl = ctex(1024, 1024, (g, w, h) => { g.fillStyle = '#8a5f3a'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { const y = r * h / 8; g.fillStyle = ['#8f6340', '#7f5634', '#946a44', '#855a37'][r % 4]; g.fillRect(0, y, w, h / 8); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,220,170' : '40,20,5'},${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, y + rnd() * h / 8, 60 + rnd() * 200, 2); } g.fillStyle = 'rgba(30,15,5,.7)'; g.fillRect(0, y, w, 5); const off = (r % 2) * 260 + 120; [off, off + 520].forEach((x) => { g.fillRect(x % w, y, 5, h / 8); g.fillStyle = 'rgba(20,10,5,.8)'; g.beginPath(); g.arc((x + 14) % w, y + 20, 4, 0, 7); g.arc((x + 14) % w, y + h / 8 - 20, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(30,15,5,.7)'; }); } }, [3, 3]);
  box(X, 16, 0.2, 14, pm(fl, { roughness: 0.7 }), 0, -0.1, 1);
  const rug = ctex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const c = w / 2; [[250, '#4a1d1f'], [236, '#b9975a'], [226, '#5c2527'], [150, '#b9975a'], [142, '#2b3442'], [70, '#b9975a'], [62, '#5c2527']].forEach(([r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); }); g.fillStyle = '#b9975a'; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.ellipse(c + Math.cos(a) * 188, c + Math.sin(a) * 188, 18, 8, a, 0, 7); g.fill(); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.ellipse(c + Math.cos(a) * 105, c + Math.sin(a) * 105, 14, 6, a + 1.57, 0, 7); g.fill(); } });
  const rg = mesh(X, new THREE.CircleGeometry(2.7, 48), new THREE.MeshStandardMaterial({ map: rug, transparent: true, roughness: 1 }), 0.2, 0.012, 1.0, false); rg.rotation.x = -Math.PI / 2; rg.receiveShadow = true;
  const wp = ctex(512, 512, (g, w, h) => { g.fillStyle = '#2c3f3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#30453f' : '#293b36'; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = 'rgba(200,170,110,.22)'; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const x = c * 64 + 32, y = r * 64 + 32 + (c % 2) * 32; g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo(x + 10, y, x, y + 12); g.quadraticCurveTo(x - 10, y, x, y - 12); g.fill(); } }, [6, 3]);
  const brick = ctex(512, 512, (g, w, h) => { g.fillStyle = '#5c4a42'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = -1; c < 6; c++) { g.fillStyle = ['#8f4a38', '#a05540', '#7f4032', '#96503c', '#874636'][Math.floor(rnd() * 5)]; g.beginPath(); g.roundRect(c * 96 + (r % 2) * 48 + 4, r * 43 + 4, 88, 35, 4); g.fill(); } }, [4, 3]);
  box(X, 16, 7.2, 0.3, pm(wp), 0, 3.6, -5.15); box(X, 0.3, 7.2, 14, pm(brick), -7.15, 3.6, 1); box(X, 0.3, 7.2, 14, pm(wp), 7.15, 3.6, 1);
  // ốp gỗ chân tường + nẹp
  box(X, 14, 1.3, 0.12, DARKW, 0, 0.65, -4.96); box(X, 14, 0.1, 0.2, MIDW, 0, 1.34, -4.94); for (let i = 0; i < 12; i++) box(X, 0.08, 1.1, 0.04, MIDW, -6.4 + i * 1.165, 0.65, -4.88); box(X, 14, 0.16, 0.16, MIDW, 0, 0.08, -4.92);
  // xà trần
  for (let i = 0; i < 4; i++) noSh(box(X, 0.35, 0.4, 13, DARKW, -5.4 + i * 3.6, 6.7, 1)); noSh(box(X, 16, 0.3, 0.4, DARKW, 0, 6.95, -3)); noSh(box(X, 16, 0.2, 14, paint('#5a4030', { roughness: 0.95 }), 0, 7.1, 1));
}
{ // cửa sổ đêm: trăng, mái nhà, rèm
  const sky = ctex(512, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1538'); gr.addColorStop(1, '#2a3f7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.7, 1 + rnd() * 2, 0, 7); g.fill(); } g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(360, 150, 62, 0, 7); g.fill(); g.fillStyle = '#16224f'; g.beginPath(); g.arc(336, 136, 56, 0, 7); g.fill(); g.fillStyle = '#0a0f24'; let x = 0; while (x < w) { const bw = 60 + rnd() * 80, bh = 120 + rnd() * 150; g.fillRect(x, h - bh, bw, bh); g.beginPath(); g.moveTo(x - 6, h - bh); g.lineTo(x + bw / 2, h - bh - 40); g.lineTo(x + bw + 6, h - bh); g.fill(); g.fillRect(x + bw * 0.6, h - bh - 60, 14, 50); g.fillStyle = '#ffd98a'; for (let k = 0; k < 3; k++) if (rnd() > 0.4) g.fillRect(x + 12 + k * 22, h - bh + 30 + rnd() * 40, 12, 18); g.fillStyle = '#0a0f24'; x += bw + 4; } });
  const W0 = group(X, 3.4, 3.5, -4.98); plane(W0, 2.4, 3.0, bm(sky, 0.9), 0, 0, 0); [[0, 1.55, 2.7, 0.14], [0, -1.55, 2.7, 0.14], [0, 0, 2.5, 0.07], [0, 0.75, 2.5, 0.05], [0, -0.75, 2.5, 0.05]].forEach(([x, y, w, h]) => box(W0, w, h, 0.12, LITEW, x, y, 0.06)); [[-1.25, 0.14], [1.25, 0.14], [0, 0.07]].forEach(([x, w]) => box(W0, w, 3.2, 0.12, LITEW, x, 0, 0.06)); box(W0, 2.9, 0.1, 0.4, LITEW, 0, -1.65, 0.2);
  cyl(W0, 0.035, 0.035, 3.5, BRASS, 0, 1.85, 0.2, 8).rotation.z = Math.PI / 2; [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { const c = cyl(W0, 0.11, 0.14, 3.3, paint(i % 2 ? '#8f2a2e' : '#a8363a', { roughness: 0.95 }), s * (1.2 + i * 0.13), 0.15, 0.2 + (i % 2) * 0.05, 8); c.scale.z = 0.6; } sph(W0, 0.07, BRASS, s * 1.78, 1.85, 0.2); const tie = torus(W0, 0.3, 0.035, paint('#e0b040'), s * 1.45, -0.5, 0.22); tie.rotation.x = Math.PI / 2; tie.scale.set(1, 0.5, 1); });
  // chậu cây trên bệ cửa sổ
  K.plant(W0, -0.7, -1.6, 0.25, 1.5);
}
{ // bảng đen: phác hoạ bóng đèn, công thức
  const bd = ctex(1024, 640, (g, w, h) => { g.fillStyle = '#243a33'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.035)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 80 + rnd() * 120, 20 + rnd() * 30, rnd(), 0, 7); g.fill(); } g.strokeStyle = '#f2efe2'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.arc(250, 250, 130, 0.75 * Math.PI, 2.25 * Math.PI); g.lineTo(300, 430); g.lineTo(200, 430); g.closePath(); g.stroke(); g.strokeRect(200, 430, 100, 70); [450, 470, 490].forEach((y) => { g.beginPath(); g.moveTo(200, y); g.lineTo(300, y - 12); g.stroke(); }); g.beginPath(); g.moveTo(215, 430); g.lineTo(215, 300); g.lineTo(235, 270); g.lineTo(250, 300); g.lineTo(265, 270); g.lineTo(285, 300); g.lineTo(285, 430); g.stroke();
    g.strokeStyle = '#ffe37a'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.8 + i * 0.175); g.beginPath(); g.moveTo(250 + Math.cos(a) * 160, 250 + Math.sin(a) * 160); g.lineTo(250 + Math.cos(a) * 200, 250 + Math.sin(a) * 200); g.stroke(); }
    g.fillStyle = '#f2efe2'; g.font = '700 54px "Segoe Print", "Comic Sans MS"'; g.fillText('V = I × R', 520, 130); g.fillText('P = V × I', 520, 220); g.font = '700 44px "Segoe Print", "Comic Sans MS"'; g.fillStyle = '#9fe0ff'; g.fillText('1.200 giờ ?', 520, 320); g.fillStyle = '#ffb0a0'; g.fillText('thử lần 947', 520, 400);
    g.strokeStyle = '#f2efe2'; g.lineWidth = 6; g.beginPath(); g.moveTo(520, 470); g.lineTo(600, 470); g.lineTo(620, 440); g.lineTo(660, 500); g.lineTo(700, 440); g.lineTo(740, 500); g.lineTo(760, 470); g.lineTo(860, 470); g.stroke(); g.beginPath(); g.arc(900, 470, 34, 0, 7); g.stroke(); g.strokeStyle = '#ffe37a'; g.beginPath(); g.moveTo(420, 250); g.lineTo(500, 250); g.moveTo(480, 232); g.lineTo(500, 250); g.lineTo(480, 268); g.stroke(); });
  const B = group(X, -0.3, 3.55, -4.96); plane(B, 3.4, 2.1, pm(bd, { roughness: 0.95 }), 0, 0, 0.03); [[0, 1.1, 3.64, 0.12], [0, -1.1, 3.64, 0.12]].forEach(([x, y, w, h]) => box(B, w, h, 0.1, LITEW, x, y, 0.05)); [-1.76, 1.76].forEach((x) => box(B, 0.12, 2.32, 0.1, LITEW, x, 0, 0.05)); box(B, 3.4, 0.05, 0.16, LITEW, 0, -1.19, 0.12); [[-0.6, '#ffffff'], [-0.3, '#ffe37a'], [0.2, '#ff9c8a']].forEach(([x, c]) => cyl(B, 0.022, 0.022, 0.16, paint(c), x, -1.15, 0.13, 8).rotation.z = Math.PI / 2); box(B, 0.22, 0.08, 0.1, paint('#5a5048'), 0.9, -1.13, 0.13);
}
// (thử open-3d-skills) nẹp chân tường, nẹp lưng tường, nẹp treo tranh, gờ trần: quét biên dạng dọc ba bức tường
if (O3D) { const path = [[-7, 7.9], [-7, -5], [7, -5], [7, 7.9]], add = (prof, y, mat) => { const m2 = mat.clone(); m2.side = THREE.DoubleSide; mesh(X, O3.sweep(prof, path, { y, side: -1 }), m2); };
  add([[0, 0], [0.09, 0], [0.09, 0.2], [0.06, 0.25], [0.035, 0.3], [0, 0.32]], 0, MIDW); add([[0, 0], [0.05, 0.02], [0.11, 0.06], [0.11, 0.1], [0.05, 0.15], [0, 0.16]], 1.36, LITEW); add([[0, 0], [0.04, 0.02], [0.08, 0.06], [0.04, 0.1], [0, 0.11]], 5.5, MIDW); add([[0, 0], [0.05, 0], [0.09, 0.06], [0.2, 0.14], [0.26, 0.3], [0.4, 0.38], [0.42, 0.5], [0, 0.5]], 6.5, DARKW); }
// đồng hồ quả lắc
const CLK = group(X, 5.7, 4.3, -4.94), CLKH = group(CLK, 0, 0, 0.14), CLKM = group(CLK, 0, 0, 0.15), PEND = group(CLK, 0, -0.75, 0.08);
{ box(CLK, 1.0, 2.6, 0.16, DARKW, 0, -0.75, 0.02); const fc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f6efd8'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#17171c'; g.font = '900 30px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * 6.283 - 1.5708; g.fillText(s, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }); });
  const f = mesh(CLK, new THREE.CircleGeometry(0.42, 40), pm(fc, { roughness: 0.5 }), 0, 0, 0.11, false); const rm = torus(CLK, 0.44, 0.045, BRASS, 0, 0, 0.11); box(CLKH, 0.05, 0.24, 0.015, paint('#17171c'), 0, 0.12, 0); box(CLKM, 0.035, 0.36, 0.015, paint('#17171c'), 0, 0.18, 0); sph(CLK, 0.035, BRASS, 0, 0, 0.16);
  box(CLK, 0.72, 1.3, 0.02, paint('#3d2530'), 0, -1.3, 0.1); cyl(PEND, 0.012, 0.012, 0.9, BRASS, 0, -0.45, 0, 6); const bob = cyl(PEND, 0.13, 0.13, 0.03, BRASS, 0, -0.9, 0, 24); bob.rotation.x = Math.PI / 2; mesh(CLK, new THREE.ConeGeometry(0.62, 0.3, 4), DARKW, 0, 0.72, 0.02).rotation.y = Math.PI / 4; }
// kệ treo tường: chai lọ, sách, cuộn dây, bánh răng
{ const gl = (c) => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: 0.6, roughness: 0.08, clearcoat: 1 });
  [2.5, 3.55, 4.6].forEach((y, r) => { box(X, 4.4, 0.08, 0.5, MIDW, -4.6, y, -4.72); [-6.6, -4.6, -2.6].forEach((x) => { const b = box(X, 0.06, 0.34, 0.4, IRON, x, y - 0.2, -4.76); });
    let x = -6.6; let i = 0; while (x < -2.75) { const k = Math.floor(hash(r * 31 + i, 3) * 6); i++;
      if (k === 0) { const h = 0.34 + hash(i, 4) * 0.2; cyl(X, 0.1, 0.1, h, gl(['#7fd0a0', '#9fd4ff', '#e0b040', '#c98ae0'][i % 4]), x + 0.12, y + 0.04 + h / 2, -4.7, 14); cyl(X, 0.04, 0.05, 0.12, gl('#cfe6dd'), x + 0.12, y + 0.1 + h, -4.7, 10); cyl(X, 0.045, 0.045, 0.05, paint('#b98a4a'), x + 0.12, y + 0.18 + h, -4.7, 8); x += 0.3; }
      else if (k === 1) { for (let b = 0; b < 4; b++) { const h = 0.36 + hash(i * 7 + b, 5) * 0.16, w = 0.07 + hash(i * 3 + b, 6) * 0.05; box(X, w, h, 0.3, paint(['#8f2a2e', '#23405f', '#3f6a4a', '#b98a4a', '#5a3a6a'][(i + b) % 5], { roughness: 0.9 }), x + w / 2, y + 0.04 + h / 2, -4.7); x += w + 0.008; } x += 0.06; }
      else if (k === 2) { for (let b = 0; b < 3; b++) { const t = torus(X, 0.13, 0.035, COPPER, x + 0.18, y + 0.08 + b * 0.07, -4.7); t.rotation.x = Math.PI / 2; } x += 0.42; }
      else if (k === 3) { const gr = cyl(X, 0.17, 0.17, 0.05, BRASS, x + 0.2, y + 0.22, -4.68, 12); gr.rotation.x = Math.PI / 2; for (let t = 0; t < 10; t++) { const a = t / 10 * 6.283; box(X, 0.05, 0.07, 0.05, BRASS, x + 0.2 + Math.cos(a) * 0.19, y + 0.22 + Math.sin(a) * 0.19, -4.68).rotation.z = a; } x += 0.48; }
      else if (k === 4) { box(X, 0.36, 0.26, 0.34, paint('#6b4630', { roughness: 0.9 }), x + 0.2, y + 0.17, -4.7); box(X, 0.1, 0.03, 0.02, BRASS, x + 0.2, y + 0.2, -4.52); x += 0.46; }
      else { const b = sph(X, 0.13, new THREE.MeshPhysicalMaterial({ color: '#fff4d0', transparent: true, opacity: 0.45, roughness: 0.05 }), x + 0.16, y + 0.3, -4.7); cyl(X, 0.05, 0.06, 0.13, BRASS, x + 0.16, y + 0.11, -4.7, 10); x += 0.36; } } }); }
// bàn thợ dọc tường trái-sau: ê-tô, máy hát ống, bóng đèn thử, bình ắc-quy, cuộn dây, giấy tờ
const BULBS = [];
{ const T = group(X, -3.9, 0, -3.95); box(T, 5.2, 0.14, 1.5, pm(Wd.woodTex('#9a6a3c', { planks: 4 }), { roughness: 0.7 }), 0, 1.12, 0); [[-2.4, -0.6], [2.4, -0.6], [-2.4, 0.6], [2.4, 0.6]].forEach(([x, z]) => box(T, 0.16, 1.05, 0.16, DARKW, x, 0.52, z)); box(T, 4.9, 0.1, 0.1, DARKW, 0, 0.3, 0.6); box(T, 4.9, 0.36, 0.06, MIDW, 0, 0.86, 0.72); [-1.7, 0, 1.7].forEach((x) => { box(T, 1.4, 0.26, 0.03, LITEW, x, 0.86, 0.76); sph(T, 0.04, BRASS, x, 0.86, 0.8); });
  // ê-tô
  { const v = group(T, 2.1, 1.19, 0.45); box(v, 0.3, 0.1, 0.24, IRON, 0, 0.05, 0); box(v, 0.1, 0.26, 0.2, IRON, -0.08, 0.2, 0); box(v, 0.1, 0.26, 0.2, IRON, 0.14, 0.2, 0); cyl(v, 0.025, 0.025, 0.5, STEEL, 0.12, 0.16, 0, 8).rotation.z = Math.PI / 2; cyl(v, 0.015, 0.015, 0.3, STEEL, 0.38, 0.16, 0, 6); }
  // máy hát ống sáp + loa kèn
  { const p = group(T, -1.7, 1.19, 0.05); rbox(p, 0.8, 0.2, 0.5, paint('#5a3524', { roughness: 0.6 }), 0, 0.1, 0, 0.03); const c = cyl(p, 0.11, 0.11, 0.46, paint('#2a2a30', { roughness: 0.4 }), -0.05, 0.34, 0, 20); c.rotation.z = Math.PI / 2; [-0.32, 0.22].forEach((x) => box(p, 0.04, 0.26, 0.2, BRASS, x, 0.33, 0)); const hn = mesh(p, new THREE.CylinderGeometry(0.42, 0.04, 0.9, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#c9a04a', metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }), 0.28, 0.78, 0.1); hn.rotation.z = -0.9; hn.rotation.x = 0.3; cyl(p, 0.02, 0.02, 0.34, BRASS, 0.02, 0.5, 0.05, 6); const hd = cyl(p, 0.012, 0.012, 0.2, BRASS, 0.5, 0.2, 0.2, 6); hd.rotation.x = Math.PI / 2; sph(p, 0.03, paint('#17171c'), 0.5, 0.2, 0.32); }
  // dãy bóng đèn thử trên giá
  { const r = group(T, 0.35, 1.19, -0.3); box(r, 1.9, 0.08, 0.3, DARKW, 0, 0.04, 0); for (let i = 0; i < 5; i++) { const x = -0.76 + i * 0.38; cyl(r, 0.05, 0.06, 0.12, BRASS, x, 0.14, 0, 12); const on = i === 1 || i === 3; const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(on ? '#ffd27a' : '#6b5a44').multiplyScalar(on ? 2.4 : 1) }); const b = sph(r, 0.13, new THREE.MeshPhysicalMaterial({ color: '#fff3d0', transparent: true, opacity: on ? 0.55 : 0.3, roughness: 0.05, emissive: on ? '#ffb040' : '#000000', emissiveIntensity: on ? 1.4 : 0 }), x, 0.33, 0); b.castShadow = false; const f = torus(r, 0.04, 0.008, fm, x, 0.32, 0); f.castShadow = false; if (on) BULBS.push([b, fm]); } }
  // bình ắc-quy thuỷ tinh
  for (let i = 0; i < 3; i++) { const x = 1.0 + i * 0.3; cyl(T, 0.11, 0.11, 0.3, new THREE.MeshPhysicalMaterial({ color: '#bfe6d8', transparent: true, opacity: 0.5, roughness: 0.05 }), x, 1.34, -0.4, 14).castShadow = false; cyl(T, 0.1, 0.1, 0.16, paint('#3a8fb5', { transparent: true, opacity: 0.7 }), x, 1.28, -0.4, 14).castShadow = false; cyl(T, 0.012, 0.012, 0.36, COPPER, x - 0.04, 1.42, -0.4, 6); cyl(T, 0.012, 0.012, 0.36, STEEL, x + 0.04, 1.42, -0.4, 6); }
  K.cable(T, [1.04, 1.6, -0.4], [0.35 + 0.76, 1.3, -0.3], 0.12, 0.012, '#8f2a2e');
  // cuộn dây đồng, búa, cờ lê, giấy tờ, cốc
  { const c = cyl(T, 0.16, 0.16, 0.24, COPPER, -0.6, 1.31, 0.42, 20); cyl(T, 0.22, 0.22, 0.02, DARKW, -0.6, 1.2, 0.42, 20); cyl(T, 0.22, 0.22, 0.02, DARKW, -0.6, 1.43, 0.42, 20); }
  { const h = group(T, 0.5, 1.21, 0.5); h.rotation.y = 0.5; cyl(h, 0.02, 0.02, 0.42, LITEW, 0, 0, 0, 8).rotation.z = Math.PI / 2; box(h, 0.08, 0.08, 0.2, IRON, 0.2, 0, 0); }
  { const w = group(T, 1.3, 1.2, 0.5); w.rotation.y = -0.4; box(w, 0.4, 0.02, 0.05, STEEL, 0, 0, 0); torus(w, 0.05, 0.016, STEEL, 0.22, 0, 0).rotation.x = Math.PI / 2; }
  K.papers(T, -0.1, 1.195, 0.35, 0.3); K.papers(T, -1.0, 1.195, 0.55, -0.5); K.mug(T, 1.7, 1.19, 0.2, '#e8dcc0');
  // ghế đẩu + thùng bản vẽ cuộn
  { const s = group(X, -2.6, 0, -2.5); cyl(s, 0.3, 0.3, 0.07, MIDW, 0, 0.78, 0, 20); [0, 1, 2].forEach((i) => { const a = i * 2.094; const l = cyl(s, 0.03, 0.035, 0.8, DARKW, Math.cos(a) * 0.2, 0.39, Math.sin(a) * 0.2, 8); l.rotation.z = -Math.cos(a) * 0.14; l.rotation.x = Math.sin(a) * 0.14; }); torus(s, 0.2, 0.015, IRON, 0, 0.3, 0).rotation.x = Math.PI / 2; }
}
// đèn treo trần (3 chiếc) + ánh đèn ấm
const LAMPS = [[-3.6, 5.1, -2.6], [0.3, 5.3, 1.2], [4.0, 5.1, -2.2]].map(([x, y, z], i) => { const g = group(X, x, y, z); noSh(cyl(g, 0.012, 0.012, 1.6, paint('#17171c'), 0, 0.95, 0, 6)); const sh = mesh(g, new THREE.CylinderGeometry(0.1, 0.5, 0.34, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2f5a48', metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide }), 0, 0.02, 0); sh.castShadow = false; noSh(cyl(g, 0.06, 0.08, 0.12, BRASS, 0, 0.16, 0, 12)); const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(1.5) }); noSh(sph(g, 0.11, fm, 0, -0.12, 0)); const L = new THREE.PointLight('#ffc070', i === 1 ? 5 : 2.2, 9, 1.7); L.position.set(0, -0.3, 0); g.add(L); const gw = spr(g, '#ffb860', 0.35, true); gw.scale.setScalar(1.2); gw.position.y = -0.12; return { g, fm, L, gw, k: i === 1 ? 5 : 2.2 }; });
const SPOT = spotAt(X, 0.3, 6.6, 1.25, '#ffd9a6', 75, 0.5, true), CONE = lightCone(X, 0.3, 5.15, 1.2, 5.15, 3.0, '#ffd9a0', 0.075);
// ghế bành da + hai đĩa kim loại dưới sàn + hai viên bi
const CHX = 0.2, CHZ = 0.9, SEATH = 0.74;
const CHAIR = group(X, CHX, 0, CHZ);
{ const lea = paint('#8a2f2a', { roughness: 0.45 }), lea2 = paint('#74261f', { roughness: 0.5 }); rbox(CHAIR, 1.16, 0.34, 1.0, lea2, 0, 0.42, 0, 0.08); rbox(CHAIR, 0.98, 0.2, 0.86, lea, 0, 0.64, 0.04, 0.09); const bk = rbox(CHAIR, 1.16, 1.75, 0.3, lea, 0, 1.3, -0.5, 0.12); bk.rotation.x = -0.1;
  [-1, 1].forEach((s) => { rbox(CHAIR, 0.2, 0.52, 0.84, lea2, s * 0.6, 0.78, -0.06, 0.09); const rl = cyl(CHAIR, 0.12, 0.12, 0.86, lea, s * 0.6, 1.04, -0.06, 14); rl.rotation.x = Math.PI / 2; const wg = rbox(CHAIR, 0.16, 0.9, 0.42, lea2, s * 0.6, 1.62, -0.38, 0.07); wg.rotation.x = -0.1; });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) sph(CHAIR, 0.035, BRASS, -0.32 + c * 0.32, 1.1 + r * 0.38, -0.33 - r * 0.038).castShadow = false; [[-0.5, 0.42], [0.5, 0.42], [-0.5, -0.5], [0.5, -0.5]].forEach(([x, z]) => { cyl(CHAIR, 0.05, 0.035, 0.26, DARKW, x, 0.13, z, 10); }); for (let i = 0; i < 9; i++) sph(CHAIR, 0.022, BRASS, -0.52 + i * 0.13, 0.3, 0.5).castShadow = false; }
const SITLEG = group(X, CHX, 0, CHZ); [-1, 1].forEach((sd) => { const l = cyl(SITLEG, 0.024, 0.024, 0.66, paint('#2b2228'), sd * 0.13, 0.42, 0.66, 6); l.rotation.x = -0.12; rbox(SITLEG, 0.11, 0.07, 0.24, paint('#2b2228'), sd * 0.13, 0.05, 0.76, 0.03); }); SITLEG.visible = false;
const PLX = 0.98, PLZ = CHZ + 0.3;
const PLATES = [-1, 1].map((s) => { const g = group(X, CHX + s * PLX, 0.012, PLZ); const m = mesh(g, new THREE.LatheGeometry([[0, 0.012], [0.3, 0.012], [0.42, 0.075], [0.45, 0.075], [0.45, 0.06], [0.32, 0], [0, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 36), new THREE.MeshStandardMaterial({ color: '#aeb6c2', metalness: 0.55, roughness: 0.38, side: THREE.DoubleSide })); const rm = torus(g, 0.45, 0.018, IRON, 0, 0.07, 0); rm.rotation.x = Math.PI / 2; return g; });
const BALLR = 0.1, BALLS = [-1, 1].map(() => { const b = sph(X, BALLR, new THREE.MeshStandardMaterial({ color: '#9aa3b4', metalness: 0.55, roughness: 0.38 }), 0, -5, 0); b.visible = false; return b; });
const CLANG = Array.from({ length: 14 }, () => spr(X, '#fff2b0', 0, true));
// bàn con cạnh ghế: đèn dầu, sổ, bút chì
const LAMPF = [];
{ const t = group(X, 2.0, 0, 0.35); cyl(t, 0.5, 0.5, 0.06, MIDW, 0, 0.92, 0, 28); cyl(t, 0.06, 0.08, 0.9, DARKW, 0, 0.46, 0, 10); [0, 1, 2].forEach((i) => { const a = i * 2.094 + 0.5; const l = box(t, 0.5, 0.06, 0.08, DARKW, Math.cos(a) * 0.22, 0.05, Math.sin(a) * 0.22); l.rotation.y = -a; });
  const o = group(t, -0.2, 0.95, -0.15); cyl(o, 0.13, 0.1, 0.12, BRASS, 0, 0.06, 0, 16); cyl(o, 0.05, 0.07, 0.08, BRASS, 0, 0.16, 0, 12); const ch = mesh(o, new THREE.LatheGeometry([[0.06, 0], [0.11, 0.1], [0.09, 0.24], [0.045, 0.36], [0.045, 0.42]].map(([r, y]) => new THREE.Vector2(r, y)), 20), new THREE.MeshPhysicalMaterial({ color: '#fff0c8', transparent: true, opacity: 0.35, roughness: 0.04, side: THREE.DoubleSide }), 0, 0.2, 0, false); const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(2.6) }); const fl = sph(o, 0.04, fm, 0, 0.3, 0); fl.scale.y = 1.7; fl.castShadow = false; const gw = spr(o, '#ffa040', 0.4, true); gw.scale.setScalar(1.3); gw.position.y = 0.3; LAMPF.push(fl, gw);
  const nb = group(t, 0.16, 0.955, 0.12); nb.rotation.y = -0.35; box(nb, 0.36, 0.035, 0.26, paint('#6b3a24'), 0, 0.017, 0); box(nb, 0.33, 0.012, 0.23, paint('#fbf6e6'), 0, 0.04, 0); const pc = cyl(t, 0.012, 0.012, 0.24, paint('#f2c230'), 0.16, 1.0, 0.3, 6); pc.rotation.z = Math.PI / 2; pc.rotation.y = 0.4; }
// lò sưởi gang + ống khói + ấm nước
const STOVEF = [];
{ const s = group(X, 5.4, 0, -3.5); cyl(s, 0.55, 0.62, 1.3, IRON, 0, 0.85, 0, 20); cyl(s, 0.62, 0.62, 0.08, IRON, 0, 1.52, 0, 20); cyl(s, 0.66, 0.66, 0.1, IRON, 0, 0.2, 0, 20); [0, 1, 2, 3].forEach((i) => { const a = i * 1.57 + 0.78; cyl(s, 0.05, 0.04, 0.2, IRON, Math.cos(a) * 0.5, 0.08, Math.sin(a) * 0.5, 8); }); const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a1a').multiplyScalar(2.2) }); const d = box(s, 0.5, 0.42, 0.06, fm, -0.1, 0.8, 0.56); d.rotation.y = -0.2; d.castShadow = false; STOVEF.push(fm); for (let i = 0; i < 4; i++) { const b = box(s, 0.04, 0.44, 0.08, IRON, -0.3 + i * 0.135, 0.8, 0.585); b.rotation.y = -0.2; } const pp = cyl(s, 0.14, 0.14, 3.2, IRON, 0.1, 3.1, -0.2, 14); const el = cyl(s, 0.14, 0.14, 1.4, IRON, 0.1, 4.7, -0.9, 14); el.rotation.x = Math.PI / 2;
  const k = group(s, 0.05, 1.56, 0.05); sph(k, 0.24, COPPER, 0, 0.16, 0).scale.y = 0.75; cyl(k, 0.1, 0.12, 0.05, COPPER, 0, 0.35, 0, 14); const sp = cyl(k, 0.03, 0.05, 0.3, COPPER, 0.28, 0.24, 0, 8); sp.rotation.z = -0.9; const hd = torus(k, 0.17, 0.018, IRON, 0, 0.36, 0); hd.scale.y = 0.8;
  const st = spr(s, '#fff0e0', 0.0); STOVEF.push(st); const L = new THREE.PointLight('#ff8030', 9, 6, 1.8); L.position.set(-0.2, 0.8, 1.0); s.add(L); STOVEF.push(L); }
// máy phát điện quay tay: bánh đà lớn, cuộn dây, dây cu-roa
const FLY = group(X, -5.3, 1.25, 1.4);
{ const b = group(X, -5.3, 0, 1.4); rbox(b, 1.5, 0.3, 2.4, DARKW, 0, 0.15, 0, 0.04); [-0.32, 0.32].forEach((x) => { box(b, 0.12, 1.0, 0.3, IRON, x, 0.8, 0); }); const ax = cyl(b, 0.05, 0.05, 0.9, STEEL, 0, 1.25, 0, 10); ax.rotation.z = Math.PI / 2; const rim = torus(FLY, 0.85, 0.07, IRON, 0, 0, 0); rim.rotation.y = Math.PI / 2; for (let i = 0; i < 6; i++) { const s = box(FLY, 0.05, 1.7, 0.06, IRON, 0, 0, 0); s.rotation.x = i * Math.PI / 6; } const hb = cyl(FLY, 0.14, 0.14, 0.2, BRASS, 0, 0, 0, 14); hb.rotation.z = Math.PI / 2;
  const dn = group(b, 0, 0.3, -0.8); const cs = cyl(dn, 0.34, 0.34, 0.7, COPPER, 0, 0.4, 0, 20); cs.rotation.z = Math.PI / 2; [-0.4, 0.4].forEach((x) => { const e = cyl(dn, 0.4, 0.4, 0.1, IRON, x, 0.4, 0, 20); e.rotation.z = Math.PI / 2; }); box(dn, 1.0, 0.12, 0.8, IRON, 0, 0.02, 0); const pl = cyl(dn, 0.16, 0.16, 0.12, STEEL, 0.55, 0.4, 0, 14); pl.rotation.z = Math.PI / 2;
  [0.78, -0.78].forEach((dy, i) => { const bl = box(b, 0.04, 0.03, 0.95, paint('#3a2a1e', { roughness: 1 }), 0.55, 1.25 + dy * (i ? 0.2 : 0.2) - (i ? 0.25 : -0.1), -0.42); bl.rotation.x = i ? -0.5 : 0.45; });
  [[0.5, '#d8262c'], [0.7, '#2f7de0']].forEach(([x, c], i) => { cyl(b, 0.035, 0.035, 0.16, BRASS, x - 0.6, 0.38, 0.9, 8); sph(b, 0.05, paint(c), x - 0.6, 0.48, 0.9); }); }
// thùng gỗ, thùng rượu cắm bản vẽ cuộn, thang, giá treo áo mũ, chồng sách
{ Wd.crate(X, 5.9, 0, 1.4, 0.62); Wd.crate(X, 5.7, 0.62, 1.5, 0.45); Wd.crate(X, 4.9, 0, 2.2, 0.5); const br = Wd.barrel(X, -6.2, 0, -3.0, 1.0);
  { const g = group(X, -6.0, 0, -1.4); cyl(g, 0.36, 0.3, 0.7, MIDW, 0, 0.35, 0, 16); [0.2, 0.55].forEach((y) => torus(g, 0.34, 0.02, IRON, 0, y, 0).rotation.x = Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = cyl(g, 0.055, 0.055, 1.1 + hash(i, 12) * 0.5, paint(i % 2 ? '#f4ead0' : '#cfe0ee', { roughness: 0.9 }), Math.cos(a) * 0.15, 0.95, Math.sin(a) * 0.15, 10); r.rotation.z = Math.cos(a) * 0.16; r.rotation.x = Math.sin(a) * 0.16; } }
  { const l = group(X, -6.75, 0, 3.6); l.rotation.z = -0.16; [-0.3, 0.3].forEach((z) => box(l, 0.07, 4.4, 0.07, LITEW, 0, 2.2, z)); for (let i = 0; i < 9; i++) box(l, 0.05, 0.05, 0.6, LITEW, 0, 0.45 + i * 0.45, 0); }
  { const r = group(X, 6.3, 0, -0.9); cyl(r, 0.04, 0.05, 2.5, DARKW, 0, 1.25, 0, 10); cyl(r, 0.3, 0.34, 0.06, DARKW, 0, 0.03, 0, 16); for (let i = 0; i < 4; i++) { const a = i * 1.57; const h = cyl(r, 0.018, 0.018, 0.3, BRASS, Math.cos(a) * 0.12, 2.3, Math.sin(a) * 0.12, 6); h.rotation.z = -Math.cos(a) * 0.9; h.rotation.x = Math.sin(a) * 0.9; } const ht = group(r, -0.26, 2.42, 0); ht.rotation.z = 0.3; cyl(ht, 0.3, 0.3, 0.03, paint('#2a2a30', { roughness: 0.9 }), 0, 0, 0, 20); cyl(ht, 0.18, 0.19, 0.24, paint('#2a2a30', { roughness: 0.9 }), 0, 0.13, 0, 20); cyl(ht, 0.192, 0.192, 0.05, paint('#8f2a2e'), 0, 0.04, 0, 20);
    const ct = rbox(r, 0.5, 1.3, 0.16, paint('#4a3f52', { roughness: 0.95 }), 0.06, 1.5, 0.2, 0.07); ct.rotation.z = 0.04; rbox(r, 0.14, 1.0, 0.14, paint('#4a3f52', { roughness: 0.95 }), 0.36, 1.55, 0.2, 0.06).rotation.z = -0.1; }
  { const s = group(X, 3.2, 0, -3.9); [['#8f2a2e', 0.5, 0.1], ['#23405f', 0.46, 0.08], ['#3f6a4a', 0.5, 0.12], ['#b98a4a', 0.4, 0.07]].forEach(([c, w, h], i) => { const b = box(s, w, h, 0.34, paint(c, { roughness: 0.9 }), (i % 2) * 0.04, 0.05 + i * 0.1, 0); b.rotation.y = (i % 2 ? 0.2 : -0.15); }); }
  // khung bản vẽ sáng chế treo tường
  [[1.95, 5.3, '#f4ead0'], [5.6, 2.3, '#e9dcc0']].forEach(([x, y, c], i) => { const t = ctex(256, 320, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a4a6a'; g.lineWidth = 4; if (i === 0) { g.beginPath(); g.arc(128, 130, 70, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const a = k * 0.785; g.beginPath(); g.moveTo(128, 130); g.lineTo(128 + Math.cos(a) * 70, 130 + Math.sin(a) * 70); g.stroke(); } g.strokeRect(60, 230, 136, 40); } else { g.strokeRect(50, 60, 156, 90); g.beginPath(); g.moveTo(128, 150); g.lineTo(128, 250); g.moveTo(80, 250); g.lineTo(176, 250); g.stroke(); g.beginPath(); g.arc(128, 105, 28, 0, 7); g.stroke(); } g.fillStyle = '#3a4a6a'; g.font = '700 22px Georgia'; g.fillText(i ? 'Fig. 2' : 'Fig. 1', 20, 34); }); plane(X, 0.8, 1.0, pm(t), x, y, -4.97); [[0, 0.52, 0.92, 0.07], [0, -0.52, 0.92, 0.07]].forEach(([dx, dy, w, h]) => box(X, w, h, 0.06, DARKW, x + dx, y + dy, -4.95)); [-0.44, 0.44].forEach((dx) => box(X, 0.07, 1.1, 0.06, DARKW, x + dx, y, -4.95)); });
}
// lớp "lơ mơ": các ý tưởng trôi quanh đầu, nối với nhau bằng vệt sáng; chữ Z bay lên
const DRM = group(X, CHX, 0, CHZ), DICON = ['💡', '⚙️', '🎵', '🔑', '⚡', '🧲', '📐', '❓'].map((c) => { const s = spr(DRM, '#ffffff', 0, false, emo(c)); s.renderOrder = 5; return s; });
const DLINE = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 6), 3)), new THREE.LineBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0, fog: false })); DLINE.frustumCulled = false; DRM.add(DLINE);
const DGLOW = Array.from({ length: 10 }, (_, i) => { const s = spr(DRM, ['#b79cff', '#8fc8ff', '#ffb0e0'][i % 3], 0, true); return s; });
const ZTEX = txt('Z', 128, 128, { color: '#ffffff', font: '900 100px "Segoe UI"' }), ZZZ = Array.from({ length: 4 }, () => spr(X, '#dfe8ff', 0, false, ZTEX));
const IDEA = spr(X, '#ffffff', 0, false, emo('💡')), IDEAG = spr(X, '#ffe080', 0, true); IDEA.renderOrder = 6;
const DUSTX = Array.from({ length: 40 }, () => spr(X, '#ffe6c0', 0, true));

// ------------------------------ PHÒNG NGHIÊN CỨU (Paris, 2021) ------------------------------
const L = SETS.lab;
const TIMER = { cv: null, tex: null, last: '' }, SCR = [];
{ const tl = ctex(512, 512, (g, w, h) => { g.fillStyle = '#39424f'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#525e6e' : '#475362'; g.fillRect(c * 128 + 2, r * 128 + 2, 124, 124); } }, [5, 8]);
  box(L, 20, 0.2, 30, pm(tl, { roughness: 0.35 }), 0, -0.1, 9); const wl = paint('#55637a', { roughness: 0.95 }); noSh(box(L, 20, 0.2, 30, paint('#2a3140', { roughness: 1 }), 0, 6.5, 9)); box(L, 20, 7, 0.3, wl, 0, 3.5, -5.15); box(L, 0.3, 7, 30, wl, -9.15, 3.5, 9); box(L, 0.3, 7, 30, wl, 9.15, 3.5, 9); box(L, 19.4, 0.5, 0.06, paint('#2f7de0'), 0, 1.2, -4.97); box(L, 19.4, 0.14, 0.1, paint('#c9ced9'), 0, 0.07, -4.95);
  // cửa sổ lớn nhìn ra Paris
  const pr = ctex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1638'); gr.addColorStop(1, '#3a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.6, 1 + rnd() * 1.6, 0, 7); g.fill(); } g.fillStyle = 'rgba(120,140,200,.35)'; [[150, 90, 70], [230, 100, 50], [700, 70, 60], [780, 86, 44], [470, 130, 40]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.6, 0, 0, 7); g.fill(); });
    g.fillStyle = '#e8b860'; g.beginPath(); g.moveTo(300, 420); g.quadraticCurveTo(352, 330, 366, 210); g.lineTo(372, 90); g.lineTo(378, 60); g.lineTo(384, 90); g.lineTo(390, 210); g.quadraticCurveTo(404, 330, 456, 420); g.lineTo(424, 420); g.quadraticCurveTo(378, 330, 332, 420); g.closePath(); g.fill(); g.fillRect(346, 300, 64, 9); g.fillRect(358, 230, 40, 8);
    let x = 0; while (x < w) { const bw = 90 + rnd() * 90, bh = 110 + rnd() * 90; g.fillStyle = ['#2a3352', '#252d49', '#303a5c'][Math.floor(rnd() * 3)]; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#1a2038'; g.beginPath(); g.moveTo(x - 3, h - bh); g.lineTo(x + 10, h - bh - 34); g.lineTo(x + bw - 10, h - bh - 34); g.lineTo(x + bw + 3, h - bh); g.fill(); g.fillStyle = '#a0522d'; g.fillRect(x + bw * 0.3, h - bh - 52, 10, 20); g.fillRect(x + bw * 0.6, h - bh - 50, 10, 18); for (let r = 0; r < 4; r++) for (let c = 0; c < Math.floor(bw / 26); c++) { g.fillStyle = rnd() > 0.55 ? '#ffd98a' : '#1a2038'; g.fillRect(x + 10 + c * 26, h - bh + 14 + r * 30, 12, 20); } x += bw + 2; } });
  const wd = group(L, -4.6, 3.5, -4.98); plane(wd, 7.4, 3.4, bm(pr, 0.9), 0, 0, 0); [[0, 1.74, 7.7, 0.14], [0, -1.74, 7.7, 0.14]].forEach(([x, y, w, h]) => box(wd, w, h, 0.14, paint('#3a4150'), x, y, 0.06)); [-3.78, -1.26, 1.26, 3.78].forEach((x) => box(wd, 0.12, 3.5, 0.14, paint('#3a4150'), x, 0, 0.06)); box(wd, 7.9, 0.08, 0.36, paint('#f4f6f8'), 0, -1.84, 0.18); K.plant(wd, -3.0, -1.8, 0.2, 2.0); K.plant(wd, 2.9, -1.8, 0.2, 1.7);
  // màn hình lớn: đồng hồ đếm ngược 20 phút
  TIMER.cv = document.createElement('canvas'); TIMER.cv.width = 768; TIMER.cv.height = 432; TIMER.tex = new THREE.CanvasTexture(TIMER.cv); TIMER.tex.colorSpace = THREE.SRGBColorSpace;
  const tv = group(L, 2.2, 3.7, -4.94); rbox(tv, 3.5, 2.05, 0.1, paint('#17171c', { roughness: 0.4 }), 0, 0, 0, 0.04); plane(tv, 3.3, 1.86, new THREE.MeshBasicMaterial({ map: TIMER.tex }), 0, 0, 0.06);
  plane(L, 3.4, 0.5, new THREE.MeshBasicMaterial({ map: txt('PHÒNG NGHIÊN CỨU GIẤC NGỦ — PARIS 2021', 1024, 150, { color: '#2a2f45', font: '900 46px "Segoe UI"' }), transparent: true }), 2.2, 5.15, -4.97);
  // đèn trần
  [-5, 0, 5].forEach((x) => { const c = K.ceilingLight(L, 2.4, 0.7, x, 6.36, 0.5, '#8fa4c8', 0.5); c.traverse((o) => { o.castShadow = false; }); });
  // bàn làm việc của nhà khoa học: máy tính, bàn phím, cốc, giấy
  { const d = group(L, 7.9, 0, 3.4); d.rotation.y = -Math.PI / 2; rbox(d, 2.6, 0.08, 1.2, paint('#c9d2dc', { roughness: 0.4 }), 0, 1.05, 0, 0.02); { const dl = new THREE.PointLight('#9fc4ff', 5, 6, 1.6); dl.position.set(0, 2.2, 0.6); d.add(dl); } [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]].forEach(([x, z]) => cyl(d, 0.035, 0.035, 1.02, STEEL, x, 0.51, z, 8)); const st = ctex(512, 320, (g, w, h) => { g.fillStyle = '#0d1524'; g.fillRect(0, 0, w, h); ['#4ade80', '#60a5fa', '#f472b6', '#fbbf24'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = 50 + k * 70 + Math.sin(x * (0.03 + k * 0.02)) * (16 - k * 3) + Math.sin(x * 0.11 + k) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); }); rbox(d, 1.3, 0.8, 0.05, paint('#17171c'), -0.2, 1.62, -0.3, 0.02); plane(d, 1.22, 0.72, bm(st, 1.2), -0.2, 1.62, -0.27); cyl(d, 0.03, 0.03, 0.2, paint('#17171c'), -0.2, 1.17, -0.32, 8); box(d, 0.4, 0.02, 0.24, paint('#17171c'), -0.2, 1.1, -0.3); K.keyboard(d, -0.2, 1.09, 0.2); K.mug(d, 0.8, 1.09, 0.1, '#2f7de0'); K.papers(d, 0.75, 1.092, -0.25, 0.4); K.chair(L, 6.8, 3.4, Math.PI / 2, '#2f3b57'); }
}
// ba ghế ngả cho người thử + máy đo sóng não cạnh mỗi ghế
const RECX = [-4.0, -1.7, 0.6], RECZ = 0.6, RSEAT = 0.74;
RECX.forEach((x, i) => { const g = group(L, x, 0, RECZ), up = paint(['#3a6fa8', '#3f8f7a', '#7a5aa8'][i], { roughness: 0.6 }), dk = paint('#2a2f45', { roughness: 0.5 }); rbox(g, 1.05, 0.2, 0.95, up, 0, 0.62, 0, 0.08); const bk = rbox(g, 1.05, 1.7, 0.22, up, 0, 1.35, -0.62, 0.1); bk.rotation.x = -0.32; const hr = rbox(g, 0.6, 0.3, 0.2, dk, 0, 2.12, -0.9, 0.08); hr.rotation.x = -0.32; const ft = rbox(g, 0.95, 0.16, 0.7, up, 0, 0.5, 0.85, 0.07); ft.rotation.x = 0.25; [-1, 1].forEach((s) => { rbox(g, 0.14, 0.12, 0.8, dk, s * 0.6, 0.92, -0.05, 0.05); box(g, 0.08, 0.34, 0.08, dk, s * 0.6, 0.72, 0.2); }); cyl(g, 0.07, 0.07, 0.42, STEEL, 0, 0.3, 0, 12); cyl(g, 0.5, 0.52, 0.07, dk, 0, 0.05, 0, 24); [-1, 1].forEach((sd) => { const l = cyl(g, 0.024, 0.024, 0.7, paint('#2b2228'), sd * 0.13, 0.66, 0.8, 6); l.rotation.x = 1.57 + 0.25; rbox(g, 0.11, 0.24, 0.08, paint('#2b2228'), sd * 0.13, 0.66, 1.2, 0.03); });
  // xe máy đo
  const c = group(L, x + 1.25, 0, RECZ - 1.0); c.rotation.y = -0.35; rbox(c, 0.6, 0.9, 0.5, paint('#e9edf2', { roughness: 0.5 }), 0, 0.6, 0, 0.04); [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]].forEach(([dx, dz]) => sph(c, 0.06, paint('#17171c'), dx, 0.07, dz)); cyl(c, 0.03, 0.03, 0.55, STEEL, 0, 1.3, 0, 8); rbox(c, 0.86, 0.56, 0.06, paint('#17171c'), 0, 1.75, 0.03, 0.02);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 240; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; plane(c, 0.8, 0.5, new THREE.MeshBasicMaterial({ map: tx }), 0, 1.75, 0.065); SCR.push({ cv, tx, last: -1 }); [0, 1, 2].forEach((k) => { box(c, 0.1, 0.03, 0.02, lit(['#4ade80', '#fbbf24', '#f87171'][k], 1.8), -0.16 + k * 0.16, 0.9, 0.255); }); K.cable(L, [x + 1.1, 1.0, RECZ - 0.85], [x + 0.2, 2.2, RECZ - 0.75], 0.5, 0.014, '#c9ced9'); spotAt(L, x, 6.3, RECZ + 0.3, '#dfe9ff', 60, 0.36, i === 1); lightCone(L, x, 6.3, RECZ + 0.3, 6.3, 2.3, '#cfe0ff', 0.05); });
// chai nhựa rơi (đồ vật trong tay người thử) — bản 3D để rơi xuống sàn
const BOTS = RECX.map(() => { const g = group(L, 0, -5, 0); cyl(g, 0.07, 0.07, 0.3, new THREE.MeshPhysicalMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.75, roughness: 0.08 }), 0, 0, 0, 12).castShadow = true; cyl(g, 0.035, 0.035, 0.06, paint('#2f7de0'), 0, 0.18, 0, 10); cyl(g, 0.072, 0.072, 0.1, paint('#ffffff'), 0, 0, 0, 12); g.visible = false; return g; });
// bảng trắng: bài toán dãy số có lối tắt giấu kín
const WBHI = [];
{ const wb = ctex(1024, 640, (g, w, h) => { g.fillStyle = '#fbfcfd'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2f45'; g.font = '900 54px "Segoe UI"'; g.textAlign = 'left'; g.fillText('BÀI TOÁN', 50, 80); g.font = '900 78px Consolas, monospace'; const rows = ['1 1 4 4 9 4 9 4', '1 4 9 9 4 9 4 →', '  ? ? ? ? ? ? ?']; rows.forEach((r, i) => { g.fillStyle = i === 2 ? '#d8262c' : '#2a2f45'; g.fillText(r, 60, 200 + i * 120); }); g.fillStyle = '#6b7280'; g.font = '700 34px "Segoe UI"'; g.fillText('giải từng bước… hay có lối tắt?', 60, 560); });
  const B = group(L, 6.7, 3.3, -4.97); B.scale.setScalar(0.8); plane(B, 4.2, 2.6, pm(wb, { roughness: 0.3 }), 0, 0, 0.02); [[0, 1.34, 4.4, 0.1], [0, -1.34, 4.4, 0.1]].forEach(([x, y, w, h]) => box(B, w, h, 0.08, STEEL, x, y, 0.04)); [-2.15, 2.15].forEach((x) => box(B, 0.1, 2.78, 0.08, STEEL, x, 0, 0.04)); box(B, 1.2, 0.05, 0.14, STEEL, 0, -1.42, 0.1); const hi = plane(B, 3.3, 0.5, new THREE.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: 0 }), -0.35, -0.42, 0.03); WBHI.push(hi); }
// biểu đồ 3 cột nổi giữa phòng: THỨC 30% — LƠ MƠ 83% — NGỦ SÂU 14%
const BARS = group(L, 5.0, 0, 1.6), BAR = [['THỨC', '30%', '#e2574c', 0.3], ['LƠ MƠ', '83%', '#f2b01e', 0.83], ['NGỦ SÂU', '14%', '#5a6fb8', 0.14]].map(([nm, pc, col, v], i) => { const x = (i - 1) * 1.35; rbox(BARS, 1.1, 0.12, 1.1, paint('#2a2f45'), x, 0.06, 0, 0.03); const b = rbox(BARS, 0.9, 1, 0.9, paint(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0.3 }), x, 0.62, 0, 0.06); const lb = plane(BARS, 1.25, 0.42, new THREE.MeshBasicMaterial({ map: txt(nm, 384, 128, { bg: '#ffffff', color: '#2a2f45', font: '900 70px "Segoe UI"' }), transparent: true }), x, 0.34, 0.62); lb.rotation.x = -0.5; const pt = spr(BARS, '#ffffff', 0, false, txt(pc, 320, 160, { color: '#ffffff', font: '900 120px "Segoe UI"', bg: col, r: 30 })); pt.scale.set(1.1, 0.55, 1); return { b, pt, v, x }; });
BARS.visible = false; spotAt(L, 5.0, 6.3, 1.9, '#ffffff', 55, 0.5, false);
const HMAX = 3.6;
function drawTimer(s, sub) { if (TIMER.last === s + sub) return; TIMER.last = s + sub; const g = TIMER.cv.getContext('2d'), w = 768, h = 432; g.fillStyle = '#0d1524'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dd3fc'; g.font = '900 48px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sub, w / 2, 70); g.fillStyle = '#ffffff'; g.font = '900 210px Consolas, monospace'; g.fillText(s, w / 2, 250); g.fillStyle = '#4ade80'; g.fillRect(60, 380, 648, 14); TIMER.tex.needsUpdate = true; }
// màn hình sóng não: k = 0 thức (sóng nhanh, nhỏ), 1 lơ mơ (sóng chậm vừa), 2 ngủ sâu (sóng to, chậm)
function drawEEG(i, t, k) { const S = SCR[i], q = Math.floor(t * 10) + k * 1000; if (S.last === q) return; S.last = q; const g = S.cv.getContext('2d'), w = 384, h = 240; g.fillStyle = '#0d1524'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(125,211,252,.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } const col = ['#4ade80', '#fbbf24', '#818cf8'][k], f = [0.5, 0.16, 0.06][k], a = [10, 22, 40][k]; g.strokeStyle = col; g.lineWidth = 4; [80, 160].forEach((y0, r) => { g.beginPath(); for (let x = 0; x < w; x += 3) { const y = y0 + Math.sin((x + t * 160) * f + r) * a * (0.6 + 0.4 * Math.sin(x * 0.02 + r)) + Math.sin((x + t * 200) * f * 3.1) * a * 0.25; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); g.fillStyle = col; g.font = '900 30px "Segoe UI"'; g.textAlign = 'left'; g.fillText(['THỨC', 'LƠ MƠ', 'NGỦ SÂU'][k], 14, 30); S.tx.needsUpdate = true; }
drawTimer('20:00', 'NGHỈ'); SCR.forEach((_, i) => drawEEG(i, 0, 0));

// ---------- v4 (skill nguoi-que-3d-short): vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh ----------
const FG = { books: group(X, 0, -50, 0), jar: group(X, 0, -50, 0), plant: group(L, 0, -50, 0), mug: group(L, 0, -50, 0) };
{ const c = ['#8e2f2a', '#2f5d8a', '#c9a04a', '#3f7a4a']; [0, 1, 2, 3].forEach((i) => { const b = box(FG.books, 0.56 - i * 0.04, 0.11, 0.38, paint(c[i], { roughness: 0.85 }), (i % 2 ? 0.03 : -0.02), 0.06 + i * 0.115, 0); b.rotation.y = (i % 2 ? 0.12 : -0.08); box(FG.books, 0.5 - i * 0.04, 0.085, 0.34, paint('#f1e6c8'), (i % 2 ? 0.05 : 0), 0.06 + i * 0.115, 0.03); }); }
{ const gl = paint('#5f8f9c', { roughness: 0.35 }); cyl(FG.jar, 0.16, 0.16, 0.42, gl, 0, 0.21, 0, 24); cyl(FG.jar, 0.17, 0.17, 0.06, BRASS, 0, 0.45, 0, 24); [[0.05, 0.08], [-0.06, 0.16], [0.02, 0.27]].forEach(([x, y], i) => { const g2 = cyl(FG.jar, 0.08, 0.08, 0.03, i % 2 ? COPPER : BRASS, x, y, 0, 10); g2.rotation.x = 1.2 + i; }); }
{ cyl(FG.plant, 0.16, 0.12, 0.26, paint('#c4643c', { roughness: 0.9 }), 0, 0.13, 0, 16); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + (i % 3) * 0.05; const l = sph(FG.plant, 0.11, paint(i % 2 ? '#3f8f4e' : '#5aa85a', { roughness: 0.8 }), Math.cos(a) * r, 0.34 + (i % 4) * 0.09, Math.sin(a) * r); l.scale.set(1, 0.6, 1.4); l.rotation.y = a; } }
{ cyl(FG.mug, 0.1, 0.09, 0.2, paint('#e8eef6', { roughness: 0.5 }), 0, 0.1, 0, 18); cyl(FG.mug, 0.088, 0.088, 0.01, paint('#5a3520'), 0, 0.195, 0, 18); const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 16), paint('#e8eef6')); h.position.set(0.11, 0.1, 0); FG.mug.add(h); }
Object.values(FG).forEach((g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); g.visible = false; });
// mỗi khung: đặt tiền cảnh (nếu cảnh có fg) ở góc dưới khung, cách máy ~0.38 khoảng lấy nét; đặt nhoè theo cỡ cảnh
function shotFX(sh, cl) {
  const fd = camera.position.distanceTo(cl);
  dofPass.uniforms.focus.value = fd; dofPass.uniforms.cinf.value = sh.dof || 0;
  Object.values(FG).forEach((g) => { g.visible = false; });
  if (!sh.fg) return;
  const [name, side] = sh.fg, g = FG[name]; camera.updateMatrixWorld();
  const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), U = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), F = camera.getWorldDirection(new THREE.Vector3());
  const d = fd * 0.5, hh = d * Math.tan(camera.fov * Math.PI / 360), hw = hh * camera.aspect;
  const p = camera.position.clone().addScaledVector(F, d).addScaledVector(R, side * hw * 0.9).addScaledVector(U, -hh * 1.08);
  g.parent.worldToLocal(p); g.position.copy(p); g.rotation.set(0, Math.atan2(F.x, F.z) + Math.PI + side * 0.4, 0); g.visible = true;
}
// ====== tập 8 "Ngủ gật cầm bi": cắt cảnh ngắn (mỗi cảnh <= ~3 giây), xưởng đêm -> lơ mơ -> phòng nghiên cứu -> xưởng ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], hang2: [[156, 84, 60], [250, 318, 150]], rest: [[110, 110, 60], [150, 250, 120]], show: [[96, 60, 60], [130, -110, 130]], write: [[120, 60, 80], [70, 150, 190]], scratch: [[150, -60, 40], [90, -250, 70]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const SL = { eyes: 'closed', brows: false, mouth: 'dash', mouthY: 22 }, BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SCARED = { ...WIDE, sweat: true }, HAPPY = { eyes: 'happy', mouth: 'laugh' };
const HO = 3.5, HP2 = 3.3, HT = 3.4;
const ongS = makeChar(X, ONG, {}, HO, SEATH), ong = makeChar(X, ONG, {}, HO), phu = makeChar(X, PHU, {}, HP2), phuS = makeChar(X, PHU, {}, HP2, SEATH), kh = makeChar(L, KH, {}, HO), thu = THU.map((f) => makeChar(L, f, {}, HT, RSEAT));
const SITZ = CHZ + 0.56, sitDrop = (c) => SEATH / c.Hc * 1400;
// vị trí bàn tay (toạ độ thế giới) của nhân vật vừa vẽ có kit({ rec: 1 })
const handW = (c, sd) => { const HP = globalThis.HANDP; if (!HP || !HP[sd]) return null; c.m.updateWorldMatrix(true, false); return c.m.localToWorld(new THREE.Vector3((HP[sd][0] - 750) / 1400 * c.Hc, (840 - HP[sd][1]) / 1400 * c.Hc, 0.04)); };
function fall(y0, fy, tau, e = 0.42) { let y = y0, vy = 0, n = 0, tl = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; if (vy < -0.5) { vy = -vy * e; n++; tl = k * dt; } else vy = 0; } } return [y, n, tl]; }
// đạo cụ thêm
const QM = spr(X, '#ffffff', 0, false, emo('❓')), BELL = spr(X, '#ffffff', 0, false, emo('🔔')), HALO = Array.from({ length: 3 }, () => spr(X, '#ffcf8a', 0, true)); QM.renderOrder = BELL.renderOrder = 6; HALO.forEach((h) => { h.renderOrder = -1; });
const SPOON = group(X, 0, -5, 0); { const m = metal('#d5dae3', { roughness: 0.2 }); const h = cyl(SPOON, 0.012, 0.016, 0.3, m, 0, 0.12, 0, 8); const b = sph(SPOON, 0.06, m, 0, -0.07, 0); b.scale.set(0.8, 1.1, 0.35); SPOON.visible = false; }
const LIDEA = spr(L, '#ffffff', 0, false, emo('💡')), LIDG = spr(L, '#ffe080', 0, true), LZ = Array.from({ length: 4 }, () => spr(L, '#dfe8ff', 0, false, ZTEX)), LHALO = Array.from({ length: 4 }, () => spr(L, '#cfe0ff', 0, true)); LIDEA.renderOrder = 6;
const PAPER = Array.from({ length: 5 }, (_, i) => { const p = mesh(X, new THREE.IcosahedronGeometry(0.09, 0), paint('#f4ead0', { roughness: 1, flatShading: true }), -3.0 + i * 0.42 - (i % 2) * 0.2, 0.08, -2.6 + (i % 3) * 0.35); p.visible = false; return p; });

// mốc thời gian chính
const T10 = Wq(10), DROP1 = Wq(9) - 0.42, TM = Wq(14) - 0.2, T18 = Wq(18) - 0.15, T19 = Wq(19) - 0.15, T20 = Wq(20) - 0.15, DROP2 = Wq(20) + 0.2, T20B = DROP2 + 0.75, TLAB = Wq(21) - 0.2, TEND = Wq(28) - 0.2, T29 = Wq(29) - 0.15, DROP3 = Wq(30) + 0.35, TBOT = Wq(25) + 0.2;
const talk = (t, a, b) => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : 'dash') : null);
const headY = (c, sit) => (sit ? SEATH + 1.37 * c.Hc / 3.5 : 2.49 * c.Hc / 3.5);

function sitOng(t, o = {}) { const br = 0.018 * Math.sin(t * (o.slow ? 1.3 : 2.1));
  ongS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf(o.armL || 'hang'), armR: armOf(o.armR || 'hang'), sitLegs: sitDrop(ongS), bow: br + (o.bow || 0), tilt: o.tilt || 0, headY: o.headY || 0, nod: o.nod || 0 }, face: o.face || SL, prop: kit({ rec: 1 }) } });
  ST.balls = { c: ongS, drop: o.drop }; ST.head = [CHX, headY(ongS, true), SITZ]; }

function direct(t) {
  ST = {}; FLASH = 0; QM.material.opacity = BELL.material.opacity = 0; SPOON.visible = false; HALO.forEach((h) => { h.material.opacity = 0; }); LHALO.forEach((h) => { h.material.opacity = 0; }); LIDEA.material.opacity = LIDG.material.opacity = 0; LZ.forEach((s) => { s.material.opacity = 0; }); PAPER.forEach((p) => { p.visible = false; });
  const halo = (i, x, y, z, k = 1) => { const h = HALO[i]; h.position.set(x, y, z - 0.2); h.scale.setScalar(2.7); h.material.opacity = 0.2 * k; };
  if (t < TLAB) {
    // ================= XƯỞNG: ông chủ ngủ gật cầm bi =================
    if (t < T10) {                                   // ngồi ngủ -> "cả hai" -> ngả đầu -> tay lỏng -> bi rơi -> choang
      const both = t > Wq(4) - 0.25 && t < Wq(5) - 0.15, back = smooth((t - Wq(5)) / 0.8), loose = smooth((t - Wq(7)) / 0.9), hit = t > Wq(9);
      const face = hit ? WIDE : both ? { eyes: ['bored', 'closed'], brows: false, mouth: talk(t, Wq(4), Wq(4) + 0.5) || 'smirk' } : SL;
      const d = t > DROP1 ? { R: t - DROP1, L: Math.max(0, t - DROP1 - 0.05) } : undefined;
      sitOng(t, { face, tilt: 0.07 * back * (hit ? 0 : 1), headY: -14 * back * (hit ? 0 : 1), nod: -0.12 * back * (hit ? 0 : 1), slow: t > Wq(6), armL: lerpPts(ARM.hang, ARM.hang2, loose), armR: lerpPts(ARM.hang, ARM.hang2, loose), drop: d, bow: hit ? -0.1 * bell((t - Wq(9) - 0.12) / 0.2) : 0 });
      ST.zzz = t < Wq(4) - 0.4 ? 1 : (t > Wq(6) && !hit ? smooth((t - Wq(6)) / 0.8) : 0); ST.lampK = 1 - 0.25 * smooth((t - Wq(6)) / 1.5) + (hit ? 0.25 : 0);
      ST.clang = (t - Wq(9) + 0.02) / 0.6; if (hit) FLASH = 0.5 * bell((t - Wq(9) - 0.05) / 0.12);
      halo(0, CHX, ST.head[1], SITZ);
    } else if (t < TM) {                             // bật dậy, chộp bút, viết lia lịa
      const k = smooth((t - T10) / 0.45), x = lerp(CHX, 1.3, k), z = lerp(SITZ, 1.15, k), wr = t > T10 + 0.55, pr = t > Wq(13) - 0.1;
      const P = pr ? { armL: armOf('show'), armR: armOf('hip'), tilt: wob(t, 2, 0.02) } : wr ? { armL: armOf('hold'), armR: lerpPts(armOf('write'), armOf('hold'), 0.5 + 0.5 * Math.sin(t * 26)), bow: 0.14, nod: 0.1 } : { armL: armOf('up'), armR: armOf('up') };
      ong.show(x, z, 'idle', { face: pr ? null : [2.0, 0.3], over: { pose: P, face: pr ? { eyes: 'bored', brows: false, mouth: 'smirk' } : wr ? { eyes: 'wide', brows: true, brow: -8, mouth: 'dash' } : WIDE, prop: wr ? kit({ note: 'L', pen: pr ? null : 'R', noteK: clamp01((t - T10 - 0.5) / 3) }) : null }, ...(k < 1 ? { hop: 0.5 * Math.sin(k * Math.PI), hopF: 0.001 } : {}) });
      ST.balls = { c: ongS, drop: { L: 9, R: 9 } }; ongS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf('hang'), armR: armOf('hang') }, prop: kit({ rec: 1 }) } }); ongS.on = false;
      ST.idea = clamp01((t - T10 - 0.1) / 0.3) * (1 - smooth((t - Wq(12)) / 0.4)); ST.ideaAt = [x, headY(ong, false) - 0.45, z]; halo(0, x, headY(ong, false), z);
    } else if (t < T18) {                            // quãng lơ mơ: ý tưởng trôi quanh đầu, nối nhau, rồi trôi tuột mất
      sitOng(t, { slow: true, tilt: 0.06, headY: -10, face: t > Wq(15) - 0.1 && t < Wq(16) - 0.1 ? { eyes: ['closed', 'bored'], brows: false, mouth: 'dash', mouthY: 22 } : SL });
      const out = smooth((t - Wq(17)) / 1.4); ST.dream = smooth((t - TM) / 1.3) * (1 - out); ST.link = smooth((t - Wq(16) - 0.2) / 1.8) * (1 - out); ST.lampK = 0.45; ST.zzz = out; ST.head[1] -= 1.1 * out * 0;
      halo(0, CHX, ST.head[1], SITZ, 0.7);
    } else if (t < T19) {                            // sáng dậy, quên sạch
      sitOng(t, { face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armR: 'scratch', tilt: wob(t, 5, 0.03), drop: { L: 9, R: 9 } });
      QM.position.set(CHX + 0.85, ST.head[1] + 0.75 + 0.05 * Math.sin(t * 5), SITZ + 0.2); QM.scale.setScalar(0.62 * easeBack(clamp01((t - T18 - 0.15) / 0.3))); QM.material.opacity = clamp01((t - T18 - 0.15) / 0.15);
    } else if (t < T20) {                            // viên bi = chuông báo thức
      sitOng(t, { slow: true });
      const hw = handW(ongS, 'L'); if (hw) { const k = clamp01((t - Wq(19, 3)) / 0.3); BELL.position.set(hw.x, hw.y + 0.42 + 0.02 * Math.sin(t * 20), hw.z + 0.1); BELL.scale.setScalar(0.3 * easeBack(k)); BELL.material.opacity = k; BELL.material.rotation = 0.35 * Math.sin(t * 22) * k; }
      ST.lampK = 0.8;
    } else {                                         // bi rơi đúng giữa lúc lơ mơ -> tỉnh dậy cầm theo ý tưởng
      const d = t > DROP2 ? { R: t - DROP2, L: Math.max(0, t - DROP2 - 0.05) } : undefined, hit = t > DROP2 + 0.5, wake = t > T20B;
      sitOng(t, { slow: !hit, face: hit ? WIDE : SL, drop: d, armL: wake ? 'up' : 'hang', armR: wake ? 'up' : 'hang', bow: hit ? -0.1 * bell((t - DROP2 - 0.6) / 0.2) : 0 });
      const col = smooth((t - DROP2 - 0.45) / 0.35); ST.dream = (1 - col) * smooth((t - T20) / 0.5); ST.link = ST.dream; ST.lampK = wake ? 1.15 : 0.5; ST.clang = (t - DROP2 - 0.48) / 0.6; if (hit) FLASH = 0.5 * bell((t - DROP2 - 0.55) / 0.12);
      ST.idea = clamp01((t - DROP2 - 0.6) / 0.3); ST.ideaAt = [CHX, ST.head[1] - 0.1, SITZ]; halo(0, CHX, ST.head[1], SITZ);
    }
    // cậu phụ việc: bước vào, hỏi, giật mình, chê
    if (t > Wq(2) - 0.7 && t < TM) { const k = smooth((t - Wq(2) + 0.7) / 0.9), x = lerp(-6.4, -2.7, k), jump = t > Wq(9) && t < T10 + 0.6, dead = t > Wq(12) - 0.3;
      const mo = talk(t, Wq(3), Wq(4) - 0.35) || talk(t, Wq(12), Wq(13) - 0.75);
      phu.show(x, 2.2, 'idle', { face: dead && t > Wq(12) + 0.9 ? null : [t > T10 ? 1.3 : CHX, 1.0], over: { pose: { armL: armOf(jump ? 'up' : dead ? 'hip' : t > Wq(3) && t < Wq(4) ? 'point' : 'chin'), armR: armOf(jump ? 'up' : 'hip'), tilt: dead ? 0.04 : 0 }, face: jump ? SCARED : dead ? { ...BRD, mouth: mo || 'dash' } : { eyes: 'wide', brows: true, brow: -6, mouth: mo || 'frown' } }, ...(k < 1 ? { walk: t * 12, hop: 0.03, hopF: 12 } : jump && t < Wq(9) + 0.5 ? { hop: 0.35 * Math.sin((t - Wq(9)) / 0.5 * Math.PI), hopF: 0.001 } : {}) });
      halo(1, x, headY(phu, false), 2.2, 0.6); }
  } else if (t < TEND) {
    // ================= PHÒNG NGHIÊN CỨU =================
    const rest = t > Wq(23) - 0.2, bot = t > TBOT, tb = t - TBOT;
    ST.eeg = rest ? [0, t > Wq(25) - 0.8 && !(tb > 0.5) ? 1 : (tb > 0.5 ? 0 : (t > Wq(23, 3) ? 1 : 0)), t > Wq(23, 4) ? 2 : 0] : [0, 0, 0];
    const secs = rest ? Math.max(0, 1200 - (t - Wq(23)) * 110) : 1200; ST.timer = t > Wq(27) - 0.2 ? '00:15' : `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`; ST.timerSub = t > Wq(27) - 0.2 ? 'CHỈ CẦN LƠ MƠ' : rest ? 'NGHỈ' : 'GIẢI BÀI TOÁN';
    ST.hi = smooth((t - Wq(22, 8)) / 0.5);
    ST.bar = t > Wq(24) + 0.9 ? [(t - Wq(24) - 1.0) / 0.7, (t - Wq(25) - 0.95) / 0.8, (t - Wq(26) - 1.05) / 0.7].map(clamp01) : null;
    thu.forEach((c, i) => { const sleepy = rest && i > 0 && t > Wq(23, 3) + (i === 2 ? 0 : 0.6), woke = i === 1 && bot && tb > 0.42, deep = i === 2 && sleepy;
      const face = !rest ? { eyes: 'bored', brows: true, brow: -8, mouth: 'frown', sweat: i === 2 } : woke ? WIDE : deep ? { eyes: 'closed', brows: false, mouth: 'o' } : sleepy ? SL : i === 0 ? { eyes: 'wide', brows: true, brow: -4, mouth: 'dash' } : BRD;
      const has2D = rest && !(i === 1 && bot);
      c.show(RECX[i], RECZ + 0.15, 'idle', { over: { pose: { armL: armOf(!rest ? 'chin' : woke ? 'up' : 'down'), armR: armOf(woke ? 'up' : rest ? 'hold' : 'down'), tilt: deep ? 0.12 : i === 0 && rest ? wob(t, 6, 0.03) : 0, headY: deep ? 8 : 0, bow: woke ? -0.08 * bell((tb - 0.55) / 0.2) : 0 }, face, prop: kit({ bottle: has2D ? 'R' : null, rec: i === 1 ? 1 : 0 }) } });
      const hy = RSEAT + 1.37 * HT / 3.5; LHALO[i].position.set(RECX[i], hy, RECZ - 0.1); LHALO[i].scale.setScalar(2.6); LHALO[i].material.opacity = 0.14;
      if (deep) LZ.forEach((s, j) => { const u = (t * 0.45 + j / 4) % 1; s.position.set(RECX[2] + 0.7 + u * 0.7, hy + 0.5 + u * 1.4, RECZ + 0.4); s.scale.setScalar(0.22 + u * 0.4); s.material.opacity = 0.9 * Math.sin(u * Math.PI); });
      if (i === 1 && woke) { const k = clamp01((tb - 0.5) / 0.3); LIDEA.position.set(RECX[1], hy + 1.25 + 0.05 * Math.sin(t * 5), RECZ + 0.4); LIDEA.scale.setScalar(0.9 * easeBack(k)); LIDEA.material.opacity = k; LIDG.position.copy(LIDEA.position); LIDG.scale.setScalar(2.4 * k); LIDG.material.opacity = 0.45 * k; } });
    if (bot) { if (!direct.bp || direct.bt !== TBOT) { const h = handW(thu[1], 'R'); direct.bp = h ? [h.x, h.y, h.z + 0.1] : [RECX[1] + 0.5, 1.5, RECZ + 0.3]; direct.bt = TBOT; } ST.bot = [null, { tau: tb, p: direct.bp }, null]; } else direct.bp = null;
    // nhà khoa học: bước vào -> chỉ bảng bài toán -> đứng cạnh biểu đồ -> chỉ màn hình
    if (t < Wq(22) - 0.15) { const k = smooth((t - TLAB) / 1.6), x = lerp(8.2, 4.1, k); kh.show(x, 2.6, 'idle', { face: t > Wq(21, 6) ? null : [0, 1], over: { pose: { armL: armOf('down'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: talk(t, Wq(21, 6), Wq(22) - 0.5) || 'smirk' } }, ...(k < 1 ? { walk: t * 12, hop: 0.03, hopF: 12 } : {}) }); }
    else if (t < Wq(22, 7)) kh.show(4.9, -2.9, 'idle', { face: [6.7, -5], over: { pose: { armL: armOf('point'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: 'smirk' } } });
    else if (t < Wq(27) - 0.2) { const sh = t > Wq(26) + 1.0; kh.show(2.6, 3.0, 'idle', { face: sh ? null : [5.0, 1.6], over: { pose: { armL: armOf(sh ? 'up' : 'down'), armR: armOf(sh ? 'up' : 'point') }, face: { eyes: 'wide', glasses: true, brows: true, browUp: 6, mouth: sh ? 'frown' : 'smile' } } }); }
    else kh.show(0.4, -2.9, 'idle', { face: [2.2, -5], over: { pose: { armL: armOf('point'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: talk(t, Wq(27), Wq(28) - 0.8) || 'smirk' } } });
  } else {
    // ================= XƯỞNG: cậu phụ việc thử với cái thìa =================
    if (t < T29) { PAPER.forEach((p) => { p.visible = true; });
      phu.show(-3.3, -2.3, 'idle', { face: [-3.6, -4.2], over: { pose: { armL: armOf('scratch'), armR: armOf('hip'), tilt: wob(t, 7, 0.04), bow: 0.1 }, face: { eyes: 'wide', brows: true, brow: -12, mouth: 'frown', sweat: true } } });
      ong.show(1.9, 1.5, 'idle', { face: [-3.3, -2.3], over: { pose: { armL: armOf('back'), armR: armOf('point') }, face: { eyes: 'bored', brows: false, mouth: talk(t, Wq(28, 3), T29) || 'smirk' } } }); halo(1, -3.3, headY(phu, false), -2.3, 0.5);
    } else { const d = t - DROP3, hit = d > 0.5, sl = t > Wq(29) + 0.9 && !hit, hw0 = handW(phuS, 'R');
      phuS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf(hit ? 'up' : 'rest'), armR: armOf(hit ? 'up' : 'hang'), sitLegs: sitDrop(phuS), tilt: sl ? 0.06 : 0, headY: sl ? -8 : 0, bow: hit ? -0.1 * bell((d - 0.6) / 0.2) : 0.016 * Math.sin(t * 1.6) }, face: hit ? (d > 1.0 ? HAPPY : WIDE) : sl ? SL : BRD, prop: kit({ rec: 1, spoon: d > 0 ? null : 'R' }) } });
      ST.head = [CHX, headY(phuS, true), SITZ]; ST.zzz = sl ? smooth((t - Wq(29) - 0.9) / 0.5) : 0; ST.lampK = hit ? 1.15 : 0.9;
      if (d > 0) { if (!direct.sp || direct.st !== DROP3) { direct.sp = hw0 ? [hw0.x, hw0.y, hw0.z] : [CHX + PLX, 1.2, PLZ]; direct.st = DROP3; } const pl = PLATES[1].position, [y, n, tl] = fall(direct.sp[1], pl.y + 0.06, d, 0.3), kx = smooth(d / 0.3); SPOON.visible = true; SPOON.position.set(lerp(direct.sp[0], pl.x, kx), y, lerp(direct.sp[2], pl.z, kx)); SPOON.rotation.z = n ? 1.5708 : d * 9; SPOON.rotation.y = d * 3 * (n > 1 ? 0 : 1); } else direct.sp = null;
      ST.clang = (d - 0.48) / 0.6; if (hit) FLASH = 0.5 * bell((d - 0.55) / 0.12);
      ST.idea = clamp01((d - 0.6) / 0.3); ST.ideaAt = [CHX, ST.head[1] - 0.35, SITZ]; halo(0, CHX, ST.head[1], SITZ);
      ong.show(2.9, 0.1, 'idle', { face: [CHX, SITZ], over: { pose: { armL: armOf(d > 1.0 ? 'up' : 'back'), armR: armOf(d > 1.0 ? 'up' : 'back') }, face: d > 1.0 ? HAPPY : { eyes: 'bored', brows: false, mouth: 'smirk' } } }); halo(1, 2.9, headY(ong, false), 0.1, 0.5); }
  }
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// nhoè hậu cảnh (px ở khung rộng 1080, đo từ kênh mẫu): cận/trung 13, toàn thân 8, rộng 0
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
const HX = CHX, HY = SEATH + 1.37;
cut(0, 'xuong', 'xuong', [0.5, 3.5, 11.8], [0.2, 2.2, 0.5], [0.4, 3.0, 9.0], [0.2, 2.0, 0.6], 44, 42, 0.003);
cut(Wq(1) - 0.1, 'xuong', 'xuong', [-1.7, 1.0, 5.4], [-0.8, 0.72, 1.46], [-1.5, 0.95, 5.0], [-0.8, 0.7, 1.46], 27, 26, 0.01);
cut(Wq(1, 5), 'xuong', 'xuong', [0.2, 5.6, 4.6], [0.2, 0.3, 1.3], [0.2, 5.0, 4.2], [0.2, 0.3, 1.3], 46, 44, 0.004);
cut(Wq(2) - 0.15, 'xuong', 'xuong', [-1.2, 2.6, 6.6], [-2.7, 2.2, 2.2], [-1.4, 2.6, 6.0], [-2.7, 2.3, 2.2], 36, 34, 0.008);
cut(Wq(3) - 0.15, 'xuong', 'xuong', [-5.2, 2.9, 6.0], [-0.9, 2.0, 1.3], [-4.9, 2.9, 5.6], [-0.8, 2.0, 1.3], 42, 40, 0.006);
cut(Wq(4) - 0.2, 'xuong', 'xuong', [1.1, 2.3, 7.0], [HX, HY - 0.55, 1.46], [1.0, 2.3, 6.6], [HX, HY - 0.5, 1.46], 38, 36, 0.008);
cut(Wq(5) - 0.15, 'xuong', 'xuong', [2.2, 2.5, 6.4], [HX, 1.8, 1.4], [1.9, 2.4, 5.9], [HX, 1.85, 1.4], 36, 34, 0.008, { fg: ['jar', 1] });
cut(Wq(6) - 0.15, 'xuong', 'xuong', [-1.8, 2.6, 7.4], [HX, HY - 0.6, 1.46], [-1.6, 2.5, 6.8], [HX, HY - 0.55, 1.46], 38, 36, 0.008);
cut(Wq(7) - 0.15, 'xuong', 'xuong', [0.5, 2.2, 8.2], [HX, 1.35, 1.46], [0.45, 2.1, 7.6], [HX, 1.3, 1.46], 40, 38, 0.008);
cut(Wq(8) - 0.12, 'xuong', 'xuong', [1.7, 0.9, 5.2], [1.15, 0.8, 1.4], [1.6, 0.5, 5.0], [1.17, 0.4, 1.3], 30, 30, 0.01);
cut(Wq(9) - 0.04, 'xuong', 'xuong', [-1.4, 0.5, 4.4], [-0.78, 0.3, 1.3], [-1.5, 0.55, 4.8], [-0.78, 0.35, 1.3], 30, 33, 0.008, { shake: 0.012 });
cut(Wq(9) + 0.45, 'xuong', 'xuong', [0.3, 2.6, 7.4], [-0.6, 2.0, 1.4], [0.3, 2.6, 7.6], [-0.6, 2.0, 1.4], 46, 46, 0.005, { shake: 0.006 });
cut(T10 - 0.05, 'xuong', 'xuong', [-1.2, 2.7, 7.2], [0.8, 2.2, 1.0], [-0.9, 2.7, 6.6], [1.0, 2.2, 1.0], 42, 40, 0.006);
cut(Wq(11) - 0.15, 'xuong', 'xuong', [3.4, 2.6, 7.2], [1.35, 1.7, 1.15], [3.2, 2.55, 6.8], [1.35, 1.72, 1.15], 38, 36, 0.008, { fg: ['books', 1] });
cut(Wq(12) - 0.2, 'xuong', 'xuong', [-1.1, 2.5, 7.6], [-2.7, 1.8, 2.2], [-1.2, 2.5, 7.2], [-2.7, 1.82, 2.2], 38, 36, 0.008, { fg: ['jar', -1] });
cut(Wq(13) - 0.2, 'xuong', 'xuong', [-4.6, 2.7, 4.2], [0.6, 2.3, 0.6], [-3.4, 2.7, 5.0], [0.9, 2.3, 0.8], 46, 44, 0.005);
cut(Wq(13, 5), 'xuong', 'xuong', [-0.4, 2.5, 7.2], [1.3, 1.75, 1.15], [-0.3, 2.5, 6.8], [1.3, 1.78, 1.15], 38, 36, 0.008);
cut(TM, 'mo', 'xuong', [0.2, 2.6, 7.0], [HX, 2.5, 1.4], [0.2, 3.0, 8.0], [HX, 2.9, 1.4], 40, 42, 0.005);
cut(Wq(15) - 0.15, 'mo', 'xuong', [1.0, HY + 0.2, 6.8], [HX, HY - 0.05, 1.46], [0.8, HY + 0.2, 6.4], [HX, HY - 0.05, 1.46], 31, 30, 0.01);
cut(Wq(16) - 0.15, 'mo', 'xuong', [-1.3, 3.4, 8.6], [HX, 3.4, 1.4], [1.5, 3.6, 9.0], [HX, 3.5, 1.4], 46, 46, 0.004);
cut(Wq(17) - 0.15, 'mo', 'xuong', [-2.6, 2.6, 6.2], [HX, 2.6, 1.4], [-2.2, 2.0, 5.6], [HX, 1.9, 1.4], 40, 38, 0.006);
cut(T18, 'sang', 'xuong', [1.6, 2.5, 6.0], [HX, 2.1, 1.4], [1.4, 2.5, 5.6], [HX, 2.15, 1.4], 36, 34, 0.008, { fg: ['books', -1] });
cut(T19, 'xuong', 'xuong', [-0.6, 2.3, 8.0], [-0.1, 1.5, 1.46], [-0.55, 2.25, 7.4], [-0.1, 1.5, 1.46], 38, 36, 0.008);
cut(T20, 'mo', 'xuong', [0.2, 2.9, 7.6], [HX, 2.7, 1.4], [0.2, 2.7, 7.0], [HX, 2.5, 1.4], 42, 40, 0.005);
cut(T20B, 'xuong', 'xuong', [0.9, 2.6, 7.2], [HX, 2.35, 1.46], [0.7, 2.6, 6.8], [HX, 2.4, 1.46], 34, 32, 0.008, { shake: 0.005 });
// phòng nghiên cứu
cut(TLAB, 'lab', 'lab', [-1.7, 4.4, 17.0], [-1.7, 2.2, 0], [-1.7, 3.6, 13.8], [-1.7, 2.1, 0], 48, 46, 0.003);
cut(Wq(21, 6), 'lab', 'lab', [2.8, 2.6, 8.4], [4.1, 1.75, 2.6], [3.0, 2.6, 8.0], [4.1, 1.78, 2.6], 38, 36, 0.008);
cut(Wq(22) - 0.15, 'lab', 'lab', [6.3, 2.9, 2.0], [6.5, 3.0, -5], [6.4, 2.9, 1.2], [6.6, 3.1, -5], 44, 42, 0.004);
cut(Wq(22, 7), 'lab', 'lab', [-1.7, 3.0, 13.6], [-1.7, 2.0, 0.7], [-1.7, 2.9, 12.6], [-1.7, 2.0, 0.7], 50, 48, 0.003);
cut(Wq(23) - 0.15, 'lab', 'lab', [2.0, 3.5, 2.4], [2.2, 3.7, -5], [2.1, 3.55, 1.7], [2.2, 3.7, -5], 50, 48, 0.004);
cut(Wq(23, 4), 'lab', 'lab', [-1.0, 2.3, 7.0], [-1.55, 1.6, 0.8], [-1.1, 2.3, 6.6], [-1.55, 1.62, 0.8], 40, 38, 0.008, { fg: ['plant', 1] });
cut(Wq(24) - 0.15, 'lab', 'lab', [-3.0, 2.5, 7.0], [-3.9, 1.65, 0.8], [-3.1, 2.5, 6.6], [-3.9, 1.68, 0.8], 40, 38, 0.008);
cut(Wq(24) + 0.9, 'lab', 'lab', [4.5, 2.4, 13.2], [5.0, 1.9, 1.6], [4.5, 2.4, 12.7], [5.0, 1.92, 1.6], 46, 46, 0.003);
cut(Wq(25) - 0.15, 'lab', 'lab', [-2.2, 2.5, 7.0], [-1.6, 1.65, 0.8], [-2.1, 2.5, 6.6], [-1.6, 1.68, 0.8], 40, 38, 0.008);
cut(Wq(25) + 0.9, 'lab', 'lab', [4.5, 2.3, 12.9], [5.0, 1.9, 1.6], [4.5, 2.9, 13.6], [5.0, 2.3, 1.6], 46, 47, 0.003);
cut(Wq(26) - 0.15, 'lab', 'lab', [1.5, 2.5, 7.0], [0.7, 1.65, 0.8], [1.4, 2.5, 6.6], [0.7, 1.68, 0.8], 40, 38, 0.008, { fg: ['mug', -1] });
cut(Wq(26) + 1.0, 'lab', 'lab', [4.4, 2.6, 13.4], [5.0, 2.0, 1.8], [4.4, 2.6, 12.9], [5.0, 2.0, 1.8], 47, 47, 0.003);
cut(Wq(27) - 0.2, 'lab', 'lab', [0.6, 3.3, 3.2], [1.9, 3.5, -5], [0.9, 3.4, 2.4], [2.0, 3.6, -5], 44, 42, 0.004);
// về lại xưởng
cut(TEND, 'xuong', 'xuong', [-0.9, 2.7, 2.4], [-3.4, 2.1, -2.6], [-1.1, 2.7, 2.0], [-3.4, 2.15, -2.6], 44, 42, 0.006);
cut(T29, 'xuong', 'xuong', [1.9, 2.4, 6.6], [HX, 1.8, 1.4], [1.7, 2.4, 6.2], [HX, 1.85, 1.4], 38, 36, 0.008, { fg: ['jar', 1] });
cut(Wq(30) - 0.1, 'xuong', 'xuong', [0.45, 2.2, 8.0], [0.6, 1.3, 1.46], [0.45, 1.9, 7.4], [0.75, 0.9, 1.3], 40, 40, 0.008);
cut(DROP3 + 0.52, 'xuong', 'xuong', [0.7, 2.5, 7.0], [HX, 2.2, 1.46], [0.6, 2.5, 6.6], [HX, 2.25, 1.46], 34, 32, 0.008, { shake: 0.006 });
cut(DROP3 + 1.5, 'xuong', 'xuong', [0.8, 2.8, 7.6], [1.2, 2.2, 0.9], [1.0, 3.3, 11.0], [1.0, 2.2, 0.6], 42, 44, 0.004);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 4000));

let WORDS = TL.words;
const cap = document.getElementById('cap');
function caption(t) {
  let w = null; for (const x of WORDS) if (t >= x.start - 0.02) w = x;
  if (!w || t > w.end + 0.3) { cap.textContent = ''; return; }
  cap.textContent = w.w.replace(/[.,:!?]+$/, ''); cap.style.transform = `scale(${lerp(0.78, 1, easeBack((t - w.start + 0.02) / 0.1))})`;
}

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.55, 1.15); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, con: { value: 1.06 }, vig: { value: 0.3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, vig; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5; c = pow(max(c, 0.0), vec3(0.86)); c += vec3(0.03, 0.03, 0.085) * (1.0 - smoothstep(0.0, 0.4, l)); float d = distance(vUv, vec2(0.5)) * 1.25; c *= 1.0 - vig * smoothstep(0.45, 1.0, d); gl_FragColor = vec4(c, 1.0); }' });
composer.addPass(grade);
// nét viền mực: vẽ trước cảnh bằng vật liệu pháp tuyến (ẩn nhân vật 2D, hạt, mưa) vào NDRT rồi dò mép
const NDRT = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), NMAT = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }), INKHIDE = [], INKALL = [];
const inkPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: NDRT.texture }, tD: { value: NDRT.depthTexture }, near: { value: 0.06 }, far: { value: 2400 }, px: { value: new THREE.Vector2(1.6 / W, 1.6 / H) }, amt: { value: 0.9 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tN, tD; uniform float near, far, amt; uniform vec2 px; varying vec2 vUv; float lin(vec2 u){ float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); } void main(){ vec4 c = texture2D(tDiffuse, vUv); float d0 = lin(vUv); vec3 n0 = texture2D(tN, vUv).xyz * 2.0 - 1.0; float ed = 0.0, en = 0.0; for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * px; float d = lin(vUv + o); ed = max(ed, abs(d - d0) / min(d, d0)); en = max(en, 1.0 - dot(n0, texture2D(tN, vUv + o).xyz * 2.0 - 1.0)); } float e = max(smoothstep(0.035, 0.09, ed), smoothstep(0.45, 0.8, en) * step(d0, 220.0)) * (1.0 - smoothstep(260.0, 700.0, d0)); gl_FragColor = vec4(mix(c.rgb, vec3(0.06, 0.06, 0.09), e * amt), c.a); }' });
composer.passes.splice(1, 0, inkPass);
// nhoè hậu cảnh theo độ sâu (dùng chung độ sâu của nét mực; thẻ nhân vật có alphaTest nên viền người không bị loang)
const dofPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, near: { value: 0.06 }, far: { value: 2400 }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 6 }, cinf: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tD; uniform float near, far, focus, cinf; uniform vec2 px; varying vec2 vUv; float lin(vec2 u){ float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); } float coc(float d){ return min(24.0, cinf * abs(1.0 - focus / d) * (d < focus ? 1.2 : 1.0)); } void main(){ vec4 c0 = texture2D(tDiffuse, vUv); float d0 = lin(vUv), r0 = coc(d0); if (cinf < 0.5 || r0 < 0.6) { gl_FragColor = c0; return; } vec3 acc = c0.rgb; float wsum = 1.0; for (int i = 0; i < 40; i++) { float fi = float(i); float r = sqrt((fi + 0.5) / 40.0) * r0; float a = fi * 2.39996; vec2 o = vec2(cos(a), sin(a)) * r; vec2 u = vUv + o * px; float ds = lin(u); float w = (ds < d0 * 0.97 && coc(ds) < r) ? 0.0 : 1.0; acc += texture2D(tDiffuse, u).rgb * w; wsum += w; } gl_FragColor = vec4(acc / wsum, c0.a); }' });
composer.passes.splice(2, 0, dofPass); dofPass.uniforms.tD.value = NDRT.depthTexture; inkPass.uniforms.tN.value = NDRT.texture; inkPass.uniforms.tD.value = NDRT.depthTexture;
function inkPrepass() { if (!INKHIDE.length) { scene.traverse((o) => { if (o.isSprite || o.isLine || o.isLineSegments || o.isPoints || o.userData.noInk) INKHIDE.push(o); else if (o.isMesh && !CHARS.some((c) => c.m === o)) INKALL.push([o, o.material]); }); CHARS.forEach((c) => { c.nd = new THREE.MeshBasicMaterial({ map: c.tex, alphaTest: 0.4, color: '#8080ff' }); }); }
  const vis = INKHIDE.map((o) => o.visible); INKHIDE.forEach((o) => { o.visible = false; }); INKALL.forEach(([o]) => { o.material = NMAT; }); CHARS.forEach((c) => { c.om = c.m.material; c.m.material = c.nd; });
  renderer.setRenderTarget(NDRT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
  INKHIDE.forEach((o, i) => { o.visible = vis[i]; }); INKALL.forEach(([o, m]) => { o.material = m; }); CHARS.forEach((c) => { c.m.material = c.om; }); }

const rainP = rainGeo.attributes.position, tmpC = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
let curveCache = new Map();
function camAt(sh, u) { if (sh.kt) return camKT(sh, u);
  const k = sh.kt ? ktK(sh, u) : sh.ease === 'lin' ? u : sh.ease === 'out' ? easeOut(u) : lerp(u, smooth(u), 0.55);
  if (!curveCache.has(sh)) curveCache.set(sh, [new THREE.CatmullRomCurve3(sh.kf.map((a) => V(a[0])), false, 'catmullrom', 0.5), new THREE.CatmullRomCurve3(sh.kf.map((a) => V(a[1])), false, 'catmullrom', 0.5)]);
  const [cp, cl] = curveCache.get(sh);
  return [sh.kf.length > 2 ? cp.getPoint(k) : V(sh.kf[0][0]).lerp(V(sh.kf[1][0]), k), sh.kf.length > 2 ? cl.getPoint(k) : V(sh.kf[0][1]).lerp(V(sh.kf[1][1]), k), k];
}

const renderCore = (t) => {
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t - 1e-6) si = i;
  const sh = SHOTS[si], t1 = si + 1 < SHOTS.length ? SHOTS[si + 1].t : DURATION, lt = t - sh.t, u = clamp01(lt / (t1 - sh.t)), M = MOOD[sh.mood];
  for (const [k, g] of Object.entries(SETS)) g.visible = k === sh.set;
  // --- trạng thái mặc định mỗi khung ---
  CHARS.forEach((c) => { c.on = false; c.hop = 0; c.lean = 0; });
  ST = {}; FLASH = 0;
  if (sh.on) sh.on(lt, t);
  // --- không khí theo cảnh ---
  const fl = FLASH;
  const S = M.sky ? SKY[M.sky] : null, azD = Math.atan2(M.sun[2][1], M.sun[2][0]), el = SUN_EL[sh.mood] ?? (S ? S.el : 1), sdir = new THREE.Vector3(Math.cos(azD) * Math.cos(el), Math.sin(el), Math.sin(azD) * Math.cos(el));
  sky.visible = !!S; scene.background = S ? null : new THREE.Color('#061726');
  if (S) { skyMat.map = S.tex; skyMat.color.setRGB(M.skyK[0] * (1 + fl * 2.2), M.skyK[1] * (1 + fl * 2.2), M.skyK[2] * (1 + fl * 2.4)); sky.rotation.y = S.az - azD; sky.position.set(camera.position.x, -8, camera.position.z); scene.environment = S.env; scene.environmentRotation.y = S.az - azD; }
  const fogC = S ? S.hz.clone().multiply(new THREE.Color(M.skyK[0], M.skyK[1], M.skyK[2])).lerp(new THREE.Color('#aab8e8'), fl * 0.5) : new THREE.Color('#061726');
  scene.fog = M.fog ? new THREE.FogExp2(fogC, M.fog) : null;
  sun.color.set(M.sun[0]); sun.intensity = M.sun[1] + fl * 5; sun.position.copy(sdir).multiplyScalar(60).add(new THREE.Vector3(0, 0, sh.set === 'ben' ? 2 : 0)); sun.target.position.set(0, 0, sh.set === 'ben' ? 2 : 0);
  hemi.color.set(M.hemiC || '#cfe0ff'); hemi.groundColor.set(M.hemiG || '#6b6258'); hemi.intensity = M.hemi + fl * 2.2;
  scene.environmentIntensity = M.env; sea.visible = !!M.sea;
  glare.visible = M.glare > 0; glare.position.copy(camera.position).addScaledVector(sdir, 1500); glare.scale.setScalar(glare.scale.x > 700 ? glare.scale.x : glare.scale.x * 2.1); glare.material.color.set(M.sun[0]).multiplyScalar(M.glare * 1.6);
  if (M.sea) { const U = sea.material.uniforms; U.waterColor.value.set(M.sea); U.sunDirection.value.copy(sdir); U.sunColor.value.set(M.sun[0]).multiplyScalar(Math.min(1, M.sun[1] / 3)); U.distortionScale.value = M.dist; U.time.value = t * (0.5 + M.wave * 0.25); sea.position.y = 0; }
  const tint = tmpC.set(M.tint).clone().multiplyScalar(1 + fl * 0.5);
  // --- máy quay ---
  const [cp, cl, k] = camAt(sh, u);
  const sk = sh.shake || 0.0035; cl.x += Math.sin(t * 7.3) * sk * 4 + Math.sin(t * 13.1) * sk * 2; cl.y += Math.sin(t * 9.1 + 1) * sk * 4 + Math.sin(t * 17.3) * sk * 2;
  camera.position.copy(cp); camera.up.set(0, 1, 0); camera.lookAt(cl); shotFX(sh, cl); lensJit(sh, k, cl);
  camera.fov = sh.kfov ? arrAt(sh.kfov, k) : sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50; camera.updateProjectionMatrix();
  if (sh.roll) camera.rotateZ(lerp(sh.roll[0], sh.roll[1], k));
  let blur = 0; const WD = 0.13;
  if (sh.whip && t1 - t < WD) { const e = 1 - (t1 - t) / WD; camera.rotateOnWorldAxis(UP, -sh.whip * e * e * 1.15); blur = e; }
  const prev = SHOTS[si - 1]; if (prev && prev.whip && lt < WD) { const e = 1 - lt / WD; camera.rotateOnWorldAxis(UP, prev.whip * e * e * 1.15); blur = e; }
  renderer.domElement.style.filter = blur > 0.02 ? `blur(${(blur * 16).toFixed(1)}px)` : '';
  // --- nhân vật ---
  camera.updateMatrixWorld(); const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  CHARS.forEach((c) => {
    c.m.visible = c.on; if (!c.on) return;
    const o = c.o; let spec = o.from && o.k < 1 ? blendSpec(c.specs[o.from], c.specs[c.expr], smooth(o.k)) : c.specs[c.expr];
    // góc xoay thật: 0 = nhìn vào máy quay, + = quay sang phải màn hình, PI = quay lưng
    const tcx = camera.position.x - c.x, tcz = camera.position.z - c.z, tl = Math.hypot(tcx, tcz) || 1;
    const ang = (p) => { const dx = p[0] - c.x, dz = p[1] - c.z; return Math.hypot(dx, dz) > 0.45 ? Math.atan2(dx * camR.x + dz * camR.z, (dx * tcx + dz * tcz) / tl) : 0; };
    const foc = o.face || (typeof sh.focus === 'function' ? sh.focus(lt) : sh.focus);
    let turn, hturn;
    if (o.turn !== undefined) { turn = o.turn; hturn = o.hturn ?? turn; }
    else { let a = foc ? ang(foc) : 0; a = Math.max(-1.1, Math.min(1.1, a)); if (o.faceFrom) a = lerp(Math.max(-1.1, Math.min(1.1, ang(o.faceFrom))), a, smooth(o.fk)); else a *= 0.5 + 0.5 * smooth(lt / 0.55); hturn = o.hturn ?? a; turn = a * 0.72; }
    hturn += Math.sin(t * 0.9 + c.phase) * 0.06; turn += Math.sin(t * 0.7 + c.phase) * 0.03;
    const lb = c.hop && /laugh|point|grin/.test(c.expr) ? 0.09 + 0.09 * Math.sin(t * c.hopF * 0.5 + c.phase) : 0;      // cười gập người
    const ext = { turn, hturn, pose: { bow: (spec.pose.bow || 0) + (o.bow || 0) + lb, nod: (spec.pose.nod || 0) + (o.nod || 0), tilt: (spec.pose.tilt || 0) + (c.hop ? Math.sin(t * c.hopF * 0.5 + c.phase) * 0.045 : Math.sin(t * 1.3 + c.phase) * 0.012), headY: (spec.pose.headY || 0) + Math.sin(t * 2.1 + c.phase) * 2.5 } };
    if (o.walk !== undefined) ext.pose.legs = lerpPts(LEGSET.walk, LEGSET.walk2, 0.5 + 0.5 * Math.sin(o.walk));
    spec = merge(merge(spec, ext), o.over || {});
    c.ctx.clearRect(0, 0, CW, CH); c.ctx.save(); drawChar(c.ctx, spec); c.ctx.restore(); c.tex.needsUpdate = true;
    c.m.material.color.copy(tint);
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const hp = c.hop ? Math.abs(Math.sin(t * c.hopF + c.phase)) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt) - (c.hop ? (1 - hp) * c.hop * 0.25 : 0);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);
    c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- xưởng (tập 8) ---
  if (sh.set === 'xuong') {
    SITLEG.visible = false;
    CLKM.rotation.z = -(1.2 + t * 0.105); CLKH.rotation.z = -(5.4 + t * 0.105 / 12); PEND.rotation.z = 0.2 * Math.sin(t * 3.14);
    FLY.rotation.x = t * 0.9;
    const lk = ST.lampK ?? 1; LAMPS.forEach((l, i) => { const k = lk * (1 + 0.035 * Math.sin(t * 23 + i * 5) + 0.02 * Math.sin(t * 61 + i)); l.fm.color.set('#ffd98a').multiplyScalar(1.5 * k); l.L.intensity = l.k * k; l.gw.material.opacity = 0.3 * k; if (i === 1) { SPOT.intensity = 75 * k; CONE.material.opacity = 0.075 * k; } l.g.rotation.z = 0.012 * Math.sin(t * 1.3 + i * 2); });
    BULBS.forEach(([b, fm], i) => { const k = 0.85 + 0.15 * Math.sin(t * 17 + i * 3); fm.color.set('#ffd27a').multiplyScalar(2.4 * k); b.material.emissiveIntensity = 1.4 * k; });
    LAMPF[0].scale.set(1 + 0.1 * Math.sin(t * 19), 1.7 + 0.25 * Math.sin(t * 13), 1); LAMPF[1].material.opacity = 0.36 + 0.06 * Math.sin(t * 13);
    STOVEF[0].color.set('#ff7a1a').multiplyScalar(2.0 + 0.4 * Math.sin(t * 7) + 0.2 * Math.sin(t * 19)); STOVEF[2].intensity = 9 + 2 * Math.sin(t * 7);
    // hai viên bi: nằm trong tay, tay lỏng thì rơi xuống đĩa, nảy vài lần
    const B = ST.balls, HP = globalThis.HANDP;
    BALLS.forEach((b, i) => { const sd = i ? 'R' : 'L'; b.visible = !!(B && HP && HP[sd] && (B.show || 'LR').includes(sd)); if (!b.visible) return;
      B.c.m.updateWorldMatrix(true, false); const h = B.c.m.localToWorld(new THREE.Vector3((HP[sd][0] - 750) / 1400 * B.c.Hc, (840 - HP[sd][1]) / 1400 * B.c.Hc, 0.04)); const pl = PLATES[h.x < CHX ? 0 : 1].position;
      const tau = B.drop && B.drop[sd] != null ? B.drop[sd] : -1; if (tau < 0) { b.position.copy(h); return; }
      const fy = pl.y + 0.03 + BALLR; let y = h.y, vy = 0, n = 0, tl = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; if (vy < -0.5) { vy = -vy * 0.42; n++; tl = k * dt; } else vy = 0; } }
      const kx = smooth(tau / 0.3), roll = n > 2 ? Math.min(1, (tau - tl) / 1.2) : 0; b.position.set(lerp(h.x, pl.x, kx) + 0.1 * roll * (i ? 1 : -1), y, lerp(h.z, pl.z, kx) + 0.06 * roll); b.rotation.x = tau * 6; });
    // tia sáng "choang"
    CLANG.forEach((s, i) => { const k = ST.clang ?? 0, pl = PLATES[i % 2].position, a = i * 0.9; if (k <= 0 || k >= 1) { s.material.opacity = 0; return; } s.position.set(pl.x + Math.cos(a) * (0.3 + k * 0.9), 0.25 + Math.abs(Math.sin(a * 1.7)) * k * 1.1, pl.z + Math.sin(a) * 0.3 + 0.2); s.scale.setScalar(0.34 * (1 - k * 0.5)); s.material.opacity = 0.95 * (1 - k); });
    // quãng lơ mơ: ý tưởng trôi quanh đầu, nối nhau bằng vệt sáng
    const dk = ST.dream ?? 0, P = DLINE.geometry.attributes.position, hp = ST.head || [0, 3.0, 0.3], pts = [];
    DICON.forEach((s, i) => { const a = i / 8 * 6.283 + t * 0.35, r = 1.45 + 0.2 * Math.sin(t * 0.7 + i * 1.3), k = smooth(dk * 1.6 - i * 0.07); s.position.set(hp[0] + Math.cos(a) * r * 1.1 * k, hp[1] + 1.95 * k + Math.sin(a) * r * 0.36 * k + 0.1 * Math.sin(t * 1.9 + i), hp[2] + 0.5 + 0.4 * Math.sin(a * 2)); s.scale.setScalar(0.62 * k * (1 + 0.08 * Math.sin(t * 3 + i))); s.material.opacity = k; s.material.rotation = 0.2 * Math.sin(t * 1.1 + i); pts.push(s.position); });
    const link = ST.link ?? 0; for (let i = 0; i < 8; i++) { const a2 = pts[i], b2 = pts[(i + 3) % 8], on = link * 8 > i ? 1 : 0; P.setXYZ(i * 2, a2.x, a2.y, a2.z); P.setXYZ(i * 2 + 1, on ? b2.x : a2.x, on ? b2.y : a2.y, on ? b2.z : a2.z); } P.needsUpdate = true; DLINE.material.opacity = 0.9 * dk * Math.min(1, link * 3);
    DGLOW.forEach((s, i) => { const a = i * 0.63 + t * 0.2; s.position.set(hp[0] + Math.cos(a) * 2.4, hp[1] + 0.8 + Math.sin(a * 1.3) * 1.2, hp[2] - 0.3); s.scale.setScalar(2.6 + Math.sin(t + i)); s.material.opacity = 0.16 * dk; });
    ZZZ.forEach((s, i) => { const k = ST.zzz ?? 0, u = (t * 0.45 + i / 4) % 1; s.position.set(hp[0] + 0.75 + u * 0.7 + 0.12 * Math.sin(u * 9), hp[1] + 0.5 + u * 1.5, hp[2] + 0.3); s.scale.setScalar(0.22 + u * 0.4); s.material.opacity = 0.9 * k * Math.sin(u * Math.PI); });
    { const k = ST.idea ?? 0, ip = ST.ideaAt || hp; IDEA.position.set(ip[0], ip[1] + 1.25 + 0.06 * Math.sin(t * 5), ip[2] + 0.3); IDEA.scale.setScalar(0.95 * easeBack(k)); IDEA.material.opacity = Math.min(1, k * 3); IDEAG.position.copy(IDEA.position); IDEAG.scale.setScalar(2.6 * k * (1 + 0.1 * Math.sin(t * 9))); IDEAG.material.opacity = 0.5 * k; }
    DUSTX.forEach((s, i) => { const u = (t * 0.03 + hash(i, 61)) % 1; s.position.set((hash(i, 62) - 0.5) * 11, 0.6 + hash(i, 63) * 4.6 - u * 0.8, (hash(i, 64) - 0.5) * 8 + 0.5); s.scale.setScalar(0.04 + hash(i, 65) * 0.06); s.material.opacity = 0.35 * Math.sin(u * Math.PI); });
  }
  // --- phòng nghiên cứu (tập 8) ---
  if (sh.set === 'lab') {
    drawTimer(ST.timer || '20:00', ST.timerSub || 'NGHỈ'); SCR.forEach((_, i) => drawEEG(i, t, (ST.eeg || [0, 0, 0])[i]));
    WBHI[0].material.opacity = 0.45 * (ST.hi ?? 0);
    BARS.visible = !!ST.bar; if (ST.bar) BAR.forEach((o, i) => { const k = easeOut(ST.bar[i] ?? 0), h = Math.max(0.02, o.v * HMAX * k); o.b.scale.y = h; o.b.position.y = 0.12 + h / 2; o.pt.position.set(o.x, 0.12 + h + 0.5, 0); o.pt.material.opacity = Math.min(1, (ST.bar[i] ?? 0) * 3); });
    BOTS.forEach((g, i) => { const d = ST.bot && ST.bot[i]; g.visible = !!d; if (!d) return; const tau = d.tau, fy = 0.075; let y = d.p[1], vy = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; vy = vy < -0.6 ? -vy * 0.35 : 0; } } const lay = smooth(tau / 0.45); g.position.set(d.p[0] + 0.25 * lay, y, d.p[2] + 0.1 * lay); g.rotation.z = -1.5708 * lay; g.rotation.y = tau * 1.5 * (1 - smooth(tau / 1.5)); });
  }
  // --- mưa, chớp ---
  const rn = Math.min(RAIN_N, M.rain); rain.visible = rn > 0;
  if (rn > 0) { const storm = sh.mood === 'storm', sp = storm ? 34 : 16, sl = storm ? 0.45 : 0.1, len = storm ? 1.1 : 0.5; for (let i = 0; i < rn; i++) { const x = camera.position.x + rainBase[i * 4], z = camera.position.z + rainBase[i * 4 + 2], y = camera.position.y - 8 + ((rainBase[i * 4 + 1] - t * sp * rainBase[i * 4 + 3]) % 26 + 26) % 26; rainP.setXYZ(i * 2, x, y, z); rainP.setXYZ(i * 2 + 1, x + sl * len, y + len, z); } rainP.needsUpdate = true; rainGeo.setDrawRange(0, rn * 2); rainMat.opacity = storm ? 0.5 : 0.55; }
  bolts.forEach((b, i) => { b.visible = fl > 0.55 && (Math.floor(t * 3.1) % 3 === i); if (b.visible) { b.position.set(0, -999, 0); b.lookAt(camera.position.x, b.position.y, camera.position.z); } });
  bloom.strength = M.lamp ? 0.3 : 0.2; bloom.threshold = 1.3; grade.uniforms.vig.value = 0.22;
  caption(t);
  inkPrepass(); composer.render();
};
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; accC.style.cssText = 'position:absolute;left:0;top:0'; stage.insertBefore(accC, renderer.domElement.nextSibling); const accG = accC.getContext('2d');
renderer.shadowMap.autoUpdate = false;
window.renderAt = (t) => { const N = NSUB > 1 ? subN(t) : 1; for (let i = 0; i < N; i++) { SUBI = i; SUB = N > 1 ? lensP(N, i) : null; renderer.shadowMap.needsUpdate = i === 0; renderCore(Math.max(0, t - SHUT * (1 - (i + 1) / N))); accG.globalAlpha = 1 / (i + 1); accG.drawImage(renderer.domElement, 0, 0); } accG.globalAlpha = 1; };

window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;

{ const gm = new THREE.DataTexture(new Uint8Array([84, 84, 84, 255, 255, 255, 255, 255]), 2, 1); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true; const done = new Map();
  scene.traverse((o) => { if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial || o.material.isMeshPhysicalMaterial) return; const m = o.material; if (!done.has(m)) done.set(m, new THREE.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: gm, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors })); o.material = done.get(m); }); }

window.__dbg = { scene, camera, THREE };
