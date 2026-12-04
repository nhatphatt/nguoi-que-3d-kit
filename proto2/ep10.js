// Tập 8 "Ngủ gật cầm bi". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep10_update.js.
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
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BAN, NV, CHU2, CS, KHACH, kit10, kit9, BORED } from './ep10_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep10/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { pho: new THREE.Group(), tiem: new THREE.Group(), quay: new THREE.Group(), hem: new THREE.Group() };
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
const BLOBTEX = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t; })();
function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {
  const specs = {};
  for (const [k, o] of Object.entries({ idle: {}, ...variants })) { const spec = merge(base, o); if (seatY !== null) spec.pose.seated = true; specs[k] = spec; }
  const tex = canvasTex(CW, CH, (g) => drawChar(g, specs.idle)), ctx = tex.image.getContext('2d');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.62 })); m.receiveShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.castShadow = true; parent.add(m);
  const blobM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: BLOBTEX, color: '#241a4a', transparent: true, opacity: 0.5, depthWrite: false })); blobM.rotation.x = -Math.PI / 2; blobM.userData.noInk = true; blobM.renderOrder = 1; parent.add(blobM);
  const footD = (FOOT_Y - CH / 2) / BASE_H * Hc, off = seatY !== null ? seatY + (SEAT_Y - CH / 2) / BASE_H * Hc : footD;
  const c = { m, blobM, tex, ctx, specs, off, footD, Hc, seated: seatY !== null, phase: CHARS.length * 1.7, expr: 'idle', pop: -9, x: 0, y: 0, z: 0, hop: 0, hopF: 13, lean: 0, on: false, y0: 0, o: {},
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
// ====== tập 10 "Tiệm bi không ai đánh bạc": phố đêm neon + trong tiệm + quầy đổi thưởng + con hẻm ======  (FILE SINH bởi asm_ep10_set.py: sửa ep10_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// đêm theo số đo kênh mẫu: nền xanh tím đậm, đèn neon tạo vũng màu, vật tối vẫn có màu
MOOD.pho = { ...MOOD.night, sky: 'night', sun: ['#8f9cff', 1.6, [10, -8]], hemi: 0.4, hemiC: '#7f7ae8', hemiG: '#3a2f5e', fog: 0.006, env: 0.35, tint: '#e8e2ff', lamp: 1, rain: 0, glare: 0 }; SUN_EL.pho = 0.8;
MOOD.tiem = { ...MOOD.pho, sun: ['#ffe8d0', 1.4, [-6, 14]], hemi: 0.75, hemiC: '#c09cff', hemiG: '#5a3a6e', fog: 0, env: 0.5, tint: '#fff2ff' }; SUN_EL.tiem = 0.95;
MOOD.quay = { ...MOOD.tiem, sun: ['#fff2dc', 2.2, [9, -7]], hemi: 0.5, hemiC: '#d8b4ff' }; SUN_EL.quay = 0.95;
MOOD.hem = { ...MOOD.pho, sun: ['#7f8cff', 0.6, [6, 10]], hemi: 0.45, hemiC: '#6f6ae0', hemiG: '#2a2348', fog: 0.01 }; SUN_EL.hem = 0.9;
const DUM = new THREE.Object3D();
const hash = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (a, b) => hash(a * 57 + b * 131, 7), u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 9, y * 2.1 + 4) * 0.3 + vn(x * 4.3 + 2, y * 4.3 + 7) * 0.15;
// ---------- lớp phủ gộp khung con (nhoè chuyển động + độ sâu trường ảnh) ----------
const NSUB = Number(new URLSearchParams(location.search).get('n') || 1), SHUT = 0.6 / 30;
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
// TẬP 10 — phần chung (lấy từ tập 8, 9)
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
const shade9 = (hex, k) => { const c = new THREE.Color(hex); return '#' + c.multiplyScalar(1 + k).getHexString(); };
// =====================================================================
// TẬP 9 "Căn phòng đuổi việc": phố Tokyo buổi sáng (SETS.pho) + văn phòng mở (SETS.vp) + phòng đuổi việc (SETS.phong)
// Theo skill nguoi-que-3d-short: mảng màu phẳng + đường kẻ mảnh nhạt hơn nét mực, vật tối có màu, không hạt nhiễu.
// Tỉ lệ: nhân vật cao ~3.4 đơn vị (~1.7 m) => 1 đơn vị ~ 0.5 m.
// =====================================================================
const R9 = (() => { let s = 9091; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
const flatTex = (w, h, base, fn, rep) => ctex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); fn(g, w, h); }, rep);
// đường kẻ "vẽ tay": nét mảnh, màu tối hơn nền nhưng không đen
const seam = (g, x0, y0, x1, y1, c, w = 4) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const NOINK = (o) => { o.traverse((m) => { m.userData.noInk = true; }); return o; };
const CLOUDTEX = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); [[70, 78, 46], [120, 60, 56], [176, 80, 40], [128, 90, 60]].forEach(([x, y, r]) => { g.fillStyle = '#fbf8f1'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = '#e1e5f3'; g.fillRect(20, 92, 216, 40); g.fillStyle = '#c3cbe9'; g.fillRect(20, 112, 216, 16); g.clearRect(0, 118, w, 10); });
// cửa kính nhìn ra phố ban ngày (vẽ phẳng: trời xanh -> nhà cao tầng)
const cityDay = (w, h, seed = 1) => ctex(w, h, (g) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5e93d9'); gr.addColorStop(0.7, '#9fb6e6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  [[0.2, 0.18], [0.7, 0.1]].forEach(([x, y]) => { g.drawImage(CLOUDTEX.image, x * w - 90, y * h, 180, 90); });
  let x = -20; let k = seed; while (x < w) { k = (k * 7 + 3) % 11; const bw = 70 + k * 9, bh = h * (0.3 + (k % 5) * 0.09); const col = ['#c8cfe0', '#b7c2da', '#d9d2c4', '#a9b7d1', '#cdd6e6'][k % 5]; g.fillStyle = col; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(70,90,150,.35)'; for (let yy = h - bh + 12; yy < h - 8; yy += 18) for (let xx = x + 8; xx < x + bw - 10; xx += 16) g.fillRect(xx, yy, 9, 10); g.fillStyle = 'rgba(40,50,100,.18)'; g.fillRect(x + bw * 0.72, h - bh, bw * 0.28, bh); x += bw + 6; } });

const vsign = (txt9, bg, fg) => ctex(128, 512, (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 10); g.fill(); g.strokeStyle = 'rgba(40,20,30,.6)'; g.lineWidth = 6; g.stroke(); g.fillStyle = fg; g.font = '900 86px "Yu Gothic", "Meiryo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...txt9].forEach((ch, i) => g.fillText(ch, w / 2, 70 + i * 104)); });
// ------------------------------ PHỐ ĐÊM + MẶT TIỀN TIỆM BI ------------------------------
const PD = SETS.pho, TI = SETS.tiem, QY = SETS.quay, HE = SETS.hem;
const neonMat = (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const nLight = (p, c, I, x, y, z, d = 12) => { const L = new THREE.PointLight(c, I, d, 1.6); L.position.set(x, y, z); p.add(L); return L; };
{ const road = flatTex(1024, 1024, '#2c3150', (g, w, h) => { for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${['255,90,180', '80,220,255', '255,210,90'][i % 3]},.10)`; g.beginPath(); g.ellipse(R9() * w, R9() * h, 40 + R9() * 90, 8 + R9() * 16, 0, 0, 7); g.fill(); } seam(g, 0, 40, w, 40, '#c9a94a', 10); }, [1, 1]);
  box(PD, 40, 0.2, 10, pm(road, { roughness: 0.35, metalness: 0.2 }), 0, -0.1, 8);
  const walk = flatTex(512, 512, '#545a78', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ['#575d7c', '#4f5573', '#5b6181'][(r * 3 + c) % 3]; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#3e4360', 4); seam(g, 0, i * 128, w, i * 128, '#3e4360', 4); } }, [16, 3]);
  box(PD, 40, 0.3, 6, pm(walk, { roughness: 0.6 }), 0, 0.05, 0); box(PD, 40, 0.32, 0.25, paint('#6b7090'), 0, 0.06, 3.0); }
// tiệm bi: mặt tiền rộng, biển chữ lớn phát sáng, viền đèn chạy, cửa kính sáng rực bên trong
{ const F = group(PD, 0, 0, -3.4); box(F, 13, 12, 0.4, paint('#3b2a5e', { roughness: 0.8 }), 0, 6, -0.3);
  const sg = label('パチンコ  777', 1024, 200, { bg: '#241726', color: '#ffe14a', font: '900 130px "Yu Gothic", "Meiryo", sans-serif' }); const S = plane(F, 11.4, 2.2, new THREE.MeshBasicMaterial({ map: sg }), 0, 9.6, 0.02); S.material.color.multiplyScalar(1.6);
  const sub = label('NEW MACHINES  新台入替', 1024, 140, { bg: '#d8262c', color: '#ffffff', font: '900 84px "Yu Gothic", "Segoe UI", sans-serif' }); const S2 = plane(F, 9.0, 1.2, new THREE.MeshBasicMaterial({ map: sub }), 0, 7.7, 0.02); S2.material.color.multiplyScalar(1.3);
  globalThis.LEDS = []; for (let i = 0; i < 40; i++) { const u = i / 40, x = -6.2 + (u < 0.5 ? u * 2 * 12.4 : (1 - u) * 2 * 12.4), y = u < 0.5 ? 11.4 : 0.5 + 0 * u; } // (đèn viền tạo bên dưới)
  for (let k = 0; k < 26; k++) { const x = -6.2 + k * 0.496; [11.6, 6.9].forEach((y) => { const s = sph(F, 0.09, neonMat(['#ff4fa0', '#ffe14a', '#4fd8ff'][k % 3], 1.8), x, y, 0.05); s.castShadow = false; LEDS.push(s); }); }
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b0').multiplyScalar(1.15) }); plane(F, 8.6, 4.8, glow, 0, 2.4, 0.01);
  const inside = ctex(512, 256, (g, w, h) => { g.fillStyle = '#ffe9b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = ['#ff4fa0', '#4fd8ff', '#ffe14a', '#7cff7a'][i % 4]; g.fillRect(20 + i * 54, 70, 40, 120); g.fillStyle = '#3b2a5e'; g.fillRect(16 + i * 54, 60, 48, 8); } });
  plane(F, 8.4, 4.6, new THREE.MeshBasicMaterial({ map: inside }), 0, 2.4, 0.03); [-4.3, -1.43, 1.43, 4.3].forEach((x) => box(F, 0.16, 4.9, 0.2, paint('#c9ced9', { metalness: 0.5, roughness: 0.3 }), x, 2.45, 0.08)); box(F, 8.9, 0.2, 0.22, paint('#c9ced9'), 0, 4.9, 0.08);
  nLight(PD, '#ff6ab4', 26, -3, 7, 0.5); nLight(PD, '#5fd8ff', 26, 3, 7, 0.5); nLight(PD, '#ffe2a0', 30, 0, 2.5, 0.8, 9); }
// hai bên: quán nhậu, cửa hàng tiện lợi, biển dọc neon; cửa sổ sáng vàng
const nightFacade = (col, cols, rows) => flatTex(512, 1024, col, (g, w, h) => { const cw = w / cols, rh = h / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const lit = R9() < 0.55; g.fillStyle = lit ? ['#ffd98a', '#ffe9b0', '#9fd4ff'][Math.floor(R9() * 3)] : '#262c51'; g.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.22, cw * 0.64, rh * 0.5); } for (let r = 1; r < rows; r++) seam(g, 0, r * rh, w, r * rh, 'rgba(20,10,40,.35)', 4); });
[[-11, 6.4, 15, '#433a6e', 'やきとり', '#d8262c'], [-17.4, 6, 19, '#2f3f6e', 'カラオケ', '#ff4fa0'], [11.2, 6.6, 17, '#4a3352', '居酒屋', '#ff8a1f'], [17.6, 6, 22, '#2e3a5c', '', '']].forEach(([x, w, h, col, sg, sc]) => { box(PD, w - 0.3, h, 5, pm(nightFacade(col, 3, Math.round(h / 2.4)), { roughness: 0.9 }), x, h / 2, -6);
  if (sg) { const s = plane(PD, 1.1, 4.4, new THREE.MeshBasicMaterial({ map: vsign(sg, sc, '#ffffff') }), x + w / 2 - 1.0, 6.4, -3.3); s.material.color.multiplyScalar(1.5); nLight(PD, sc, 10, x + w / 2 - 1.0, 6.4, -2.4, 7); }
  const aw = box(PD, w - 0.6, 0.18, 1.4, paint(['#d8262c', '#2f7de0', '#2e9d57'][Math.abs(Math.round(x)) % 3]), x, 4.3, -3.0); aw.rotation.x = 0.28; plane(PD, w - 1.2, 3.4, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(0.9) }), x, 1.9, -3.48); });
// đèn lồng đỏ, máy bán nước sáng, cột điện + dây, khe hẻm tối giữa hai nhà (x ≈ -7.7)
{ [[-9.2, 3.6], [-12.8, 3.6]].forEach(([x, y]) => { const l = sph(PD, 0.45, neonMat('#ff5a3a', 1.5), x, y, -2.6); l.scale.y = 1.3; l.castShadow = false; }); nLight(PD, '#ff5a3a', 8, -11, 3.4, -2.0, 6);
  const vm = group(PD, 7.2, 0, -2.4); rbox(vm, 1.9, 3.7, 1.4, paint('#f4f6fa', { roughness: 0.5 }), 0, 1.85, 0, 0.08); const t = flatTex(256, 256, '#e9f6ff', (q) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { q.fillStyle = ['#d8262c', '#2f7de0', '#f2a007', '#2e9d57', '#7d6bb8', '#e2668e'][(r * 2 + k) % 6]; q.fillRect(14 + k * 40, 20 + r * 78, 26, 52); } }); const vp = plane(vm, 1.6, 1.9, new THREE.MeshBasicMaterial({ map: t }), 0, 2.55, 0.72); vp.material.color.multiplyScalar(1.4); nLight(PD, '#cfe9ff', 8, 7.2, 2.4, -1.2, 5);
  [-14.5, 14.5].forEach((x) => { cyl(PD, 0.16, 0.2, 15, paint('#5d6273', { roughness: 0.9 }), x, 7.5, 2.2, 12); box(PD, 2.4, 0.14, 0.14, paint('#41465e'), x, 13.6, 2.2); });
  [13.6, 12.9].forEach((y, i) => { const pts = []; for (let k = 0; k <= 40; k++) { const x = -30 + k * 1.5; pts.push(new THREE.Vector3(x, y - 0.9 * Math.sin((((x + 14.5) % 29 + 29) % 29) / 29 * Math.PI), 2.2 + i * 0.3)); } PD.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#1b1630' }))); });
  box(PD, 1.6, 14, 4, paint('#141228', { roughness: 1 }), -7.75, 7, -6.2); }
const NIGHTCLOUD = [[-20, 22, -40, 18], [14, 26, -46, 22]].map(([x, y, z, s]) => { const c = spr(PD, '#8f86c8', 0.6, false, CLOUDTEX); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); return c; });

// ------------------------------ TRONG TIỆM: hai dãy máy pachinko ------------------------------
const MACH = [];
{ const carpet = flatTex(512, 512, '#5a2f6e', (g, w, h) => { for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffd24a', '#ff4fa0', '#4fd8ff'][i % 3]; const x = (i * 97) % w, y = (i * 53) % h; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,210,74,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); } }, [6, 10]);
  box(TI, 20, 0.2, 30, pm(carpet, { roughness: 1 }), 0, -0.1, 4); noSh(box(TI, 20, 0.2, 30, paint('#2a2342', { roughness: 1, emissive: '#2a2342', emissiveIntensity: 0.4 }), 0, 7.1, 4));
  NOINK(noSh(box(TI, 20, 7.2, 0.3, paint('#3b2a5e'), 0, 3.6, -8.2)));
  // trần: dải đèn
  for (let z = -6; z <= 12; z += 3) { const l = box(TI, 14, 0.08, 0.4, neonMat('#fff2d6', 1.4), 0, 6.95, z); l.castShadow = false; }
  const face = (k) => ctex(256, 512, (g, w, h) => { g.fillStyle = ['#d8262c', '#2f7de0', '#e0a92a', '#7d3bbf'][k % 4]; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(w / 2, 210, 110, 0, 7); g.fill(); g.fillStyle = '#1b1630'; g.fillRect(70, 150, 116, 90); g.fillStyle = ['#ffe14a', '#7cff7a', '#ff4fa0', '#4fd8ff'][k % 4]; g.font = '900 64px "Segoe UI"'; g.textAlign = 'center'; g.fillText('777', w / 2, 215); g.fillStyle = '#b9c0cc'; for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 40 + (i % 7) * 10; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, 210 + Math.sin(a) * r, 3, 0, 7); g.fill(); } g.fillStyle = '#c9ced9'; g.fillRect(30, 380, w - 60, 70); g.fillStyle = '#e8edf6'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(50 + i * 20, 400, 9, 0, 7); g.fill(); } g.fillStyle = '#ffe14a'; g.fillRect(0, 0, w, 26); });
  [-1, 1].forEach((side) => { for (let i = 0; i < 7; i++) { const z = -6 + i * 2.1, x = side * 3.4; const g = group(TI, x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    box(g, 1.9, 1.0, 0.9, paint('#2a2342'), 0, 0.5, 0); const cab = box(g, 1.8, 3.4, 0.7, paint('#c9ced9', { metalness: 0.4, roughness: 0.35 }), 0, 2.7, -0.05);
    const m = plane(g, 1.6, 3.1, new THREE.MeshBasicMaterial({ map: face(i + (side > 0 ? 2 : 0)) }), 0, 2.72, 0.31); m.material.color.multiplyScalar(1.25); MACH.push(m);
    const top = sph(g, 0.16, neonMat(['#ff4fa0', '#ffe14a', '#4fd8ff'][i % 3], 2.0), 0, 4.55, 0); top.castShadow = false;
    const st = group(g, 0, 0, 1.3); cyl(st, 0.36, 0.36, 0.14, paint('#d8262c', { roughness: 0.5 }), 0, 1.0, 0, 20); cyl(st, 0.05, 0.08, 1.0, paint('#c9ced9', { metalness: 0.5 }), 0, 0.5, 0, 8);
    if (i % 2 === 0) { const b = group(g, 0.7, 1.0, 0.6); cyl(b, 0.28, 0.22, 0.46, paint('#e8473c'), 0, 0.23, 0, 16); for (let k = 0; k < 7; k++) sph(b, 0.07, metal('#c9ced9', { roughness: 0.2 }), Math.cos(k) * 0.14, 0.5, Math.sin(k) * 0.14); } } });
  nLight(TI, '#ff6ab4', 18, -2.5, 4.5, 0); nLight(TI, '#5fd8ff', 18, 2.5, 4.5, 4); nLight(TI, '#ffe2a0', 22, 0, 5.5, 8, 14); }

// ------------------------------ QUẦY ĐỔI THƯỞNG ------------------------------
{ const fl = flatTex(512, 512, '#e7d6b8', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#ead9bb' : '#ddcbab'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#c4b08e', 3); seam(g, 0, i * 128, w, i * 128, '#c4b08e', 3); } }, [5, 5]);
  box(QY, 20, 0.2, 20, pm(fl, { roughness: 0.8 }), 0, -0.1, 3); NOINK(noSh(box(QY, 20, 7.2, 0.3, paint('#5a2f6e'), 0, 3.6, -4.2))); noSh(box(QY, 20, 0.2, 20, paint('#2a2342', { emissive: '#2a2342', emissiveIntensity: 0.4 }), 0, 7.1, 3));
  const sign = label('景品カウンター  PRIZE', 1024, 150, { bg: '#ffe14a', color: '#5a2f6e', font: '900 84px "Yu Gothic", "Segoe UI", sans-serif' }); const s = plane(QY, 8, 1.15, new THREE.MeshBasicMaterial({ map: sign }), 0, 5.9, -4.0); s.material.color.multiplyScalar(1.3);
  // quầy
  rbox(QY, 7.4, 1.3, 1.3, paint('#f4f1e8', { roughness: 0.5 }), 0, 0.65, 0.6, 0.06); box(QY, 7.6, 0.12, 1.5, paint('#d8262c'), 0, 1.36, 0.6);
  // kệ quà phía sau: hộp bánh, sô-cô-la, dầu gội; tủ kính miếng nhựa vàng
  const sh = group(QY, 0, 0, -3.4); [1.2, 2.5, 3.8].forEach((y) => box(sh, 7.4, 0.1, 1.0, paint('#c9ced9'), 0, y, 0)); [-3.7, 3.7].forEach((x) => box(sh, 0.1, 4.4, 1.0, paint('#c9ced9'), x, 2.2, 0));
  const boxC = ['#e2668e', '#2f7de0', '#f2a007', '#2e9d57', '#8a5a34', '#d8262c']; for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = -3.3 + k * 0.82, y = [1.25, 2.55, 3.85][r]; if (r === 1 && k % 3 === 1) { cyl(sh, 0.16, 0.18, 0.7, paint(['#7fd0ff', '#f6a5b8', '#b7d9a4'][k % 3], { roughness: 0.4 }), x, y + 0.35, 0, 14); cyl(sh, 0.07, 0.07, 0.16, paint('#ffffff'), x, y + 0.78, 0, 10); } else { const b = box(sh, 0.66, 0.5 + (k % 2) * 0.2, 0.6, paint(boxC[(r * 4 + k) % 6], { roughness: 0.7 }), x, y + 0.3 + (k % 2) * 0.1, 0); } }
  const cs = group(QY, 2.6, 1.42, 0.6); box(cs, 1.6, 0.6, 0.9, paint('#cfe6f0', { roughness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0.3, 0).userData.noInk = true; for (let k = 0; k < 12; k++) { const t = box(cs, 0.18, 0.05, 0.13, metal('#f2c230', { roughness: 0.25 }), -0.62 + (k % 6) * 0.25, 0.05, -0.2 + Math.floor(k / 6) * 0.38); t.rotation.y = (k % 3 - 1) * 0.15; }
  nLight(QY, '#ffe9c0', 30, 0, 5.5, 2.5, 14); nLight(QY, '#ff6ab4', 10, -5, 4, 1, 8); }

// ------------------------------ CON HẺM: ô cửa nhỏ không biển hiệu ------------------------------
let HAND10;
{ const wet = flatTex(512, 512, '#262c51', (g, w, h) => { for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(${['255,180,90', '120,200,255'][i % 2]},.12)`; g.beginPath(); g.ellipse((i * 113) % w, (i * 71) % h, 30 + (i % 5) * 14, 8, 0, 0, 7); g.fill(); } }, [3, 6]);
  box(HE, 8, 0.2, 24, pm(wet, { roughness: 0.25, metalness: 0.2 }), 0, -0.1, 4);
  const wall = (col) => flatTex(512, 512, col, (g, w, h) => { for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) { g.fillStyle = r % 2 ? shade9(col, 0.06) : shade9(col, -0.04); g.fillRect(c * 100 + (r % 2) * 50, r * 37, 96, 33); } for (let r = 0; r <= 14; r++) seam(g, 0, r * 37, w, r * 37, shade9(col, -0.25), 3); }, [3, 2]);
  box(HE, 0.4, 9, 24, pm(wall('#4a3f6e')), -3.2, 4.5, 4); box(HE, 0.4, 9, 24, pm(wall('#3d3552')), 3.2, 4.5, 4); NOINK(noSh(box(HE, 7, 9, 0.4, pm(wall('#3a3352')), 0, 4.5, -8)));
  // ống nước, cục nóng điều hoà, thùng rác, két bia
  cyl(HE, 0.12, 0.12, 9, metal('#8a93a6', { roughness: 0.5 }), -2.9, 4.5, -5, 10); cyl(HE, 0.1, 0.1, 9, metal('#8a93a6', { roughness: 0.5 }), 2.9, 4.5, 1.5, 10);
  [[-2.7, 3.6, -1.5], [2.7, 5.2, -3.6]].forEach(([x, y, z]) => { const a = group(HE, x, y, z); rbox(a, 0.8, 1.0, 1.4, paint('#c9ced9'), 0, 0, 0, 0.05); const f = cyl(a, 0.38, 0.38, 0.05, paint('#3a3352'), (x < 0 ? 0.41 : -0.41), 0, 0, 20); f.rotation.z = Math.PI / 2; });
  { const t = group(HE, 2.4, 0, 3.6); cyl(t, 0.42, 0.38, 1.1, paint('#2e5a8a'), 0, 0.55, 0, 16); cyl(t, 0.45, 0.45, 0.08, paint('#24456b'), 0, 1.12, 0, 16); }
  { const c = group(HE, -2.4, 0, 2.4); for (let k = 0; k < 3; k++) box(c, 0.9, 0.5, 0.7, paint(['#f2c230', '#2e9d57', '#d8262c'][k]), 0, 0.25 + k * 0.52, 0).rotation.y = k * 0.2; }
  // ô cửa nhỏ trên tường phải: khung, kính mờ sáng, khe đẩy tiền; một bóng đèn vàng phía trên
  const W = group(HE, 3.0, 0, -0.6); box(W, 0.3, 1.5, 1.5, paint('#2a2342'), 0, 3.1, 0); const gl = box(W, 0.05, 0.9, 1.1, neonMat('#ffe2a8', 1.1), -0.13, 3.25, 0); gl.castShadow = false; box(W, 0.4, 0.12, 1.2, paint('#c9ced9'), -0.1, 2.68, 0); box(W, 0.1, 0.1, 0.8, paint('#141228'), -0.16, 2.75, 0);
  const bulb = sph(HE, 0.14, neonMat('#ffd27a', 2.4), 2.6, 4.5, -0.6); bulb.castShadow = false; nLight(HE, '#ffc070', 14, 2.2, 4.2, -0.6, 7); nLight(HE, '#6f7aff', 6, 0, 7, 6, 14);
  // bàn tay bí ẩn: tay áo tối + chấm tay mực (giống tay nhân vật), cầm xấp tiền
  HAND10 = group(HE, 2.9, 2.82, -0.6); const arm = cyl(HAND10, 0.1, 0.1, 0.9, paint('#3d2530'), 0, 0, 0, 10); arm.rotation.z = Math.PI / 2; arm.position.x = -0.1; const hd = sph(HAND10, 0.15, paint('#241726'), -0.58, 0, 0); hd.castShadow = false;
  const bill = flatTex(256, 140, '#b7d9a4', (g, w, h) => { g.strokeStyle = '#5f8f50'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5f8f50'; g.beginPath(); g.arc(60, 70, 26, 0, 7); g.fill(); g.font = '900 44px "Segoe UI"'; g.fillText('¥', 160, 86); });
  [0, 1, 2].forEach((k) => { const b = plane(HAND10, 0.8, 0.45, new THREE.MeshStandardMaterial({ map: bill, side: THREE.DoubleSide, roughness: 0.9 }), -0.62 - k * 0.01, 0.02 + k * 0.012, 0.0); b.rotation.x = -0.6; b.rotation.z = k * 0.08; b.name = 'bill'; });
  HAND10.visible = false; }
// miếng nhựa (token) trong tay ông chú khi đẩy qua khe — dùng sprite 2D vàng
const TOKS = Array.from({ length: 3 }, () => { const m = box(HE, 0.16, 0.03, 0.12, metal('#f2c230', { roughness: 0.25 }), 0, -5, 0); m.castShadow = false; return m; });
// sprite kể chuyện
const QM10 = spr(QY, '#ffffff', 0, false, emo('❓')), YEN10 = spr(QY, '#ffffff', 0, false, emo('💴')), NOYEN = spr(QY, '#ffffff', 0, false, emo('🚫')), STAR10 = Array.from({ length: 5 }, () => spr(TI, '#ffffff', 0, false, emo('⭐'))), LAW10 = spr(PD, '#ffffff', 0, false, emo('🚔'));
[QM10, YEN10, NOYEN, LAW10, ...STAR10].forEach((s) => { s.renderOrder = 6; s.userData.noInk = true; });
// sơ đồ "ba cửa hàng" (câu 21-23): ba biển nổi trên phố, nối bằng mũi tên vòng
const TRI = group(PD, 0, 4.8, 1.4); { [['TIỆM BI', '#d8262c', -2.7], ['Ô CỬA', '#2e9d57', 0], ['CÔNG TY 3', '#2f7de0', 2.7]].forEach(([t9, c, x], i) => { const p = plane(TRI, 2.3, 0.85, new THREE.MeshBasicMaterial({ map: label(t9, 512, 180, { bg: c, color: '#ffffff', font: '900 92px "Segoe UI"', radius: 30 }), transparent: true, depthWrite: false }), x, 8.4, 0); p.userData.noInk = true; p.name = 'tri' + i; });
  [[-1.35, 9.0, 0], [1.35, 9.0, 0], [0, 7.6, Math.PI]].forEach(([x, y, r], i) => { const a = plane(TRI, 1.0, 0.5, new THREE.MeshBasicMaterial({ map: label('➜', 200, 100, { color: '#ffe14a', font: '900 90px "Segoe UI"' }), transparent: true, depthWrite: false }), x, y, 0.02); a.rotation.z = r; a.userData.noInk = true; a.name = 'arr' + i; }); TRI.visible = false; }

// ---------- vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh (skill nguoi-que-3d-short) ----------
const FG = { bucket: group(TI, 0, -50, 0), shampoo: group(QY, 0, -50, 0), crate: group(HE, 0, -50, 0), cone: group(PD, 0, -50, 0) };
{ const b = FG.bucket; cyl(b, 0.42, 0.32, 0.7, paint('#e8473c'), 0, 0.35, 0, 18); for (let k = 0; k < 14; k++) sph(b, 0.09, metal('#c9ced9', { roughness: 0.2 }), Math.cos(k * 2.3) * 0.26 * ((k % 3) / 3 + 0.3), 0.74 + (k % 4) * 0.04, Math.sin(k * 2.3) * 0.26 * ((k % 3) / 3 + 0.3)); }
{ const b = FG.shampoo; cyl(b, 0.2, 0.22, 0.9, paint('#f6a5b8', { roughness: 0.4 }), 0, 0.45, 0, 16); cyl(b, 0.08, 0.1, 0.2, paint('#ffffff'), 0, 1.0, 0, 10); box(b, 0.22, 0.08, 0.06, paint('#ffffff'), 0.12, 1.1, 0); }
{ const c = FG.crate; for (let k = 0; k < 2; k++) box(c, 0.9, 0.5, 0.7, paint(['#f2c230', '#2e9d57'][k]), 0, 0.25 + k * 0.52, 0); }
{ const c = FG.cone; cyl(c, 0.05, 0.3, 0.9, paint('#ff8a1f'), 0, 0.45, 0, 14); cyl(c, 0.18, 0.22, 0.12, paint('#ffffff'), 0, 0.45, 0, 14); }
Object.values(FG).forEach((g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); g.visible = false; });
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


// ================== v2: mô hình CC0 của Kenney (mini-arcade, food-kit, furniture-kit, city-kit-commercial) cho map dày đồ hơn ==================
const GLTFL = new GLTFLoader(), KN = {};
await Promise.all([['mini-arcade', ['claw-machine', 'prize-wheel', 'prizes', 'cash-register', 'ticket-machine', 'gambling-machine', 'column', 'vending-machine', 'basketball-game']], ['food-kit', ['candy-bar', 'candy-bar-wrapper', 'chocolate', 'chocolate-wrapper', 'cookie', 'cookie-chocolate', 'soda-can', 'soda-bottle', 'can', 'carton', 'bag', 'soda-can-crushed', 'pizza-box', 'styrofoam']], ['furniture-kit', ['cardboardBoxClosed', 'cardboardBoxOpen', 'trashcan', 'lampWall', 'pottedPlant', 'plantSmall1']], ['city-kit-commercial', ['building-a', 'building-c', 'building-e', 'building-g', 'building-i', 'building-k', 'building-m', 'building-skyscraper-a', 'building-skyscraper-c', 'building-skyscraper-e']]]
  .flatMap(([kit, ns]) => ns.map(async (n) => { try { const g = await GLTFL.loadAsync(`./assets/kenney/${kit}/${n}.glb`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); KN[n] = g.scene; } catch (e) { console.log('thieu mo hinh', kit, n); } })));
// đặt một mô hình: h = chiều cao (nhà, máy, cột) hoặc cạnh dài nhất (đồ vật nhỏ, dẹt), đáy chạm y
function kn(p, n, x, y, z, h, ry = 0) { const src = KN[n]; if (!src) return null; const b = new THREE.Box3().setFromObject(src), sz = b.getSize(new THREE.Vector3()), sc = h / Math.max(0.001, n.startsWith('building') || n === 'column' || n.endsWith('machine') || n === 'prize-wheel' || n === 'prizes' || n === 'trashcan' || n === 'basketball-game' ? sz.y : Math.max(sz.x, sz.y, sz.z)), m = src.clone(true); m.scale.setScalar(sc); m.position.set(x - (b.min.x + b.max.x) / 2 * sc * Math.cos(ry), y - b.min.y * sc, z + (b.min.x + b.max.x) / 2 * sc * Math.sin(ry)); m.rotation.y = ry; p.add(m); return m; }
// phố: dãy nhà cao phía xa (bóng nhà đêm) + nhà chọc trời mờ trong sương
[[-24, 'building-c', 18], [-16, 'building-g', 22], [-8, 'building-a', 16], [0, 'building-k', 26], [8, 'building-e', 20], [16, 'building-m', 24], [24, 'building-i', 18]].forEach(([x, n, h]) => kn(PD, n, x, 0, -15, h, 0));
[[-30, 'building-skyscraper-a', 48], [-6, 'building-skyscraper-c', 56], [20, 'building-skyscraper-e', 52], [38, 'building-skyscraper-a', 44]].forEach(([x, n, h]) => kn(PD, n, x, 0, -34, h, 0));
// cửa sổ sáng rải trên dãy nhà xa (đêm Tokyo): ô vuông phát sáng nhỏ
{ const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(1.1) }), 420); const M = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 420; i++) { const x = -30 + R9() * 60, y = 2 + R9() * 22, z = R9() < 0.6 ? -12.2 : -30.5; if (Math.abs(x) < 7 && z > -13) continue; M.makeTranslation(x, y, z); g.setMatrixAt(k++, M); } g.count = k; g.castShadow = false; g.userData.noInk = true; PD.add(g); }
// trong tiệm: cuối dãy có máy gắp thú, vòng quay giải thưởng, máy đổi vé, cột trang trí; thêm máy bóng rổ
kn(TI, 'claw-machine', -1.6, 0, -7.4, 4.4, 0); kn(TI, 'prize-wheel', 1.6, 0, -7.6, 4.8, 0); kn(TI, 'ticket-machine', 5.0, 0, -7.4, 3.2, 0); kn(TI, 'basketball-game', -5.4, 0, -7.0, 4.0, 0);
[-5.6, 5.6].forEach((x) => [-3, 3, 9].forEach((z) => kn(TI, 'column', x, 0, z, 7.0, 0)));
kn(TI, 'vending-machine', 5.6, 0, 12.0, 3.8, -Math.PI / 2);
// quầy đổi thưởng: kệ quà Kenney hai bên, máy tính tiền, đồ ăn vặt bày trước kệ và trên quầy
kn(QY, 'prizes', -5.4, 0, -2.6, 4.2, 0.3); kn(QY, 'prizes', 5.4, 0, -2.6, 4.2, -0.3); kn(QY, 'cash-register', -2.4, 1.42, 0.5, 0.75, 0.2); kn(QY, 'claw-machine', 6.6, 0, 1.6, 4.4, -0.6);
{ const items = ['candy-bar', 'chocolate', 'cookie', 'soda-can', 'soda-bottle', 'carton', 'cookie-chocolate', 'chocolate-wrapper', 'candy-bar-wrapper']; const sh = [1.25, 2.55, 3.85]; let i = 0;
  sh.forEach((y, r) => { for (let k = 0; k < 12; k++) { const n = items[(i++) % items.length]; kn(QY, n, -3.4 + k * 0.62, y + 0.05, -2.95, 0.34 + (n.startsWith('soda-bottle') ? 0.3 : 0), (k % 3 - 1) * 0.4); } });
  [[-1.2, 0.3], [-0.4, 0.7], [0.6, 0.4], [3.4, 0.5]].forEach(([x, z], k) => kn(QY, items[k * 2], x, 1.42, z, 0.3, k)); }
