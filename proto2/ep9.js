// Tập 8 "Ngủ gật cầm bi". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep9_update.js.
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
import { BAN, SEP, CHU, MOI, DN, kit9, BORED, HAPPY9 } from './ep9_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep9/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { pho: new THREE.Group(), vp: new THREE.Group(), phong: new THREE.Group() };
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
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), cardShade(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.58 }))); m.receiveShadow = true;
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
// ====== tập 9 "Căn phòng đuổi việc": phố Tokyo sáng + văn phòng mở + phòng đuổi việc ======  (FILE SINH bởi asm_ep9_set.py: sửa ep9_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// ánh sáng theo số đo kênh mẫu: nắng ấm xiên, vùng tối xanh tím (ánh sáng môi trường màu oải hương), không đen
MOOD.pho = { ...MOOD.day, sky: 'day', sun: ['#fff1d8', 3.4, [10, -9]], hemi: 0.45, hemiC: '#9fb0ff', hemiG: '#6a5a8a', fog: 0.004, env: 0.6, tint: '#ffffff', lamp: 0, rain: 0, glare: 0 }; SUN_EL.pho = 0.75;
MOOD.vp = { ...MOOD.pho, sun: ['#fff4e2', 2.8, [9, -8]], hemi: 0.6, hemiC: '#b4b0ff', hemiG: '#7a6a8a', fog: 0, env: 0.5 }; SUN_EL.vp = 0.95;
MOOD.phong = { ...MOOD.vp, sun: ['#f6f1ff', 2.6, [8, -8]], hemi: 0.55, hemiC: '#a3b4e8', hemiG: '#6a6a80', tint: '#f4f6ff' }; SUN_EL.phong = 0.9;
MOOD.phong2 = { ...MOOD.phong, sun: ['#d9e2ff', 1.2, [-8, 14]], hemi: 0.7, hemiC: '#8f9cd8', tint: '#dfe6ff' }; SUN_EL.phong2 = 0.9;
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
// TẬP 9 — phần chung (lấy từ tập 8)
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

