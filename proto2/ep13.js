// Tập 8 "Ngủ gật cầm bi". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep13_update.js.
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
import { CHES, CHU, CO, TK, KHT, BUN, MIS, TP, PHO, kit13, BORED, CHEER } from './ep13_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep13/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = {}; ["pho", "jk", "tre", "cat", "bi", "song", "xa", "mis", "toa"].forEach((k) => { SETS[k] = new THREE.Group(); });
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
const KEYU = { value: new THREE.Vector2(0, 0.28) };
function cardShade(mat) { mat.onBeforeCompile = (sh) => { sh.uniforms.uKey = KEYU; sh.fragmentShader = 'uniform vec2 uKey;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float cardK = mix(1.0, 1.0 - uKey.y, smoothstep(-0.25, 0.7, -(vMapUv.x * 2.0 - 1.0) * 3.6 * uKey.x)) * (0.94 + 0.1 * vMapUv.y); diffuseColor.rgb *= cardK;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= cardK;'); }; return mat; }
const BLOBTEX = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t; })();
function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {
  const specs = {};
  for (const [k, o] of Object.entries({ idle: {}, ...variants })) { const spec = merge(base, o); if (seatY !== null) spec.pose.seated = true; specs[k] = spec; }
  const tex = canvasTex(CW, CH, (g) => drawChar(g, specs.idle)), ctx = tex.image.getContext('2d');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), cardShade(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.5 }))); m.receiveShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.castShadow = true; parent.add(m);
  const blobM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: BLOBTEX, color: '#241a4a', transparent: true, opacity: 0.62, depthWrite: false })); blobM.rotation.x = -Math.PI / 2; blobM.userData.noInk = true; blobM.renderOrder = 1; parent.add(blobM);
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
Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 }); scene.add(sun, sun.target);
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
// ====== tập 13 "Thành phố tự nhấc mình lên" ======  (FILE SINH bởi asm_ep13_set.py: sửa ep13_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// ban ngày: nắng xiên từ bên phải, hơi từ trước để mặt tiền nhà sáng và gờ nổi khối; vùng tối tím xanh
MOOD.pho = { ...MOOD.day, sky: 'day', skyK: [1.04, 1.02, 1.0], sun: ['#fff0d6', 3.5, [14, 5]], hemi: 0.5, hemiC: '#a8b4ff', hemiG: '#9a7a5a', fog: 0.003, env: 0.55, tint: '#fff8ea', lamp: 0, rain: 0, glare: 0.3 }; SUN_EL.pho = 0.72;
MOOD.bun = { ...MOOD.pho, skyK: [1.02, 0.97, 0.88], sun: ['#ffe4b8', 3.2, [14, 5]], tint: '#fff0d8', fog: 0.005 }; SUN_EL.bun = 0.66;
MOOD.jk = { ...MOOD.pho, sun: ['#ffe8c0', 3.4, [10, 12]], hemi: 0.6, hemiC: '#b0a8e8', hemiG: '#8a6444', fog: 0.006, env: 0.4, glare: 0 }; SUN_EL.jk = 0.42;
MOOD.cat = { ...MOOD.pho, sun: ['#fff4e0', 2.8, [7, 12]], hemi: 0.8, hemiG: '#8a6a4a', fog: 0, glare: 0 }; SUN_EL.cat = 0.8;
MOOD.bi = { ...MOOD.pho, sun: ['#ffecc8', 3.4, [12, 7]], hemi: 0.55, glare: 0 }; SUN_EL.bi = 0.75;
MOOD.song = { ...MOOD.pho, sun: ['#fff2d8', 3.3, [12, 8]], hemi: 0.6, fog: 0.0016, glare: 0 }; SUN_EL.song = 0.7;
MOOD.xa = { ...MOOD.pho, sun: ['#fff0d0', 3.4, [12, 6]], fog: 0.0035 }; SUN_EL.xa = 0.66;
MOOD.mis = { ...MOOD.pho, skyK: [1.08, 1.0, 0.9], sun: ['#ffe6bc', 3.4, [12, 6]], tint: '#fff0d8', fog: 0.0035 }; SUN_EL.mis = 0.6;
MOOD.toa = { ...MOOD.pho, sun: ['#ffeccc', 2.2, [9, 12]], hemi: 0.95, hemiC: '#d8ccff', hemiG: '#b08a60', fog: 0, env: 0.5, glare: 0 }; SUN_EL.toa = 0.75;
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
// TẬP 11 — phần chung (lấy từ tập 8, 9, 10)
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

// =====================================================================
// TẬP 13 "Thành phố tự nhấc mình lên" (Chicago 1855–1906)
// pho = phố Lake Street (bùn -> cống trên mặt đường -> đường mới -> dãy phố được kích lên); jk = gầm dãy phố đầy kích vít;
// tre = khách sạn Tremont; cat = mặt cắt lòng đất; bi = bàn thử viên bi; song = toàn cảnh thành phố/sông/hồ/kênh;
// xa = kè sông có miệng cống; mis = bến tàu Missouri; toa = Toà án Tối cao.
// Tỉ lệ: nhân vật cao ~3.4 đơn vị (~1.7 m) => 1 đơn vị ~ 0.5 m. Nâng 1,42 m = 2.8 đơn vị.
// =====================================================================
const PH = SETS.pho, JK = SETS.jk, TRE = SETS.tre, CA = SETS.cat, BI = SETS.bi, SG = SETS.song, XA = SETS.xa, MI = SETS.mis, TO = SETS.toa;
const P = (name, rep, o = {}) => Wd.pbr(name, rep, o);
const BUMP = (name, rep, c) => { const m = P(name, rep, { color: c }); m.map = null; return m; };
const R13 = (() => { let s = 1860; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
globalThis.SUNC = { pho: [0, 0, -2], jk: [0, 0, 0], tre: [0, 0, 0], cat: [0, 0, 0], bi: [0, 0, 0], song: [0, 0, 0], xa: [0, 0, 0], mis: [0, 0, 0], toa: [0, 0, 0] };
const GLTFL = new GLTFLoader(), KN = {}; const LEAFC = (o) => { const m = o.material; if (m && /leaf|grass|foliage/i.test(m.name || '')) { m.color.set(['#7fae4a', '#6a9c40', '#93b850'][o.id % 3]); } };
await Promise.all([['pirate-kit', ['barrel', 'crate', 'crate-bottles', 'boat-row-small', 'boat-row-large']], ['retro-urban-kit', ['pallet', 'detail-bricks-type-a', 'planks']],
  ['nature-kit', ['tree_default', 'tree_oak', 'tree_tall', 'tree_cone', 'plant_bush', 'plant_bushLarge', 'grass_large', 'rock_smallA', 'log', 'log_stack', 'lily_large']],
  ['food-kit', ['bread', 'cabbage', 'apple', 'carrot', 'bottle-ketchup', 'cup']], ['furniture-kit', ['chair', 'bookcaseOpen', 'desk']],
  ['city-kit-commercial', ['low-detail-building-a', 'low-detail-building-b', 'low-detail-building-c', 'low-detail-building-d', 'low-detail-building-e', 'low-detail-building-f', 'low-detail-building-wide-a', 'low-detail-building-wide-b']]]
  .flatMap(([kit, ns]) => ns.map(async (n) => { try { const g = await GLTFL.loadAsync(`./assets/kenney/${kit}/${n}.glb`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; LEAFC(o); } }); KN[n] = g.scene; } catch (e) { console.log('thieu mo hinh', kit, n); } })));
function kn(p, n, x, y, z, h, ry0 = 0, byMax = false) { const src = KN[n]; if (!src) return null; const b = new THREE.Box3().setFromObject(src), sz = b.getSize(new THREE.Vector3()), sc = h / Math.max(0.001, byMax ? Math.max(sz.x, sz.y, sz.z) : sz.y), m = src.clone(), g = group(p, x, y, z); m.scale.setScalar(sc); m.position.set(-(b.min.x + sz.x / 2) * sc, -b.min.y * sc, -(b.min.z + sz.z / 2) * sc); g.add(m); g.rotation.y = ry0; return g; }
// ---------------- chất liệu ----------------
const BRK = { red: P('medieval_red_brick', [2.2, 2.2], { color: '#f0b49c' }), dark: P('dark_brick_wall', [2.2, 2.2], { color: '#d8a08a' }), yel: P('yellow_bricks', [2.2, 2.2], { color: '#f6dca0' }), wht: P('whitewashed_brick', [2.2, 2.2], { color: '#f6efe0' }), r3: P('red_brick_03', [2.4, 2.4], { color: '#e8a894' }) };
const STN = P('white_sandstone_bricks', [2, 2], { color: '#f2e6cc' }), LIME = BUMP('white_sandstone_bricks', [3, 1], '#efe2c6'), TRIM = paint('#f2e8d2', { roughness: 0.75 }), MUD13 = P('muddy_tracks', [14, 5], { color: '#b08a60' }), SOIL = P('park_dirt', [6, 3], { color: '#b8946a' }), GRAV13 = P('gravel', [26, 4], { color: '#d8c8a8' });
const PLK = P('wood_planks_grey', [1, 1], { color: '#e2c8a0' }), PLKL = (a, b, c = '#e2c8a0') => P('wood_planks_grey', [a, b], { color: c }), OAK = P('oak_wood_planks', [1, 1], { color: '#c89868' }), BEAM = P('raw_plank_wall', [2, 0.5], { color: '#d8b080' }), RUST = P('rusty_metal_02', [1, 1], { color: '#b8a8a0' }), CIRON = metal('#4a4a5c', { roughness: 0.5 }), GLASSD = new THREE.MeshStandardMaterial({ color: '#31405e', roughness: 0.18, metalness: 0.1 }), DARKIN = paint('#2a2230');
const WN = (() => { const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), hgt = (x, y) => { const a = x / n * Math.PI * 2, b = y / n * Math.PI * 2; return Math.sin(a * 3 + Math.sin(b * 2) * 1.4) + 0.7 * Math.sin(b * 5 + Math.sin(a * 3)) + 0.45 * Math.sin(a * 7 - b * 6); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (hgt(x + 1, y) - hgt(x - 1, y)) * 4.5, dy = (hgt(x, y + 1) - hgt(x, y - 1)) * 4.5, l = Math.hypot(dx, dy, 1), k = (y * n + x) * 4; im.data[k] = (-dx / l * 0.5 + 0.5) * 255; im.data[k + 1] = (-dy / l * 0.5 + 0.5) * 255; im.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.45, 0.45); return t; })();
const WATERM = (c, o = 0.92) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, metalness: 0.0, envMapIntensity: 0.9, normalMap: WN, normalScale: new THREE.Vector2(0.28, 0.28), transparent: o < 1, opacity: o });
const blobGeo = (r, seed = 1) => { const S = new THREE.Shape(), pts = []; for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, q = r * (0.72 + 0.45 * hash(k, seed)); pts.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q)); } S.setFromPoints(new THREE.SplineCurve([...pts, pts[0]]).getPoints(60)); return new THREE.ShapeGeometry(S, 1); };
const MUDL = BUMP('muddy_tracks', [1, 1], '#7c5638');
const flat = (p, w, d, mat, x, y, z) => { const m = plane(p, w, d, mat, x, y, z); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
const BASICTXT = (s, w, h, o) => new THREE.MeshBasicMaterial({ map: label(s, w, h, o) });
// biển gỗ có khung
function board(p, s, x, y, z, w, h, bg = '#1e2a3a', fg = '#f2d27a', px = 64) { const g = group(p, x, y, z); box(g, w + 0.24, h + 0.24, 0.16, paint(fg, { roughness: 0.6 }), 0, 0, 0); const m = plane(g, w, h, BASICTXT(s, Math.round(w / h * 110), 110, { bg, color: fg, font: `900 ${px}px Georgia` }), 0, 0, 0.1); m.material.color.multiplyScalar(0.94); return g; }
// cửa sổ vòm kiểu Ý (Italianate): kính, khung, song, vành đá nhô, bệ
const ARCHG = {};
function archGeo(w, h, d, hole = 0) { const k = `${w}|${h}|${d}|${hole}`; if (ARCHG[k]) return ARCHG[k]; const mk = (S, ww, hh) => { const r = ww / 2; S.moveTo(-r, 0); S.lineTo(-r, hh - r * 0.75); S.absellipse(0, hh - r * 0.75, r, r * 0.75, Math.PI, 0, true); S.lineTo(r, 0); S.closePath(); return S; }; const s = mk(new THREE.Shape(), w, h); if (hole) s.holes.push(mk(new THREE.Path(), w - hole * 2, h - hole)); return (ARCHG[k] = d ? new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }) : new THREE.ShapeGeometry(s, 10)); }
function archWin(p, x, y, z, w, h, o = {}) { const g = group(p, x, y, z); mesh(g, archGeo(w, h, 0), o.glass || GLASSD, 0, 0, 0.02, false); mesh(g, archGeo(w + 0.5, h + 0.28, 0.26, 0.28), o.trim || TRIM, 0, 0, 0); mesh(g, archGeo(w, h, 0.1, 0.1), o.sash || paint('#e8dcc0'), 0, 0, 0.02); box(g, 0.08, h - 0.1, 0.1, o.sash || paint('#e8dcc0'), 0, h / 2, 0.06); box(g, w, 0.1, 0.1, o.sash || paint('#e8dcc0'), 0, h * 0.5, 0.06); box(g, w + 0.9, 0.22, 0.5, o.trim || TRIM, 0, -0.1, 0.2); box(g, 0.34, 0.5, 0.36, o.trim || TRIM, 0, h + 0.2, 0.16);
  if (o.shut) [-1, 1].forEach((s) => { box(g, w * 0.46, h * 0.92, 0.1, paint(o.shut), s * (w * 0.5 + 0.28 + w * 0.23), h * 0.46, 0.1); for (let k = 0; k < 6; k++) box(g, w * 0.38, 0.05, 0.06, paint(shade9(o.shut, -0.25)), s * (w * 0.5 + 0.28 + w * 0.23), h * (0.12 + k * 0.14), 0.17); });
  if (o.curtain) { const c = mesh(g, archGeo(w * 0.9, h * 0.94, 0), paint(o.curtain, { roughness: 1 }), 0, 0, 0.025, false); c.scale.x = 0.34; c.position.x = -w * 0.28; const c2 = c.clone(); c2.position.x = w * 0.28; g.add(c2); } return g; }