// hẻm: thùng các-tông, thùng rác, túi rác, hộp pizza, lon bẹp, đèn tường; dây điện chằng chịt; áp phích bong tróc
kn(HE, 'cardboardBoxClosed', -2.5, 0, -3.4, 0.9, 0.3); kn(HE, 'cardboardBoxOpen', -2.4, 0.9, -3.3, 0.7, -0.4); kn(HE, 'cardboardBoxClosed', 2.4, 0, -5.4, 1.0, 0.1); kn(HE, 'trashcan', -2.6, 0, 6.0, 1.4, 0.4); kn(HE, 'bag', -2.0, 0, 5.4, 0.7, 0.8); kn(HE, 'pizza-box', 1.8, 0, 6.6, 0.18, 0.5); kn(HE, 'soda-can-crushed', 0.6, 0, 4.2, 0.12, 1.2); kn(HE, 'styrofoam', -0.8, 0, 7.2, 0.2, 0.3);
kn(HE, 'lampWall', -3.0, 5.2, 2.0, 0.6, Math.PI / 2);
for (let i = 0; i < 7; i++) { const a = [-3.0, 3.4 + i * 0.4, -6 + i * 2.4], b = [3.0, 3.8 + (i % 3) * 0.5, -5 + i * 2.2], pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.5 * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u)); } HE.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#141228' }))); }
{ const poster = (bg, fg, t9) => flatTex(256, 360, bg, (g, w, h) => { g.fillStyle = fg; g.font = '900 60px "Yu Gothic", "Segoe UI", sans-serif'; g.textAlign = 'center'; [...t9].forEach((ch, i) => g.fillText(ch, w / 2, 90 + i * 70)); g.fillStyle = 'rgba(30,20,40,.25)'; g.beginPath(); g.moveTo(w, h); g.lineTo(w - 60, h); g.lineTo(w, h - 90); g.fill(); });
  [[-2.98, 2.6, -2.0, '#f2c230', '#d8262c', '出玉'], [-2.98, 2.9, 0.6, '#2f7de0', '#ffffff', 'ライブ'], [2.98, 2.4, 3.2, '#e2668e', '#ffffff', '激安'], [-2.98, 2.5, 3.8, '#ffffff', '#241726', '求人']].forEach(([x, y, z, bg, fg, t9]) => { const p = plane(HE, 0.9, 1.25, new THREE.MeshStandardMaterial({ map: poster(bg, fg, t9), roughness: 0.9 }), x, y, z); p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; p.rotation.z = (R9() - 0.5) * 0.15; }); }