// ------------------------------ PHỐ TOKYO BUỔI SÁNG ------------------------------
const PH = SETS.pho;
{ // đường nhựa + vạch qua đường, vỉa hè lát tấm
  const road = flatTex(1024, 1024, '#5d6273', (g, w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R9() < 0.5 ? '255,255,255' : '30,30,60'},.05)`; g.fillRect(R9() * w, R9() * h, 60 + R9() * 140, 30 + R9() * 70); } seam(g, 0, 40, w, 40, '#e8c64a', 10); }, [1, 1]);
  box(PH, 40, 0.2, 10, pm(road, { roughness: 0.9 }), 0, -0.1, 8);
  const walk = flatTex(512, 512, '#c9c2b4', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ['#cbc4b6', '#c3bcae', '#d0c9bb'][(r * 3 + c) % 3]; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#9d9586', 4); seam(g, 0, i * 128, w, i * 128, '#9d9586', 4); } }, [16, 3]);
  box(PH, 40, 0.3, 6, pm(walk, { roughness: 0.95 }), 0, 0.05, 0); box(PH, 40, 0.32, 0.25, paint('#b8b1a3'), 0, 0.06, 3.0);
}
// dãy nhà phía sau: mỗi nhà một màu, cửa sổ lưới kẻ mảnh, mái hiên, biển dọc chữ Nhật
const facade = (col, win, cols, rows, shop) => flatTex(512, 1024, col, (g, w, h) => { const cw = w / cols, rh = (h - 220) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.16, y = r * rh + rh * 0.2; g.fillStyle = win; g.fillRect(x, y, cw * 0.68, rh * 0.6); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, y + 4, cw * 0.12, rh * 0.52); seam(g, x, y, x + cw * 0.68, y, 'rgba(40,30,50,.45)', 4); seam(g, x + cw * 0.34, y, x + cw * 0.34, y + rh * 0.6, 'rgba(40,30,50,.35)', 3); g.fillStyle = 'rgba(40,30,50,.18)'; g.fillRect(x - 6, y + rh * 0.6, cw * 0.68 + 12, 8); }
  for (let r = 1; r < rows; r++) seam(g, 0, r * rh, w, r * rh, 'rgba(60,40,50,.22)', 4);
  g.fillStyle = shop; g.fillRect(0, h - 220, w, 220); g.fillStyle = '#9fc3e6'; g.fillRect(40, h - 180, w - 80, 170); seam(g, w / 2, h - 180, w / 2, h - 10, 'rgba(40,30,50,.5)', 5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(60, h - 170, 30, 150); });
const vsign = (txt9, bg, fg) => ctex(128, 512, (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 10); g.fill(); g.strokeStyle = 'rgba(40,20,30,.6)'; g.lineWidth = 6; g.stroke(); g.fillStyle = fg; g.font = '900 86px "Yu Gothic", "Meiryo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...txt9].forEach((ch, i) => g.fillText(ch, w / 2, 70 + i * 104)); });
const BLD = [[-17, 6, 14, '#e8d9bf', '#3f5f8f', 3, 5, '#7a4a3a', 'ラーメン', '#d8262c'], [-11, 6, 18, '#b9c7d9', '#2f4a73', 3, 7, '#4b5a73', '薬', '#2f7de0'], [-5, 6.4, 22, '#efe6d4', '#47648f', 4, 8, '#3a3f52', '', ''], [1.6, 7, 26, '#d8cbb6', '#355a8a', 4, 9, '#2d3b56', '', ''], [8.2, 6, 16, '#e3b9a3', '#3d5a85', 3, 6, '#6b3a34', 'カフェ', '#2e9d57'], [14.2, 6, 20, '#c4d2c4', '#36597f', 3, 7, '#41505f', '本', '#f2a007'], [20, 6, 13, '#e9dcc8', '#3f5f8f', 3, 5, '#7a4a3a', '', '']];
BLD.forEach(([x, w, h, col, win, cols, rows, shop, sg, sc]) => { const b = box(PH, w - 0.3, h, 5, pm(facade(col, win, cols, rows, shop), { roughness: 0.9 }), x, h / 2, -6);
  box(PH, w - 0.1, 0.35, 5.2, paint(shade9(col, -0.18)), x, h + 0.15, -6);                                   // gờ mái
  const aw = box(PH, w - 0.6, 0.18, 1.4, paint(['#2f7de0', '#d8262c', '#2e9d57', '#f2a007'][Math.floor(Math.abs(x)) % 4]), x, 4.3, -3.0); aw.rotation.x = 0.28;   // mái hiên
  if (sg) { const s = plane(PH, 1.0, 4.0, new THREE.MeshBasicMaterial({ map: vsign(sg, sc, '#ffffff') }), x + w / 2 - 0.9, 7.5, -3.3); s.material.color.multiplyScalar(0.92); box(PH, 0.08, 4.0, 0.08, paint('#3a3352'), x + w / 2 - 0.9, 7.5, -3.36); } });
// toà nhà công ty: cửa kính + bảng tên
{ const t = label('ミライ電子株式会社', 1024, 160, { bg: '#283049', color: '#f4f1e8', font: '900 92px "Yu Gothic", "Meiryo", sans-serif' }); plane(PH, 6.2, 0.95, new THREE.MeshBasicMaterial({ map: t }), 1.6, 5.4, -3.45);
  const dr = group(PH, 1.6, 0, -3.42); box(dr, 4.4, 4.2, 0.12, glassMat9(), 0, 2.1, 0); [-2.2, 0, 2.2].forEach((x) => box(dr, 0.16, 4.3, 0.18, paint('#3a3f52'), x, 2.15, 0.02)); box(dr, 4.6, 0.18, 0.2, paint('#3a3f52'), 0, 4.3, 0.02); }
function glassMat9() { return new THREE.MeshStandardMaterial({ color: '#8fb6d8', roughness: 0.15, metalness: 0.2 }); }
// máy bán nước tự động, cột điện + dây điện, đèn đường, cây, xe đạp, biển báo
{ const vm = (x, c) => { const g = group(PH, x, 0, -2.2); rbox(g, 1.9, 3.7, 1.4, paint(c, { roughness: 0.5 }), 0, 1.85, 0, 0.08); const t = flatTex(256, 256, '#f4f6fa', (q, w, h) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { q.fillStyle = ['#d8262c', '#2f7de0', '#f2a007', '#2e9d57', '#7d6bb8', '#e2668e'][(r * 2 + k) % 6]; q.fillRect(14 + k * 40, 20 + r * 78, 26, 52); q.fillStyle = '#ffffff'; q.fillRect(18 + k * 40, 30 + r * 78, 18, 14); } }); plane(g, 1.6, 1.9, new THREE.MeshBasicMaterial({ map: t }), 0, 2.55, 0.72); box(g, 1.2, 0.4, 0.1, paint('#2a2f3d'), 0, 0.75, 0.71); box(g, 0.3, 0.5, 0.06, paint('#c9ced9'), 0.6, 1.4, 0.72); }; vm(-8.2, '#d8262c'); vm(-6.1, '#f4f6fa');
  const pole = (x) => { cyl(PH, 0.16, 0.2, 15, paint('#a69f92', { roughness: 0.9 }), x, 7.5, 2.2, 12); box(PH, 2.4, 0.14, 0.14, paint('#7a7468'), x, 13.6, 2.2); box(PH, 1.8, 0.12, 0.12, paint('#7a7468'), x, 12.6, 2.2); cyl(PH, 0.22, 0.22, 0.6, paint('#5d6273'), x + 0.6, 11.6, 2.2, 12); };
  [-14, 4, 22].forEach(pole); [[13.6, 0], [12.6, 0.3], [13.6, 0.7]].forEach(([y, s], i) => { const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40, x = -30 + u * 60; pts.push(new THREE.Vector3(x, y - 0.9 * Math.sin(((x + 14) % 18 + 18) % 18 / 18 * Math.PI) + s * 0, 2.2 + (i - 1) * 0.25)); } const L = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2e2439' })); PH.add(L); });
  const tree = (x, z, s = 1) => { const g = group(PH, x, 0, z); g.scale.setScalar(s); cyl(g, 0.18, 0.26, 3.4, paint('#6b4630'), 0, 1.7, 0, 10); [[0, 4.2, 0, 1.5], [0.9, 3.7, 0.3, 1.1], [-0.9, 3.8, -0.2, 1.15], [0.2, 5.0, -0.2, 1.1]].forEach(([a, b, c, r], i) => { const l = sph(g, r, paint(i % 2 ? '#5aa84a' : '#4c9a45', { roughness: 0.9 }), a, b, c); l.scale.y = 0.85; }); box(g, 1.3, 0.12, 1.3, paint('#8a6a44'), 0, 0.06, 0); };
  tree(-9.6, 1.6, 0.9); tree(11.5, 1.6, 1); tree(-12.5, 1.6, 0.85);
  const lamp = (x) => { cyl(PH, 0.07, 0.09, 7, paint('#3a3352'), x, 3.5, 2.6, 10); const h = box(PH, 0.9, 0.18, 0.4, paint('#3a3352'), x + 0.35, 7, 2.6); sph(PH, 0.16, paint('#fff3d0', { emissive: '#fff3d0', emissiveIntensity: 0.3 }), x + 0.6, 6.85, 2.6); };
  lamp(-4.4); lamp(8.8);
  { const bk = group(PH, 5.6, 0, -1.6); [-0.6, 0.6].forEach((x) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 24), paint('#2e2439')); w.position.set(x, 0.56, 0); bk.add(w); }); box(bk, 1.3, 0.08, 0.08, paint('#2f7de0'), 0, 0.9, 0).rotation.z = 0.2; box(bk, 0.08, 0.8, 0.08, paint('#2f7de0'), -0.3, 0.8, 0).rotation.z = -0.3; box(bk, 0.4, 0.08, 0.2, paint('#2e2439'), -0.45, 1.25, 0); box(bk, 0.6, 0.3, 0.4, paint('#c9ced9'), 0.75, 1.15, 0); }
  { const st = group(PH, -12.6, 0, 2.6); cyl(st, 0.05, 0.05, 4.4, paint('#c9ced9'), 0, 2.2, 0, 8); const s = cyl(st, 0.55, 0.55, 0.06, paint('#2f7de0'), 0, 4.2, 0, 32); s.rotation.x = Math.PI / 2; const w = plane(st, 0.7, 0.7, new THREE.MeshBasicMaterial({ map: emo('🚶'), transparent: true }), 0, 4.2, 0.04); }
  // người đi đường (bóng dáng phẳng ở xa) để phố không trống: thêm ở shots bằng nhân vật thật
}
const SKYCLOUD = [[-24, 26, -40, 22], [6, 30, -50, 28], [30, 24, -44, 20]].map(([x, y, z, s]) => { const c = spr(PH, '#ffffff', 1, false, CLOUDTEX); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); return c; });

// ------------------------------ VĂN PHÒNG MỞ ------------------------------
const VP9 = SETS.vp;
const DESKS = [];
{ const carpet = flatTex(512, 512, '#6f7a96', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#6a7591' : '#75809b'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#5b6580', 3); seam(g, 0, i * 128, w, i * 128, '#5b6580', 3); } }, [10, 8]);
  box(VP9, 30, 0.2, 22, pm(carpet, { roughness: 1 }), 0, -0.1, 3);
  const wall = flatTex(512, 512, '#efe4cf', (g, w, h) => { g.fillStyle = '#e6d9c1'; g.fillRect(0, h * 0.78, w, h * 0.22); seam(g, 0, h * 0.78, w, h * 0.78, '#c9b99a', 5); }, [6, 1]);
  NOINK(noSh(box(VP9, 30, 6, 0.3, pm(wall), 0, 3, -8.15))); noSh(box(VP9, 0.3, 6, 22, pm(wall), -14.15, 3, 3)); noSh(box(VP9, 0.3, 6, 22, pm(wall), 14.15, 3, 3));
  noSh(box(VP9, 30, 0.2, 22, paint('#f4efe4', { roughness: 1, emissive: '#e9e2d2', emissiveIntensity: 0.55 }), 0, 6.1, 3));
  // cửa kính lớn ở tường sau nhìn ra phố
  const win = group(VP9, 4, 3.2, -7.98); plane(win, 16, 4.0, new THREE.MeshBasicMaterial({ map: cityDay(1024, 256, 3) }), 0, 0, 0); [-8, -4, 0, 4, 8].forEach((x) => box(win, 0.18, 4.2, 0.16, paint('#8a93a6'), x, 0, 0.08)); [-2.05, 2.05].forEach((y) => box(win, 16.4, 0.18, 0.16, paint('#8a93a6'), 0, y, 0.08));
  // đèn trần dạng tấm (phát sáng) — chỉ nguồn sáng thật mới loá
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const l = box(VP9, 2.4, 0.08, 0.9, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fffaf0').multiplyScalar(1.25) }), -9 + c * 6, 5.98, -5 + r * 5); l.castShadow = false; }
  // dãy bàn: mặt trắng, vách ngăn xanh, màn hình, bàn phím, cốc, giấy
  const top = paint('#f2f0ea', { roughness: 0.6 }), leg = paint('#8a93a6'), part = paint('#5f7fa8', { roughness: 0.95 });
  [[-6, -4.5], [0, -4.5], [6, -4.5], [-6, 0.5], [0, 0.5], [6, 0.5]].forEach(([x, z], i) => { const d = group(VP9, x, 0, z); DESKS.push(d);
    box(d, 4.6, 0.12, 2.0, top, 0, 1.5, 0); [[-2.1, -0.8], [2.1, -0.8], [-2.1, 0.8], [2.1, 0.8]].forEach(([a, b]) => box(d, 0.12, 1.45, 0.12, leg, a, 0.73, b)); box(d, 4.6, 0.7, 0.08, part, 0, 1.05, 0.95);
    const mon = group(d, 0, 1.56, 0.3); mon.rotation.y = Math.PI; K.monitor(mon, K.uiTex(['code', 'chart', 'mail', 'sheet'][i % 4]), 1.2, 0.74, 0, 0.62, 0); mon.scale.setScalar(1.1);
    const kb = group(d, 0, 1.56, -0.3); kb.scale.setScalar(2); K.keyboard(kb, 0, 0, 0); const mg = group(d, 1.4, 1.56, 0.1); mg.scale.setScalar(2.2); K.mug(mg, 0, 0, 0, ['#e8473c', '#2f7de0', '#f2a007'][i % 3]); const pp = group(d, -1.4, 1.56, 0.2); pp.scale.setScalar(2); K.papers(pp, 0, 0, 0, 0.3);
    const ch = group(VP9, x + 0.2, 0, z - 1.5); ch.scale.setScalar(1.35); K.chair(ch, 0, 0, 0, '#2f4f8a'); });
  // khung ảnh gia đình trên bàn cũ của "bạn" (bàn số 4)
  const fam = flatTex(256, 200, '#fbf6e6', (g, w, h) => { g.fillStyle = '#9fc3e6'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#7cbb48'; g.fillRect(14, h * 0.62, w - 28, h * 0.38 - 14); [[70, '#e2668e'], [128, '#2f7de0'], [186, '#f2a007']].forEach(([x, c], k) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, 82 - (k === 1 ? 10 : 0), 22, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 4; g.stroke(); g.fillStyle = c; g.fillRect(x - 18, 106 - (k === 1 ? 10 : 0), 36, 40); }); });
  const FAM = group(DESKS[4], -0.9, 1.56, -0.2); box(FAM, 0.62, 0.5, 0.05, paint('#8a5a34'), 0, 0.27, 0).rotation.x = -0.2; const fp = plane(FAM, 0.52, 0.4, new THREE.MeshBasicMaterial({ map: fam }), 0, 0.28, 0.04); fp.rotation.x = -0.2;
  // cây xanh, bảng trắng, đồng hồ, máy photo, tủ hồ sơ
  [[-13, 6], [13, -6.5], [-13, -6.5]].forEach(([x, z]) => { const g = group(VP9, x, 0, z); g.scale.setScalar(2.6); K.plant(g, 0, 0, 0, 1); });
  { const wb = flatTex(512, 300, '#fbfbf6', (g, w, h) => { g.strokeStyle = '#2f7de0'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 230); g.lineTo(150, 170); g.lineTo(250, 190); g.lineTo(380, 80); g.lineTo(470, 60); g.stroke(); g.fillStyle = '#d8262c'; g.font = '900 44px "Yu Gothic", sans-serif'; g.fillText('売上目標!', 40, 70); }); const b = group(VP9, -9, 3.4, -7.95); box(b, 5.2, 3.1, 0.1, paint('#c9ced9'), 0, 0, 0); plane(b, 4.9, 2.8, new THREE.MeshBasicMaterial({ map: wb }), 0, 0, 0.06); }
  { const fc = group(VP9, 12.2, 0, -6.5); [0, 1, 2].forEach((k) => { box(fc, 1.6, 1.1, 1.4, paint('#9aa6bb'), 0, 0.55 + k * 1.12, 0); box(fc, 0.5, 0.1, 0.06, paint('#3a3352'), 0, 0.8 + k * 1.12, 0.71); }); }
}

// ------------------------------ PHÒNG ĐUỔI VIỆC ------------------------------
const Q9 = SETS.phong;
let CLK9H, CLK9M, CLOUD9 = [], WIN9;
const QW = 7.2, QD = 6.5;  // rộng, sâu
{ const lino = flatTex(512, 512, '#d6c3a0', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#dcc9a6' : '#cfbb97'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#9f9b8a', 3); seam(g, 0, i * 128, w, i * 128, '#9f9b8a', 3); } g.fillStyle = 'rgba(90,80,60,.12)'; g.beginPath(); g.ellipse(300, 260, 90, 50, 0.4, 0, 7); g.fill(); }, [4, 4]);
  box(Q9, QW * 2 + 4, 0.2, QD + 10, pm(lino, { roughness: 0.95 }), 0, -0.1, 2);
  const wl = flatTex(512, 512, '#a9cfc0', (g, w, h) => { g.fillStyle = '#86b3a3'; g.fillRect(0, h * 0.72, w, h * 0.28); seam(g, 0, h * 0.72, w, h * 0.72, '#5f8f80', 5); g.fillStyle = 'rgba(120,110,80,.12)'; g.beginPath(); g.ellipse(380, 160, 40, 70, 0, 0, 7); g.fill(); }, [3, 1]);
  NOINK(noSh(box(Q9, QW * 2, 6, 0.3, pm(wl), 0, 3, -QD / 2 - 0.15))); noSh(box(Q9, 0.3, 6, QD + 6, pm(wl), -QW - 0.15, 3, 1.5)); noSh(box(Q9, 0.3, 6, QD + 6, pm(wl), QW + 0.15, 3, 1.5));
  noSh(box(Q9, QW * 2, 0.2, QD + 6, paint('#e9e6dc', { roughness: 1, emissive: '#dfe2dc', emissiveIntensity: 0.5 }), 0, 6.1, 1.5));
  // cửa sổ: trời xanh + mây trôi (mây là sprite thật sau kính, trôi theo thời gian)
  WIN9 = group(Q9, -2.6, 3.4, -QD / 2 + 0.02); const sky = ctex(512, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f8cdb'); gr.addColorStop(1, '#b8d0ec'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c4cbdc'; for (let x = 0; x < w; x += 70) { const bh = 40 + ((x * 7) % 60); g.fillRect(x, h - bh, 60, bh); } });
  plane(WIN9, 3.6, 2.7, new THREE.MeshBasicMaterial({ map: sky }), 0, 0, -0.02);
  CLOUD9 = [0, 1, 2].map((i) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: CLOUDTEX, transparent: true, depthWrite: false })); c.position.set(-1.2 + i * 1.3, 0.6 - i * 0.35, 0.0); c.userData.noInk = true; WIN9.add(c); return c; });
  [[0, 1.42, 3.9, 0.16], [0, -1.42, 3.9, 0.16], [0, 0, 0.12, 2.8]].forEach(([x, y, w, h]) => box(WIN9, w, h, 0.14, paint('#e9e6dc'), x, y, 0.06)); [-1.88, 1.88].forEach((x) => box(WIN9, 0.16, 3.0, 0.14, paint('#e9e6dc'), x, 0, 0.06)); box(WIN9, 4.1, 0.12, 0.5, paint('#e9e6dc'), 0, -1.52, 0.2);
  // đồng hồ treo tường
  const ck = group(Q9, 3.2, 4.6, -QD / 2 + 0.05); cyl(ck, 0.62, 0.62, 0.12, paint('#3a3352'), 0, 0, 0.04, 40).rotation.x = Math.PI / 2; const face = ctex(256, 256, (g) => { g.fillStyle = '#fbf8f1'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = '#241726'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } }); const cf = plane(ck, 1.08, 1.08, new THREE.MeshBasicMaterial({ map: face, transparent: true }), 0, 0, 0.11);
  CLK9H = group(ck, 0, 0, 0.13); box(CLK9H, 0.07, 0.32, 0.02, paint('#241726'), 0, 0.14, 0); CLK9M = group(ck, 0, 0, 0.14); box(CLK9M, 0.05, 0.46, 0.02, paint('#241726'), 0, 0.21, 0);
  // đèn tuýp trần
  { const l = box(Q9, 3.2, 0.1, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color('#f4fbff').multiplyScalar(1.2) }), 0, 5.95, -0.5); l.castShadow = false; }
  // cửa ra vào kính mờ bên phải
  { const d = group(Q9, QW - 0.02, 0, 1.2); box(d, 0.1, 4.3, 2.0, paint('#8a93a6'), 0, 2.15, 0); box(d, 0.12, 1.8, 1.4, paint('#cfdbe3', { roughness: 0.3 }), -0.02, 2.9, 0); sph(d, 0.08, paint('#c9a04a'), -0.1, 2.0, 0.7); }
  // lịch tường, chậu cây héo
  { const cal = flatTex(200, 260, '#fbf8f1', (g, w, h) => { g.fillStyle = '#d8262c'; g.fillRect(0, 0, w, 60); g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI"'; g.fillText('11月', 50, 44); g.strokeStyle = '#9a9a9a'; g.lineWidth = 2; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(10 + c * 26, 76 + r * 34, 26, 34); }); plane(Q9, 0.9, 1.2, new THREE.MeshBasicMaterial({ map: cal }), 5.6, 3.8, -QD / 2 + 0.03); }
  { const g = group(Q9, -6.3, 0, -2.4); cyl(g, 0.34, 0.26, 0.6, paint('#c4643c'), 0, 0.3, 0, 16); [[0.1, 1.2, 0.3], [-0.2, 1.0, -0.6], [0.3, 0.9, 1.0]].forEach(([x, y, a]) => { const s = cyl(g, 0.03, 0.03, 1.0, paint('#7a8a4a'), x, y, 0, 6); s.rotation.z = a; }); [[0.45, 1.4], [-0.6, 1.2], [0.7, 1.0]].forEach(([x, y]) => { const l = sph(g, 0.14, paint('#b8a24a'), x, y, 0); l.scale.set(1, 0.4, 0.7); }); }
}
// hai bàn trống + ghế: bàn ông chú (trái, sát góc) và bàn "bạn" (phải)
const QDESK = [[-3.0, -0.4], [1.2, -0.4]].map(([x, z]) => { const d = group(Q9, x, 0, z); box(d, 3.4, 0.12, 1.8, paint('#d9d2c2', { roughness: 0.7 }), 0, 1.5, 0); [[-1.55, -0.75], [1.55, -0.75], [-1.55, 0.75], [1.55, 0.75]].forEach(([a, b]) => box(d, 0.1, 1.45, 0.1, paint('#8a93a6'), a, 0.73, b)); box(d, 3.4, 0.9, 0.06, paint('#c9c2b2'), 0, 0.9, 0.85); return d; });
const QCHAIR = [[-3.0, -1.9], [1.2, -1.9]].map(([x, z]) => { const g = group(Q9, x, 0, z); g.scale.setScalar(1.35); K.chair(g, 0, 0, 0, '#5d6273'); return g; });
// đồ của ông chú trên bàn: cốc trà, tờ báo gấp; biến mất khi ông ấy "đi"
const CHUSTUFF = group(QDESK[0], 0, 1.56, 0); { const m = group(CHUSTUFF, 0.9, 0, 0.2); m.scale.setScalar(2.2); K.mug(m, 0, 0, 0, '#2e9d57'); const p = group(CHUSTUFF, -0.6, 0, 0.1); p.scale.setScalar(2); K.papers(p, 0, 0, 0, -0.4); }
const QSEAT = 0.9;   // cao mặt ghế

// ---------- vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh (skill nguoi-que-3d-short) ----------
const FG = { plant: group(VP9, 0, -50, 0), files: group(VP9, 0, -50, 0), dry: group(Q9, 0, -50, 0), cup: group(Q9, 0, -50, 0) };
{ const g = group(FG.plant, 0, 0, 0); g.scale.setScalar(3.2); K.plant(g, 0, 0, 0, 1); }
{ const c = ['#2f7de0', '#d8262c', '#f2a007', '#2e9d57']; c.forEach((col, i) => { const b = box(FG.files, 0.16, 1.0, 0.8, paint(col, { roughness: 0.8 }), -0.36 + i * 0.2, 0.5, 0); b.rotation.z = i === 3 ? -0.25 : 0; }); box(FG.files, 1.1, 0.06, 0.9, paint('#9aa6bb'), -0.1, 0.0, 0); }
{ const g = FG.dry; cyl(g, 0.3, 0.22, 0.5, paint('#c4643c'), 0, 0.25, 0, 16); [[0.08, 0.9, 0.3], [-0.16, 0.8, -0.5]].forEach(([x, y, a]) => { const s = cyl(g, 0.025, 0.025, 0.9, paint('#7a8a4a'), x, y, 0, 6); s.rotation.z = a; }); }
{ const g = group(FG.cup, 0, 0, 0); g.scale.setScalar(4); K.mug(g, 0, 0, 0, '#e8473c'); }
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

// đôi chân 3D gác lên bàn (thẻ 2D không vẽ được chân duỗi về phía máy): ống quần + giày, đặt theo ghế/bàn
// đôi chân 3D gác lên bàn — khớp nét vẽ thẻ 2D (skill: chân dày ~0.055 bề rộng đầu, bàn chân dài ~0.2): que mảnh màu mực pha màu áo + bàn chân nhỏ
const feetUp = (parent, x, col) => { const g = group(parent, x, 0, 0); const leg = paint(col, { roughness: 0.9 }), shoe = paint('#241726', { roughness: 0.7 });
  [-0.11, 0.11].forEach((dx) => { const a = new THREE.Vector3(dx, 1.7, -1.5), b = new THREE.Vector3(dx * 1.6, 1.66, 0.2), m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 8), leg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m);
    const sh = rbox(g, 0.12, 0.13, 0.26, shoe, dx * 1.6, 1.68, 0.27, 0.05); sh.rotation.x = -0.5; });
  g.visible = false; return g; };
const FEET = { chu: feetUp(Q9, -3.0, '#4c3427'), ban: feetUp(Q9, 1.2, '#50475a') };

// ================== v2 (sau duyệt): phố đông hơn, phòng có vệt nắng + đồ cũ, đạo cụ kể chuyện ==================
// xe chạy trên đường (vị trí x cập nhật theo thời gian trong ep9_update.js)
const car9 = (col, z) => { const g = group(PH, 0, 0, z); rbox(g, 4.4, 1.0, 2.0, paint(col, { roughness: 0.45 }), 0, 0.95, 0, 0.25); rbox(g, 2.4, 0.9, 1.8, paint('#cfe0ee', { roughness: 0.2 }), -0.2, 1.8, 0, 0.2); rbox(g, 2.5, 0.12, 1.9, paint(col), -0.2, 2.28, 0, 0.05);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, s]) => { const w = cyl(g, 0.42, 0.42, 0.3, paint('#2e2439'), x, 0.42, s * 0.95, 18); w.rotation.x = Math.PI / 2; }); sph(g, 0.14, paint('#fff4c8', { emissive: '#fff4c8', emissiveIntensity: 0.6 }), 2.2, 1.05, 0.6); sph(g, 0.14, paint('#fff4c8', { emissive: '#fff4c8', emissiveIntensity: 0.6 }), 2.2, 1.05, -0.6); return g; };
const CARS = [car9('#d8262c', 6.4), car9('#f4f1e8', 10.2), car9('#2f7de0', 6.4)];
// biển hiệu đèn (sáng thật nên được loá nhẹ) ở tầng trệt
[[-17, '営業中', '#f2a007'], [8.2, 'OPEN', '#e2668e']].forEach(([x, t9, c]) => { const m = plane(PH, 2.2, 0.7, new THREE.MeshBasicMaterial({ map: label(t9, 512, 160, { bg: '#241726', color: c, font: '900 96px "Yu Gothic", "Segoe UI", sans-serif' }) }), x + 1.2, 3.6, -3.2); m.material.color.multiplyScalar(1.3); });
// phòng đuổi việc: vệt nắng từ cửa sổ đổ lên sàn (hình thang ấm, cộng sáng), thùng giấy, kệ trống, áp phích ố
const SUNPATCH = (() => { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(2.6, 3.4); sh.lineTo(-0.6, 3.4); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-2.6, 0.015, -QD / 2 + 0.2); m.userData.noInk = true; Q9.add(m); return m; })();
{ [[5.4, 0, -2.4, 0.2], [5.9, 0, -1.2, -0.15], [5.6, 1.15, -2.2, 0.35]].forEach(([x, y, z, r]) => { const g = group(Q9, x, y, z); g.rotation.y = r; box(g, 1.3, 1.1, 1.0, paint('#c8955a', { roughness: 0.9 }), 0, 0.55, 0); box(g, 1.32, 0.08, 0.3, paint('#e8d6a8'), 0, 1.06, 0); });
  const sh = group(Q9, -6.6, 0, 0.8); [0, 1, 2, 3].forEach((k) => box(sh, 0.9, 0.08, 2.2, paint('#9aa6bb'), 0, 0.4 + k * 1.1, 0)); [-1.05, 1.05].forEach((z) => box(sh, 0.9, 3.8, 0.08, paint('#8a93a6'), 0, 1.9, z));
  const po = flatTex(256, 360, '#e9dfc6', (g, w, h) => { g.fillStyle = '#d8b25a'; g.fillRect(16, 16, w - 32, 170); g.fillStyle = '#241726'; g.font = '900 54px "Yu Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('がんばろう!', w / 2, 240); g.fillStyle = 'rgba(140,110,60,.25)'; g.beginPath(); g.ellipse(190, 300, 50, 30, 0.3, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 100, 46, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 6; g.stroke(); });
  const pp = plane(Q9, 1.3, 1.8, new THREE.MeshBasicMaterial({ map: po }), 0.4, 3.9, -QD / 2 + 0.03); pp.rotation.z = 0.05; }
// tờ báo (câu 27): đặt trên bàn số 2 ở văn phòng, máy quay đặc tả
const NEWS = group(VP9, 1.4, 1.58, 0.9); { const t = flatTex(768, 1024, '#f1ead8', (g, w, h) => { g.fillStyle = '#241726'; g.font = '900 120px "Yu Gothic", sans-serif'; g.fillText('追い出し部屋', 40, 150); g.fillStyle = '#c0392b'; g.fillRect(40, 180, w - 80, 10); g.fillStyle = '#241726'; g.font = '900 70px "Segoe UI"'; g.fillText('"PHÒNG ĐUỔI VIỆC"', 40, 280); g.fillStyle = '#8f98a6'; g.fillRect(40, 330, 330, 260); g.fillStyle = '#d8d2c0'; g.fillRect(60, 350, 290, 220); for (let i = 0; i < 16; i++) g.fillRect(400, 340 + i * 26, 320 - (i % 3) * 30, 10); for (let i = 0; i < 12; i++) g.fillRect(40, 630 + i * 28, w - 80 - (i % 4) * 40, 10); }); const n = plane(NEWS, 1.6, 2.1, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0.01, 0); n.rotation.x = -Math.PI / 2; n.rotation.z = 0.12; NEWS.visible = false; }
// bảng luật (câu 25-26): giá vẽ đứng ở văn phòng
const LAWB = group(VP9, 9.5, 0, -4.0); { const t = flatTex(512, 640, '#fbfbf6', (g, w, h) => { g.fillStyle = '#283049'; g.fillRect(0, 0, w, 110); g.fillStyle = '#ffffff'; g.font = '900 44px "Segoe UI"'; g.textAlign = 'center'; g.fillText('LUẬT LAO ĐỘNG NHẬT', w / 2, 52); g.font = '800 34px "Segoe UI"'; g.fillText('Điều 16', w / 2, 94); g.fillStyle = '#241726'; g.font = '800 40px "Segoe UI"'; ['ĐUỔI VIỆC PHẢI CÓ', 'LÝ DO KHÁCH QUAN', '& HỢP LẼ THƯỜNG'].forEach((l, i) => g.fillText(l, w / 2, 190 + i * 56)); g.fillStyle = '#c0392b'; g.font = '900 64px "Segoe UI"'; g.fillText('KHÔNG THÌ', w / 2, 430); g.fillText('VÔ HIỆU', w / 2, 500); });
  [-0.9, 0.9].forEach((x) => { const l = box(LAWB, 0.1, 5.0, 0.1, paint('#8a5a34'), x, 2.4, 0); l.rotation.z = x > 0 ? -0.08 : 0.08; }); box(LAWB, 2.6, 3.3, 0.1, paint('#c9ced9'), 0, 3.4, 0.05); plane(LAWB, 2.4, 3.0, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 0.11); }
const STAMP = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.75), new THREE.MeshBasicMaterial({ map: label('VÔ HIỆU', 512, 220, { border: '#c0392b', bw: 18, color: '#c0392b', font: '900 120px "Segoe UI"' }), transparent: true, depthWrite: false })); m.position.set(0, 2.5, 0.2); m.rotation.z = -0.2; m.userData.noInk = true; LAWB.add(m); m.visible = false; return m; })();
// sprite kể chuyện
const QM9 = spr(Q9, '#ffffff', 0, false, emo('❓')), SPK9 = Array.from({ length: 5 }, () => spr(Q9, '#ffffff', 0, false, emo('✨'))), MAIL9 = spr(Q9, '#ffffff', 0, false, emo('📭')), CAL9 = spr(Q9, '#ffffff', 0, false, label('3 NĂM', 256, 120, { bg: '#c0392b', color: '#ffffff', font: '900 70px "Segoe UI"', radius: 20 })), ZT9 = label('Z', 128, 128, { color: '#ffffff', font: '900 100px "Segoe UI"' }), ZZ9 = Array.from({ length: 3 }, () => spr(Q9, '#e8eeff', 0, false, ZT9)), LAWI = spr(VP9, '#ffffff', 0, false, emo('⚖️'));
[QM9, MAIL9, CAL9, LAWI, ...SPK9, ...ZZ9].forEach((s) => { s.renderOrder = 6; s.userData.noInk = true; });
// ====== tập 9 "Căn phòng đuổi việc": phố -> văn phòng -> phòng đuổi việc; cảnh <= ~3 s, cận mặt ít, trung/toàn thân nhiều (skill nguoi-que-3d-short) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const Wf = (s, w) => { const i = SW[s].findIndex((x) => x.w.toLowerCase().startsWith(w)); return Wt(s, Math.max(0, i)); };
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], shrug2: [[120, 20, 30], [190, -80, 60]], cross: [[90, 120, 70], [-60, 150, 110]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const SL = { eyes: 'closed', brows: false, mouth: 'dash', mouthY: 22 }, BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, GRIN = { eyes: 'happy', brows: true, brow: 4, mouth: 'grin', glasses: true };
const CHUF = { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smile', mouthY: 20, mustache: '#d8d3ca' };
const talk = (t, a, b, m = 'dash') => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : m) : null);
const sitDrop = (c) => QSEAT / c.Hc * 1400;
// --- nhân vật theo từng bối cảnh ---
const banP = makeChar(PH, BAN, {}, 3.4), pedP = [DN[0], DN[2], DN[1]].map((f) => makeChar(PH, f, {}, 3.3));
const banV = makeChar(VP9, BAN, {}, 3.4), sepV = makeChar(VP9, SEP, {}, 3.5), dnS = DN.map((f) => makeChar(VP9, f, {}, 3.3, QSEAT)), dnW = DN.map((f) => makeChar(VP9, f, {}, 3.3));
const banQ = makeChar(Q9, BAN, {}, 3.4), banQS = makeChar(Q9, BAN, {}, 3.4, QSEAT), chuQS = makeChar(Q9, CHU, {}, 3.3, QSEAT), sepQ = makeChar(Q9, SEP, {}, 3.5), moiQ = makeChar(Q9, MOI, {}, 3.4);
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, headY: o.headY || 0, nod: o.nod || 0, bow: o.bow || 0, sitLegs: o.feet ? 0.001 : sitDrop(c) }, face: o.face, prop: o.prop } });
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
// mốc thời gian
const TV = Wq(2) - 0.1, TQ = Wq(3, 7) - 0.15, TB = Wq(11) - 0.1, TQ2 = Wq(13) - 0.1, TV2 = Wq(14) - 0.1, TQ3 = Wq(15) - 0.1, TV3 = Wq(24) - 0.1, TQ4 = Wq(26) - 0.1, TV4 = Wq(27) - 0.1, TQ5 = Wq(28) - 0.1, TMON = Wq(21) - 0.1;
const SEP_IN = Wq(15) + 0.2, STAMP_T = Wf(25, 'vô');

function direct(t) {
  ST = {}; FLASH = 0;
  [QM9, MAIL9, CAL9, LAWI, ...SPK9, ...ZZ9].forEach((s) => { s.material.opacity = 0; });
  // ================= PHỐ =================
  if (t < TV) {
    const k = clamp01(t / (TV - 0.3)), x = lerp(-5.5, 1.0, k);
    stand(banP, x, 0.8, { look: [x + 3, 0.8], face: k < 0.55 ? BRD : { ...BRD, mouth: 'smile' }, armR: 'hold', walk: k < 1 ? t * 11 : 0 });
    pedP.forEach((c, i) => { const sp = [-1.6, 1.3, -1.1][i], x0 = [10, -12, 16][i], px = x0 + t * sp; stand(c, px, [2.3, 2.7, -1.4][i], { look: [px + sp * 3, [2.3, 2.7, -1.4][i]], face: BRD, walk: t * 11 + i }); });
    return;
  }
  // ================= VĂN PHÒNG (câu 2-3) =================
  if (t < TQ) {
    dnS[0].on = true; sit(dnS[0], -5.8, -5.7, { face: BRD, armL: 'desk', armR: 'desk' }); sit(dnS[2], -5.8, -0.8, { face: BRD, armL: 'desk', armR: 'desk' }); sit(dnS[1], 6.2, -5.7, { face: { ...BRD, glasses: true }, armL: 'desk', armR: 'desk' });
    if (t < Wq(3) - 0.1) { // sếp chặn trước bàn
      stand(sepV, -1.0, 2.0, { look: [0.6, 2.6], face: { ...GRIN, mouth: talk(t, Wq(2, 3), Wq(2, 9), 'grin') || 'grin' }, armL: 'out', armR: 'out' });
      stand(banV, 0.8, 2.6, { look: [-1.0, 2.0], face: t > Wq(2, 4) ? { eyes: 'wide', brows: true, browUp: 6, mouth: 'dash' } : BRD, armR: 'hold' });
    } else { const k = clamp01((t - Wq(3)) / 2.3), x = lerp(0.6, 12.5, k);
      stand(sepV, x + 1.5, 2.8, { look: [x + 6, 2.8], face: GRIN, armL: 'point', walk: t * 11 }); stand(banV, x, 2.9, { look: [x + 6, 2.9], face: { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, walk: t * 11 + 1.3 }); }
    return;
  }
  // ================= PHÒNG ĐUỔI VIỆC / VĂN PHÒNG xen kẽ =================
  const inVP = (t >= TB && t < TQ2) || (t >= TV2 && t < TQ3) || (t >= TV3 && t < TQ4) || (t >= TV4 && t < TQ5);
  if (inVP) {
    sit(dnS[0], -5.8, -5.7, { face: BRD, armL: 'desk', armR: 'desk' });
    if (t < Wq(12) - 0.1) { // câu 11: đồng nghiệp nhìn theo khi "bạn" đi ngang
      const k = clamp01((t - TB) / 2.4), x = lerp(-9, 4, k);
      stand(banV, x, 2.9, { look: [x + 6, 2.9], face: BRD, walk: t * 11, armR: 'hold', prop: kit9({ phone: null }) });
      sit(dnS[2], -5.8, -0.8, { look: [x, 2.9], face: { eyes: 'bored', brows: true, brow: -10, mouth: 'dash', lidSlant: 4 } }); sit(dnS[1], 0.2, -0.8, { look: [x, 2.9], face: { eyes: 'bored', brows: true, brow: -10, mouth: 'dash', glasses: true } }); sit(dnS[0], 6.2, -0.8, { look: [x, 2.9], face: { ...BRD, brows: true, brow: -8 } });
    } else if (t < TQ2) { // câu 12: rủ nhau đi ăn trưa, bỏ lại "bạn"
      const k = clamp01((t - Wq(12) + 0.1) / 3.2);
      dnW.forEach((c, i) => { const x = lerp(-0.2 + i * 1.3, 8 + i * 1.3, k); stand(c, x, 3.4 + (i % 2) * 0.5, { look: [x + 5, 3.4], face: { ...HAPPY, mouth: i === 1 ? talk(t, 0, 99, 'smile') || 'smile' : 'laugh' }, walk: t * 11 + i, armL: i === 0 ? 'wave' : 'down' }); });
      stand(banV, -1.8, 2.6, { look: [6, 3.4], face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armL: 'shrug', armR: 'down' });
    } else if (t < TQ3) { // câu 14: bàn cũ có ảnh gia đình người khác
      sit(dnS[1], 0.2, -0.8, { face: HAPPY, armL: 'desk', armR: 'desk', look: [-0.9, 0.3] }); sit(dnS[2], -5.8, -0.8, { face: BRD, armL: 'desk', armR: 'desk' });
    } else if (t < TQ4) { // câu 24: hỏi ông chú đi đâu, ai cũng quay đi
      stand(banV, 0.4, 2.8, { look: [-5.8, -0.8], face: { eyes: 'wide', brows: true, brow: 6, mouth: talk(t, Wq(24), Wq(24) + 1.0) || 'dash' }, armL: 'out' });
      sit(dnS[2], -5.8, -0.8, { look: [-14, -2], face: { ...BRD, lidSlant: 5 }, armL: 'desk', armR: 'desk' }); sit(dnS[1], 0.2, -0.8, { look: [6, -6], face: { ...BRD, glasses: true }, armL: 'desk', armR: 'desk' });
      if (t >= Wq(25) - 0.1) { // câu 25: bảng luật + con dấu VÔ HIỆU
        stand(sepV, 7.4, -3.0, { look: [9.5, -4.0], face: { ...GRIN, mouth: 'smirk' }, armL: 'point' }); pop(LAWI, 9.5, 6.0, -3.6, t - Wq(25), 0.8);
        if (t > STAMP_T) { ST.stamp = t - STAMP_T + 0.001; if (t - STAMP_T < 0.1) FLASH = 0.25; }
      }
    } else { ST.news = 1; } // câu 27: tờ báo
    return;
  }
  // --- trong phòng đuổi việc ---
  const mon = t >= TMON;   // từ sáng thứ hai: ông chú đã đi
  ST.chuGone = mon && t < Wq(30) - 0.1 ? 1 : 0; ST.chairIn = ST.chuGone;
  if (t < Wq(6) - 0.1) {      // câu 3 cuối - 5: vào phòng, đồng hồ, ông chú gác chân lướt điện thoại
    const k = clamp01((t - TQ) / 1.8), x = lerp(7.4, 3.6, k);
    stand(sepQ, x, 1.6, { look: [-3, -1], face: GRIN, armL: k > 0.9 ? 'point' : 'down', walk: k < 1 ? t * 11 : 0 }); stand(banQ, x + 1.6, 2.2, { look: [-3, -1], face: t > Wq(5) ? WIDE : { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, walk: k < 1 ? t * 11 + 1 : 0 });
    ST.feetChu = 1; sit(chuQS, -3.0, -1.6, { feet: 1, armL: 'hold', armR: 'back', tilt: -0.16, face: CHUF, prop: kit9({ phone: 'L' }) });
    ST.clock = 9 + (t - TQ) * 0.01;
    return;
  }
  ST.feetChu = mon ? 0 : 1;
  if (!mon) sit(chuQS, -3.0, -1.6, { feet: 1, armL: t > Wq(17) && t < Wq(19) ? 'back' : 'hold', armR: 'back', tilt: -0.08, face: t > Wq(17) && t < Wq(19) ? { ...CHUF, eyes: 'happy', mouth: 'laugh' } : CHUF, prop: t > Wq(17) && t < Wq(19) ? null : kit9({ phone: 'L' }) });
  if (t < Wq(9) - 0.1) {      // câu 6-8: sếp giao "việc mới", đồng hồ quay tới 6 giờ, "bạn" ngơ ngác
    stand(sepQ, 3.6, 1.6, { look: [2.0, 2.0], face: { ...GRIN, mouth: talk(t, Wq(6), Wq(8) - 0.3, 'grin') || 'grin' }, armL: t > Wq(7) - 0.1 && t < Wq(8) ? 'point' : 'down' });
    stand(banQ, 2.0, 2.0, { look: [3.6, 1.6], face: t > Wq(8) - 0.1 ? { ...WIDE, sweat: false } : { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, armL: t > Wq(8) ? 'chin' : 'down' });
    ST.clock = t > Wq(7, 3) ? Math.min(18, 9.2 + (t - Wq(7, 3)) * 9) : 9.2;
    if (t > Wq(8) - 0.1) pop(QM9, 2.0, 4.4, 2.2, t - Wq(8) + 0.1, 0.8);
    return;
  }
  ST.clock = 9.3 + (t - Wq(9)) * 0.03;
  if (t < TB) {              // câu 9-10: thiên đường: ngủ trưa, đọc truyện, ngắm mây
    const sleep = t > Wq(10) - 0.1 && t < Wq(10, 3) - 0.05, read = t >= Wq(10, 3) - 0.05 && t < Wq(10, 5) - 0.05, cloud = t >= Wq(10, 5) - 0.05;
    sit(banQS, 1.2, -1.6, { face: sleep ? SL : read ? { eyes: 'happy', brows: false, mouth: 'smile' } : cloud ? { ...HAPPY, eyes: 'bored', look: -30, lookY: -10 } : { eyes: 'happy', brows: false, mouth: 'laugh' }, armL: read ? 'hold' : 'back', armR: read ? 'hold' : 'back', tilt: sleep ? 0.12 : 0, headY: sleep ? 10 : 0, look: cloud ? [-2.6, -3.2] : undefined, prop: read ? kit9({ comic: 'R' }) : null });
    if (t < Wq(10) - 0.1) SPK9.forEach((s, i) => { const a = i * 1.26 + t * 1.5; pop(s, 1.2 + Math.cos(a) * 1.1, 3.1 + Math.sin(a * 1.3) * 0.5, -1.2, t - Wq(9) - i * 0.08, 0.35); });
    if (sleep) ZZ9.forEach((s, i) => { const u = (t * 0.6 + i / 3) % 1; s.position.set(1.7 + u * 0.6, 3.3 + u * 1.0, -1.2); s.scale.setScalar(0.2 + u * 0.3); s.material.opacity = Math.sin(u * Math.PI); });
    return;
  }
  if (t < TV2) {             // câu 13: hộp thư im bặt
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armL: 'hold', prop: kit9({ phone: 'L' }) }); pop(MAIL9, 1.9, 3.6, -0.4, t - Wq(13) - 0.2, 0.9);
    return;
  }
  if (t < Wq(19) - 0.1) {     // câu 15-18: thứ sáu sếp ló đầu vào cười; ông chú vui vẻ; ba năm
    const peek = t < Wq(17) - 0.1;
    sit(banQS, 1.2, -1.6, { face: peek ? { eyes: 'bored', brows: true, brow: 6, mouth: 'dash' } : BRD, look: peek ? [6.6, 1.2] : undefined });
    if (peek) { const k = smooth((t - SEP_IN) / 0.4); stand(sepQ, lerp(7.9, 6.5, k), 1.0, { look: [1.2, -1.6], face: { ...GRIN, mouth: talk(t, Wq(16), Wq(17) - 0.2, 'grin') || 'grin' }, armL: t > Wq(16) ? 'wave' : 'down', tilt: -0.15 * k }); }
    if (t > Wq(18) - 0.1) pop(CAL9, -3.0, 4.6, -1.0, t - Wq(18), 0.9);
    return;
  }
  if (t < TMON) {            // câu 19-20: "thôi được" -> gác chân lên bàn cạnh ông chú
    const up = t > Wq(20) - 0.1; ST.feetBan = up ? 1 : 0;
    sit(banQS, 1.2, -1.6, { feet: up, face: up ? { eyes: 'bored', brows: false, mouth: 'smile', lidSlant: -3 } : { eyes: 'bored', brows: true, brow: 6, mouth: t < Wq(19, 2) ? 'dash' : 'smirk' }, armL: up ? 'back' : 'shrug2', armR: up ? 'back' : 'shrug2', tilt: up ? -0.08 : 0 });
    return;
  }
  if (t < TV3) {             // câu 21-23: sáng thứ hai, ông chú không còn
    const k = clamp01((t - Wq(21)) / 1.5), x = lerp(7.2, 3.4, k);
    stand(banQ, x, 1.9, { look: k < 1 ? [x - 5, 1.9] : [-3.0, -1.6], face: t > Wq(22) - 0.1 ? { ...WIDE, mouth: 'dash', sweat: true } : BRD, walk: k < 1 ? t * 11 : 0 });
    return;
  }
  if (t < TV4) {             // câu 26: không luật nào cấm làm bạn chán
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: false, mouth: 'frown', lidSlant: 4 }, tilt: 0.1, headY: 12, armL: 'hang', armR: 'hang' }); ST.clock = 14 + (t - TQ4) * 0.02;
    return;
  }
  if (t < Wq(30) - 0.1) {     // câu 28-29: họ chỉ ngồi chờ
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: false, mouth: 'frown', lidSlant: 5 }, tilt: 0.12, headY: 16, armL: 'hang', armR: 'hang' });
    if (t < Wq(29) - 0.1) stand(sepQ, 6.5, 1.2, { look: [1.2, -1.6], face: { ...GRIN, mouth: 'smirk' }, armL: 'cross', armR: 'cross' });
    ST.clock = 16.5 + (t - TQ5) * 0.4;
    return;
  }
  // câu 30-31: nhân viên mới vào; "bạn" giờ ngồi đúng góc của ông chú, gác chân, lướt điện thoại
  ST.feetBan = 1; ST.feetBanX = -3.0; ST.chuGone = 1;
  sit(banQS, -3.0, -1.6, { feet: 1, armL: 'back', armR: 'back', tilt: -0.12, face: t > Wq(31, 6) ? { eyes: 'happy', brows: false, mouth: 'smile' } : { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smile' }, look: t > Wq(31, 4) ? [4, 1.8] : undefined });
  const k = clamp01((t - Wq(30)) / 1.6), x = lerp(7.6, 4.0, k);
  stand(sepQ, x, 1.4, { look: t > Wq(31) ? [-3.0, -1.6] : [x - 5, 1.4], face: { ...GRIN, mouth: talk(t, Wq(31, 6), Wq(31, 11), 'grin') || 'grin' }, armL: t > Wq(31) ? 'point' : 'down', walk: k < 1 ? t * 11 : 0 });
  stand(moiQ, x + 1.6, 2.0, { look: t > Wq(31) ? [-3.0, -1.6] : [x - 5, 2.0], face: t > Wq(31, 6) ? { ...WIDE, mouth: 'dash' } : { eyes: 'wide', brows: true, mouth: 'smile' }, armL: 'hold', armR: 'hold', prop: kit9({ box: 'R' }), walk: k < 1 ? t * 11 + 1 : 0 });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// nhoè hậu cảnh (px ở khung rộng 1080, đo từ kênh mẫu): cận/trung 13, toàn thân 8, rộng 0
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
// phố
cut(0, 'pho', 'pho', [1.5, 6.0, 22], [-2.0, 5.0, -3], [1.0, 5.0, 18.5], [-1.2, 4.8, -3], 52, 50, 0.003);
cut(Wq(0, 8) - 0.1, 'pho', 'pho', [1.4, 3.2, 10.5], [1.6, 5.0, -3.4], [1.5, 3.4, 9.2], [1.6, 5.2, -3.4], 44, 42, 0.004);
cut(Wq(1) - 0.1, 'pho', 'pho', [-2.0, 2.4, 5.4], [-1.3, 2.3, 0.8], [-0.8, 2.4, 5.4], [-0.1, 2.3, 0.8], 46, 46, 0.006);
cut(Wq(1, 5) - 0.1, 'pho', 'pho', [3.4, 1.7, 7.2], [0.0, 2.8, 0.2], [3.1, 1.8, 6.6], [0.3, 2.8, 0.2], 44, 42, 0.006);
// văn phòng
cut(TV, 'vp', 'vp', [1.0, 2.9, 9.4], [0.3, 2.0, 1.0], [0.9, 2.9, 8.8], [0.3, 2.0, 1.0], 40, 38, 0.006, { fg: ['plant', -1] });
cut(Wq(2, 3) - 0.15, 'vp', 'vp', [-2.4, 2.8, 8.4], [-0.6, 2.3, 2.0], [-2.2, 2.8, 7.9], [-0.6, 2.3, 2.0], 36, 34, 0.008);
cut(Wq(3) - 0.1, 'vp', 'vp', [-3.0, 4.4, 13.5], [2.5, 2.0, 1.5], [3.0, 4.2, 13.0], [9.0, 2.0, 1.5], 48, 46, 0.003);
// vào phòng đuổi việc
cut(TQ, 'phong', 'phong', [0.0, 3.1, 9.2], [4.6, 2.3, 0.8], [0.3, 3.0, 8.6], [4.2, 2.3, 0.8], 44, 42, 0.005);
cut(Wq(4) - 0.1, 'phong', 'phong', [1.0, 4.2, 14.0], [0.2, 2.6, -0.5], [0.9, 3.8, 12.8], [0.2, 2.6, -0.5], 52, 50, 0.003);
cut(Wq(4, 12) - 0.15, 'phong', 'phong', [3.0, 4.4, 1.6], [3.2, 4.6, -3.2], [3.1, 4.5, 0.8], [3.2, 4.6, -3.2], 32, 30, 0.004);
cut(Wq(5) - 0.1, 'phong', 'phong', [-5.4, 4.0, 5.6], [-3.0, 1.9, -0.6], [-5.0, 3.8, 5.0], [-3.0, 1.9, -0.6], 42, 40, 0.006);
cut(Wq(5, 8) - 0.15, 'phong', 'phong', [-1.6, 3.0, 5.2], [-3.0, 2.4, -1.2], [-1.8, 3.0, 4.6], [-3.0, 2.5, -1.2], 36, 34, 0.008);
cut(Wq(6) - 0.1, 'phong', 'phong', [0.4, 2.8, 7.4], [3.4, 2.2, 1.6], [0.6, 2.8, 6.9], [3.4, 2.3, 1.6], 38, 36, 0.008);
cut(Wq(7) - 0.1, 'phong', 'phong', [3.6, 3.4, 9.2], [1.8, 2.0, -0.6], [3.4, 3.3, 8.6], [1.8, 2.0, -0.6], 44, 42, 0.005);
cut(Wq(7, 3) - 0.1, 'phong', 'phong', [2.9, 4.3, 1.4], [3.2, 4.6, -3.2], [3.0, 4.4, 0.6], [3.2, 4.6, -3.2], 32, 28, 0.004);
cut(Wq(8) - 0.1, 'phong', 'phong', [1.6, 2.7, 7.0], [2.0, 2.3, 1.8], [1.6, 2.7, 6.4], [2.0, 2.4, 1.8], 38, 36, 0.008);
cut(Wq(9) - 0.1, 'phong', 'phong', [1.2, 3.2, 7.6], [1.2, 2.3, -1.4], [1.2, 3.0, 6.6], [1.2, 2.4, -1.4], 40, 38, 0.006, { fg: ['cup', 1] });
cut(Wq(10) - 0.1, 'phong', 'phong', [2.8, 2.9, 5.8], [1.2, 2.4, -1.4], [2.6, 2.9, 5.4], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(10, 3) - 0.1, 'phong', 'phong', [-0.4, 2.8, 5.6], [1.2, 2.4, -1.4], [-0.2, 2.8, 5.2], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(10, 5) - 0.1, 'phong', 'phong', [0.4, 3.4, 3.6], [-2.6, 3.5, -3.2], [0.2, 3.4, 3.0], [-2.6, 3.5, -3.2], 40, 38, 0.006);
// văn phòng: bị nhìn, bị bỏ rơi
cut(TB, 'vp', 'vp', [-8.4, 3.0, 10.0], [-6.0, 2.2, 1.5], [-1.6, 3.0, 10.0], [1.0, 2.2, 1.5], 42, 42, 0.004);
cut(Wq(12) - 0.1, 'vp', 'vp', [-3.6, 3.2, 11.0], [1.0, 2.2, 2.6], [-3.2, 3.2, 10.4], [2.0, 2.2, 2.6], 44, 44, 0.004, { fg: ['files', -1] });
cut(TQ2, 'phong', 'phong', [1.6, 2.9, 5.6], [1.2, 2.6, -1.4], [1.5, 2.9, 5.1], [1.2, 2.7, -1.4], 36, 34, 0.008);
cut(TV2, 'vp', 'vp', [-0.4, 2.4, 3.6], [-0.9, 1.75, 0.3], [-0.5, 2.3, 3.1], [-0.9, 1.75, 0.3], 34, 32, 0.008);
cut(Wq(14, 8) - 0.1, 'vp', 'vp', [2.8, 3.9, 6.2], [0.2, 2.6, -0.8], [2.6, 3.8, 5.7], [0.2, 2.6, -0.8], 40, 38, 0.006);
// thứ sáu: sếp ló đầu
cut(TQ3, 'phong', 'phong', [1.6, 3.1, 7.8], [5.4, 2.6, 0.8], [1.8, 3.1, 7.3], [5.6, 2.6, 0.8], 42, 40, 0.006);
cut(Wq(16) - 0.1, 'phong', 'phong', [3.6, 3.0, 5.2], [6.3, 2.9, 1.0], [3.8, 3.0, 4.8], [6.3, 2.9, 1.0], 34, 32, 0.008);
cut(Wq(17) - 0.1, 'phong', 'phong', [-2.2, 3.0, 5.2], [-3.0, 2.5, -1.4], [-2.4, 3.0, 4.7], [-3.0, 2.6, -1.4], 36, 34, 0.008, { fg: ['dry', -1] });
cut(Wq(18) - 0.1, 'phong', 'phong', [0.2, 3.6, 8.0], [-2.8, 2.8, -1.2], [0.0, 3.5, 7.4], [-2.8, 2.9, -1.2], 42, 40, 0.006);
cut(Wq(19) - 0.1, 'phong', 'phong', [2.6, 2.9, 5.8], [1.2, 2.4, -1.4], [2.4, 2.9, 5.2], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(20) - 0.1, 'phong', 'phong', [-0.9, 5.0, 9.4], [-0.9, 2.1, -0.8], [-0.9, 4.6, 8.4], [-0.9, 2.1, -0.8], 54, 52, 0.004);
// sáng thứ hai
cut(TMON, 'phong2', 'phong', [1.4, 3.4, 11.4], [3.0, 2.4, -0.2], [1.6, 3.3, 10.6], [3.0, 2.4, -0.2], 50, 48, 0.004);
cut(Wq(22) - 0.1, 'phong2', 'phong', [-1.0, 3.0, 6.2], [-3.0, 2.0, -1.0], [-1.6, 2.9, 4.8], [-3.0, 2.0, -1.0], 38, 34, 0.008);
cut(Wq(23) - 0.1, 'phong2', 'phong', [-1.8, 2.4, 3.0], [-3.0, 1.2, -1.2], [-1.9, 2.3, 2.5], [-3.0, 1.2, -1.2], 36, 34, 0.008);
cut(TV3, 'vp', 'vp', [2.8, 2.9, 9.0], [-0.8, 2.2, 0.5], [2.6, 2.9, 8.5], [-0.8, 2.2, 0.5], 42, 40, 0.005, { fg: ['files', 1] });
// "bạn thấy đấy": bảng luật + con dấu
cut(Wq(25) - 0.1, 'vp', 'vp', [6.4, 3.4, 5.2], [9.0, 3.2, -4.0], [6.6, 3.4, 4.6], [9.2, 3.3, -4.0], 44, 42, 0.005);
cut(Wq(25, 8) - 0.1, 'vp', 'vp', [8.4, 3.6, 2.2], [9.5, 3.6, -4.0], [8.6, 3.6, 1.6], [9.5, 3.6, -4.0], 38, 36, 0.006);
cut(STAMP_T - 0.25, 'vp', 'vp', [9.2, 3.2, 1.0], [9.5, 3.0, -4.0], [9.3, 3.2, 0.5], [9.5, 3.0, -4.0], 34, 32, 0.006, { shake: 0.01 });
cut(TQ4, 'phong2', 'phong', [1.2, 3.8, 7.0], [1.2, 2.2, -1.4], [1.2, 3.4, 5.8], [1.2, 2.3, -1.4], 40, 36, 0.006);
cut(TV4, 'vp', 'vp', [1.4, 5.4, 3.0], [1.4, 1.6, 0.9], [1.4, 4.8, 2.4], [1.4, 1.6, 0.9], 44, 42, 0.006);
cut(TQ5, 'phong2', 'phong', [2.8, 3.3, 10.4], [3.8, 2.4, -0.2], [2.9, 3.3, 9.8], [3.8, 2.4, -0.2], 48, 46, 0.006);
cut(Wq(29) - 0.1, 'phong2', 'phong', [2.6, 4.2, 2.0], [3.2, 4.5, -3.2], [2.8, 4.3, 1.2], [3.2, 4.6, -3.2], 34, 30, 0.004);
// nhân viên mới + cú lật
cut(Wq(30) - 0.1, 'phong', 'phong', [3.0, 3.6, 12.4], [3.4, 2.4, -0.2], [3.0, 3.5, 11.6], [3.2, 2.4, -0.2], 50, 48, 0.004);
cut(Wq(31) - 0.1, 'phong', 'phong', [5.6, 2.9, 7.0], [4.4, 2.5, 1.6], [5.4, 2.9, 6.5], [4.4, 2.5, 1.6], 38, 36, 0.008);
cut(Wq(31, 6) - 0.1, 'phong', 'phong', [-5.6, 4.0, 5.8], [-3.0, 2.0, -0.8], [-4.6, 3.6, 4.6], [-3.0, 2.1, -0.8], 42, 38, 0.006);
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
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.45 }, con: { value: 1.06 }, vig: { value: 0.3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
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
  { const sd = sun.position.clone().sub(sun.target.position); sd.y = 0; sd.normalize(); KEYU.value.set(Math.max(-1, Math.min(1, sd.dot(camR) * 2.6)), sun.intensity > 1.2 ? 0.4 : 0.2); }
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
  // --- tập 9: đồng hồ phòng đuổi việc chạy, mây trôi ngoài cửa sổ, mây trên phố trôi chậm ---
  if (sh.set === 'phong') { const hr = ST.clock ?? (9 + t * 0.02); CLK9M.rotation.z = -(hr % 1) * Math.PI * 2; CLK9H.rotation.z = -(hr / 12) * Math.PI * 2;
    CLOUD9.forEach((c, i) => { c.position.x = ((-1.6 + i * 1.3 + t * 0.05 * (1 + i * 0.3)) % 3.6 + 3.6) % 3.6 - 1.8; }); CHUSTUFF.visible = ST.chuGone ? false : true; FEET.chu.visible = !!ST.feetChu; FEET.ban.visible = !!ST.feetBan; FEET.ban.position.x = ST.feetBanX ?? 1.2; QCHAIR[0].position.z = ST.chairIn ? -1.15 : -1.9; SUNPATCH.material.opacity = sh.mood === 'phong2' ? 0.12 : 0.32; }
  if (sh.set === 'pho') { SKYCLOUD.forEach((c, i) => { c.position.x = [-24, 6, 30][i] + t * 0.25; }); CARS.forEach((c, i) => { const sp = [5.5, -4.2, 3.6][i], x0 = [-30, 30, -48][i]; c.position.x = ((x0 + t * sp + 40) % 80 + 80) % 80 - 40; c.rotation.y = sp < 0 ? Math.PI : 0; }); }
  NEWS.visible = !!ST.news; STAMP.visible = !!ST.stamp; if (ST.stamp) STAMP.scale.setScalar(1 + 0.6 * Math.max(0, 1 - ST.stamp * 6));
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