// gờ mái (cornice) có con sơn
function cornice(p, w, y, z, col = '#f2e8d2', h = 1.5) { const m = paint(col, { roughness: 0.75 }); box(p, w, h * 0.5, 0.5, m, 0, y + h * 0.25, z + 0.2); box(p, w + 0.3, h * 0.22, 1.3, m, 0, y + h * 0.62, z + 0.5); box(p, w + 0.7, h * 0.24, 1.7, m, 0, y + h * 0.88, z + 0.6); for (let x = -w / 2 + 0.4; x <= w / 2 - 0.3; x += 0.95) { box(p, 0.26, h * 0.62, 0.8, m, x, y + h * 0.36, z + 0.5); sph(p, 0.14, m, x, y + 0.04, z + 0.55); } }
const CHIM = (p, x, y, z) => { box(p, 0.9, 2.2, 0.9, BRK.red, x, y + 1.1, z); box(p, 1.1, 0.25, 1.1, TRIM, x, y + 2.2, z); [-0.2, 0.2].forEach((d) => cyl(p, 0.14, 0.17, 0.5, paint('#b0643c'), x + d, y + 2.5, z, 8)); };
// kệ hàng sáng đèn phía sau kính cửa hàng
const shopIn = (kind) => canvasTex(512, 320, (g) => { const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#ffdf9e'); gr.addColorStop(1, '#d8904e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 320); g.fillStyle = '#7a4526'; [86, 170, 254].forEach((y) => g.fillRect(0, y, 512, 12)); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 18 + i * 56, y = 86 + r * 84; g.fillStyle = ['#b8456a', '#2f6f86', '#e0b040', '#5a7f3a', '#8a5fb0', '#c0392b'][(i * 2 + r + kind) % 6]; g.strokeStyle = '#3a2030'; g.lineWidth = 4; g.beginPath(); if (kind === 0) { g.ellipse(x + 20, y - 8, 24, 8, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x + 4, y - 42, 32, 34, 10); } else if (kind === 1) { g.roundRect(x + 6, y - 50, 28, 50, 6); } else if (kind === 2) { g.arc(x + 20, y - 20, 20, 0, 7); } else { g.rect(x, y - 36, 42, 36); } g.fill(); g.stroke(); } });
const SHOPIN = [0, 1, 2, 3].map(shopIn);
const SGW = canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = "#f2e8d2"; g.fillRect(6 + x * 31, 6 + y * 31, 20, 24); g.fillStyle = (x + y) % 3 ? "#3a4a6a" : "#ffd890"; g.fillRect(9 + x * 31, 9 + y * 31, 14, 18); } }); SGW.needsUpdate = true;
const SGWM = new THREE.MeshBasicMaterial({ map: SGW, color: '#e8e0d0', transparent: true, alphaTest: 0.4 });
// ---------------- một căn nhà phố 3 tầng ----------------
// o: brick, trim, col (màu mặt tiền tầng trệt), name, sign, floors, w, d, shut, awn, open (tầng trệt rỗng có nội thất), kind
function shopHouse(p, x, z, o = {}) { const g = group(p, x, 0, z), w = o.w || 10, d = o.d || 9, gf = 5.6, fl = 4.5, n = o.floors || 2, Ht = gf + fl * n + 0.6, fr = paint(o.col || '#2f4f5a', { roughness: 0.6 }), tr = o.trim ? paint(o.trim, { roughness: 0.75 }) : TRIM;
  if (o.open) { box(g, w, Ht - gf, d, o.brick, 0, gf + (Ht - gf) / 2, -d / 2); box(g, 0.4, gf, d, o.brick, -w / 2 + 0.2, gf / 2, -d / 2); box(g, 0.4, gf, d, o.brick, w / 2 - 0.2, gf / 2, -d / 2); box(g, w, gf, 0.3, paint('#e8c890'), 0, gf / 2, -d + 0.2); box(g, w - 0.6, 0.2, d - 0.3, PLKL(4, 4, '#c89868'), 0, 0.1, -d / 2); }
  else box(g, w, Ht, d, o.brick, 0, Ht / 2, -d / 2);
  // mặt tiền tầng trệt: cột gang, tủ kính, cửa, ô kính trên
  const fz = 0.06; if (!o.open) { box(g, w - 0.2, gf - 0.2, 0.2, fr, 0, gf / 2, fz); [[-w * 0.27, w * 0.36], [w * 0.3, w * 0.3]].forEach(([cx, cw], i) => { const win = plane(g, cw, 3.0, new THREE.MeshBasicMaterial({ map: SHOPIN[((o.kind || 0) + i) % 4], color: '#d8c8b8' }), cx, 2.5, fz + 0.12); box(g, cw + 0.3, 0.2, 0.3, fr, cx, 4.05, fz + 0.16); box(g, cw + 0.3, 0.9, 0.3, fr, cx, 0.5, fz + 0.14); for (let k = 0; k < 3; k++) box(g, 0.08, 3.0, 0.1, tr, cx - cw / 2 + k * cw / 2, 2.5, fz + 0.2); const gl = plane(g, cw, 0.9, GLASSD, cx, 4.6, fz + 0.12); for (let k = 0; k < 5; k++) box(g, 0.06, 0.9, 0.1, tr, cx - cw / 2 + k * cw / 4, 4.6, fz + 0.16); box(g, cw * 0.8, 0.5, 0.06, shade9 ? paint(shade9(o.col || '#2f4f5a', 0.35)) : fr, cx, 0.5, fz + 0.32); });
    const dr = group(g, 0.05 * w, 0, fz + 0.05); box(dr, 1.7, 3.9, 0.2, paint(o.door || '#7a3a24'), 0, 1.95, 0.1); plane(dr, 1.1, 1.8, GLASSD, 0, 2.7, 0.22); box(dr, 1.2, 0.8, 0.08, paint('#5a2a1a'), 0, 0.9, 0.22); sph(dr, 0.1, BRASS, 0.6, 1.8, 0.3); box(dr, 2.0, 0.3, 1.0, LIME, 0, 0.15, 0.6); }
  for (let k = 0; k <= 4; k++) { if (o.open && k > 0 && k < 4) continue; const cx = -w / 2 + 0.3 + k * (w - 0.6) / 4; cyl(g, 0.16, 0.2, gf - 0.9, o.open ? CIRON : fr, cx, (gf - 0.9) / 2 + 0.2, 0.36, 10); box(g, 0.56, 0.3, 0.56, tr, cx, 0.15, 0.36); box(g, 0.6, 0.36, 0.6, tr, cx, gf - 0.55, 0.36); }
  box(g, w + 0.1, 0.5, 0.9, tr, 0, gf - 0.15, 0.3); if (o.name) board(g, o.name, 0, gf + 0.75, 0.3, w - 1.6, 1.0, o.sbg || '#1e2a3a', o.sfg || '#f2d27a');
  for (let f = 0; f < n; f++) { const y = gf + (o.name ? 1.8 : 1.0) + f * (fl - (o.name ? 0.35 : 0)); [-1, 0, 1].forEach((i) => archWin(g, i * w * 0.3, y, 0.02, 1.5, 2.7, { trim: tr, shut: o.shut, curtain: (i + f) % 2 ? '#e8d0a0' : '#c8586a' })); if (f < n - 1) box(g, w, 0.2, 0.3, tr, 0, y + 3.5, 0.12); }
  [-1, 1].forEach((s) => { for (let y = gf + 0.6; y < Ht - 0.6; y += 1.1) box(g, (Math.round(y / 1.1) % 2 ? 0.8 : 0.55), 0.6, 0.16, tr, s * (w / 2 - 0.3), y, 0.06); });
  cornice(g, w, Ht, 0, o.corn || o.trim || '#f2e8d2'); if (o.ped) { const s = new THREE.Shape(); s.moveTo(-2.4, 0); s.quadraticCurveTo(-2.2, 1.6, 0, 2.0); s.quadraticCurveTo(2.2, 1.6, 2.4, 0); s.closePath(); mesh(g, new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }), tr, 0, Ht + 1.5, 0.4); const t = plane(g, 2.2, 0.8, BASICTXT(o.ped, 220, 90, { bg: o.trim || '#f2e8d2', color: '#4a2f22', font: '900 64px Georgia' }), 0, Ht + 2.2, 0.93); }
  CHIM(g, -w * 0.32, Ht, -d * 0.55); CHIM(g, w * 0.3, Ht, -d * 0.7);
  if (o.awn) { const aw = group(g, -w * 0.26, 4.25, 0.5); const tx = canvasTex(256, 64, (c) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#f6ecd6' : o.awn; c.fillRect(k * 32, 0, 32, 64); } }); const a = box(aw, w * 0.42, 0.08, 2.2, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), 0, 0, 1.0); a.rotation.x = 0.42; const va = plane(aw, w * 0.42, 0.4, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 }), 0, -0.64, 2.0); }
  if (o.hang) { box(g, 0.1, 0.1, 1.9, CIRON, w * 0.44, gf + 0.2, 1.0); const b = group(g, w * 0.44, gf - 0.9, 1.5); box(b, 0.12, 1.5, 1.5, paint(o.sbg || '#1e2a3a'), 0, 0, 0); [-1, 1].forEach((s) => { const m = plane(b, 1.3, 1.3, new THREE.MeshBasicMaterial({ map: emo(o.hang), transparent: true }), s * 0.08, 0, 0); m.rotation.y = s * Math.PI / 2; m.userData.noInk = true; }); }
  return g; }
// bánh xe nan hoa
function wheel(p, x, y, z, r, rz = 0) { const g = group(p, x, y, z); g.rotation.z = rz; torus(g, r, 0.1, OAK, 0, 0, 0); torus(g, r + 0.06, 0.05, CIRON, 0, 0, 0); cyl(g, 0.22, 0.22, 0.4, OAK, 0, 0, 0, 12).rotation.x = Math.PI / 2; for (let k = 0; k < 10; k++) { const s = cyl(g, 0.05, 0.06, r, OAK, Math.cos(k * Math.PI / 5) * r / 2, Math.sin(k * Math.PI / 5) * r / 2, 0, 6); s.rotation.z = k * Math.PI / 5 - Math.PI / 2; } return g; }
// xe ngựa chở hàng (không ngựa)
function wagon(p, x, y, z, ry0 = 0, load = 0) { const g = group(p, x, y, z); g.rotation.y = ry0; box(g, 5.2, 0.2, 2.2, OAK, 0, 1.5, 0); [-1.15, 1.15].forEach((dz) => { box(g, 5.2, 0.5, 0.12, P('blue_painted_planks', [2, 0.5], { color: '#a8d0c8' }), 0, 1.9, dz); box(g, 5.2, 0.4, 0.12, P('blue_painted_planks', [2, 0.5], { color: '#a8d0c8' }), 0, 2.45, dz); [-2.3, 0, 2.3].forEach((dx) => box(g, 0.16, 1.4, 0.16, OAK, dx, 2.1, dz)); }); [-2.6, 2.6].forEach((dx) => box(g, 0.12, 1.1, 2.2, OAK, dx, 2.1, 0)); box(g, 1.2, 0.14, 2.2, OAK, 2.0, 3.0, 0); [[-1.7, 1.15], [1.7, 0.95]].forEach(([dx, r]) => [-1.4, 1.4].forEach((dz) => wheel(g, dx, r, dz, r))); [-1.7, 1.7].forEach((dx) => { const a = cyl(g, 0.12, 0.12, 3.0, CIRON, dx, 1.05, 0, 8); a.rotation.x = Math.PI / 2; }); const sh = cyl(g, 0.1, 0.1, 4.2, OAK, 4.5, 1.0, 0, 8); sh.rotation.z = Math.PI / 2; if (load) { for (let k = 0; k < 6; k++) kn(g, k % 2 ? 'barrel' : 'crate', -1.8 + (k % 3) * 1.4, 1.6, k < 3 ? -0.5 : 0.5, 1.1, R13() * 3, true); } return g; }
function gasLamp(p, x, z, h = 7.6, y = 0) { const g = group(p, x, y, z); cyl(g, 0.3, 0.36, 0.6, CIRON, 0, 0.3, 0, 10); cyl(g, 0.11, 0.16, h, CIRON, 0, h / 2, 0, 10); torus(g, 0.18, 0.05, CIRON, 0, h * 0.28, 0).rotation.x = Math.PI / 2; box(g, 1.1, 0.08, 0.08, CIRON, 0, h - 0.5, 0); const lan = group(g, 0, h + 0.3, 0); cyl(lan, 0.06, 0.42, 0.36, CIRON, 0, 0.6, 0, 4).rotation.y = Math.PI / 4; mesh(lan, new THREE.CylinderGeometry(0.36, 0.24, 0.72, 4), new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: 0.4, transparent: true, opacity: 0.88 }), 0, 0.1, 0, false).rotation.y = Math.PI / 4; sph(lan, 0.08, CIRON, 0, 0.86, 0); return g; }
// kích vít: đế gang loe, trục ren, đầu đỡ; trả về nhóm có .scr để kéo dài
const SCRT = canvasTex(64, 64, (g) => { g.fillStyle = '#b8bcc8'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#5a5a70'; g.lineWidth = 7; for (let y = -64; y < 128; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 10); g.stroke(); } }); SCRT.wrapS = SCRT.wrapT = THREE.RepeatWrapping; SCRT.repeat.set(1, 3);
const SCRM = new THREE.MeshStandardMaterial({ map: SCRT, roughness: 0.4, metalness: 0.5 }), JGEO = new THREE.LatheGeometry([[0.62, 0], [0.62, 0.12], [0.42, 0.22], [0.3, 0.9], [0.36, 1.0], [0.36, 1.14], [0, 1.14]].map(([a, b]) => new THREE.Vector2(a, b)), 18), JM = paint('#3f5a78', { roughness: 0.5, metalness: 0.3 });
function jack(p, x, y, z, s = 1, lev = 0) { const g = group(p, x, y, z); g.scale.setScalar(s); mesh(g, JGEO, JM, 0, 0, 0); const scr = cyl(g, 0.2, 0.2, 1, SCRM, 0, 1.2, 0, 12); const top = group(g, 0, 1.6, 0); cyl(top, 0.3, 0.3, 0.36, JM, 0, 0, 0, 12); box(top, 0.9, 0.16, 0.9, CIRON, 0, 0.26, 0); if (lev) { const a = cyl(top, 0.06, 0.06, 2.2, STEEL, 0.9, 0, 0, 8); a.rotation.z = Math.PI / 2; top.userData.lev = a; } g.userData = { scr, top }; g.userData.set = (e) => { scr.scale.y = 0.5 + e; scr.position.y = 0.95 + (0.5 + e) / 2; top.position.y = 0.95 + 0.5 + e + 0.1; }; g.userData.set(0); return g; }
const cribGeo = (p, x, y, z, n, w = 2.0) => { for (let k = 0; k < n; k++) [-0.6, 0.6].forEach((o) => { const b = box(p, k % 2 ? w : 0.42, 0.4, k % 2 ? 0.42 : w, BEAM, x + (k % 2 ? 0 : o), y + 0.2 + k * 0.4, z + (k % 2 ? o : 0)); }); };
const PUFFS = [], dustPuff = (p, x, y, z, s = 2) => { const q = spr(p, '#d8c098', 0, false); q.position.set(x, y, z); q.scale.setScalar(s); q.userData = { base: [x, y, z, s], noInk: true }; PUFFS.push(q); return q; };

// ============================== PHỐ LAKE STREET ==============================
const LIFT = group(PH, 0, 0, 0), ROADHI = group(PH, 0, 0, 0), PIPEG = group(PH, 0, 0, 0), MUDG = group(PH, 0, 0, 0), WAGG = group(PH, 0, 0, 0); let JACKS = [], HATIN;
{ const g0 = flat(PH, 300, 120, MUD13, 0, -0.02, 0); g0.material = BUMP('muddy_tracks', [30, 12], '#6f4a30');
  // ----- dãy phố được nâng: 5 căn -----
  const HS = [
    { brick: BRK.red, col: '#2f5a6a', name: 'DRY GOODS', shut: '#3f6a4a', awn: '#c0392b', kind: 1, ped: '1856' },
    { brick: BRK.yel, trim: '#8a5a3a', col: '#6a2f3a', name: 'BOOKS & MAPS', sbg: '#5a2030', corn: '#a86a42', kind: 3, hang: '📚' },
    { brick: BRK.wht, trim: '#d8a860', col: '#3a6a8a', name: 'HATS & BONNETS', sbg: '#7a2a4a', sfg: '#ffe2a0', open: 1, corn: '#d8a860', ped: '1858' },
    { brick: BRK.dark, col: '#4a6a3a', name: 'GROCERIES', sbg: '#2f4a2a', awn: '#3f7a55', kind: 2, shut: '#7a3a2a', hang: '🍎' },
    { brick: BRK.r3, trim: '#e8d8b8', col: '#2a3a6a', name: 'BOOTS & SHOES', sbg: '#2a2a4a', kind: 0, awn: '#2e5a8a', ped: '1857' }];
  HS.forEach((o, i) => shopHouse(LIFT, -20 + i * 10, -8, o));
  // vỉa hè gỗ treo theo nhà + dầm gỗ dưới móng
  box(LIFT, 50.6, 0.3, 4.2, BUMP('wood_planks_grey', [16, 1.4], '#a07a52'), 0, -0.05, -5.9); for (let x = -25; x <= 25; x += 0.9) { const j = box(LIFT, 0.04, 0.02, 4.2, paint('#8a6a4a'), x, 0.11, -5.9); j.userData.noInk = true; j.castShadow = false; } box(LIFT, 50.8, 0.5, 0.3, OAK, 0, -0.2, -3.8);
  for (let k = 0; k < 4; k++) box(LIFT, 51, 0.6, 0.6, BEAM, 0, -0.5, -4.4 - k * 3.4); for (let x = -24; x <= 24; x += 4) box(LIFT, 0.5, 0.5, 13, BEAM, x, -1.0, -10.4); box(LIFT, 50, 0.4, 9, BRK.red, 0, -0.4, -12.6);
  // đồ trên vỉa hè: thùng, sọt, bồn rửa, cột buộc ngựa, rao vặt
  [[-23, 'barrel'], [-21.6, 'barrel'], [-16.2, 'crate'], [7.2, 'barrel'], [13.4, 'crate'], [14.8, 'crate-bottles'], [24, 'barrel']].forEach(([x, n], k) => kn(LIFT, n, x, 0.1, -6.8 + (k % 2) * 0.4, 1.4, R13() * 3));
  { const st = group(LIFT, 11, 0.1, -6.4); box(st, 3.6, 0.14, 1.4, OAK, 0, 1.3, 0).rotation.x = 0.25; [[-1.6, -0.5], [1.6, -0.5], [-1.6, 0.5], [1.6, 0.5]].forEach(([a, b]) => box(st, 0.12, 1.3, 0.12, OAK, a, 0.65, b)); for (let k = 0; k < 27; k++) kn(st, ['apple', 'cabbage', 'carrot'][k % 3], -1.5 + (k % 9) * 0.37, 1.3 - (Math.floor(k / 9) - 1) * 0.11, -0.4 + Math.floor(k / 9) * 0.42, 0.4, R13() * 6, true); }
  // tiệm mũ (căn giữa, tầng trệt rỗng): quầy, kệ mũ, gương, đèn
  HATIN = group(LIFT, 0, 0.2, -8); { const W13 = 9; box(HATIN, 9.2, 5.2, 0.1, P('quatre' && 'plastered_stone_wall', [3, 2], { color: '#f2c890' }), 0, 2.6, -8.4); const sh1 = plane(HATIN, 8.4, 4.2, new THREE.MeshBasicMaterial({ map: SHOPIN[0], color: '#e8d4bc' }), 0, 3.0, -8.3); box(HATIN, 3.6, 1.5, 1.2, OAK, 2.2, 0.75, -4.2); box(HATIN, 3.8, 0.14, 1.4, paint('#7a4526'), 2.2, 1.56, -4.2); const reg = group(HATIN, 3.2, 1.6, -4.2); box(reg, 0.8, 0.6, 0.6, BRASS, 0, 0.3, 0);
    const hatStand = (x, z, c, t) => { const s = group(HATIN, x, 0, z); cyl(s, 0.06, 0.08, 2.0, BRASS, 0, 1.0, 0, 8); cyl(s, 0.4, 0.45, 0.08, BRASS, 0, 0.04, 0, 14); cyl(s, 0.3, 0.34, 0.5, paint(c), 0, 2.25, 0, 18); cyl(s, 0.62, 0.62, 0.07, paint(c), 0, 2.02, 0, 22); cyl(s, 0.35, 0.35, 0.12, paint(t), 0, 2.1, 0, 18); }; [[-3.9, -1.4, '#b8456a', '#f4d35e'], [-3.2, -2.6, '#2f6f86', '#f2e8d2'], [3.9, -1.2, '#5a7f3a', '#c0392b'], [3.3, -2.2, '#8a5fb0', '#f4d35e'], [-3.9, -4.4, '#e0b040', '#7a2a4a']].forEach((a) => hatStand(...a));
    const mir = group(HATIN, -1.9, 0, -5.4); cyl(mir, 0.08, 0.1, 1.6, BRASS, 0, 0.8, 0, 8); torus(mir, 0.95, 0.12, BRASS, 0, 2.6, 0).scale.y = 1.35; const mg = mesh(mir, new THREE.CircleGeometry(0.92, 28), new THREE.MeshStandardMaterial({ color: '#bfe0f0', roughness: 0.1, metalness: 0.4 }), 0, 2.6, 0.02, false); mg.scale.y = 1.35;
    const L = new THREE.PointLight('#ffd08a', 26, 16, 1.6); L.position.set(0, 4.4, -3.6); HATIN.add(L); cyl(HATIN, 0.03, 0.03, 0.9, BRASS, 0, 4.9, -3.6, 6); sph(HATIN, 0.3, new THREE.MeshBasicMaterial({ color: '#fff0c0' }), 0, 4.4, -3.6); flat(HATIN, 5, 4, paint('#a8364a', { roughness: 1 }), -0.4, 0.04, -4);
    // khung kính trước: hai cánh kính mờ nhẹ, cửa mở
    const fr = paint('#3a6a8a'); [[-4.4, 0.3], [-1.6, 0.16], [1.6, 0.16], [4.4, 0.3]].forEach(([x, w]) => box(HATIN, w, 5.0, 0.3, fr, x, 2.5, 0)); box(HATIN, 9.2, 0.5, 0.3, fr, 0, 4.7, 0); [-3, 3].forEach((x) => { box(HATIN, 2.6, 0.8, 0.3, fr, x, 0.4, 0); const gl = plane(HATIN, 2.6, 3.6, new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.09, depthWrite: false }), x, 2.6, 0.02); gl.userData.noInk = true; }); }
  // ----- kích đỡ mép trước (hiện khi nâng) -----
  for (let x = -24; x <= 24; x += 2.4) { const j = jack(PH, x, -1.9, -4.3, 0.9); JACKS.push(j); } for (let x = -24; x <= 24; x += 4.8) cribGeo(PH, x, -3.6, -7, 4, 2.4);
  box(PH, 51, 0.04, 13, DARKIN, 0, 0.0, -11); box(PH, 52, 4, 0.4, SOIL, 0, 0, -18);
  // ----- dãy nhà hai bên + đối diện + cuối phố -----
  [[-37, BRK.r3, '#4a3a6a', 'SALOON'], [-49, BRK.wht, '#6a3a2a', 'BAKERY'], [-61, BRK.red, '#3a5a4a', 'TAILOR'], [37, BRK.yel, '#2f4a6a', 'BANK'], [49, BRK.red, '#5a3a2a', 'SADDLERY'], [61, BRK.wht, '#3a4a5a', 'PRINTER']].forEach(([x, b, c, n], i) => shopHouse(PH, x, -8, { brick: b, col: c, name: n, floors: 2 + (i % 2), kind: i, awn: i % 2 ? '#c0392b' : null, shut: i % 3 ? null : '#3f5a7a' }));
  box(PH, 48, 0.3, 4, PLKL(14, 1.4, '#cdae84'), -51, 0, -5.8); box(PH, 48, 0.3, 4, PLKL(14, 1.4, '#cdae84'), 51, 0, -5.8);
  for (let i = 0; i < 11; i++) { const h = shopHouse(PH, -60 + i * 11.6, 36, { brick: [BRK.yel, BRK.dark, BRK.wht, BRK.r3, BRK.red][i % 5], col: ['#2f4f5a', '#6a3a2a', '#3a5a4a', '#4a3a6a'][i % 4], name: ['HARDWARE', 'APOTHECARY', 'FURNITURE', 'LUMBER CO.', 'SEED & GRAIN', 'TOBACCO', 'CLOCKS', 'TEA & COFFEE', 'BARBER', 'DENTIST', 'CANDY'][i], floors: 2 + (i % 2), kind: i, awn: i % 3 ? null : '#3f7a55' }); h.rotation.y = Math.PI; } box(PH, 130, 0.3, 4, PLKL(40, 1.4, '#cdae84'), 0, 0, 33.6);
  // cuối phố phía tây: nhà thờ tháp nhọn; phía đông: hồ + cột buồm + tháp chứa lúa
  { const c = group(PH, -92, 0, -2); box(c, 14, 14, 12, STN, 0, 7, 0); box(c, 6, 24, 6, STN, 4, 12, 0); const sp = mesh(c, new THREE.ConeGeometry(4.6, 18, 4), P('roof_slates_02', [4, 4], { color: '#7a8aa8' }), 4, 33, 0); sp.rotation.y = Math.PI / 4; archWin(c, 7.06, 12, 0, 2, 5).rotation.y = Math.PI / 2; box(c, 0.2, 2.4, 0.2, BRASS, 4, 43, 0); box(c, 0.2, 0.2, 1.4, BRASS, 4, 43.4, 0); }
  { const lk = flat(PH, 260, 400, WATERM('#4f8fc0', 1), 220, -0.4, 0); globalThis.LAKEP = lk; const el = group(PH, 96, 0, -14); box(el, 18, 26, 16, BUMP('weathered_plank_siding', [5, 5], '#d8a870'), 0, 13, 0); box(el, 12, 9, 10, BUMP('weathered_plank_siding', [3, 2], '#e0b480'), 0, 30, 0); const rf = mesh(el, new THREE.CylinderGeometry(0.01, 11, 5, 4), P('roof_slates_02', [3, 2], { color: '#8a7a78' }), 0, 37, 0); rf.rotation.y = Math.PI / 4; const t = plane(el, 13, 3, BASICTXT('GRAIN ELEVATOR', 700, 160, { bg: '#f2e8d2', color: '#4a2f22', font: '900 76px Georgia' }), -9.1, 17, 0); t.rotation.y = -Math.PI / 2;
    for (let k = 0; k < 4; k++) { const s = group(PH, 104 + k * 12, -0.4, -2 + k * 7); const hull = box(s, 12, 2.4, 3.6, OAK, 0, 1.0, 0); [-3, 2].forEach((dx) => { cyl(s, 0.2, 0.3, 20, OAK, dx, 11, 0, 8); [8, 13, 17].forEach((y, i) => { const yard = cyl(s, 0.1, 0.1, 7 - i * 1.6, OAK, dx, y, 0, 6); yard.rotation.x = Math.PI / 2; const sail = plane(s, 3.4, 6.4 - i * 1.6, paint('#f2e8d2', { side: THREE.DoubleSide, roughness: 1 }), dx + 0.2, y - 1.8, 0); sail.rotation.y = Math.PI / 2; }); }); } }
  // cột điện tín + dây, đèn khí
  for (let x = -66; x <= 66; x += 22) { const p = group(PH, x, 0, 30.6); cyl(p, 0.16, 0.22, 14, OAK, 0, 7, 0, 8); [12.4, 13.2].forEach((y) => { box(p, 0.16, 0.16, 2.6, OAK, 0, y, 0); [-1.1, -0.4, 0.4, 1.1].forEach((dz) => cyl(p, 0.07, 0.09, 0.26, paint('#4fa08a'), 0, y + 0.2, dz, 8)); }); if (x < 66) [-1.1, 0.4, 1.1].forEach((dz) => { const ps = []; for (let k = 0; k <= 12; k++) ps.push(new THREE.Vector3(x + 22 * k / 12, 13.5 - 0.9 * Math.sin(k / 12 * Math.PI), 30.6 + dz)); PH.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ps), new THREE.LineBasicMaterial({ color: '#3a3352' }))); }); }
  [-34, 34].forEach((x) => gasLamp(PH, x, -3.4)); [-16, 6].forEach((x) => gasLamp(LIFT, x, -4.2)); [-28, -6, 16, 38].forEach((x) => gasLamp(PH, x, 31.4));
  // ----- bùn lầy (thời chưa có cống) -----
  for (let i = 0; i < 30; i++) { const c = [-44 + R13() * 88, -1.5 + R13() * 28], r = 0.7 + R13() * 1.5, sx = 1.3 + R13() * 0.8, sz = 0.45 + R13() * 0.35, ry9 = (R13() - 0.5) * 0.5; const rim = mesh(MUDG, blobGeo(r * 1.22, i), new THREE.MeshBasicMaterial({ color: '#2e1c12', transparent: true, opacity: 0.5, depthWrite: false }), c[0], 0.012 + i * 0.0004, c[1], false); rim.userData.noInk = true; const w9 = mesh(MUDG, blobGeo(r, i), WATERM(['#7d8f9c', '#8a8478', '#6f8494'][i % 3], 0.94), c[0], 0.03 + i * 0.0006, c[1], false); [rim, w9].forEach((m) => { m.rotation.set(-Math.PI / 2, 0, ry9); m.scale.set(sx, sz, 1); }); w9.receiveShadow = true; }
  for (let i = 0; i < 90; i++) { const x = -46 + R13() * 92, z = -2.4 + R13() * 28, m = mesh(MUDG, new THREE.SphereGeometry(0.25 + R13() * 0.55, 12, 8), MUDL, x, -0.05, z); m.scale.set(1.6 + R13(), 0.28, 1); m.rotation.y = R13() * 3; }
  const RUT = new THREE.MeshBasicMaterial({ map: canvasTex(512, 64, (g) => { g.clearRect(0, 0, 512, 64); for (let x = -10; x < 520; x += 6) { g.fillStyle = `rgba(50,28,16,${0.28 + 0.2 * R13()})`; g.beginPath(); g.ellipse(x, 32 + 5 * Math.sin(x / 40), 9, 15 + R13() * 6, 0, 0, 7); g.fill(); } }), transparent: true, depthWrite: false }); RUT.map.wrapS = THREE.RepeatWrapping; RUT.map.repeat.set(8, 1); for (let i = 0; i < 6; i++) { const r = plane(MUDG, 120, 0.8, RUT, 0, 0.02 + i * 0.001, 1.0 + i * 2.1 + (i % 2) * 0.7); r.rotation.set(-Math.PI / 2, 0, (i % 3 - 1) * 0.01); r.userData.noInk = true; }
  [[-9, 1.2, 0.2], [-5, 2.4, -0.15], [12, 3, 0.1], [17, 1, -0.2]].forEach(([x, z, a]) => { const b = box(MUDG, 5, 0.12, 0.7, PLK, x, 0.12, z); b.rotation.set(0.04, a, 0.03); });
  for (let i = 0; i < 12; i++) kn(MUDG, i % 2 ? 'grass_large' : 'rock_smallA', -44 + R13() * 88, 0, 13 + R13() * 2, 0.5, R13() * 6, true);
  // xe bị bỏ lại, biển "không có đáy"
  { const w = wagon(WAGG, 0, -1.15, 3.2, 0.5, 1); w.rotation.z = 0.16; w.rotation.x = -0.14; const m = mesh(WAGG, new THREE.SphereGeometry(3.6, 24, 10), MUDL, 0, -0.35, 3.2); m.scale.set(1.15, 0.2, 0.75); const s = group(WAGG, -3.2, 0, 5.6); s.rotation.set(0, 0.25, 0.07); cyl(s, 0.12, 0.14, 3.4, OAK, 0, 1.7, -0.1, 8); box(s, 4.2, 2.1, 0.16, PLKL(2, 1, '#f0dcb0'), 0, 3.3, 0); const t = plane(s, 4.0, 1.95, new THREE.MeshBasicMaterial({ map: canvasTex(600, 292, (g) => { g.fillStyle = '#f0dcb0'; g.fillRect(0, 0, 600, 292); g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 5; [73, 146, 219].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(600, y + 3); g.stroke(); }); g.fillStyle = '#7a1f1a'; g.textAlign = 'center'; g.font = '900 82px Georgia'; g.fillText('NO BOTTOM', 300, 92); g.fillText('HERE!', 300, 172); g.fillStyle = '#3a2418'; g.font = 'italic 900 48px Georgia'; g.fillText('shortcut to China ↓', 300, 248); }) }), 0, 3.3, 0.1); }
  // ống cống gạch đặt trên mặt đường
  { const L2 = 64; const bm2 = P('red_brick_03', [4, 26], { color: '#f0b49c' }); const tube = cyl(PIPEG, 1.25, 1.25, L2, bm2, 14, 1.25, 4.5, 28); tube.rotation.z = Math.PI / 2; for (let x = -18; x < 46; x += 3.2) { const r = torus(PIPEG, 1.28, 0.12, P('red_brick_03', [4, 0.4], { color: '#b87860' }), x, 1.25, 4.5); r.rotation.y = Math.PI / 2; } const mo = mesh(PIPEG, new THREE.RingGeometry(0.95, 1.36, 28), STN, -18.06, 1.25, 4.5); mo.rotation.y = -Math.PI / 2; const di = mesh(PIPEG, new THREE.CircleGeometry(0.98, 28), DARKIN, -18.04, 1.25, 4.5); di.rotation.y = -Math.PI / 2;
    for (let x = -16; x < 44; x += 4) { box(PIPEG, 0.5, 0.5, 3.2, BEAM, x, 0.1, 4.5); } for (let k = 0; k < 9; k++) { const s = cyl(PIPEG, 0.5, 0.5, 4, P('clay_plaster', [2, 1], { color: '#d88a60' }), 8 + (k % 3) * 0.06, 0.5 + Math.floor(k / 3) * 0.9, 10 + (k % 3) * 1.05, 18); s.rotation.z = Math.PI / 2; }
    [[-8, 8.6], [4, 9.2], [14, 8.4]].forEach(([x, z]) => { const m = mesh(PIPEG, new THREE.ConeGeometry(2.2, 1.9, 14), SOIL, x, 0.9, z); m.scale.z = 0.8; }); kn(PIPEG, 'detail-bricks-type-a', -12, 0, 8, 1.0, 0.4); }
  // đường mới đắp cao
  { box(ROADHI, 130, 2.9, 16, P('park_dirt', [30, 1], { color: '#a8845c' }), 0, 1.15, 6.4); flat(ROADHI, 130, 16, GRAV13, 0, 2.62, 6.4); box(ROADHI, 130, 2.9, 0.5, P('old_stone_wall', [34, 1], { color: '#d0c0a0' }), 0, 1.15, -1.7); box(ROADHI, 130, 0.3, 0.8, LIME, 0, 2.66, -1.7); for (let x = -62; x <= 62; x += 2.6) { if (Math.abs(x) < 1) continue; cyl(ROADHI, 0.07, 0.09, 1.5, OAK, x, 3.4, -1.6, 8); } [3.5, 4.0].forEach((y) => box(ROADHI, 130, 0.1, 0.1, OAK, 0, y, -1.6));
    for (let i = 0; i < 26; i++) { const s = mesh(ROADHI, new THREE.DodecahedronGeometry(0.05 + R13() * 0.09), paint(['#8a7a66', '#75685a'][i % 2]), -30 + R13() * 60, 2.64, 0 + R13() * 13); } [-30, -12, 10, 28].forEach((x) => gasLamp(ROADHI, x, 13, 7.4, 2.6)); wagon(ROADHI, 20, 2.62, 8.5, 0.3, 1); kn(ROADHI, 'crate', -9, 2.62, 0.4, 1.3, 0.4); kn(ROADHI, 'barrel', -10.6, 2.62, 0.8, 1.4); }
  // bụi rơi khi nâng
  for (let x = -22; x <= 22; x += 4.4) dustPuff(LIFT, x, -0.6, -3.4, 2.2);
}
// người cưỡi ngựa lún: hai tai + chỏm trán ngựa nhú lên khỏi bùn
const HORSE = group(PH, -14, 0, 4.8); HORSE.scale.setScalar(0.62); { const hc = paint('#8a5432', { roughness: 0.9 }), hd = paint('#3f2418'); const top = mesh(HORSE, new THREE.SphereGeometry(0.62, 26, 16), hc, 0, -0.3, 0); top.scale.set(0.82, 0.72, 1.1);
  const leaf = (w, h) => { const S = new THREE.Shape(); S.moveTo(-w * 0.55, 0); S.bezierCurveTo(-w * 1.25, h * 0.4, -w * 0.7, h * 0.8, 0, h); S.bezierCurveTo(w * 0.7, h * 0.8, w * 1.25, h * 0.4, w * 0.55, 0); S.closePath(); return S; };
  HORSE.userData.ears = [-1, 1].map((s) => { const e = group(HORSE, s * 0.36, 0.02, 0.1); e.rotation.z = -s * 0.2; mesh(e, new THREE.ExtrudeGeometry(leaf(0.22, 0.95), { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), hc, 0, 0, 0); mesh(e, new THREE.ShapeGeometry(leaf(0.13, 0.7)), paint('#e0a088'), 0, 0.06, 0.18, false); return e; });
  [[0, 0.62, 0], [-0.13, 0.5, 0.35], [0.12, 0.5, -0.3], [-0.05, 0.46, 0.15], [0.2, 0.36, -0.55], [-0.22, 0.36, 0.6]].forEach(([x, h, rz]) => { const m = mesh(HORSE, new THREE.ConeGeometry(0.13, h, 10), hd, x, 0.08 + h / 2, 0.16); m.rotation.z = rz; });
  [1.0, 1.6, 2.3].forEach((r, i) => { const t = torus(HORSE, r, 0.1 - i * 0.02, MUDL, 0, 0.0, -0.2); t.rotation.x = Math.PI / 2; t.scale.z = 0.45; }); }
// vòi bơm nước công cộng (câu 20)
const PUMP = group(PH, 27.6, 0, -4.6); { const gm = paint('#2f6a4a', { roughness: 0.45, metalness: 0.3 }); cyl(PUMP, 0.6, 0.7, 0.5, LIME, 0, 0.35, 0, 14); cyl(PUMP, 0.34, 0.38, 3.4, gm, 0, 2.2, 0, 14); sph(PUMP, 0.42, gm, 0, 4.0, 0); cyl(PUMP, 0.05, 0.05, 0.7, BRASS, 0, 4.6, 0, 8); const sp = cyl(PUMP, 0.12, 0.12, 0.9, gm, 0, 2.9, 0.5, 8); sp.rotation.x = Math.PI / 2.4; const hd = box(PUMP, 0.13, 0.13, 1.9, CIRON, 0.4, 3.3, -0.6); hd.rotation.x = 0.5; box(PUMP, 1.6, 0.8, 1.1, LIME, 0, 0.4, 1.2); box(PUMP, 1.3, 0.1, 0.8, WATERM('#9aa070'), 0, 0.8, 1.2); }

// ============================== GẦM DÃY PHỐ: RỪNG KÍCH VÍT ==============================
const JKU = group(JK, 0, 0, 0), JKJ = []; // JKU = phần nhà ở trên (nâng theo ST.jl)
{ flat(JK, 140, 90, P('park_dirt', [16, 10], { color: '#a07c54' }), 0, 0, -10); const topY = 4.6;
  for (let z = -2; z >= -38; z -= 4) box(JKU, 80, 0.8, 0.7, BEAM, 0, topY, z); for (let x = -30; x <= 30; x += 3) box(JKU, 0.5, 0.5, 42, BEAM, x, topY + 0.62, -20); box(JKU, 80, 0.5, 44, P('raw_plank_wall', [10, 6], { color: '#c89868' }), 0, topY + 1.1, -20); box(JKU, 80, 3.2, 0.7, BRK.red, 0, topY + 2.4, 0.9); box(JKU, 80, 0.5, 1.0, LIME, 0, topY + 0.9, 1.0); for (let x = -38; x < 40; x += 1) box(JKU, 0.9, 0.5, 0.2, x % 2 ? LIME : STN, x, topY + 0.9, 1.5);
  for (let r = 0; r < 9; r++) for (let x = -30; x <= 30; x += 3) { const z = -2 - r * 4, g = group(JK, x, 0, z); if (r < 4) cribGeo(g, 0, 0, 0, 3, 1.8); else box(g, 1.8, 1.2, 1.8, BEAM, 0, 0.6, 0); const j = jack(g, 0, 1.2, 0, 1.15, r < 3); JKJ.push(j); }
  for (let k = 0; k < 16; k++) { const s = mesh(JK, new THREE.SphereGeometry(0.5 + R13() * 0.8, 9, 6), SOIL, -28 + R13() * 56, -0.1, 7.6 + R13() * 2.4); s.scale.y = 0.4; } [[-13, 4.2], [10, 3.0], [12, 4.4]].forEach(([x, z], i) => kn(JK, i ? 'barrel' : 'crate', x, 0, z, 1.4)); kn(JK, 'planks', 6, 0, 4.4, 2.2, 0.4, true);
  // hào trước: vách đất + kè ván + thang + đường phố phía trên
  box(JK, 140, 5, 4, P('park_dirt', [26, 1.4], { color: '#8a6844' }), 0, 2.5, 13); for (let x = -40; x <= 40; x += 2.2) box(JK, 0.35, 5.4, 0.35, OAK, x, 2.7, 10.9); [1.4, 3.6].forEach((y) => box(JK, 90, 0.5, 0.16, BEAM, 0, y, 10.8));
  [-9, 9].forEach((x) => { const L = group(JK, x, 0, 9.8); L.rotation.x = 0.16; [-0.5, 0.5].forEach((d) => box(L, 0.14, 6, 0.14, OAK, d, 3, 0)); for (let y = 0.6; y < 6; y += 0.7) box(L, 1, 0.1, 0.1, OAK, 0, y, 0); }); box(JK, 140, 20, 0.4, paint('#5a4a5a'), 0, 8, -41);
  [[-9, -6], [6, -14], [-3, -24]].forEach(([x, z]) => { const l = group(JK, x, 3.5, z); cyl(l, 0.02, 0.02, 0.9, CIRON, 0, 0.5, 0, 5); sph(l, 0.2, new THREE.MeshBasicMaterial({ color: '#ffe0a0' }), 0, 0, 0); torus(l, 0.22, 0.03, CIRON, 0, 0, 0); const p = new THREE.PointLight('#ffb860', 30, 18, 1.6); p.position.set(0, -0.2, 0.6); l.add(p); });
  for (let k = 0; k < 10; k++) dustPuff(JK, -12 + k * 2.7, 4.2, -1 - (k % 4) * 2.4, 1.6); }

// ============================== KHÁCH SẠN TREMONT ==============================
const TREL = group(TRE, 0, 0, 0), TSTEP = group(TRE, 0, 0, 0); let TCURB;
{ flat(TRE, 300, 120, GRAV13, 0, 0, 0); const w = 34, d = 18, fl = 4.9; box(TREL, w, 34, d, BRK.r3, 0, 17, -d / 2 - 4); box(TREL, w + 0.4, 6.2, d, BUMP('white_sandstone_bricks', [8, 2], '#e8d8b8'), 0, 3.1, -d / 2 - 3.8); box(TREL, w + 1, 0.6, 1.4, TRIM, 0, 6.4, -3.8);
  for (let f = 0; f < 5; f++) for (let i = -3; i <= 3; i++) { if (f === 0 && Math.abs(i) < 2) continue; archWin(TREL, i * 4.8, 1.4 + (f ? 2.2 : 0) + f * fl + (f ? 0.6 : 0), f ? -3.98 : -3.5, 1.7, f ? 3.0 : 3.2, { shut: f ? '#3f6a5a' : null, curtain: (i + f) % 2 ? '#e8d0a0' : '#c8586a', trim: TRIM }); } [1, 2, 3, 4].forEach((f) => box(TREL, w + 0.2, 0.24, 0.4, TRIM, 0, 3.2 + f * fl - 0.5, -3.9));
  [-1, 1].forEach((s) => { for (let y = 6.8; y < 33; y += 1.2) box(TREL, Math.round(y / 1.2) % 2 ? 1.3 : 0.9, 0.7, 0.3, TRIM, s * (w / 2 - 0.5), y, -3.9); }); { const c = group(TREL, 0, 0, -4); cornice(c, w, 33.6, 0, '#f2e8d2', 2.4); } box(TREL, 10, 2.6, 0.6, TRIM, 0, 37.4, -3.4); { const t = plane(TREL, 9.4, 2.0, BASICTXT('TREMONT HOUSE', 620, 130, { bg: '#5a2030', color: '#ffe2a0', font: '900 70px Georgia' }), 0, 37.4, -3.05); } [-9, 9].forEach((x) => { cyl(TREL, 0.1, 0.1, 7, OAK, x, 39, -6, 8); });
  [-12, -4, 4, 12].forEach((x) => CHIM(TREL, x, 36, -12));
  // mái đón + cửa chính + cột
  box(TREL, 11, 0.7, 4.4, TRIM, 0, 6.9, -1.8); box(TREL, 11.6, 0.35, 4.9, TRIM, 0, 7.4, -1.8); [-4.8, -2.9, 2.9, 4.8].forEach((x) => { cyl(TREL, 0.34, 0.42, 6.0, LIME, x, 3.5, 0, 18); box(TREL, 1.1, 0.4, 1.1, TRIM, x, 0.5, 0); box(TREL, 1.1, 0.4, 1.1, TRIM, x, 6.4, 0); }); board(TREL, 'TREMONT HOUSE', 0, 7.0, 0.5, 8, 0.9, '#5a2030', '#ffe2a0', 60); box(TREL, 12, 0.6, 5, LIME, 0, 0, -1.6);
  { const dr = group(TREL, 0, 0.3, -3.6); box(dr, 5.4, 5.6, 0.3, TRIM, 0, 2.8, 0); [-1, 1].forEach((s) => { box(dr, 1.8, 4.2, 0.2, paint('#6a2f24'), s * 0.95, 2.1, 0.18); plane(dr, 1.2, 2.2, new THREE.MeshBasicMaterial({ color: '#ffd890' }), s * 0.95, 2.8, 0.3); sph(dr, 0.12, BRASS, s * 0.2, 2.0, 0.36); }); const fan = mesh(dr, new THREE.CircleGeometry(1.9, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffe0a0' }), 0, 4.35, 0.22, false); fan.scale.y = 0.5; [-2.3, 2.3].forEach((x) => { sph(dr, 0.35, new THREE.MeshBasicMaterial({ color: '#fff0c8' }), x, 3.8, 0.9); box(dr, 0.1, 0.1, 0.9, CIRON, x, 3.5, 0.5); }); }
  // chân nhà lộ ra khi nâng + rào ván che hào kích
  for (let x = -16; x <= 16; x += 2) if (Math.abs(x) > 6) { const j = jack(TRE, x, -1.0, -3.6, 1.0); JACKS.push(j); j.userData.tre = 1; } box(TREL, w, 3.4, 0.4, BRK.dark, 0, -1.7, -4.4);
  [-1, 1].forEach((s) => { for (let k = 0; k < 11; k++) { const b = box(TRE, 1.0, 2.0 + (k % 3) * 0.16, 0.14, PLKL(0.5, 1, ['#e2c8a0', '#cdb088'][k % 2]), s * (7 + k * 1.04), 1.0, 1.2); b.rotation.z = (R13() - 0.5) * 0.05; } box(TRE, 11, 0.2, 0.2, OAK, s * 12.2, 1.6, 1.0); const n = plane(TRE, 3.4, 1.3, BASICTXT(s < 0 ? 'RAISING' : 'KEEP OUT', 300, 110, { bg: '#f0dcb0', color: '#7a1f1a', font: '900 56px Georgia' }), s * 11, 1.25, 1.3); });
  // bậc thềm: 7 bậc, kéo cao theo ST.tl
  for (let k = 0; k < 7; k++) { const b = box(TSTEP, 5.4, 1, 0.8, k % 2 ? LIME : BUMP('white_sandstone_bricks', [3, 1], '#e0d0b0'), 0, 0.5, 4.8 - k * 0.72); b.userData.k = k; } [-1, 1].forEach((s) => { const r = group(TSTEP, s * 2.9, 0, 0); r.name = 'rail'; });
  // phố: đèn, xe, cây, hàng rào, người phụ đặt ở cảnh
  [-9, 9].forEach((x) => gasLamp(TRE, x, 5.6)); const cr = wagon(TRE, -13, 0, 9, 0.2, 1); [[12, 8.6, 'barrel'], [13.6, 8.2, 'crate'], [-7.4, 5.6, 'crate']].forEach(([x, z, n]) => kn(TRE, n, x, 0, z, 1.4, R13() * 3)); [[-24, BRK.yel, 'OYSTERS', -1], [24, BRK.wht, 'MUSIC HALL', 1], [-36, BRK.red, 'CIGARS', -1], [36, BRK.dark, 'JEWELER', 1]].forEach(([x, b, n], i) => shopHouse(TRE, x + Math.sign(x) * 0.6, -3.8, { brick: b, name: n, w: 11.6, floors: 3, kind: i, col: ['#2f4f5a', '#6a3a4a', '#3a5a4a', '#3a3a6a'][i], awn: i % 2 ? '#c0392b' : null })); box(TRE, 140, 0.24, 4, PLKL(40, 1.4, '#cdae84'), 0, 0, 0.6); }

// ============================== MẶT CẮT LÒNG ĐẤT ==============================
const CATF = { town: group(CA, 0, 0, 0), fill: group(CA, 0, 0, 0), pipeA: group(CA, 0, 0, 0), pipeB: group(CA, 0, 0, 0), flow: [] };
{ const SZ = -10, strat = (y0, y1, mat, x0 = -40, x1 = 14) => box(CA, x1 - x0, y0 - y1, 20, mat, (x0 + x1) / 2, (y0 + y1) / 2, SZ); strat(0, -2.6, P('park_dirt', [10, 1], { color: '#f0c08a' })); strat(-2.6, -8, BUMP('brown_mud_02', [10, 2], '#b5835a')); strat(-8, -13, BUMP('muddy_tracks', [10, 2], '#94705c')); strat(-13, -40, BUMP('coast_sand_rocks_02', [10, 5], '#7d7688'), -40, 60); { const S = new THREE.Shape(); S.moveTo(13.4, -0.6); S.bezierCurveTo(15, -4, 17, -8, 24, -9.4); S.lineTo(60, -10.4); S.lineTo(60, -13.2); S.lineTo(13.4, -13.2); S.closePath(); mesh(CA, new THREE.ExtrudeGeometry(S, { depth: 20, bevelEnabled: false, curveSegments: 24 }), BUMP('coast_sand_01', [0.15, 0.15], '#e8cc94'), 0, 0, -20); } { const n = 22; for (let k = 0; k < n; k++) { const b = box(CA, 0.9, 0.12, 0.08, new THREE.MeshBasicMaterial({ color: '#2f8ae0' }), -16 + k * 1.4, -0.9, 0.12); b.userData.noInk = true; } const lb = spr(CA, '#ffffff', 1, false, txt('MỰC NƯỚC HỒ', 560, 110, { bg: '#1f5fae', color: '#ffffff' })); lb.position.set(-0.6, -2.1, 0.5); lb.scale.set(6.4, 1.26, 1); lb.renderOrder = 8; lb.userData.noInk = true; CATF.lbl = lb; }
  const lk = box(CA, 46.6, 10, 19.4, new THREE.MeshStandardMaterial({ color: '#3f86c4', transparent: true, opacity: 0.8, roughness: 0.15 }), 36.8, -5.9, SZ); flat(CA, 46, 19.8, WATERM('#6fb0e0', 0.95), 37.2, -0.88, SZ); for (let k = 0; k < 14; k++) { const s = box(CA, 1.6 + R13() * 2, 0.05, 0.05, new THREE.MeshBasicMaterial({ color: '#cfeaff' }), 16 + R13() * 40, -1.5 - R13() * 5, 0.0); s.userData.noInk = true; } for (let k = 0; k < 4; k++) { const f = spr(CA, '#ffffff', 1, false, emo('🐟')); f.position.set(20 + k * 5, -3 - (k % 2) * 2, 0.2); f.scale.setScalar(1.3); f.userData.noInk = true; }
  // sỏi, rễ, xương trong đất
  for (let k = 0; k < 90; k++) { const s = mesh(CA, new THREE.DodecahedronGeometry(0.12 + R13() * 0.34), paint(['#c8b090', '#8a7060', '#a89078', '#6a5a5a'][k % 4]), -40 + R13() * 53, -0.8 - R13() * 12, 0.0); s.scale.z = 0.4; } [[-14, -6.4], [3, -11]].forEach(([x, y]) => { const b = spr(CA, '#ffffff', 1, false, emo('🦴')); b.position.set(x, y, 0.15); b.scale.setScalar(1.4); b.userData.noInk = true; });
  flat(CA, 54, 20, MUDL, -13, 0.02, SZ); // mặt phố
  [[-31, BRK.red, 'INN'], [-20.5, BRK.yel, 'SHOP'], [-10, BRK.wht, 'BANK'], [0.5, BRK.r3, 'STORE']].forEach(([x, b, n], i) => shopHouse(CATF.town, x, -7, { brick: b, name: n, kind: i, col: ['#2f4f5a', '#6a3a4a', '#3a5a4a', '#3a3a6a'][i], shut: i % 2 ? '#3f6a5a' : null })); box(CATF.town, 46, 0.4, 3, PLK, -15, 0, -5.4);
  // tàu + phao trên hồ
  { const s = group(CA, 28, -0.9, -8); box(s, 8, 1.8, 3, OAK, 0, 0.6, 0); cyl(s, 0.14, 0.2, 10, OAK, 0, 6, 0, 8); const sl = mesh(s, new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0.2, 1.6), new THREE.Vector2(4, 1.8), new THREE.Vector2(0.2, 10)])), paint('#f2e8d2', { side: THREE.DoubleSide }), 0, 0, 0); globalThis.CASHIP = s; }
  // ống A: chôn ngầm, thấp hơn mặt hồ, nước đứng im
  const tub = (g, x0, y0, x1, y1, r) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), t = group(g, (x0 + x1) / 2, (y0 + y1) / 2, 0.3); t.rotation.z = a; box(t, L, 0.34, 1.4, BRK.r3, 0, r, 0); box(t, L, 0.34, 1.4, BRK.r3, 0, -r, 0); box(t, L, r * 2, 0.1, paint('#3a2a34'), 0, 0, -0.6); for (let x = -L / 2 + 0.6; x < L / 2; x += 1.6) { box(t, 0.12, 0.4, 1.5, paint('#8a4a3a'), x, r, 0.02); box(t, 0.12, 0.4, 1.5, paint('#8a4a3a'), x, -r, 0.02); } return [t, L]; };
  { const [t, L] = tub(CATF.pipeA, -32, -4.6, 13.4, -4.6, 1.1); const w = box(t, L - 0.3, 1.5, 0.5, WATERM('#6f7a3a', 0.95), 0, -0.2, -0.1); CATF.still = w; for (let k = 0; k < 9; k++) { const s = spr(t, '#ffffff', 1, false, emo(['💩', '🐟', '🦠'][k % 3 === 1 ? 2 : k % 3])); s.position.set(-18 + k * 4.4, 0.1, 0.4); s.scale.setScalar(0.9); s.userData.noInk = true; } [-28, -17, -6, 5].forEach((x) => { box(CATF.pipeA, 0.9, 3.6, 0.9, BRK.r3, x, -1.8, 0.2); }); }
  // ống B: đặt trên mặt đường, dốc về hồ, nước chảy
  { const [t, L] = tub(CATF.pipeB, -34, 2.2, 15.4, 0.1, 0.8); const w = box(t, L - 0.2, 0.8, 0.5, WATERM('#7f9a4a', 0.95), 0, -0.25, -0.1); for (let k = 0; k < 16; k++) { const s = box(t, 1.1, 0.12, 0.1, new THREE.MeshBasicMaterial({ color: '#e8f4c8' }), 0, -0.1 - (k % 3) * 0.18, 0.2); s.userData.noInk = true; CATF.flow.push([s, L, k / 16]); } const f = box(CATF.pipeB, 0.8, 1.6, 1.0, WATERM('#7f9a4a', 0.8), 15.6, -0.7, 0.2); }
  { const s = new THREE.Shape(); s.moveTo(-40, 0); s.lineTo(-40, 4.2); s.lineTo(8, 2.9); s.lineTo(15, 0); s.closePath(); const m = mesh(CATF.fill, new THREE.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false }), P('park_dirt', [0.2, 0.2], { color: '#c09a66' }), 0, 0, -4.8); const rd = box(CATF.fill, 48, 0.24, 4.8, GRAV13, -16, 3.62, -2.5); rd.rotation.z = -0.0271; } }