const SIGN10 = spr(HE, '#ffffff', 0, false, label('CỬA HÀNG RIÊNG', 512, 130, { bg: '#2e9d57', color: '#ffffff', font: '900 64px "Segoe UI"', radius: 24 })); SIGN10.renderOrder = 6; SIGN10.userData.noInk = true;
const GIFT10 = spr(QY, '#ffffff', 0, false, emo('🎁')); GIFT10.renderOrder = 6; GIFT10.userData.noInk = true;
// ====== tập 10 "Tiệm bi không ai đánh bạc": phố đêm -> trong tiệm -> quầy -> hẻm -> phố; cảnh <= ~3 s (skill nguoi-que-3d-short) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], turn: [[110, 60, 90], [120, 170, 190]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const talk = (t, a, b, m = 'dash') => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : m) : null);
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
const SEAT = 1.0;
// --- nhân vật ---
const COLS = ['#7d6bb8', '#f29b30', '#3f8f5a', '#e2668e', '#2f7de0', '#c0392b', '#8a5a34', '#2e9d8f'];
const kVar = (i) => ({ ...KHACH[i % 3], seed: 1100 + i * 7, outfit: { ...KHACH[i % 3].outfit, color: COLS[i % COLS.length] } });
const banP = makeChar(PD, BAN, {}, 3.4), csP = makeChar(PD, CS, {}, 3.5), chuP = makeChar(PD, CHU2, {}, 3.4), kP = [0, 1, 2].map((i) => makeChar(PD, kVar(i + 3), {}, 3.3));
const banT = makeChar(TI, BAN, {}, 3.4, SEAT), kT = Array.from({ length: 9 }, (_, i) => makeChar(TI, kVar(i), {}, 3.3, SEAT));
const nvQ = makeChar(QY, NV, {}, 3.3), banQ = makeChar(QY, BAN, {}, 3.4), chuQ = makeChar(QY, CHU2, {}, 3.4), kQ = makeChar(QY, kVar(5), {}, 3.3);
const chuH = makeChar(HE, CHU2, {}, 3.4), banH = makeChar(HE, BAN, {}, 3.4);
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'desk'), armR: armOf(o.armR || 'desk'), tilt: o.tilt || 0, bow: o.bow || 0, sitLegs: SEAT / c.Hc * 1400 }, face: o.face, prop: o.prop } });
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const MZ = (i) => -6 + i * 2.1;   // hàng máy theo trục z
// mốc
const T_TI = Wq(1) - 0.1, T_PO = Wq(2) - 0.1, T_TI2 = Wq(5) - 0.1, T_QY = Wq(6) - 0.1, T_PO2 = Wq(13) - 0.1, T_HE = Wq(14) - 0.1, T_QY2 = Wq(19) - 0.1, T_PO3 = Wq(20) - 0.1;