// ============================== BÀN THỬ VIÊN BI ==============================
const BIT = {};
{ flat(BI, 120, 80, P('park_dirt', [16, 10], { color: '#b8946a' }), 0, 0, 0); box(BI, 70, 12, 0.5, P('weathered_plank_siding', [12, 2.4], { color: '#e0c094' }), 0, 6, -9); for (let x = -30; x <= 30; x += 6) box(BI, 0.5, 12, 0.5, OAK, x, 6, -8.6); box(BI, 70, 0.4, 0.8, OAK, 0, 12, -8.8);
  const t = group(BI, 0, 0, 0); box(t, 9.4, 0.36, 4.4, P('oak_wood_planks', [3, 1], { color: '#d8a870' }), 0, 2.2, 0); [[-4.3, -1.8], [4.3, -1.8], [-4.3, 1.8], [4.3, 1.8]].forEach(([x, z]) => box(t, 0.4, 2.1, 0.4, OAK, x, 1.05, z)); [-1.8, 1.8].forEach((z) => box(t, 8.8, 0.24, 0.2, OAK, 0, 0.7, z));
  box(BI, 4, 1.4, 2.4, P('raw_plank_wall', [1, 0.5], { color: '#d8b080' }), 0.4, 0.7, -3.6); const ch = group(t, 3.0, 2.5, 0.4); BIT.ch = ch; // bản lề ở đầu phải (đầu thấp)
  { const U9 = new THREE.Shape(); U9.absarc(0, 0, 0.62, Math.PI, Math.PI * 2, false); U9.absarc(0, 0, 0.5, Math.PI * 2, Math.PI, true); U9.closePath(); const hm = mesh(ch, new THREE.ExtrudeGeometry(U9, { depth: 5.8, bevelEnabled: false, curveSegments: 20 }), P('clay_plaster', [0.6, 0.6], { color: '#e0905c' }), 0, 0.55, 0); hm.rotation.y = -Math.PI / 2; [0.06, 1.9, 3.8, 5.6].forEach((z) => { const R9b = new THREE.Shape(); R9b.absarc(0, 0, 0.74, Math.PI, Math.PI * 2, false); R9b.absarc(0, 0, 0.6, Math.PI * 2, Math.PI, true); R9b.closePath(); const r = mesh(ch, new THREE.ExtrudeGeometry(R9b, { depth: 0.2, bevelEnabled: false, curveSegments: 20 }), paint('#a8502e'), -z, 0.55, 0); r.rotation.y = -Math.PI / 2; }); }
  BIT.ball = mesh(ch, new THREE.SphereGeometry(0.36, 28, 20), new THREE.MeshPhysicalMaterial({ color: '#3fa0e0', roughness: 0.08, clearcoat: 1 }), -5.0, 0.42, 0); mesh(BIT.ball, new THREE.TorusGeometry(0.3, 0.09, 8, 24), paint('#f4d35e'), 0, 0, 0).rotation.x = 1.0; BIT.block = group(t, -2.3, 2.38, 0.4); box(BIT.block, 1.3, 0.9, 1.5, P('red_brick_03', [1, 0.6]), 0, 0.0, 0); box(BIT.block, 1.1, 0.5, 1.3, P('red_brick_03', [1, 0.5], { color: '#e8b09a' }), 0, 0.7, 0);
  const cup = cyl(t, 0.7, 0.55, 1.0, metal('#b8c0cc', { roughness: 0.3 }), 3.7, 2.1, 0.4, 20); cup.material.side = THREE.DoubleSide;
  // đồ nghề trên bàn + sân kho
  box(t, 2.2, 0.06, 1.5, paint('#f1e6cc'), -2.6, 2.42, -1.3).rotation.y = 0.2; cyl(t, 0.14, 0.14, 2.4, paint('#e6eef6'), 1.2, 2.55, -1.5, 12).rotation.set(0, 0.3, Math.PI / 2); box(t, 1.6, 0.1, 0.3, BRASS, 3.0, 2.44, -1.5); cyl(t, 0.3, 0.26, 0.5, paint('#2f6f86'), 4.6, 2.64, -1.4, 16); [0, 1, 2].forEach((k) => cyl(t, 0.04, 0.04, 0.8, paint(['#c0392b', '#e0b040', '#3a2a22'][k]), 4.5 + k * 0.1, 3.0, -1.4, 6));
  for (let k = 0; k < 10; k++) { const r = Math.floor(k / 4), s = cyl(BI, 0.9, 0.9, 5, P('clay_plaster', [2, 1], { color: '#b86a48' }), 10 + (k % 4) * 1.9 + r * 0.95, 0.9 + r * 1.6, -5.4, 22); s.rotation.x = Math.PI / 2; const h = mesh(BI, new THREE.CircleGeometry(0.68, 22), DARKIN, s.position.x, s.position.y, -2.88); } [[-12, -5, 'barrel'], [-10.4, -5.6, 'barrel'], [-13.4, -3.6, 'crate'], [-9, -6.6, 'crate']].forEach(([x, z, n]) => kn(BI, n, x, 0, z, 1.7, R13() * 3)); kn(BI, 'log_stack', -16, 0, -5.6, 2.4); for (let k = 0; k < 3; k++) jack(BI, -6.6 + k * 1.7, 0, -6, 1.4, 1);
  { const b = group(BI, 0, 7.6, -8.1); box(b, 8.4, 4.6, 0.12, paint('#7a4526'), 0, 0, 0); plane(b, 8, 4.2, new THREE.MeshBasicMaterial({ map: canvasTex(800, 420, (g) => { g.fillStyle = '#2f5f8f'; g.fillRect(0, 0, 800, 420); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let x = 0; x < 800; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 420); g.stroke(); } for (let y = 0; y < 420; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); } g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 170); g.lineTo(620, 250); g.lineTo(620, 290); g.lineTo(60, 210); g.closePath(); g.stroke(); for (let k = 0; k < 4; k++) { g.strokeRect(80 + k * 130, 60 + k * 18, 96, 100); } g.beginPath(); for (let x = 620; x < 790; x += 10) g.lineTo(x, 310 + 8 * Math.sin(x / 12)); g.stroke(); g.fillStyle = '#fff'; g.font = '700 40px Georgia'; g.fillText('SEWER PLAN', 60, 380); g.font = '700 30px Georgia'; g.fillText('LAKE', 660, 360); }) }), 0, 0, 0.08); }
}

// ============================== TOÀN CẢNH: THÀNH PHỐ, SÔNG, HỒ, KÊNH (mô hình thu nhỏ nhìn từ trên cao) ==============================
const SGX = { flow: [], canal: null, plume: [] };
{ // lưới đất đồng cỏ + hồ bên phải (+x)
  flat(SG, 1000, 900, P('leafy_grass', [120, 110], { color: '#d8f0a0' }), -440, 0, 0); const lkT = canvasTex(512, 512, (g) => { g.fillStyle = '#4a9ad0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { g.strokeStyle = ['rgba(200,235,255,.5)', 'rgba(30,90,150,.35)', 'rgba(120,190,230,.5)'][i % 3]; g.lineWidth = 3 + R13() * 3; g.lineCap = 'round'; const x = R13() * 512, y = R13() * 512, l = 14 + R13() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); } }); lkT.wrapS = lkT.wrapT = THREE.RepeatWrapping; lkT.repeat.set(14, 26); globalThis.LAKET = lkT; const lk = flat(SG, 500, 900, new THREE.MeshStandardMaterial({ map: lkT, roughness: 0.4 }), 310, -0.3, 0); const bs = flat(SG, 6, 900, P('coast_sand_01', [2, 130], { color: '#f0dcb0' }), 60.5, 0.02, 0);
  const strip = (pts, w, mat, y) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 120, pos = [], uv = [], idx = []; let L = 0, pr = c.getPoint(0); for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n); L += p.distanceTo(pr); pr = p; const nx = -t.z, nz = t.x, ww = typeof w === 'function' ? w(i / n) : w; pos.push(p.x + nx * ww, y, p.z + nz * ww, p.x - nx * ww, y, p.z - nz * ww); uv.push(0, L / 14, 1, L / 14); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(SG, g, mat, 0, 0, 0, false); m.material.side = THREE.DoubleSide; m.receiveShadow = true; return [m, c, n]; };
  const wt = canvasTex(256, 256, (g) => { g.fillStyle = '#7f9a6a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = ['rgba(220,235,190,.6)', 'rgba(70,90,50,.4)'][i % 2]; g.lineWidth = 3 + R13() * 4; g.beginPath(); const x = R13() * 256, y = R13() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 20, x, y - 44); g.stroke(); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; globalThis.RIVT = wt;
  const RIV = [[62, 4], [44, 4], [26, 2], [10, 4], [-4, 10], [-14, 22], [-30, 34], [-60, 46]], bank = P('coast_sand_rocks_02', [2, 20], { color: '#c8b088' });
  strip(RIV, 6.2, bank, 0.05); const [rm, rc] = strip(RIV, 4.6, new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25 }), 0.12); SGX.curve = rc;
  const CAN = [[-28, 33], [-46, 24], [-70, 14], [-100, 10], [-150, 6], [-210, 0]]; const [cb] = strip(CAN, 5.4, P('park_dirt', [2, 30], { color: '#d8b888' }), 0.06), [cm, cc, cn] = strip(CAN, 3.8, new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25, color: '#ffffff' }), 0.14); SGX.canal = cm; SGX.canalB = cb; SGX.cn = cn; SGX.ccurve = cc;
  // vạch bọt trôi theo dòng
  for (let k = 0; k < 46; k++) { const s = box(SG, 1.5, 0.05, 0.3, new THREE.MeshBasicMaterial({ color: '#f4fae0' }), 0, 0.22, 0); s.userData.noInk = true; s.castShadow = false; SGX.flow.push([s, k / 46, (R13() - 0.5) * 6]); }
  // vệt bẩn lan ra hồ
  for (let k = 0; k < 26; k++) { const s = mesh(SG, new THREE.CircleGeometry(2.4 + R13() * 3.4, 18), new THREE.MeshBasicMaterial({ color: ['#7f8a4a', '#8f8a50', '#6f7a3a'][k % 3], transparent: true, opacity: 0.75, depthWrite: false }), 64 + k * 1.5, -0.2 + k * 0.004, 4 + (R13() - 0.5) * (4 + k * 0.7), false); s.rotation.x = -Math.PI / 2; s.scale.set(1.5, 0.8, 1); s.userData.noInk = true; SGX.plume.push([s, k / 26]); }
  // trạm lấy nước ngoài hồ (nhà bát giác trên cọc)
  { const c = group(SG, 88, -0.3, -6); cyl(c, 4.4, 4.8, 3, P('old_stone_wall', [6, 1], { color: '#d8ccb0' }), 0, 1.2, 0, 8); cyl(c, 3.6, 3.6, 4, BRK.wht, 0, 4.4, 0, 8); mesh(c, new THREE.ConeGeometry(4.6, 3, 8), P('roof_slates_02', [4, 1], { color: '#c86a5a' }), 0, 7.8, 0); cyl(c, 0.4, 0.5, 4, TRIM, 0, 10.4, 0, 10); sph(c, 0.6, new THREE.MeshBasicMaterial({ color: '#ffe8a0' }), 0, 12.6, 0); const lb = spr(c, '#ffffff', 1, false, txt('NƯỚC UỐNG', 512, 130, { bg: '#1f4f86', color: '#ffffff' })); lb.position.set(0, 16, 0); lb.scale.set(14, 3.6, 1); lb.renderOrder = 8; lb.userData.noInk = true; SGX.lbl = lb; }
  // thành phố: lưới khối nhà, chừa sông; đường; cầu; khói
  const roofs = ['#b86a50', '#8a7a8a', '#c89a68', '#7a8a9a', '#a85a4a'], walls = [BRK.red, BRK.yel, BRK.wht, BRK.r3, BRK.dark]; const dRiv = (x, z) => { let m = 99; for (let i = 0; i <= 60; i++) { const p = rc.getPoint(i / 60); m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } for (let i = 0; i <= 40; i++) { const p = cc.getPoint(i / 40); m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } return m; };
  for (let gx = 54; gx > -46; gx -= 7) for (let gz = -54; gz <= 60; gz += 7) { if (dRiv(gx, gz) < 9) continue; if (gx < -10 && R13() < 0.25 + (-gx) / 90) continue; const n = R13() < 0.08 ? 0 : 1; flat(SG, 6.2, 6.2, paint(['#d8c8a0', '#c8b890'][(gx + gz) & 1]), gx, 0.04, gz); if (!n) { for (let k = 0; k < 4; k++) kn(SG, ['tree_default', 'tree_oak'][k % 2], gx - 1.6 + (k % 2) * 3.2, 0, gz - 1.6 + (k > 1) * 3.2, 2.6); continue; } const k2 = R13() < 0.5 ? 1 : 2; for (let a = 0; a < k2; a++) for (let b = 0; b < 2; b++) { const w = 5.4 / k2 - 0.2, d = 2.5, h = 2.2 + R13() * 3.6 + Math.max(0, gx) * 0.03, x = gx - 2.7 + w / 2 + a * (w + 0.2), z = gz - 1.4 + b * 2.8; const wm = walls[Math.floor(R13() * 5)]; box(SG, w, h, d, wm, x, h / 2, z); if (R13() < 0.55) { const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.15, 0); s.lineTo(0, 1.3); s.lineTo(d / 2 + 0.15, 0); s.closePath(); const r = mesh(SG, new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), paint(roofs[Math.floor(R13() * 5)]), x - w / 2, h, z); r.rotation.y = Math.PI / 2; } else { box(SG, w + 0.2, 0.3, d + 0.2, TRIM, x, h, z); box(SG, 0.5, 0.9, 0.5, BRK.red, x + w * 0.25, h + 0.5, z); } const wn = plane(SG, w * 0.8, h * 0.7, SGWM, x, h * 0.45, z + d / 2 + 0.02); wn.userData.noInk = true; } }
  // đường ray cống gom về sông, tháp chuông, kho lúa, cầu quay, tàu
  [[30, -20], [-6, -30], [34, 34]].forEach(([x, z]) => { const c = group(SG, x, 0, z); box(c, 2.6, 9, 2.6, STN, 0, 4.5, 0); const s = mesh(c, new THREE.ConeGeometry(1.9, 6, 4), paint('#7a8aa8'), 0, 12, 0); s.rotation.y = Math.PI / 4; }); [[50, -5.5], [44, 12.6], [56, 12.8]].forEach(([x, z]) => { const e = group(SG, x, 0, z); box(e, 6, 11, 4.6, BUMP('weathered_plank_siding', [2, 3], '#d8a870'), 0, 5.5, 0); { for (let y = 1.2; y < 11; y += 1.1) { const q = box(e, 6.08, 0.07, 4.68, paint('#a87848'), 0, y, 0); q.castShadow = false; } [0, Math.PI / 2].forEach((a) => { const t = plane(e, a ? 4 : 5.4, 1.2, BASICTXT('GRAIN', 320, 80, { bg: '#f2e8d2', color: '#7a1f1a', font: '900 60px Georgia' }), a ? 3.06 : 0, 9.2, a ? 0 : 2.36); t.rotation.y = a; [3, 5.4].forEach((y) => { const w = plane(e, a ? 3.4 : 4.8, 2.0, SGWM, a ? 3.07 : 0, y, a ? 0 : 2.37); w.rotation.y = a; w.userData.noInk = true; }); }); const rf = mesh(e, new THREE.CylinderGeometry(0.01, 3.4, 1.8, 4), paint('#a85a4a'), 0, 14.8, 0); rf.rotation.y = Math.PI / 4; } box(e, 4, 3, 3, BUMP('weathered_plank_siding', [1, 1], '#e0b480'), 0, 12.4, 0); });
  [0.18, 0.34, 0.52].forEach((u) => { const p = rc.getPoint(u), t = rc.getTangent(u), g = group(SG, p.x, 0, p.z); g.rotation.y = Math.atan2(-t.z, t.x) + Math.PI / 2; box(g, 14, 0.5, 2.6, OAK, 0, 1.2, 0); [-1.2, 1.2].forEach((z) => { box(g, 14, 0.2, 0.16, paint('#a8443a'), 0, 2.4, z); for (let x = -6.6; x <= 6.6; x += 1.65) { const b = box(g, 0.14, 1.5, 0.14, paint('#a8443a'), x, 1.8, z); b.rotation.z = (Math.round(x) % 2) * 0.5; } }); cyl(g, 1.1, 1.3, 1.4, STN, 0, 0.4, 0, 12); });
  for (let k = 0; k < 9; k++) { const s = group(SG, 74 + R13() * 90, -0.3, -70 + k * 17 + R13() * 6); if (Math.abs(s.position.z - 5) < 10) s.position.z += 24; box(s, 5, 1.2, 1.6, OAK, 0, 0.5, 0); cyl(s, 0.1, 0.12, 7, OAK, 0, 4, 0, 6); const sl = mesh(s, new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0.1, 1.2), new THREE.Vector2(2.6, 1.4), new THREE.Vector2(0.1, 7)])), paint('#fbf4e2', { side: THREE.DoubleSide }), 0, 0, 0); s.rotation.y = R13() * 6; }
  for (let k = 0; k < 60; k++) { const x = -60 - R13() * 130, z = -80 + R13() * 160; if (dRiv(x, z) < 8) continue; kn(SG, ['tree_default', 'tree_oak', 'tree_cone'][k % 3], x, 0, z, 3 + R13() * 2.4, R13() * 6); } for (let k = 0; k < 14; k++) { const f = flat(SG, 14 + R13() * 8, 10 + R13() * 6, paint(['#e0c060', '#a8c060', '#c8a850', '#8ab050'][k % 4], { roughness: 1 }), -70 - (k % 5) * 24, 0.03, -60 + Math.floor(k / 5) * 60 + R13() * 14); }
  SGX.cflow = []; for (let k = 0; k < 60; k++) { const s = box(SG, 1.6, 0.05, 0.3, new THREE.MeshBasicMaterial({ color: '#f4fae0' }), 0, 0.24, 0); s.userData.noInk = true; s.castShadow = false; SGX.cflow.push([s, k / 60, (R13() - 0.5) * 5, 0]); } for (let k = 0; k < 26; k++) { const s = mesh(SG, new THREE.CircleGeometry(1.1 + R13() * 1.3, 16), new THREE.MeshBasicMaterial({ color: ['#6f7a3a', '#8a7a40', '#5f6a34'][k % 3], transparent: true, opacity: 0.85, depthWrite: false }), 0, 0.2, 0, false); s.userData.noInk = true; SGX.cflow.push([s, (k + 0.5) / 26, (R13() - 0.5) * 3.4, 1]); }
  for (let k = 0; k < 13; k++) { const u = 0.2 + k * 0.06, p = cc.getPoint(u), tg = cc.getTangent(u), sd = k % 2 ? 1 : -1, x = p.x - tg.z * sd * (13 + (k % 3) * 5), z = p.z + tg.x * sd * (13 + (k % 3) * 5), g = group(SG, x, 0, z); g.rotation.y = R13() * 3; box(g, 6, 3.4, 4, paint(['#b8443a', '#e8d8b8', '#c87a4a'][k % 3]), 0, 1.7, 0); const S = new THREE.Shape(); S.moveTo(-2.3, 0); S.lineTo(-1.5, 1.6); S.lineTo(0, 2.3); S.lineTo(1.5, 1.6); S.lineTo(2.3, 0); S.closePath(); const r = mesh(g, new THREE.ExtrudeGeometry(S, { depth: 6.4, bevelEnabled: false }), paint('#6a6a7a'), -3.2, 3.4, 0); r.rotation.y = Math.PI / 2; box(g, 1.6, 2.2, 0.1, TRIM, 0, 1.1, 2.02); if (k % 2) { const sl = group(SG, x + 5, 0, z + 1); cyl(sl, 1.1, 1.1, 5.4, paint('#d8d0c4'), 0, 2.7, 0, 14); mesh(sl, new THREE.SphereGeometry(1.12, 14, 8, 0, 7, 0, Math.PI / 2), paint('#8a9aaa'), 0, 5.4, 0); } for (let j = 0; j < 3; j++) kn(SG, ['tree_default', 'tree_oak'][j % 2], x - 4 + j * 2.4, 0, z - 5 - j, 3.4, j); const cr = flat(SG, 9, 7, paint(['#d8b850', '#9abf58', '#c8a048'][k % 3], { roughness: 1 }), x + 1, 0.05, z + 8); for (let j = 0; j < 5; j++) { const q = box(SG, 8.6, 0.25, 0.4, paint(['#b89438', '#7a9f40', '#a88438'][k % 3]), x + 1, 0.12, z + 5.4 + j * 1.3); q.castShadow = false; } }
  { const lb = spr(SG, '#ffffff', 1, false, txt('←  MISSOURI', 640, 150, { bg: '#7a1f1a', color: '#ffe2a0' })); lb.position.set(-121, 12, 4); lb.scale.set(17, 4, 1); lb.renderOrder = 8; lb.userData.noInk = true; SGX.lbm = lb; }
  SGX.smk = []; for (let k = 0; k < 16; k++) { const s = spr(SG, '#e8e2dc', 0.55, false); s.userData = { b: [-20 + R13() * 72, 7 + R13() * 3, -50 + R13() * 104, R13() * 10], noInk: true }; SGX.smk.push(s); }
}