function crowdTI(t, jack = 0) {   // khách ngồi kín các máy
  const L = [[-1.95, 0], [-1.95, 1], [-1.95, 2], [-1.95, 5], [1.95, 0], [1.95, 2], [1.95, 3], [1.95, 5], [1.95, 6]];
  kT.forEach((c, i) => { const [x, r] = L[i], mood = (i + Math.floor(t * 0.7)) % 4; sit(c, x, MZ(r), { look: [x < 0 ? -3.4 : 3.4, MZ(r)], face: mood === 0 ? WIDE : mood === 1 ? LAUGH : BRD, armR: i % 2 ? 'turn' : 'desk', bow: 0.02 * Math.sin(t * 3 + i) }); });
}
function direct(t) {
  ST = {}; FLASH = 0;
  [QM10, YEN10, NOYEN, LAW10, SIGN10, GIFT10, ...STAR10].forEach((s) => { s.material.opacity = 0; });
  if (t < T_TI) {                       // câu 0: phố đêm, tiệm bi sáng rực
    stand(banP, -2.6, 1.4, { look: [0, -3.4], face: t > Wq(0, 9) ? WIDE : BRD });
    kP.forEach((c, i) => { const x = [-9, 6, 11][i] + t * [1.3, -1.1, -1.4][i]; stand(c, x, [2.4, 2.0, 2.8][i], { look: [x + [3, -3, -3][i], 2.2], face: BRD, walk: t * 11 + i }); });
    stand(csP, 6.2, 2.2, { look: [0, -3.4], face: BRD, armL: 'hip' });
    return;
  }
  if (t < T_PO) { crowdTI(t, 1); ST.jackpot = 1; sit(banT, -1.95, MZ(4), { look: [-3.4, MZ(4)], face: BRD });   // câu 1: trong tiệm
    if (t > Wq(1, 8) - 0.1) STAR10.forEach((s, i) => { const a = i * 1.26 + t * 2; pop(s, -3.2 + Math.cos(a) * 0.5, 3.6 + Math.sin(a) * 0.6, MZ(3) + i * 0.3, t - Wq(1, 8) - i * 0.06, 0.4); });
    return; }
  if (t < T_TI2) {                       // câu 2-4: người xách xô bi ra; cảnh sát đi ngang, liếc vào, đi tiếp
    kP.forEach((c, i) => { const k = clamp01((t - T_PO - i * 0.35) / 1.8), z = lerp(-3.0, 1.6 + i * 0.6, k), x = [-1.6, 0.4, 2.2][i] + (k >= 1 ? (t - T_PO - 1.8 - i * 0.35) * [-1.4, 1.2, 1.5][i] : 0); stand(c, x, z, { look: k < 1 ? [x, 6] : [x + [-3, 3, 3][i], z], face: i === 1 ? LAUGH : HAPPY, armR: 'hold', prop: kit10({ bucket: 'R' }), walk: t * 11 + i }); });
    if (t > Wq(3) - 0.3) { const x = lerp(-4.5, 4.5, clamp01((t - Wq(3) + 0.3) / 3.6)), glance = Math.abs(x) < 1.4; stand(csP, x, 2.4, { look: glance ? [0, -3.4] : [x + 4, 2.4], face: glance ? { ...BRD, lidSlant: 4 } : BRD, walk: glance ? t * 7 : t * 11, armL: 'back', armR: 'back' }); if (t > Wq(4)) pop(LAW10, x + 0.2, 4.3, 2.6, t - Wq(4), 0.55); }
    return;
  }
  if (t < T_QY) {                        // câu 5: "bạn" ngồi vặn tay cầm, bi đổ ào ào
    crowdTI(t); const jack = t > Wq(5, 10) - 0.1; ST.jackpot = jack ? 1 : 0;
    sit(banT, -1.95, MZ(4), { look: [-3.4, MZ(4)], face: jack ? LAUGH : { ...BRD, mouth: 'smirk' }, armR: 'turn', armL: jack ? 'up' : 'desk', prop: jack ? kit10({ bucket: 'L' }) : null });
    if (jack) STAR10.forEach((s, i) => { const a = i * 1.26 + t * 2; pop(s, -3.0 + Math.cos(a) * 0.4, 3.8 + Math.sin(a) * 0.5, MZ(4) + 0.4, t - Wq(5, 10) - i * 0.05, 0.45); });
    return;
  }
  if (t < T_PO2) {                       // câu 6-12: quầy đổi thưởng
    const shake = t > Wq(8, 3) - 0.1 && t < Wq(8, 5);
    stand(nvQ, -0.6, -0.6, { look: [1.6, 2.8], face: { eyes: t > Wq(8) && t < Wq(9) ? 'closed' : 'bored', brows: false, mouth: talk(t, Wq(9), Wq(9, 14), 'smile') || 'smile' }, armL: t > Wq(8, 5) - 0.1 && t < Wq(11) ? 'point' : 'down', tilt: shake ? 0.08 * Math.sin(t * 22) : 0 });
    if (t < Wq(12) - 0.1) { const k = clamp01((t - T_QY) / 1.6), x = lerp(6.5, 1.6, k);
      stand(banQ, x, 2.8, { look: k < 1 ? [x - 4, 2.8] : [-0.6, -0.6], face: t > Wq(10) - 0.1 ? { ...WIDE, mouth: 'dash', sweat: true } : t > Wq(7) - 0.1 && t < Wq(8) ? { ...HAPPY, mouth: talk(t, Wq(7), Wq(8) - 0.2, 'smile') || 'smile' } : HAPPY, armL: 'hold', armR: 'hold', prop: kit10({ bucket: 'R' }), walk: k < 1 ? t * 11 : 0 });
      if (t > Wq(7) - 0.1 && t < Wq(10) - 0.1) pop(YEN10, 2.2, 4.4, 3.0, t - Wq(7), 0.7);
      if (t > Wq(10) - 0.1 && t < Wq(11) - 0.1) pop(NOYEN, 2.0, 3.9, 3.0, t - Wq(10), 0.8);
      if (t > Wq(11) - 0.1) pop(QM10, 2.2, 4.4, 3.0, t - Wq(11), 0.75);
    } else { const k = clamp01((t - Wq(12, 9)) / 1.4), x = lerp(0.4, 7.5, k);   // câu 12: ông chú chọn miếng nhựa, đi thẳng ra cửa
      stand(chuQ, x, 1.9, { look: k > 0 ? [x + 4, 1.9] : [-0.6, -0.6], face: { eyes: 'bored', brows: false, mouth: 'smirk' }, armR: 'hold', prop: kit10({ tokens: 'R' }), walk: k > 0 && k < 1 ? t * 11 : 0 });
      stand(banQ, 3.0, 3.4, { look: [x, 1.9], face: { eyes: 'wide', brows: true, brow: -6, mouth: 'dash' }, armL: 'hold', prop: kit10({ bucket: 'L' }) }); }
    return;
  }
  if (t < T_HE) {                        // câu 13: đi theo, vòng qua góc phố
    const k = clamp01((t - T_PO2) / 2.0); const xc = lerp(0.5, -8.4, k), xb = lerp(3.0, -5.6, k);
    stand(chuP, xc, 1.0, { look: [xc - 4, 1.0], face: { eyes: 'bored', brows: false, mouth: 'smirk' }, walk: t * 11 }); stand(banP, xb, 1.8, { look: [xb - 4, 1.8], face: { eyes: 'bored', brows: true, brow: -8, mouth: 'dash' }, walk: t * 11 + 1, armL: 'hold', prop: kit10({ bucket: 'L' }) });
    return;
  }
  if (t < T_QY2) {                       // câu 14-18: con hẻm, ô cửa, bàn tay
    const push = clamp01((t - Wq(15, 2)) / 0.8), handOut = t > Wq(16) - 0.1 && t < Wq(17) + 0.6, grab = t > Wq(18, 9) - 0.1;
    const kw = clamp01((t - T_HE) / 2.0), cz = lerp(8, 0.6, kw);
    stand(chuH, 1.6, cz, { look: kw < 1 ? [1.6, -4] : [3.0, -0.6], face: handOut ? { eyes: 'bored', brows: false, mouth: 'smile' } : { eyes: 'bored', brows: false, mouth: 'smirk' }, armR: t > Wq(15) - 0.1 && t < Wq(16) ? 'reach' : 'hold', prop: t < Wq(16) ? kit10({ tokens: t > Wq(15, 4) ? null : 'R' }) : handOut || t > Wq(17) ? kit10({ cash: 'R' }) : null, walk: kw < 1 ? t * 10 : 0 });
    stand(banH, -1.0, Math.max(3.6, cz + 3.2), { look: [2.6, -0.6], face: t > Wq(17) - 0.1 ? { ...WIDE, mouth: 'dash' } : { eyes: 'wide', brows: true, mouth: 'dash' }, armL: 'hold', prop: kit10({ bucket: 'L' }), walk: kw < 1 ? t * 10 + 1 : 0 });
    if (t > Wq(15) - 0.1 && t < Wq(15, 7)) ST.toks = [lerp(2.2, 2.85, push), 2.78, -0.6];
    if (t > Wq(16) - 0.2) { ST.hand = handOut ? smooth((t - Wq(16) + 0.1) / 0.4) : grab ? 0.7 + 0.1 * Math.sin(t * 9) : 0.2; ST.handCash = handOut ? 1 : 0; }
    if (t > Wq(18, 6) - 0.1) pop(SIGN10, 2.2, 4.8, -0.2, t - Wq(18, 6), 1.6);
    if (grab) ST.toks = [2.55 + 0.25 * Math.sin(t * 6), 2.8, -0.6];
    return;
  }
  if (t < T_PO3) {                       // câu 19: tiệm chỉ phát quà
    stand(nvQ, -0.6, -0.6, { look: [2.4, 2.6], face: { eyes: 'happy', brows: false, mouth: 'smile' }, armL: 'out', armR: 'out' });
    stand(kQ, 2.4, 2.6, { look: [-0.6, -0.6], face: HAPPY, armL: 'hold', prop: kit10({ bucket: 'L' }) }); pop(GIFT10, 0.9, 3.0, 1.0, t - T_QY2, 0.9);
    return;
  }
  // câu 20-24: sơ đồ ba cửa hàng trên phố; cảnh sát làm ngơ; "bạn" cầm tiền nhìn lại tiệm
  ST.tri = clamp01((t - T_PO3) / 3.4) * 3.6;
  kP.forEach((c, i) => { const x = [-11, 9, 13][i] + (t - T_PO3) * [1.2, -1.0, -1.3][i]; stand(c, x, [2.6, 2.0, 2.9][i], { look: [x + [3, -3, -3][i], 2.4], face: i === 1 ? LAUGH : HAPPY, armR: 'hold', prop: kit10({ bucket: 'R' }), walk: t * 11 + i }); });
  if (t > Wq(22) - 0.4) { const x = lerp(7.5, -7.5, clamp01((t - Wq(22) + 0.4) / 4.2)), glance = t > Wq(22, 2) && t < Wq(22, 6); stand(csP, x, 2.3, { look: glance ? [0, 12] : [x - 4, 2.3], face: glance ? { eyes: 'bored', brows: false, mouth: 'dash', lidSlant: 6 } : BRD, walk: t * 9, armL: 'back', armR: 'back' }); }
  if (t > Wq(23) - 0.1) stand(banP, -1.4, 3.2, { look: [0, -3.4], face: t > Wq(24, 6) ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -3 } : { eyes: 'bored', brows: true, brow: 6, mouth: 'dash' }, armR: 'hold', prop: kit10({ cash: 'R' }) });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