// ============================== KÈ SÔNG + MIỆNG CỐNG ==============================
const XAF = []; const JETT = canvasTex(256, 256, (g) => { g.fillStyle = '#8fa850'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = ['rgba(225,238,180,.65)', 'rgba(90,110,45,.5)', 'rgba(180,200,110,.6)'][i % 3]; g.lineWidth = 3 + R13() * 5; g.lineCap = 'round'; const y = R13() * 256, x = R13() * 256, l = 30 + R13() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + 3); g.stroke(); } }); JETT.wrapS = JETT.wrapT = THREE.RepeatWrapping; JETT.repeat.set(2, 1);
{ const wt = RIVT.clone(); wt.needsUpdate = true; wt.repeat.set(26, 10); globalThis.XAT = wt; const wg = new THREE.PlaneGeometry(300, 110, 90, 34); const w = mesh(XA, wg, new THREE.MeshStandardMaterial({ map: wt, roughness: 0.22, color: '#c0c8a8', normalMap: WN }), 0, -3.4, -50, false); w.rotation.x = -Math.PI / 2; w.receiveShadow = true; globalThis.XAG = wg; globalThis.XA0 = wg.attributes.position.array.slice();
  // bờ gần (người đứng) bằng cầu gỗ + cọc
  box(XA, 200, 0.4, 12, BUMP('wood_planks_grey', [50, 3], '#9c744c'), 0, -0.2, 7); for (let x = -60; x <= 60; x += 4) { cyl(XA, 0.36, 0.4, 7, OAK, x, -1.8, 0.8, 10); cyl(XA, 0.42, 0.42, 0.2, CIRON, x, 1.6, 0.8, 10); } for (let x = -60; x < 60; x += 4) { const ps = []; for (let k = 0; k <= 8; k++) ps.push(new THREE.Vector3(x + k / 2, 1.3 - 0.35 * Math.sin(k / 8 * Math.PI), 0.8)); const r = mesh(XA, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 12, 0.09, 6), paint('#c9a66b')); }
  // bờ xa: kè đá, miệng cống vòm, nước đổ
  box(XA, 220, 8, 3, BUMP('stacked_stone_wall', [50, 2.4], '#b8a48a'), 0, -1.6, -19); box(XA, 220, 0.6, 4, LIME, 0, 2.6, -18.8); [-14, 0, 14].forEach((x, i) => { const g = group(XA, x, 0, -17.4); torus(g, 1.7, 0.34, STN, 0, -0.4, 0); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = box(g, 0.5, 0.8, 0.5, k % 2 ? LIME : STN, Math.cos(a) * 1.95, -0.4 + Math.sin(a) * 1.95, 0.05); b.rotation.z = a - Math.PI / 2; } const c = mesh(g, new THREE.CircleGeometry(1.6, 26), DARKIN, 0, -0.4, 0.02, false); for (let k = 0; k < 3; k++) box(g, 0.1, 3.0, 0.1, RUST, -0.8 + k * 0.8, -0.4, 0.1);
    const jet = mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.9, 0), new THREE.Vector3(0, -1.0, 1.2), new THREE.Vector3(0, -1.9, 2.4), new THREE.Vector3(0, -3.4, 3.0), new THREE.Vector3(0, -5.2, 3.3)]), 30, 1.0, 30), new THREE.MeshStandardMaterial({ map: JETT, roughness: 0.35 })); jet.scale.x = 1.15; for (let k = 0; k < 7; k++) { const s = spr(g, '#e8f0c8', 0.8, false); s.userData = { b: [(R13() - 0.5) * 3, -3.2, 3 + R13() * 1.6, R13() * 6], noInk: true }; XAF.push(s); } });
  // nhà kho + phố bờ xa
  for (let i = 0; i < 12; i++) { const g = shopHouse(XA, -66 + i * 12, -24, { w: 11.6, brick: [BRK.red, BRK.yel, BRK.r3, BRK.wht, BRK.dark][i % 5], name: ['MEAT PACKING', 'GRAIN CO.', 'TANNERY', 'SOAP WORKS', 'LUMBER', 'BREWERY'][i % 6], floors: 2 + (i % 2), col: ['#3a4a5a', '#5a3a2a', '#3a5a4a'][i % 3], kind: i }); g.position.y = 2.6; } for (let k = 0; k < 4; k++) { const c = cyl(XA, 1.1, 1.6, 22, BRK.red, -40 + k * 27, 17, -34, 16); const s = spr(XA, '#d8d0cc', 0.6, false); s.userData = { b: [-40 + k * 27, 29, -34, k * 3], noInk: true, big: 1 }; XAF.push(s); }
  // tàu kéo + đồ bến
  { const b = group(XA, 13, -3.4, -10); box(b, 9, 1.8, 3.4, paint('#2f6f5a'), 0, 0.7, 0); box(b, 9.2, 0.3, 3.6, paint('#f2e8d2'), 0, 1.6, 0); box(b, 3.4, 2.2, 2.4, paint('#f2e8d2'), -0.6, 2.8, 0); box(b, 3.8, 0.2, 2.8, paint('#a8443a'), -0.6, 4.0, 0); [-1.6, -0.6, 0.4].forEach((x) => plane(b, 0.6, 0.8, GLASSD, x, 3.0, 1.22)); cyl(b, 0.45, 0.5, 2.8, paint('#2a2433'), 1.6, 3.4, 0, 14); cyl(b, 0.48, 0.48, 0.5, paint('#c0392b'), 1.6, 4.3, 0, 14); globalThis.XABOAT = b; const s = spr(b, '#d8d0cc', 0.6, false); s.userData = { b: [1.6, 5.4, 0, 2], noInk: true }; XAF.push(s); }
  [[-9, 3.2, 'barrel'], [-7.6, 2.8, 'barrel'], [-8.4, 4.4, 'crate'], [10, 3, 'crate'], [11.6, 3.4, 'crate'], [10.8, 4.8, 'barrel']].forEach(([x, z, n]) => kn(XA, n, x, 0, z, 1.6, R13() * 3)); [-16, 18].forEach((x) => gasLamp(XA, x, 2.4)); for (let k = 0; k < 14; k++) { const s = kn(XA, k % 2 ? 'crate' : 'bottle-ketchup', -24 + R13() * 48, -3.5, -14 + R13() * 12, 0.8, R13() * 6, true); if (s) s.rotation.z = 0.5; } }

// ============================== BẾN TÀU MISSOURI ==============================
const MIF = [];
{ const wt = RIVT.clone(); wt.needsUpdate = true; wt.repeat.set(24, 11); globalThis.MIT = wt; const w = flat(MI, 320, 140, new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25, color: '#d8c8a0' }), 0, -2, -66); // sông Mississippi ngả nâu
  box(MI, 200, 2.2, 10, P('leafy_grass', [40, 2], { color: '#c8d88a' }), 0, -1.1, 9); const bk = box(MI, 200, 3, 4, P('park_dirt', [40, 1], { color: '#b08a5c' }), 0, -1.75, 2.4); bk.rotation.x = 0.5; box(MI, 9, 0.3, 14, BUMP('wood_planks_grey', [3, 4], '#9c744c'), -1, 0.1, -3); for (let z = -9; z <= 3; z += 4) [-5.2, 3.2].forEach((x) => { cyl(MI, 0.28, 0.32, 5, OAK, x, -0.6, z, 10); });
  // biển
  { const s = group(MI, 4.6, 0, -0.6); [-2, 2].forEach((x) => cyl(s, 0.14, 0.16, 4, OAK, x, 2, 0, 8)); board(s, 'ST. LOUIS', 0, 4.2, 0.1, 4.6, 1.0, '#f0dcb0', '#3a2418', 72); board(s, 'MISSOURI', 0, 2.9, 0.1, 4.6, 0.9, '#f0dcb0', '#7a1f1a', 66); }
  // tàu hơi nước guồng quay
  { const b = group(MI, -16, -2, -34); b.scale.setScalar(1.15); box(b, 34, 1.6, 8, paint('#f6efe0'), 0, 0.8, 0); box(b, 34.2, 0.3, 8.2, paint('#a8343a'), 0, 1.7, 0); [[30, 1.9, 7], [26, 5.4, 6.4], [12, 8.9, 5]].forEach(([w2, y, d]) => { box(b, w2, 3.2, d, paint('#fbf6e8'), -1, y + 1.6, 0); for (let x = -w2 / 2 + 1; x < w2 / 2 - 0.5; x += 1.7) { plane(b, 0.8, 1.7, GLASSD, x - 1, y + 1.7, d / 2 + 0.02); cyl(b, 0.09, 0.09, 3.3, TRIM, x - 0.2, y + 1.6, d / 2 + 0.9, 8); box(b, 1.5, 0.08, 0.06, TRIM, x - 0.2, y + 0.9, d / 2 + 0.95); } box(b, w2 + 1.6, 0.26, d + 2.2, paint('#a8343a'), -1, y + 3.3, 0); }); box(b, 4.4, 3, 3.6, paint('#fbf6e8'), 6, 13.8, 0); mesh(b, new THREE.ConeGeometry(3.4, 1.6, 4), paint('#a8343a'), 6, 16, 0).rotation.y = Math.PI / 4; plane(b, 3.4, 1.4, GLASSD, 6, 14.2, 1.83); [-1.6, 1.6].forEach((z) => { cyl(b, 0.6, 0.7, 12, paint('#2a2433'), 9.4, 15, z, 16); cyl(b, 1.0, 0.6, 1.4, paint('#2a2433'), 9.4, 21.6, z, 16); torus(b, 0.8, 0.14, BRASS, 9.4, 20.8, z).rotation.x = Math.PI / 2; const s = spr(b, '#d0c8c4', 0.6, false); s.userData = { b: [9.4, 23.4, z, z], noInk: true, big: 1 }; MIF.push(s); }); const t = plane(b, 14, 1.3, BASICTXT('QUEEN OF THE RIVER', 900, 84, { bg: '#fbf6e8', color: '#7a1f1a', font: '900 60px Georgia' }), -2, 5.0, 4.6);
    const pw = group(b, -19.6, 3.6, 0); [-3.2, 3.2].forEach((z) => torus(pw, 3.6, 0.2, paint('#a8343a'), 0, 0, z)); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const q = box(pw, 0.22, 1.5, 7, paint('#c8443a'), Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0); q.rotation.z = a; const sp = box(pw, 3.4, 0.14, 0.14, OAK, Math.cos(a) * 1.7, Math.sin(a) * 1.7, 3.2); sp.rotation.z = a; } globalThis.MIPW = pw; globalThis.MIBOAT = b; }
  for (let i = 0; i < 26; i++) { const s = mesh(MI, new THREE.CircleGeometry(1.4 + R13() * 2.6, 18), new THREE.MeshBasicMaterial({ color: ['#6f7a3a', '#8a7a40', '#5f6a34'][i % 3], transparent: true, opacity: 0.8, depthWrite: false }), 0, -1.92 + i * 0.003, 0, false); s.rotation.x = -Math.PI / 2; s.scale.y = 0.5; s.userData = { b: [R13() * 90, -2 - R13() * 22], noInk: true }; MIF.push(s); s.userData.slick = 1; }
  for (let k = 0; k < 40; k++) { const x = -60 + R13() * 120; if (Math.abs(x) < 9) continue; const r = group(MI, x, -1.6, 0.6 + R13() * 1.4); for (let j = 0; j < 5; j++) { const c = cyl(r, 0.04, 0.06, 2.6 + R13(), paint('#7f9a4a'), (R13() - 0.5) * 0.8, 1.2, (R13() - 0.5) * 0.4, 5); c.rotation.z = (R13() - 0.5) * 0.3; if (j % 2) cyl(r, 0.11, 0.11, 0.6, paint('#7a4a2a'), c.position.x, 2.6, c.position.z, 8); } } for (let k = 0; k < 26; k++) kn(MI, ['plant_bush', 'grass_large', 'plant_bushLarge'][k % 3], -50 + R13() * 100, 0, 6.5 + R13() * 6, 1.0 + R13() * 0.6, R13() * 6, true);
  box(MI, 400, 4, 40, P('leafy_grass', [40, 4], { color: '#a8c878' }), 0, -1, -118); for (let k = 0; k < 60; k++) kn(MI, ['tree_oak', 'tree_default', 'tree_tall'][k % 3], -140 + k * 4.8, 1, -100 - R13() * 10, 8 + R13() * 5, R13() * 6); kn(MI, 'boat-row-small', 4.6, -2, -7, 4, 0.6, true); [[-3.6, 0.4, 'crate'], [-2.2, 0.2, 'barrel'], [-4.2, 2.0, 'barrel']].forEach(([x, z, n]) => kn(MI, n, x, 0.25, z, 1.5, R13() * 3)); { const tr = kn(MI, 'tree_oak', 15, 0, 8, 14); } }

// ============================== TOÀ ÁN TỐI CAO ==============================
const TOP = {};
{ const MARB = P('marble_01', [2, 2], { color: '#f4ece0' }), FLR = P('marble_tiles', [10, 10], { color: '#f0e0c8' }), PANEL = P('oak_wood_planks', [3, 1], { color: '#a86a42' }), DRAPE = P('denim_fabric' && 'clay_plaster', [1, 3], { color: '#a82a3a' }); flat(TO, 60, 60, BUMP('marble_tiles', [8, 8], '#e8d4b4'), 0, 0, 0); box(TO, 44, 24, 0.6, BUMP('plastered_stone_wall', [8, 4], '#f0d8a8'), 0, 12, -16); [-1, 1].forEach((s) => { const w = box(TO, 0.6, 24, 50, BUMP('plastered_stone_wall', [8, 4], '#ecd0a0'), s * 18, 12, 6); }); box(TO, 44, 4.4, 0.5, PANEL, 0, 2.2, -15.6);
  flat(TO, 8, 34, paint('#9a2a3a', { roughness: 1 }), 0, 0.02, 4); [-4, 4].forEach((x) => flat(TO, 0.4, 34, paint('#e0b040'), x, 0.03, 4));
  // cột đá có đầu cột, rèm đỏ giữa các cột
  [-13, -8, -3.4, 3.4, 8, 13].forEach((x) => { const c = group(TO, x, 0, -13.4); box(c, 2.0, 0.8, 2.0, MARB, 0, 0.4, 0); cyl(c, 0.72, 0.84, 14, MARB, 0, 7.8, 0, 24); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const f = box(c, 0.09, 13.4, 0.09, paint('#d8c8b0'), Math.cos(a) * 0.79, 7.6, Math.sin(a) * 0.79); f.userData.noInk = true; } torus(c, 0.86, 0.16, BRASS, 0, 14.6, 0).rotation.x = Math.PI / 2; box(c, 2.2, 0.6, 2.2, TRIM, 0, 15.3, 0); [-1, 1].forEach((s) => torus(c, 0.36, 0.16, TRIM, s * 0.8, 14.8, 0.9)); }); box(TO, 34, 1.6, 2.6, TRIM, 0, 16.4, -13.2); box(TO, 34, 0.5, 3.2, BRASS, 0, 17.4, -13.2); for (let x = -16; x <= 16; x += 0.9) box(TO, 0.4, 0.5, 0.4, TRIM, x, 15.8, -11.8);
  [-10.5, -5.7, 5.7, 10.5].forEach((x) => { for (let k = 0; k < 7; k++) cyl(TO, 0.34, 0.4, 13, paint(k % 2 ? '#a82a3a' : '#8a1f30', { roughness: 0.9 }), x - 1.6 + k * 0.54, 8.4, -14.8, 10); }); for (let k = 0; k < 13; k++) cyl(TO, 0.3, 0.36, 14, paint(k % 2 ? '#a82a3a' : '#8a1f30', { roughness: 0.9 }), -2.7 + k * 0.45, 8.2, -15.0, 10);
  { const e = group(TO, 0, 13.2, -12.2); torus(e, 1.5, 0.2, BRASS, 0, 0, 0); const cf = mesh(e, new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a2418'; g.font = '900 30px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { const a = i * Math.PI / 6 - Math.PI / 2; g.fillText(n, 128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); }); g.strokeStyle = '#3a2418'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.moveTo(128, 128); g.lineTo(172, 148); g.stroke(); }) }), 0, 0, 0.05, false); }
  // bục thẩm phán cao
  { const b = group(TO, 0, 0, -9); box(b, 17, 1.2, 5, PANEL, 0, 0.6, -0.4); box(b, 16, 2.8, 1.0, P('oak_wood_planks', [4, 1], { color: '#8a4a2c' }), 0, 2.6, 1.4); box(b, 16.6, 0.3, 1.8, paint('#5a2a1c', { roughness: 0.4 }), 0, 4.1, 1.3); for (let x = -7; x <= 7; x += 2.33) { box(b, 1.8, 1.7, 0.16, paint('#a8623c'), x, 2.6, 1.94); box(b, 1.3, 1.2, 0.1, paint('#7a3f24'), x, 2.6, 2.04); } [-1, 1].forEach((s) => { box(b, 1.0, 4.4, 1.6, paint('#7a3f24'), s * 8.2, 2.2, 1.3); sph(b, 0.5, BRASS, s * 8.2, 4.9, 1.3); }); const st = box(b, 0.9, 0.2, 0.9, paint('#3a1f14'), 2.4, 4.34, 1.3); for (let k = 0; k < 3; k++) box(b, 0.9, 0.16, 0.7, paint(['#7a1f2a', '#2f4f6a', '#3f5a3a'][k]), -4.6, 4.34 + k * 0.17, 1.2); cyl(b, 0.2, 0.2, 0.4, BRASS, -2.6, 4.4, 1.2, 10); [-5, 5].forEach((x) => { cyl(b, 0.16, 0.3, 0.9, BRASS, x * 1.2, 4.7, 1.2, 10); mesh(b, new THREE.SphereGeometry(0.55, 18, 10, 0, 7, 0, Math.PI / 2), paint('#2f7a55', { emissive: '#1f5a3a', emissiveIntensity: 0.5 }), x * 1.2, 5.1, 1.2); });
    [-5.4, 0, 5.4].forEach((x) => { box(b, 2.2, 4.4, 0.4, paint('#5a1f24', { roughness: 0.5 }), x, 4.2, -2.4); box(b, 2.5, 0.3, 0.6, paint('#5a2a1c'), x, 6.5, -2.4); [-1, 1].forEach((s) => sph(b, 0.22, BRASS, x + s * 1.15, 6.8, -2.4)); }); }
  // bàn nguyên đơn + chồng hồ sơ + chai mẫu nước sông
  { const t = group(TO, 4.2, 0, 1.0); box(t, 4.6, 0.24, 2.2, paint('#8a4a2c', { roughness: 0.45 }), 0, 2.0, 0); [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]].forEach(([x, z]) => cyl(t, 0.14, 0.18, 1.9, paint('#6a3420'), x, 0.95, z, 10)); for (let k = 0; k < 5; k++) box(t, 1.1, 0.12, 0.8, paint(['#f4ecd6', '#e8dcc0'][k % 2]), -1.2, 2.18 + k * 0.12, 0).rotation.y = k * 0.15; [0.4, 1.0, 1.6].forEach((x, i) => { cyl(t, 0.18, 0.2, 0.7, WATERM(['#8a7a40', '#6f7a3a', '#a08a50'][i], 0.9), x, 2.48, 0.2, 14); cyl(t, 0.08, 0.1, 0.3, OAK, x, 2.96, 0.2, 10); }); }
  // đường ống "ST. LOUIS" thò ra sau lưng người kiện, rỉ nước
  { const g = group(TO, 7.4, 0, -1.8); g.rotation.y = -0.45; const pm2 = P('rusty_metal_02', [2, 1], { color: '#c89a80' }); const a = cyl(g, 1.0, 1.0, 6, pm2, 2.4, 3.4, 0, 26); a.rotation.z = Math.PI / 2; const r = torus(g, 1.08, 0.24, pm2, -0.6, 3.4, 0); r.rotation.y = Math.PI / 2; const c = mesh(g, new THREE.CircleGeometry(0.9, 24), DARKIN, -0.62, 3.4, 0); c.rotation.y = -Math.PI / 2; const t = plane(g, 3.0, 0.8, BASICTXT('ST. LOUIS', 400, 108, { bg: '#f0dcb0', color: '#7a1f1a', font: '900 70px Georgia' }), 1.3, 3.5, 1.06); const j = mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.5, 3.0, 0), new THREE.Vector3(-1.2, 2.8, 0), new THREE.Vector3(-1.7, 1.6, 0), new THREE.Vector3(-1.8, 0.3, 0)]), 16, 0.42, 10), WATERM('#8a9a50', 0.92)); const pd = flat(g, 4, 3, WATERM('#7f8a48', 0.9), -1.8, 0.04, 0); pd.geometry = new THREE.CircleGeometry(1.8, 26); TOP.pipe = g; TOP.jet = j; }
  // ghế khán giả + lan can + đèn chùm + cửa sổ bên
  for (let r = 0; r < 3; r++) [-9, 9].forEach((x) => { box(TO, 9, 0.2, 1.2, PANEL, x, 1.0, 11 + r * 3.2); box(TO, 9, 1.6, 0.2, PANEL, x, 1.8, 11.6 + r * 3.2); }); [-9.6, 9.6].forEach((x) => { box(TO, 10, 0.2, 0.3, paint('#5a2a1c'), x, 2.0, 7); for (let k = -4.6; k <= 4.6; k += 0.7) cyl(TO, 0.09, 0.12, 1.9, paint('#7a3f24'), x + k, 1.0, 7, 8); });
  [-1, 1].forEach((s) => [-6, 3, 12].forEach((z) => { const g = group(TO, s * 17.66, 0, z); g.rotation.y = -s * Math.PI / 2; archWin(g, 0, 5.4, 0, 3.2, 8, { glass: new THREE.MeshBasicMaterial({ color: '#cfe8ff' }), trim: TRIM }); }));
  { const c = group(TO, 0, 15, 0); cyl(c, 0.06, 0.06, 9, BRASS, 0, 4.5, 0, 6); torus(c, 2.4, 0.14, BRASS, 0, 0, 0).rotation.x = Math.PI / 2; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; cyl(c, 0.1, 0.1, 0.6, TRIM, Math.cos(a) * 2.4, 0.4, Math.sin(a) * 2.4, 8); sph(c, 0.16, new THREE.MeshBasicMaterial({ color: '#ffe8b0' }), Math.cos(a) * 2.4, 0.86, Math.sin(a) * 2.4); } const L = new THREE.PointLight('#ffd8a0', 60, 40, 1.4); L.position.set(0, -1, 0); c.add(L); } }