cut(0, 'pho', 'pho', [0.6, 3.2, 21], [0.0, 7.0, -3.4], [0.4, 3.6, 16.5], [0.0, 7.4, -3.4], 54, 50, 0.003);
cut(Wq(0, 9) - 0.1, 'pho', 'pho', [-4.6, 2.2, 7.6], [-1.4, 4.6, -1.0], [-4.2, 2.2, 7.0], [-1.2, 5.0, -1.0], 44, 42, 0.004);
cut(T_TI, 'tiem', 'tiem', [0.0, 3.6, 13.0], [0.0, 2.6, -3.0], [0.0, 3.2, 10.5], [0.0, 2.6, -3.0], 50, 48, 0.003);
cut(Wq(1, 8) - 0.1, 'tiem', 'tiem', [-0.6, 3.2, 1.2], [-3.4, 2.9, -1.8], [-0.8, 3.2, 0.6], [-3.4, 2.9, -2.0], 40, 36, 0.006, { shake: 0.006 });
cut(T_PO, 'pho', 'pho', [0.6, 1.6, 9.6], [0.2, 2.8, -2.0], [0.6, 1.8, 9.0], [0.2, 2.9, -2.0], 46, 44, 0.005, { fg: ['cone', 1] });
cut(Wq(3) - 0.1, 'pho', 'pho', [-0.6, 3.0, 13.4], [-0.6, 2.8, 1.0], [0.6, 3.0, 13.0], [0.6, 2.8, 1.0], 50, 50, 0.004);
cut(Wq(4) - 0.1, 'pho', 'pho', [6.4, 3.0, 10.4], [3.4, 2.6, 2.0], [6.6, 3.0, 10.0], [4.0, 2.6, 2.0], 44, 42, 0.006);
cut(T_TI2, 'tiem', 'tiem', [0.8, 3.0, 7.6], [-2.0, 2.6, 2.4], [0.6, 3.0, 7.0], [-2.0, 2.6, 2.4], 40, 38, 0.006, { fg: ['bucket', 1] });
cut(Wq(5, 10) - 0.1, 'tiem', 'tiem', [-0.4, 3.0, 4.6], [-3.2, 3.2, 2.4], [-0.6, 3.0, 4.2], [-3.2, 3.3, 2.4], 38, 34, 0.006, { shake: 0.008 });
cut(T_QY, 'quay', 'quay', [0.8, 3.6, 12.0], [1.0, 2.6, -1.0], [0.8, 3.4, 11.0], [1.4, 2.6, -1.0], 48, 46, 0.003);
cut(Wq(7) - 0.1, 'quay', 'quay', [3.6, 2.9, 7.4], [1.6, 2.7, 2.8], [3.4, 2.9, 6.9], [1.6, 2.7, 2.8], 38, 36, 0.008);
cut(Wq(8) - 0.1, 'quay', 'quay', [1.4, 3.0, 8.2], [0.0, 2.4, 0.4], [1.2, 3.0, 7.6], [0.0, 2.4, 0.4], 42, 40, 0.006);
cut(Wq(9) - 0.1, 'quay', 'quay', [-3.4, 2.8, 2.6], [-3.4, 2.6, -3.4], [1.2, 2.8, 2.6], [1.2, 2.6, -3.4], 40, 40, 0.004);
cut(Wq(9, 10) - 0.1, 'quay', 'quay', [2.4, 4.2, 4.2], [2.6, 1.6, 0.6], [2.4, 4.0, 3.8], [2.6, 1.6, 0.6], 36, 32, 0.006, { dof: 0 });
cut(Wq(10) - 0.1, 'quay', 'quay', [2.4, 3.0, 7.6], [1.8, 2.9, 2.8], [2.3, 3.0, 7.0], [1.8, 3.0, 2.8], 36, 34, 0.008);
cut(Wq(11) - 0.1, 'quay', 'quay', [-0.6, 3.2, 8.2], [1.4, 2.6, 2.0], [-0.4, 3.2, 7.6], [1.4, 2.7, 2.0], 40, 38, 0.006, { fg: ['shampoo', -1] });
cut(Wq(12) - 0.1, 'quay', 'quay', [3.4, 3.0, 8.6], [1.2, 2.4, 1.0], [3.2, 3.0, 8.0], [1.2, 2.4, 1.0], 42, 40, 0.006);
cut(Wq(12, 10) - 0.1, 'quay', 'quay', [0.4, 3.0, 9.8], [4.4, 2.4, 1.6], [0.6, 3.0, 9.4], [5.4, 2.4, 1.6], 44, 44, 0.004);
cut(T_PO2, 'pho', 'pho', [-1.0, 3.0, 11.0], [-2.0, 2.6, 1.2], [-5.0, 3.0, 10.0], [-6.4, 2.6, 1.2], 44, 44, 0.004);
cut(T_HE, 'hem', 'hem', [0.0, 3.0, 15.0], [0.6, 2.8, -1.0], [0.0, 3.0, 13.0], [0.8, 2.8, -1.0], 46, 44, 0.004);
cut(Wq(14, 5) - 0.1, 'hem', 'hem', [0.2, 3.2, 3.6], [3.0, 3.1, -0.6], [0.4, 3.2, 3.2], [3.0, 3.1, -0.6], 38, 34, 0.006);
cut(Wq(15) - 0.1, 'hem', 'hem', [-0.2, 3.0, 4.2], [2.2, 2.8, -0.4], [0.0, 3.0, 3.8], [2.4, 2.8, -0.4], 38, 36, 0.008);
cut(Wq(16) - 0.1, 'hem', 'hem', [0.2, 3.3, 2.6], [2.1, 2.85, -0.6], [0.3, 3.3, 2.3], [2.1, 2.85, -0.6], 36, 32, 0.006);
cut(Wq(17) - 0.1, 'hem', 'hem', [0.6, 3.0, 8.6], [-0.6, 2.8, 3.6], [0.4, 3.0, 8.1], [-0.6, 2.9, 3.6], 38, 36, 0.008);
cut(Wq(18) - 0.1, 'hem', 'hem', [-1.6, 3.6, 7.6], [2.4, 3.4, -0.6], [-1.4, 3.6, 7.0], [2.4, 3.4, -0.6], 44, 42, 0.005);
cut(Wq(18, 9) - 0.1, 'hem', 'hem', [0.4, 3.3, 2.6], [2.3, 2.85, -0.6], [0.5, 3.3, 2.3], [2.3, 2.85, -0.6], 36, 34, 0.006);
cut(T_QY2, 'quay', 'quay', [1.0, 3.2, 10.6], [0.9, 2.4, 1.0], [0.9, 3.2, 10.0], [0.9, 2.5, 1.0], 46, 44, 0.005);
cut(T_PO3, 'pho', 'pho', [0.0, 4.0, 20.0], [0.0, 12.0, 1.4], [0.0, 4.4, 18.5], [0.0, 12.2, 1.4], 50, 48, 0.003);
cut(Wq(21) - 0.1, 'pho', 'pho', [0.0, 2.4, 22.0], [0.0, 8.6, -2.0], [0.0, 2.6, 21.0], [0.0, 8.8, -2.0], 56, 54, 0.003);
cut(Wq(22) - 0.1, 'pho', 'pho', [0.0, 3.0, 13.0], [1.6, 3.2, 2.3], [0.0, 3.0, 12.4], [-1.6, 3.2, 2.3], 48, 46, 0.004);
cut(Wq(23) - 0.1, 'pho', 'pho', [-3.0, 2.8, 9.4], [-1.2, 2.6, 2.4], [-2.8, 2.8, 8.8], [-1.2, 2.7, 2.4], 40, 38, 0.006);
cut(Wq(24) - 0.1, 'pho', 'pho', [-1.4, 3.0, 9.0], [-0.6, 3.8, 0.0], [-0.6, 7.0, 22.0], [0.0, 6.0, -3.4], 42, 54, 0.003);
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
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.3 }, con: { value: 1.06 }, vig: { value: 0.3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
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
    c.m.visible = c.on; c.blobM.visible = c.on && !c.seated; if (!c.on) return;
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
    c.m.material.color.copy(tint); c.m.material.emissive.copy(tint);
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const hp = c.hop ? Math.abs(Math.sin(t * c.hopF + c.phase)) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt) - (c.hop ? (1 - hp) * c.hop * 0.25 : 0);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);
    c.blobM.position.set(c.x, c.y + 0.02, c.z + 0.05); c.blobM.scale.set(c.Hc * 0.3 * (1 - hp * c.hop * 0.4), c.Hc * 0.13, 1);
    c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- tập 10: đèn viền chạy, màn máy nhấp nháy, bàn tay trong ô cửa, sơ đồ ba cửa hàng ---
  if (sh.set === 'pho') { LEDS.forEach((s, i) => { const on = (Math.floor(t * 8) + i) % 4 !== 0; s.visible = on; }); NIGHTCLOUD.forEach((c, i) => { c.position.x = [-20, 14][i] + t * 0.2; }); }
  if (sh.set === 'tiem') MACH.forEach((m, i) => { const k = 1.15 + 0.25 * Math.max(0, Math.sin(t * (5 + i % 4) + i * 1.7)) + (ST.jackpot ? 0.4 * Math.max(0, Math.sin(t * 20 + i)) : 0); m.material.color.setScalar(k); });
  TRI.visible = !!ST.tri; if (ST.tri) TRI.children.forEach((c) => { const k = c.name.startsWith('tri') ? clamp01((ST.tri - Number(c.name[3]) * 0.6) / 0.3) : clamp01((ST.tri - 1.6 - Number(c.name[3]) * 0.4) / 0.3); c.material.opacity = k; c.scale.setScalar(0.6 + 0.4 * easeBack(k)); });
  HAND10.visible = ST.hand != null; if (ST.hand != null) { HAND10.position.x = 2.9 - 0.55 * ST.hand; HAND10.children.forEach((c) => { if (c.name === 'bill') c.visible = !!ST.handCash; }); }
  TOKS.forEach((m, i) => { if (ST.toks) { const [x, y, z] = ST.toks; m.position.set(x + i * 0.05, y + i * 0.03, z + (i - 1) * 0.1); } else m.position.y = -5; });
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