// ---------- đạo cụ kể chuyện ----------
const GERMS = Array.from({ length: 9 }, (_, i) => { const q = spr(PH, '#ffffff', 0, false, emo('🦠')); q.renderOrder = 6; q.userData.noInk = true; return q; });
const RULER = group(PH, -4.4, 0, -3.5); RULER.rotation.y = -1.1; { const tx = canvasTex(64, 512, (g) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#241726'; for (let k = 0; k <= 14; k++) g.fillRect(0, k * 36, k % 5 ? 22 : 40, 6); }); box(RULER, 0.5, 2.8, 0.14, new THREE.MeshStandardMaterial({ map: tx }), 0, 1.4, 0); [0, 2.8].forEach((y) => box(RULER, 1.3, 0.1, 0.16, paint('#d8262c'), 0, y, 0)); plane(RULER, 1.75, 0.66, new THREE.MeshBasicMaterial({ map: label('1,42 m', 400, 150, { bg: '#241726', color: '#f2c230', font: '900 96px "Segoe UI"' }) }), 0.25, 3.3, 0.12); RULER.visible = false; }
// ---------- nhóm tiền cảnh ----------
const FG = { barrel: group(PH, 0, -50, 0), jk: group(JK, 0, -50, 0), crate: group(XA, 0, -50, 0), reed: group(MI, 0, -50, 0) };
kn(FG.barrel, 'barrel', 0, 0, 0, 1.5); jack(FG.jk, 0, 0, 0, 1.3, 1); kn(FG.crate, 'crate', 0, 0, 0, 1.4); kn(FG.reed, 'plant_bushLarge', 0, 0, 0, 1.6);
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
// ====== tập 13 "Thành phố tự nhấc mình lên": diễn xuất theo câu + bảng cảnh quay (mỗi cảnh <= ~3 s) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const S0 = (s) => Wq(s) - 0.1;
const rmp = (t, a, b) => clamp01((t - a) / Math.max(0.01, b - a));
const ARM = { ...ARMSET, dig: [[90, 140, 80], [60, 290, 160]], cheer: CHEER, up: [[70, -120, -30], [96, -280, -40]], push: [[116, 0, -30], [250, -40, -60]], sip: [[104, 60, 0], [70, -70, -90]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SHOCK = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const HMM = { eyes: 'bored', brows: true, brow: 8, mouth: 'o' }, SAD = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown' }, MAD = { eyes: 'wide', brows: true, brow: -12, mouth: 'frown' };
const F = (b, f) => ({ ...b.face, ...f });
const VAR = (b, i, col, over = {}) => ({ ...b, seed: 1400 + i * 13, outfit: { ...b.outfit, color: col || b.outfit.color }, ...over });
// --- nhân vật theo bối cảnh ---
const ches = makeChar(PH, CHES, {}, 3.4), tw = makeChar(PH, TK[1], {}, 3.4), bun = makeChar(PH, BUN, {}, 3.4), p0 = makeChar(PH, PHO[0], {}, 3.4), p1 = makeChar(PH, PHO[1], {}, 3.2), p2 = makeChar(PH, PHO[2], {}, 2.8), p3 = makeChar(PH, VAR(PHO[0], 3, '#5a7f9a', { hat: null, hair: { style: 'side', color: '#b5622b' } }), {}, 3.4);
const chu = makeChar(LIFT, CHU, {}, 3.4), co = makeChar(LIFT, CO, {}, 3.2), l0 = makeChar(LIFT, VAR(PHO[1], 5, '#c06a4a'), {}, 3.2);
const jw = [TK[0], TK[1], VAR(TK[0], 1, '#4f8a9a'), VAR(TK[1], 2, '#d8a83a'), VAR(TK[0], 3, '#8a5fb0'), VAR(TK[1], 4, '#c0563a')].map((f) => makeChar(JK, f, {}, 3.3));
const kht = makeChar(TRE, KHT, {}, 3.4), th1 = makeChar(TRE, PHO[1], {}, 3.2), th2 = makeChar(TRE, PHO[2], {}, 2.8);
const chesC = makeChar(CA, CHES, {}, 3.4), chesB = makeChar(BI, CHES, {}, 3.4);
const chuX = makeChar(XA, CHU, {}, 3.4), pX = makeChar(XA, PHO[0], {}, 3.4);
const mis = makeChar(MI, MIS, {}, 3.4), m2 = makeChar(MI, PHO[2], {}, 2.8), m3 = makeChar(MI, VAR(PHO[1], 7, '#b8456a'), {}, 3.2);
const tp = makeChar(TO, TP, {}, 3.4), misT = makeChar(TO, MIS, {}, 3.4), aud = [PHO[0], PHO[1], VAR(PHO[0], 8, '#4a6a5a')].map((f) => makeChar(TO, f, {}, 3.3));
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, y: o.y, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, ...(o.face ? { face: o.face } : {}), ...(o.prop !== undefined ? { prop: o.prop } : {}) }, ...(o.walk != null ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const TURN = (t, i = 0) => 0.5 + 0.5 * Math.sin(t * 5.2 + i * 0.9);   // nhịp quay kích
const worker = (c, i, t, x, z, look, face) => { const k = TURN(t, i * 0.2); stand(c, x, z, { look, armL: k > 0.5 ? 'push' : 'hold', armR: 'hold', bow: 0.05 + 0.1 * k, tilt: 0.04 * (k - 0.5), face, prop: kit13({ lever: 'R' }) }); };
const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7));
const HI = 2.62;   // cao độ mặt đường mới

function directAll(t) {
  ST = {}; FLASH = 0; GY = () => 0;
  // 0: dãy phố đang được nhấc, khách bên trong vẫn mua hàng
  if (t < S0(1)) { const l = 0.5 + 1.9 * rmp(t, 0, Wq(0, 18)) + 0.02 * Math.sin(t * 10); ST = { lift: l, dust: 1, shk: 1 };
    stand(p0, -7.0, 5.6, { look: [0, -8], face: WIDE, armL: t > Wq(0, 9) ? 'chin' : 'down' }); stand(p1, 3.8, 6.4, { look: [0, -8], face: WIDE, armL: 'down' }); stand(p2, -2.6, 3.4, { look: [0, -8], face: t > Wq(0, 9) ? WIDE : HAPPY, armL: t > Wq(0, 9) ? 'cheer' : 'down', armR: t > Wq(0, 9) ? 'cheer' : 'down' });
    const a = rmp(t, Wq(0, 21), Wq(0, 24)); stand(co, -1.1, -10.6, { look: t > Wq(0, 24) ? [1, -2] : [-1.9, -13.4], y: 0.3, face: t > Wq(0, 24) ? HAPPY : BRD, armL: a > 0 && a < 1 ? 'up' : 'hip', armR: 'hold', tilt: 0.05 * Math.sin(t * 2.5) });
    stand(chu, 0.95, -11.0, { look: [-1, -9], y: 0.3, face: F(CHU, { mouth: 'smile' }), armL: t > Wq(0, 24) ? 'point' : 'down', armR: 'hip' }); return; }
  // 1: thành phố thấp gần bằng mặt hồ
  if (t < S0(2)) { if (t < Wq(1, 9) - 0.05) { ST = { plume: 0, flow: 0.4 }; return; } ST = { pump: 0 }; stand(p0, -9.4 + (t - Wq(1, 9)) * 1.6, 4.6, { look: [10, 5], face: F(PHO[0], { eyes: 'wide', mouth: 'frown' }), walk: t * 9, bow: 0.08, armL: 'up', armR: 'up' }); return; }
  // 2: xe lún, biển "không có đáy"
  if (t < S0(3)) { ST = { wagon: 1, pump: 0 }; stand(p0, 3.4, 5.0, { look: [0, 4], face: t > Wq(2, 14) ? WIDE : HMM, armL: 'chin' }); stand(p2, -6.8, 5.4, { look: [-3, 5.6], face: t > Wq(2, 14) ? WIDE : HMM, armL: 'down' }); return; }
  // 3–4: người lún bùn tới vai … vẫn đang ngồi trên lưng ngựa
  if (t < S0(5)) { const hy = -1.0 + 1.0 * pop(rmp(t, Wq(4, 6), Wq(4, 6) + 0.5)); ST = { horse: t > Wq(4, 5), hy, pump: 0 };
    stand(bun, -14, 3.2, { look: t < S0(4) ? [-11, -5] : [-13, 13], y: -1.5 + 0.05 * Math.sin(t * 2), face: F(BUN, t > Wq(4, 7) ? { eyes: 'happy', mouth: 'smile' } : {}), armL: t > Wq(3, 9) && t < Wq(4, 2) ? 'up' : 'down' });
    stand(p1, -11.4, -5.6, { look: [-14, 3], y: 0.12, face: t < Wq(3, 9) ? WIDE : t < S0(4) ? HMM : WIDE, armL: t > Wq(3, 9) ? 'point' : 'chin', bow: 0.08 }); return; }
  // 5: dịch tả
  if (t < S0(6)) { ST = { germs: rmp(t, Wq(5, 9), Wq(5, 11)), pump: 0 }; [[p0, -12.6, 2.4], [p1, -10.2, 3.2], [p3, -14.6, 3.4]].forEach(([c, x, z], i) => stand(c, x, z, { look: [x * 0.2 - 10, 12], face: SAD, bow: 0.16 + 0.04 * Math.sin(t * 1.4 + i), armL: 'hold', armR: 'hold' })); return; }
  // 6: cần cống
  if (t < S0(7)) { ST = { pump: 0 }; stand(ches, -17.4, 6.0, { look: [-15, 14], face: F(CHES, { brow: -9 }), armL: t > Wq(6, 2) ? 'point' : 'hip', armR: 'hold', tilt: 0.03 * Math.sin(t * 4) }); stand(p3, -20.4, 4.0, { look: [-17, 6], face: HMM, armL: 'chin' }); return; }
  // 7: chôn cống thì nước không chảy
  if (t < S0(8)) { ST = { pa: 1 }; stand(chesC, 10.2, -2.2, { look: [4, 10], face: t > Wq(7, 9) ? F(CHES, { eyes: 'closed', brow: 8, mouth: 'frown' }) : F(CHES, {}), armL: t > Wq(7, 9) ? 'chin' : 'point', armR: 'hold', tilt: t > Wq(7, 9) ? 0.05 * Math.sin(t * 9) : 0 }); return; }
  // 8: đặt cống ở đâu?
  if (t < S0(9)) { ST = { pump: 0 }; stand(tw, -14.6, 7.4, { look: [-13 + 3 * Math.sin(t * 3), 14], face: t > Wq(8, 1) ? SHOCK : HMM, armL: 'hold', armR: 'hold', prop: kit13({ pipe: 'L' }) }); return; }
  // 9: đặt luôn trên mặt đường
  if (t < S0(10)) { const u = rmp(t, Wq(9, 5), Wq(9, 5) + 0.35); ST = { pipe: t > Wq(9, 5) - 0.02, pipeY: 9 * (1 - u * u), pump: 0 }; stand(ches, -20.4, 7.0, { look: [-12, 4.5], face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: t > Wq(9, 4) ? 'point' : 'down', armR: 'hold' }); stand(tw, -15.4, 8.6, { look: [-12, 4], face: u > 0.9 ? SHOCK : HMM, armL: u > 0.9 ? 'cheer' : 'hold', armR: u > 0.9 ? 'cheer' : 'hold', prop: null }); return; }
  // 10: lấp đất, đường mới dâng lên
  if (t < S0(11)) { const r = smooth(rmp(t, S0(10) + 0.2, Wq(10, 9))); ST = { pipe: 1, road: Math.max(0.002, r), pump: 0 }; const y = Math.max(0, HI - 2.9 * (1 - r)); stand(ches, -5.6, 8.4, { look: [-2, 16], y, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(tw, -2.6, 9.2, { look: [-5, 9], y, face: WIDE, armL: 'cheer', armR: 'cheer', prop: null }); return; }
  // 11: cửa nhà tụt dưới mặt đường
  if (t < S0(12)) { const u = rmp(t, S0(11), Wq(11, 5)), z = -8.4 + 4.6 * u; ST = { road: 1, pump: 0 }; stand(chu, 0.7, u < 1 ? z : -3.9 - 0.5 * rmp(t, Wq(11, 5), Wq(11, 5) + 0.2), { look: [0.7, 2], y: 0.12, face: u < 1 ? F(CHU, { mouth: 'smile' }) : F(CHU, SHOCK), walk: u < 1 ? t * 11 : null, armL: u < 1 ? 'down' : 'chin', tilt: u < 1 ? 0 : 0.08 }); stand(p2, 7.4, -0.7, { look: [0.7, -5], y: HI, face: u < 1 ? HAPPY : LAUGH, armL: u < 1 ? 'down' : 'point' }); return; }
  // 12: nâng luôn cả nhà
  if (t < S0(13)) { ST = { road: 1, pump: 0 }; stand(ches, 0.6, 5.2, { look: [1.4, 14], y: HI, face: F(CHES, { eyes: 'wide', browUp: 6, mouth: 'smile' }), armL: t > Wq(12, 2) ? 'up' : 'hip', armR: t > Wq(12, 2) ? 'up' : 'hold', prop: t > Wq(12, 2) ? null : undefined }); stand(p3, -2.2, 3.4, { look: [0.6, 5], y: HI, face: t > Wq(12, 2) ? SHOCK : HMM, armL: 'chin' }); stand(p1, 3.4, 3.0, { look: [0.6, 5], y: HI, face: t > Wq(12, 2) ? SHOCK : HMM }); return; }
  // 13–14: rừng kích vít
  if (t < S0(15)) { const step = Math.floor((t - S0(14)) / 0.62), jl = t < S0(14) ? 0 : 0.09 * (step + smooth(clamp01(((t - S0(14)) % 0.62) / 0.3))); ST = { jl: Math.max(0, jl), spin: t < S0(14) ? 0 : t * 2.2, dust: t < S0(14) ? 0.3 : 0.9 };
    jw.forEach((c, i) => { const [x, z] = [[0.9, 1.4], [-3.9, 0.6], [5.2, 0.4], [-7.8, 1.2], [2.6, -3.6], [-1.4, -4.0]][i]; if (t < S0(14)) stand(c, x, z, { look: [x - 1.5, z - 3], face: F(i % 2 ? TK[1] : TK[0], {}), armL: 'hold', armR: 'hold', bow: 0.06 + 0.06 * Math.sin(t * 3 + i), prop: kit13({ lever: 'R' }) }); else worker(c, i, t, x, z, [x + 2.0, z + 1.0], F(i % 2 ? TK[1] : TK[0], { sweat: true, mouth: 'frown' })); }); return; }
  // 15: ba mươi nghìn tấn cao thêm gần mét rưỡi
  if (t < S0(16)) { const l = 2.8 * rmp(t, S0(15), Wq(15, 13)); ST = { road: 1, lift: l, dust: l < 2.79 ? 1 : 0, shk: l < 2.79 ? 1 : 0, pump: 0, ruler: rmp(t, Wq(15, 10), Wq(15, 14)), rulerY: 0.1 };
    stand(ches, -11.0, 4.0, { look: [-4, -6], y: HI, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(p0, -2.2, 4.2, { look: [0, -8], y: HI, face: WIDE, armL: 'chin' }); stand(p2, -4.8, 3.0, { look: [0, -8], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer' }); stand(co, -1.1, -10.6, { look: [1, -2], y: 0.3, face: HAPPY, armL: 'hip', armR: 'hold' }); stand(chu, 0.95, -11.0, { look: [-1, -2], y: 0.3 }); return; }
  // 16: khách sạn Tremont, bậc thềm mỗi ngày một dốc
  if (t < S0(17)) { const tl = t < Wq(16, 4) ? 0.4 : [0.3, 1.0, 1.75, 2.5].reduce((a, v, i) => (t >= [0, Wq(16, 11), Wq(16, 13), Wq(16, 15)][i] ? v : a), 0.3); const base = [0.3, 1.0, 1.75, 2.5].indexOf(tl); ST = { tl: t < Wq(16, 4) ? 0.4 + 0.1 * Math.sin(t) : tl };
    stand(kht, 0.8 + (base > 0 ? base * 0.12 : 0), 6.7, { look: base > 0 ? [-0.2, -4] : [-2, 1], face: base >= 2 ? F(KHT, { eyes: 'wide', browUp: 10, mouth: 'o' }) : base === 1 ? F(KHT, { brow: 9 }) : F(KHT, {}), armL: base >= 2 ? 'chin' : 'down', armR: 'down', tilt: base >= 3 ? -0.07 : 0 });
    if (t < Wq(16, 4) - 0.06) stand(th1, -4.6 + (t - S0(16)) * 0.5, 8.6, { look: [10, 8], face: HAPPY, walk: t * 8 }); return; }
  // 17–18: viên bi trên máng
  if (t < S0(19)) { const up = smooth(rmp(t, Wq(18, 5), Wq(18, 7) + 0.1)), roll = rmp(t, Wq(18, 7), Wq(18, 8) + 0.75); ST = { ba: 0.2 * up, bx: -5.0 + 5.15 * roll * roll + (t < Wq(18, 5) ? 0.12 * Math.sin(t * 5) * Math.exp(-((t - Wq(17, 8)) % 1.4)) : 0) };
    stand(chesB, t > Wq(18, 4) ? -1.4 : 0.4, -3.2, { look: t > Wq(18, 7) ? [2, 3] : [-2, 3], y: 1.4, face: roll >= 1 ? F(CHES, { eyes: 'happy', mouth: 'smile' }) : t > Wq(17, 10) && t < S0(18) ? F(CHES, { brow: 8 }) : F(CHES, {}), armL: up > 0 && up < 1 ? 'up' : t < Wq(17, 10) ? 'point' : 'chin', armR: 'hold' }); return; }
  // 19: cống đổ ra sông
  if (t < S0(20)) { ST = {}; stand(pX, -3.2, 4, { look: [0, -14] }); return; }
  // 20: sông chảy ra hồ – nước uống
  if (t < S0(21)) { if (t < Wq(20, 11) - 0.05) { ST = { plume: rmp(t, Wq(20, 3), Wq(20, 9)), lbl: rmp(t, Wq(20, 5), Wq(20, 7)), flow: 1.4 }; return; } ST = {}; const k = t > Wq(20, 13); stand(chuX, 0.9, 4.6, { look: [0.4, 12], face: k ? F(CHU, SHOCK) : F(CHU, { eyes: 'happy', mouth: 'smile' }), armL: k ? 'chin' : 'down', armR: k ? 'hold' : 'sip', prop: kit13({ glass: 'R' }), tilt: k ? 0.05 * Math.sin(t * 16) : 0 }); stand(pX, -2.6, 3.0, { look: [1, 4], face: k ? WIDE : BRD }); return; }
  // 21: đào kênh, bắt sông chảy ngược
  if (t < S0(22)) { const tr = Wq(21, 10), v0 = 0.07, v1 = -0.2; const fp = t < tr ? v0 * (t - S0(21)) : v0 * (tr - S0(21)) + (() => { const u = t - tr, k = Math.min(u, 0.5); return v0 * k + (v1 - v0) * k * k + Math.max(0, u - 0.5) * v1; })(); ST = { canal: smooth(rmp(t, Wq(21, 2), Wq(21, 7))), plume: 1 - rmp(t, tr, tr + 0.8), fp }; return; }
  // 22: nước thải trôi về Missouri, Missouri kiện
  if (t < S0(23)) { if (t < Wq(22, 8) - 0.05) { ST = { canal: 1, plume: 0, flow: -2.2, lbm: rmp(t, Wq(22, 5), Wq(22, 6)) }; return; }
    if (t < Wq(22, 16) - 0.05) { ST = { slick: 1 }; const k = t > Wq(22, 12); stand(mis, 0.4, 2.4, { look: k && t > Wq(22, 13) ? [1.6, 12] : [-2, -10], face: k ? MAD : F(MIS, {}), armL: t > Wq(22, 14) ? 'up' : k ? 'point' : 'down', armR: 'hold', prop: t > Wq(22, 13) ? undefined : null, tilt: t > Wq(22, 14) ? 0.04 * Math.sin(t * 13) : 0 }); stand(m2, -2.6, 0.8, { look: [-3, -10], face: k ? SHOCK : WIDE, armL: 'down' }); stand(m3, 2.6, 0.0, { look: [0, -10], face: WIDE, armL: 'chin' }); return; }
    ST = {}; stand(tp, 0, -9.6, { look: [2, 2], y: 3.2, face: F(TP, {}), armR: 'hold' }); stand(misT, 0.6, 3.2, { look: [0, -9], face: MAD, armL: 'point', armR: 'hold' }); aud.forEach((c, i) => stand(c, [-8, -10.4, 8.4][i], [9.6, 9.6, 9.6][i], { look: [0, -9], face: BRD })); return; }
  // 23: toà bác đơn
  if (t < S0(24)) { ST = { jet: 1 }; const bang = t > Wq(23, 1) - 0.12 && t < Wq(23, 1) + 0.1, k = t > Wq(23, 12); stand(tp, 0, -9.6, { look: t > Wq(23, 7) ? [6, 0] : [1.4, 2], y: 3.2, face: F(TP, t > Wq(23, 7) ? { eyes: 'wide', browUp: 4 } : { brow: -9 }), armL: t > Wq(23, 6) ? 'point' : 'down', armR: bang ? 'up' : 'hold', bow: t > Wq(23, 1) && t < Wq(23, 2) ? 0.08 : 0 }); stand(misT, 3.9, 3.6, { look: k ? [8, 2] : [0, -9], face: k ? SHOCK : t > Wq(23, 2) ? F(MIS, { eyes: 'wide', mouth: 'o' }) : MAD, armL: k ? 'chin' : 'down', armR: 'hold' }); aud.forEach((c, i) => stand(c, [-8, -10.4, 8.4][i], 9.6, { look: [4, 0], face: k ? LAUGH : BRD })); return; }
  // 24: nâng cả thành phố, đảo cả dòng sông
  if (t < S0(25)) { if (t < Wq(24, 6) - 0.05) { ST = { road: 1, lift: 2.8, pump: 0 }; stand(ches, -1.2, 5.2, { look: [-0.4, 16], y: HI, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(tw, 1.8, 4.6, { look: [2, 16], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer', prop: null }); stand(p0, -4.4, 4.0, { look: [-3, 16], y: HI, face: HAPPY, armL: 'up' }); stand(p2, 4.4, 4.2, { look: [4, 16], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer' }); stand(co, -1.1, -10.6, { look: [0, 0], y: 0.3, face: HAPPY, armL: 'up', armR: 'hold' }); return; } ST = { canal: 1, plume: 0, flow: -2.4 }; return; }
  // 25: nước thải vẫn phải trôi về nhà ai đó
  ST = { slick: 1 }; const k = t > Wq(25, 8); stand(mis, 0.4, 2.4, { look: k ? [0.9, 14] : [-2, -10], face: k ? F(MIS, { eyes: 'bored', brow: 6, mouth: 'dash' }) : WIDE, armL: 'down', armR: 'hold', prop: kit13({ glass: 'R', water: '#8a7a40' }) }); stand(m2, -2.6, 1.2, { look: k ? [0, 14] : [-3, -10], face: k ? BRD : WIDE }); stand(m3, 2.8, 0.6, { look: k ? [1, 14] : [0, -10], face: k ? BRD : WIDE, armL: 'chin' });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0c, l0c, p1c, l1c, f0, f1, o = {}) => { const fd = dist3(p0c, l0c), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 11 : fd < 9.8 && f0 <= 46 ? 7 : 0), ap = o.ap ?? (dof ? 0 : 0.003); SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0c, l0c], [p1c || p0c, l1c || l0c]], kap: [ap, ap], kfd: [fd, dist3(p1c || p0c, l1c || l0c)], shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// 0
cut(0, 'pho', 'pho', [-9, 2.6, 23], [0.2, 6.4, -8], [-7.4, 2.8, 20.5], [0.2, 6.6, -8], 52, 50, { shake: 0.004 });
cut(Wq(0, 12) - 0.05, 'pho', 'pho', [-13, 1.5, 4.6], [0, 1.9, -5], [-10.4, 1.5, 3.8], [1, 2.1, -5], 44, 42, { shake: 0.004, dof: 0 });
cut(Wq(0, 20) - 0.05, 'pho', 'pho', [-0.4, 5.3, 0.6], [-0.2, 4.7, -11], [-0.3, 5.3, -1.4], [-0.2, 4.8, -11], 34, 32, { dof: 0, shake: 0.003 });
// 1
cut(S0(1), 'song', 'song', [128, 9, 34], [40, 4, -4], [104, 10, 26], [36, 4, 0], 46, 46, { ap: 0 });
cut(Wq(1, 9) - 0.05, 'bun', 'pho', [-15.6, 1.7, 11], [-7, 1.9, 1], [-14.4, 1.7, 10.4], [-6, 2.0, 1], 46, 44, { dof: 0 });
// 2
cut(S0(2), 'bun', 'pho', [-15, 7.5, 21], [0, 1.4, 1], [-12.4, 6.4, 19], [0, 1.6, 1], 50, 48);
cut(Wq(2, 5) - 0.05, 'bun', 'pho', [8.4, 3.0, 14.4], [0.2, 1.5, 3], [7.0, 2.8, 13.6], [0, 1.5, 3], 46, 44, { dof: 0 });
cut(Wq(2, 12) - 0.05, 'bun', 'pho', [-5.2, 3.4, 17.8], [-3.3, 2.9, 5.6], [-4.9, 3.4, 16.2], [-3.3, 3.0, 5.6], 42, 42, { shake: 0.0005, dof: 5 });
// 3
cut(S0(3), 'bun', 'pho', [-9.6, 3.8, 14.2], [-13.4, 1.5, 2.6], [-10.2, 3.6, 13.0], [-13.5, 1.5, 2.6], 42, 40);
cut(Wq(3, 10) - 0.05, 'bun', 'pho', [-14.9, 2.4, 5.2], [-11.4, 2.5, -5.6], [-14.7, 2.4, 4.6], [-11.4, 2.6, -5.6], 42, 40, { dof: 0 });
// 4
cut(S0(4), 'bun', 'pho', [-13.5, 2.5, 12.0], [-14.0, 1.35, 4.0], [-13.6, 2.4, 10.6], [-14.0, 1.35, 4.0], 38, 37);
// 5
cut(S0(5), 'bun', 'pho', [-6.5, 4.6, 13.0], [-12.2, 2.6, 2.4], [-7.4, 4.2, 11.8], [-12.3, 2.5, 2.6], 46, 44);
cut(Wq(5, 11) - 0.05, 'bun', 'pho', [-13.4, 1.6, 12.4], [-12.0, 2.3, 3], [-13.2, 1.9, 11.0], [-12.0, 2.4, 3], 46, 44, { dof: 0 });
// 6
cut(S0(6), 'pho', 'pho', [-15.6, 3.6, 13.0], [-17.6, 2.9, 5.0], [-15.9, 3.5, 12.0], [-17.6, 2.95, 5.0], 40, 38);
// 7
cut(S0(7), 'cat', 'cat', [5.4, 4.5, 44], [5.8, 1.6, 0], [6.2, 2.5, 35], [6.2, -0.4, 0], 58, 54, { ap: 0 });
// 8
cut(S0(8), 'pho', 'pho', [-13.4, 3.4, 14.0], [-14.6, 2.75, 7.0], [-13.6, 3.3, 13.0], [-14.6, 2.8, 7.0], 40, 38);
// 9
cut(S0(9), 'pho', 'pho', [-27, 4.6, 16.4], [-15.6, 2.9, 3], [-25.8, 4.4, 15.2], [-15.6, 2.7, 3], 48, 46, { shake: 0.004 });
// 10
cut(S0(10), 'pho', 'pho', [-15, 7.0, 25], [-1, 3.0, 1], [-13, 7.4, 23], [-1, 3.6, 1], 50, 48, { shake: 0.003 });
// 11
cut(S0(11), 'pho', 'pho', [-7.0, 4.4, -5.4], [1.6, 2.6, -4.6], [-6.2, 4.2, -5.3], [1.4, 2.5, -4.6], 48, 46, { dof: 0 });
// 12
cut(S0(12), 'pho', 'pho', [1.6, 5.4, 13.6], [0.5, 5.7, 3], [1.4, 5.3, 12.4], [0.5, 5.8, 3], 44, 42, { dof: 5 });
// 13
cut(S0(13), 'jk', 'jk', [-9.6, 2.2, 9.6], [-2, 3.0, -8], [-3.4, 2.1, 8.8], [2.6, 3.0, -8], 54, 54);
// 14
cut(S0(14), 'jk', 'jk', [3.0, 2.9, 9.2], [0.9, 2.6, 0.6], [2.6, 2.9, 8.4], [0.9, 2.6, 0.6], 42, 40, { shake: 0.004 });
cut(Wq(14, 5) - 0.05, 'jk', 'jk', [-1.2, 3.2, 4.2], [0, 3.0, -2], [-0.9, 3.3, 3.6], [0, 3.1, -2], 42, 40, { dof: 5, shake: 0.004 });
// 15
cut(S0(15), 'pho', 'pho', [-13, 5.0, 24], [-0.6, 8.0, -8], [-11.4, 5.2, 21.6], [-0.4, 8.6, -8], 52, 52, { shake: 0.005 });
cut(Wq(15, 9) - 0.05, 'pho', 'pho', [-11.6, 1.7, -2.6], [-3.4, 1.9, -4.1], [-10.4, 1.7, -2.7], [-3.2, 1.9, -4.1], 48, 46, { dof: 0, shake: 0.005 });
// 16
cut(S0(16), 'pho', 'tre', [-7, 2.6, 24], [0.4, 12, -4], [-6, 3.2, 21], [0.4, 8, -4], 56, 54);
cut(Wq(16, 4) - 0.05, 'pho', 'tre', [-8.6, 3.0, 14.4], [0.6, 2.9, 4.6], [-8.0, 3.0, 13.6], [0.6, 3.1, 4.4], 44, 43, { dof: 0 });
// 17
cut(S0(17), 'bi', 'bi', [-1.4, 7.0, 13.2], [0, 3.8, 0], [-1.2, 6.6, 12.2], [-0.2, 3.7, 0], 48, 46, { dof: 0 });
cut(Wq(17, 8) - 0.05, 'bi', 'bi', [-3.4, 4.9, 6.6], [-1.6, 3.0, 0.2], [-3.1, 4.7, 6.0], [-1.6, 3.0, 0.2], 44, 42, { dof: 6 });
// 18
cut(S0(18), 'bi', 'bi', [1.4, 6.4, 13.0], [0, 3.6, 0], [1.6, 6.0, 12.0], [0.4, 3.5, 0], 48, 46, { dof: 0 });
// 19
cut(S0(19), 'xa', 'xa', [3.4, 1.6, -2.4], [0, -0.4, -17], [2.4, 0.9, -5.4], [0, -0.7, -17], 48, 46);
// 20
cut(S0(20), 'song', 'song', [62, 46, 62], [72, 0, -2], [78, 38, 48], [87, 1, -2], 52, 50, { ap: 0 });
cut(Wq(20, 11) - 0.05, 'xa', 'xa', [0.2, 3.5, 11.4], [0.7, 2.8, 4.0], [0.3, 3.4, 10.4], [0.75, 2.85, 4.0], 40, 38);
// 21
cut(S0(21), 'song', 'song', [14, 46, 80], [-30, 0, 18], [4, 42, 72], [-38, 0, 18], 52, 50, { ap: 0 });
cut(Wq(21, 7) - 0.05, 'song', 'song', [0, 27, 36], [-2, 0, 9], [-6, 24, 34], [-8, 0, 12], 46, 44, { ap: 0 });
// 22
cut(S0(22), 'song', 'song', [-60, 22, 46], [-86, 0, 12], [-92, 21, 44], [-118, 2, 8], 50, 50, { ap: 0 });
cut(Wq(22, 8) - 0.05, 'mis', 'mis', [3.4, 6.4, 17.6], [0.4, 3.8, -8], [2.8, 5.8, 15.8], [0.2, 3.6, -8], 52, 50);
cut(Wq(22, 13) - 0.05, 'mis', 'mis', [1.8, 3.6, 9.8], [0.4, 2.9, 2.0], [1.6, 3.6, 9.0], [0.4, 2.9, 2.0], 40, 38, { shake: 0.003 });
cut(Wq(22, 16) - 0.05, 'toa', 'toa', [-2.2, 5.8, 13.8], [1.5, 5.0, -8], [-1.8, 5.6, 12.2], [1.4, 4.9, -8], 52, 50);
// 23
cut(S0(23), 'toa', 'toa', [1.3, 6.5, -1.0], [0, 5.9, -9.4], [1.0, 6.4, -1.8], [0, 5.9, -9.4], 40, 38, { shake: 0.003, dof: 0 });
cut(Wq(23, 7) - 0.05, 'toa', 'toa', [1.8, 4.4, 13.0], [5.9, 2.9, -1], [2.2, 4.3, 12.0], [6.0, 2.9, -1], 48, 47, { dof: 0 });
// 24
cut(S0(24), 'pho', 'pho', [-1.8, 5.6, 17.5], [0, 7.6, -8], [-1.6, 6.8, 21], [0, 8.4, -8], 48, 50);
cut(Wq(24, 6) - 0.05, 'song', 'song', [26, 34, 50], [6, 0, 7], [14, 30, 46], [-6, 0, 12], 50, 48, { ap: 0 });
// 25
cut(S0(25), 'mis', 'mis', [-1.6, 4.4, 10.4], [0.2, 2.2, -5], [-1.0, 3.8, 10.8], [0.3, 2.6, 0], 46, 44, { dof: 0 });
cut(Wq(25, 8) - 0.05, 'mis', 'mis', [1.2, 3.5, 9.6], [0.4, 2.8, 2.2], [2.4, 8.2, 22], [1.0, 3.0, -4], 40, 50, { dof: 0, ease: 'io' });
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH; SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));

let WORDS = ((W0) => { // chữ phụ đề: giọng đọc theo phiên âm, màn hình hiện tên thật và năm bằng số
  const NAME = { 'si-ca-gô': 'Chicago', 'chét-sbrâu': 'Chesbrough', 'tre-mon': 'Tremont', 'mít-xu-ri': 'Missouri' }, YEARS = [['một nghìn tám trăm sáu mươi', '1860'], ['một nghìn tám trăm năm mươi tư', '1854'], ['một nghìn chín trăm', '1900']];
  const cl = (s) => s.toLowerCase().replace(/[.,:!?]+$/, ''), out = [];
  for (let i = 0; i < W0.length; i++) { let hit = null; if (cl(W0[i].w) === 'một') for (const [p, y] of YEARS) { const n = p.split(' ').length; if (W0.slice(i, i + n).map((x) => cl(x.w)).join(' ') === p) { hit = [n, y]; break; } }
    if (hit) { out.push({ ...W0[i], w: hit[1], end: W0[i + hit[0] - 1].end }); i += hit[0] - 1; continue; }
    out.push(NAME[cl(W0[i].w)] ? { ...W0[i], w: NAME[cl(W0[i].w)] } : W0[i]); }
  return out; })(TL.words);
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
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.25 }, con: { value: 1.06 }, vig: { value: 0.3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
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
  sun.color.set(M.sun[0]); sun.intensity = M.sun[1] + fl * 5; { const c = (globalThis.SUNC && SUNC[sh.set]) || [0, 0, 0]; sun.position.copy(sdir).multiplyScalar(110).add(new THREE.Vector3(...c)); sun.target.position.set(...c); }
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
  { const sd = sun.position.clone().sub(sun.target.position); sd.y = 0; sd.normalize(); KEYU.value.set(Math.max(-1, Math.min(1, sd.dot(camR) * 2.6)), sun.intensity > 1.2 ? 0.18 : 0.1); setStyle({ lightX: KEYU.value.x, celK: Math.min(1.3, 0.35 + sun.intensity / 3.2) }); }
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
    c.m.material.color.copy(tint).multiplyScalar(M.cardK ?? 0.5); c.m.material.emissive.copy(tint);
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const hp = c.hop ? Math.abs(Math.sin(t * c.hopF + c.phase)) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt) - (c.hop ? (1 - hp) * c.hop * 0.25 : 0);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);
    c.blobM.position.set(c.x, c.y + 0.02, c.z + 0.05); c.blobM.scale.set(c.Hc * 0.3 * (1 - hp * c.hop * 0.4), c.Hc * 0.13, 1);
    c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- tập 13 ---
  { const U = ST; WN.offset.set(t * 0.03, t * 0.021);
    if (sh.set === 'pho') { const l = U.lift ?? 0; LIFT.position.y = l + (U.shk || 0) * 0.03 * Math.sin(t * 47); JACKS.forEach((j) => { if (j.userData.tre) return; j.visible = l > 0.02; j.userData.set(Math.max(0, (l + 0.2) / 0.9)); });
      ROADHI.visible = (U.road ?? 0) > 0.001; ROADHI.position.y = -2.9 * (1 - (U.road ?? 0)); PIPEG.visible = !!U.pipe && (U.road ?? 0) < 0.98; MUDG.visible = (U.road ?? 0) < 0.5; WAGG.visible = !!U.wagon; HORSE.visible = !!U.horse; HORSE.position.y = U.hy ?? 0; HORSE.userData.ears.forEach((e, i) => { e.rotation.x = 0.16 * Math.sin(t * 9 + i * 2) * Math.max(0, Math.sin(t * 2.3)); }); PIPEG.position.y = U.pipeY ?? 0; RULER.visible = !!U.ruler; if (U.ruler) { RULER.position.y = U.rulerY ?? 0; RULER.scale.y = Math.max(0.02, U.ruler); } GERMS.forEach((g, i) => { if (!U.germs) { g.material.opacity = 0; return; } const u = ((t * 0.35 + i / 9) % 1); g.position.set(-12 + Math.sin(i * 2.3 + t * 0.6) * 2.2, 0.4 + u * 3.6, 6.4 + Math.cos(i * 1.7) * 1.2); g.scale.setScalar(0.5 + 0.2 * Math.sin(t * 3 + i)); g.material.opacity = Math.min(1, U.germs * 3) * Math.sin(u * Math.PI); }); PUMP.position.y = U.pumpY ?? 0; PUMP.visible = U.pump !== 0; }
    if (sh.set === 'jk') { const l = U.jl ?? 0; JKU.position.y = l; JKJ.forEach((j, i) => { j.userData.set(Math.max(0, (4.2 + l - 1.2 - 0.34) / 1.15 - 1.55)); j.userData.top.rotation.y = (U.spin ?? 0) * (1 + (i % 3) * 0.08); }); }
    if (sh.set === 'tre') { const l = U.tl ?? 0; TREL.position.y = l; JACKS.forEach((j) => { if (j.userData.tre) j.userData.set(Math.max(0, l + 0.2)); }); TSTEP.children.forEach((b) => { if (b.userData.k === undefined) return; const h = (0.5 + l) * (b.userData.k + 1) / 7; b.scale.y = h; b.position.y = h / 2; }); }
    if (sh.set === 'cat') { CATF.town.position.y = U.ct ?? 0; CATF.fill.visible = (U.cf ?? 0) > 0.01; CATF.fill.scale.y = Math.max(0.01, U.cf ?? 0); CATF.pipeA.visible = !!U.pa; CATF.pipeB.visible = !!U.pb; CATF.flow.forEach(([s, L, k]) => { const u = (k + t * 0.22) % 1; s.position.x = -L / 2 + u * L; }); if (CATF.still) CATF.still.scale.y = 1 + 0.03 * Math.sin(t * 2); CASHIP.position.y = -0.9 + 0.1 * Math.sin(t * 1.4); CASHIP.rotation.z = 0.04 * Math.sin(t * 1.1); }
    if (sh.set === 'bi') { const a = U.ba ?? 0; BIT.ch.rotation.z = -a; BIT.block.visible = a > 0.04; const x = U.bx ?? -5.0; BIT.ball.position.x = x; BIT.ball.rotation.z = -x * 2.4; }
    if (sh.set === 'song') { const d = U.flow ?? 1; const acc = U.fp ?? t * 0.06 * d; SGX.flow.forEach(([s, k, o]) => { const u = ((k - acc) % 1 + 1) % 1, p = SGX.curve.getPoint(u), tg = SGX.curve.getTangent(u); s.position.set(p.x - tg.z * o * 0.6, 0.22, p.z + tg.x * o * 0.6); s.rotation.y = Math.atan2(-tg.z, tg.x); }); RIVT.offset.y = acc * 4; LAKET.offset.set(t * 0.004, t * 0.01);
      SGX.cflow.forEach(([q, k, o, big]) => { const u = ((k + t * 0.05) % 1 + 1) % 1, p = SGX.ccurve.getPoint(u), tg = SGX.ccurve.getTangent(u); q.visible = u < (U.canal ?? 0); q.position.set(p.x - tg.z * o * 0.6, big ? 0.2 : 0.26, p.z + tg.x * o * 0.6); if (big) q.rotation.set(-Math.PI / 2, 0, 0); else q.rotation.y = Math.atan2(-tg.z, tg.x); }); SGX.lbm.material.opacity = U.lbm ?? 0; SGX.lbm.visible = (U.lbm ?? 0) > 0.01;
      const cn = U.canal ?? 0; SGX.canal.visible = SGX.canalB.visible = cn > 0.01; const n = Math.floor(SGX.cn * cn) * 6; SGX.canal.geometry.setDrawRange(0, n); SGX.canalB.geometry.setDrawRange(0, n); const pl = U.plume ?? 1; SGX.plume.forEach(([s, k]) => { s.visible = k < pl; s.material.opacity = 0.75 * clamp01((pl - k) * 5); }); SGX.lbl.material.opacity = U.lbl ?? 0;
      SGX.smk.forEach((s) => { const [x, y, z, ph] = s.userData.b, u = ((t * 0.12 + ph) % 1 + 1) % 1; s.position.set(x + u * 5, y + u * 7, z - u * 2); s.scale.setScalar(1.6 + u * 4); s.material.opacity = 0.5 * Math.sin(u * Math.PI); }); }
    if (sh.set === 'xa' || sh.set === 'mis') { const L = sh.set === 'xa' ? XAF : MIF; (sh.set === 'xa' ? XAT : MIT).offset.set(t * 0.02 * (U.dir ?? 1), t * 0.012); L.forEach((s) => { if (s.userData.slick) { const [x, z] = s.userData.b; s.position.x = -45 + ((x + t * 2.4) % 90); s.position.z = z; s.material.opacity = 0.8 * (U.slick ?? 1); return; } const [x, y, z, ph] = s.userData.b, big = s.userData.big, u = ((t * (big ? 0.2 : 0.8) + ph) % 1 + 1) % 1; s.position.set(x + u * (big ? 5 : 0.4), y + u * (big ? 8 : 1.0), z); s.scale.setScalar((big ? 3 : 0.8) + u * (big ? 5 : 1.4)); s.material.opacity = (big ? 0.55 : 0.8) * Math.sin(u * Math.PI); });
      if (sh.set === 'xa') { JETT.offset.x = -t * 1.6; const A = XAG.attributes.position.array; for (let k = 0; k < A.length; k += 3) A[k + 2] = 0.14 * Math.sin(XA0[k] * 0.35 + t * 1.6) + 0.09 * Math.sin(XA0[k + 1] * 0.5 - t * 1.1 + XA0[k] * 0.1); XAG.attributes.position.needsUpdate = true; XAG.computeVertexNormals(); XABOAT.position.y = -3.4 + 0.12 * Math.sin(t * 1.3); XABOAT.rotation.z = 0.02 * Math.sin(t * 1.1); } else { MIPW.rotation.z = -t * 1.6; MIBOAT.position.x = -16 + (t % 60) * 0.25; } }
    if (sh.set === 'toa') { TOP.jet.scale.set(1 + 0.06 * Math.sin(t * 11), 1, 1 + 0.08 * Math.sin(t * 9)); TOP.pipe.visible = U.pipe !== 0; TOP.jet.visible = (U.jet ?? 1) > 0; }
    PUFFS.forEach((q, i) => { const [x, y, z, s] = q.userData.base, k = U.dust ?? 0, u = ((t * 0.7 + i * 0.37) % 1 + 1) % 1; q.position.set(x + Math.sin(i * 3 + t) * 0.3, y - u * 1.2, z + 0.3); q.scale.setScalar(s * (0.5 + u)); q.material.opacity = k * 0.65 * Math.sin(u * Math.PI); }); }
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
  scene.traverse((o) => { if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial || o.material.isMeshPhysicalMaterial) return; const m = o.material; if (!done.has(m)) done.set(m, new THREE.MeshToonMaterial({ color: m.color, map: m.map, normalMap: m.normalMap, normalScale: m.normalMap ? new THREE.Vector2(0.9, 0.9) : undefined, gradientMap: gm, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors })); o.material = done.get(m); }); }

window.__dbg = { scene, camera, THREE };
