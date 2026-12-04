// Tập 8 "Ngủ gật cầm bi". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep11_update.js.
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
import { NGHI, NGHI2, BAZ, CN, DAN, BOY, kit11, noseHanky, BORED } from './ep11_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep11/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { song: new THREE.Group(), hop: new THREE.Group(), pho: new THREE.Group(), cong: new THREE.Group() };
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
// ====== tập 11 "Cái mũi cứu London" (1858) ======  (FILE SINH bởi asm_ep11_set.py: sửa ep11_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// hè 1858 nóng: nắng vàng gắt xiên từ sau-bên (bóng đổ về phía máy), vùng tối tím xanh; trong nhà: nắng xuyên cửa sổ + đèn chùm
MOOD.song = { ...MOOD.day, sky: 'day', skyK: [1.05, 1.0, 0.9], sun: ['#ffe2b0', 3.6, [12, -10]], hemi: 0.45, hemiC: '#a8b4ff', hemiG: '#7a6a5a', fog: 0.004, env: 0.55, tint: '#fff4e0', lamp: 0, rain: 0, glare: 0.6 }; SUN_EL.song = 0.7;
MOOD.hop = { ...MOOD.song, sky: null, sun: ['#ffe8c0', 2.2, [-7, 10]], hemi: 0.95, hemiC: '#e0ccff', hemiG: '#8a6a4a', fog: 0, env: 0.6, tint: '#fff2e0', glare: 0 }; SUN_EL.hop = 0.9;
MOOD.pho = { ...MOOD.song, sun: ['#ffe6b8', 3.3, [10, -9]], hemi: 0.5, fog: 0.006 }; SUN_EL.pho = 0.75;
MOOD.cong = { ...MOOD.song, sun: ['#fff0d0', 3.0, [-11, -9]], hemi: 0.5, fog: 0.005 }; SUN_EL.cong = 0.8;
MOOD.sach = { ...MOOD.pho, sun: ['#fff8ea', 3.0, [10, -9]], hemi: 0.55, tint: '#ffffff', fog: 0.002 }; SUN_EL.sach = 0.8;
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
// TẬP 11 "Cái mũi cứu London" (1858): bờ sông Thames + toà quốc hội (SETS.song), phòng họp (SETS.hop),
// phố London (SETS.pho), công trường cống (SETS.cong). Chất liệu PBR CC0 Poly Haven (có bản đồ gồ ghề) + mô hình CC0 Kenney.
// Tỉ lệ: nhân vật cao ~3.4 đơn vị (~1.7 m) => 1 đơn vị ~ 0.5 m.
// =====================================================================
const SO = SETS.song, HO = SETS.hop, PS = SETS.pho, CG = SETS.cong;
const P = (name, rep, o = {}) => Wd.pbr(name, rep, o);
const STONE = (rep, c = '#e8d6a8') => P('castle_brick_02_white', rep, { color: c });
const BUMP = (name, rep, c) => { const m = P(name, rep, { color: c }); m.map = null; return m; };   // chỉ lấy độ gồ ghề, màu phẳng sáng
const R11 = (() => { let s = 1858; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
const GLTFL = new GLTFLoader(), KN = {};
await Promise.all([['pirate-kit', ['boat-row-large', 'boat-row-small', 'barrel', 'crate', 'crate-bottles', 'structure-platform-dock', 'tool-shovel', 'bottle-large', 'flag']], ['retro-urban-kit', ['scaffolding-structure', 'scaffolding-poles', 'scaffolding-floor', 'pallet', 'detail-bricks-type-a', 'detail-bricks-type-b', 'planks']], ['castle-kit', ['bridge-straight-pillar', 'tower-square-roof', 'flag-banner-long']], ['nature-kit', ['tree_oak', 'tree_default', 'plant_bush', 'rock_smallA', 'log']], ['furniture-kit', ['cardboardBoxClosed']], ['food-kit', ['apple', 'bread', 'cabbage', 'carrot', 'fish']]]
  .flatMap(([kit, ns]) => ns.map(async (n) => { try { const g = await GLTFL.loadAsync(`./assets/kenney/${kit}/${n}.glb`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); KN[n] = g.scene; } catch (e) { console.log('thieu mo hinh', kit, n); } })));
function kn(p, n, x, y, z, h, ry = 0, byMax = false) { const src = KN[n]; if (!src) return null; const b = new THREE.Box3().setFromObject(src), sz = b.getSize(new THREE.Vector3()), sc = h / Math.max(0.001, byMax ? Math.max(sz.x, sz.y, sz.z) : sz.y), m = src.clone(true); m.scale.setScalar(sc); m.position.set(x - (b.min.x + b.max.x) / 2 * sc * Math.cos(ry), y - b.min.y * sc, z + (b.min.x + b.max.x) / 2 * sc * Math.sin(ry)); m.rotation.y = ry; p.add(m); return m; }
// IRON, BRASS lấy từ phần đầu chung
// ô cửa sổ Gothic (vòm nhọn, song đá, kính xanh tối phản chiếu trời)
const gothWin = (w, h, lit = false) => canvasTex(256, 512, (g) => { g.fillStyle = '#d9c38e'; g.fillRect(0, 0, 256, 512); g.fillStyle = lit ? '#ffe3a0' : '#2b3550'; g.beginPath(); g.moveTo(28, 500); g.lineTo(28, 150); g.quadraticCurveTo(30, 40, 128, 18); g.quadraticCurveTo(226, 40, 228, 150); g.lineTo(228, 500); g.closePath(); g.fill();
  g.fillStyle = lit ? 'rgba(255,255,255,.25)' : 'rgba(150,190,240,.35)'; g.fillRect(40, 170, 50, 300); g.strokeStyle = '#c8b07a'; g.lineWidth = 12; [[128, 60, 128, 500], [28, 260, 228, 260], [28, 380, 228, 380]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  g.lineWidth = 8; g.beginPath(); g.arc(128, 120, 40, 0, 7); g.stroke(); g.strokeStyle = '#8a7650'; g.lineWidth = 6; g.beginPath(); g.moveTo(28, 500); g.lineTo(28, 150); g.quadraticCurveTo(30, 40, 128, 18); g.quadraticCurveTo(226, 40, 228, 150); g.lineTo(228, 500); g.stroke(); });
const GWIN = gothWin(), GWINL = gothWin(0, 0, true);
// cột đèn khí đốt thời Victoria
function gasLamp(p, x, z, h = 7, lit = false) { const g = group(p, x, 0, z); cyl(g, 0.26, 0.3, 0.5, IRON, 0, 0.25, 0, 10); cyl(g, 0.11, 0.14, h, IRON, 0, h / 2, 0, 10); torus(g, 0.16, 0.04, IRON, 0, h * 0.75, 0).rotation.x = Math.PI / 2; box(g, 0.7, 0.08, 0.08, IRON, 0, h - 0.3, 0);
  const lan = group(g, 0, h + 0.3, 0); cyl(lan, 0.05, 0.36, 0.3, IRON, 0, 0.55, 0, 4).rotation.y = Math.PI / 4; const gl = mesh(lan, new THREE.CylinderGeometry(0.3, 0.22, 0.6, 4), new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: lit ? 1.4 : 0.25, transparent: true, opacity: 0.85 }), 0, 0.1, 0, false); gl.rotation.y = Math.PI / 4; cyl(lan, 0.24, 0.24, 0.06, IRON, 0, -0.2, 0, 4).rotation.y = Math.PI / 4; sph(lan, 0.06, IRON, 0, 0.75, 0); return g; }
// lan can sắt dọc bờ
function railing(p, x0, x1, z, h = 2.0) { box(p, x1 - x0, 0.1, 0.1, IRON, (x0 + x1) / 2, h, z); box(p, x1 - x0, 0.06, 0.06, IRON, (x0 + x1) / 2, h * 0.45, z); for (let x = x0; x <= x1; x += 0.5) { cyl(p, 0.035, 0.035, h, IRON, x, h / 2, z, 6); if (Math.round(x * 2) % 8 === 0) { cyl(p, 0.09, 0.09, h + 0.2, IRON, x, (h + 0.2) / 2, z, 8); sph(p, 0.12, IRON, x, h + 0.25, z); } } }
// khói / khí hôi (sprite mờ)
const FUMES = [], SMOKES = [];

// ============================== BỜ SÔNG THAMES + TOÀ QUỐC HỘI ==============================
{ // mặt sông đục xanh nâu (sẽ gợn nhẹ trong update), rác nổi
  const wtex = canvasTex(512, 512, (g) => { g.fillStyle = '#5d6236'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.fillStyle = ['rgba(120,110,60,.25)', 'rgba(40,50,30,.25)', 'rgba(150,140,90,.18)'][i % 3]; g.beginPath(); g.ellipse(R11() * 512, R11() * 512, 10 + R11() * 40, 3 + R11() * 6, 0, 0, 7); g.fill(); } });
  wtex.wrapS = wtex.wrapT = THREE.RepeatWrapping; wtex.repeat.set(10, 6); globalThis.RIVERTEX = wtex;
  const w = mesh(SO, new THREE.PlaneGeometry(400, 120, 1, 1), new THREE.MeshStandardMaterial({ map: wtex, normalMap: P('brown_mud_02', [30, 18]).normalMap, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.25, metalness: 0.05, color: '#a9a77a' }), 0, -2.2, -40, false); w.rotation.x = -Math.PI / 2; w.receiveShadow = true;
  // váng bẩn + rác nổi
  for (let i = 0; i < 40; i++) { const s = mesh(SO, new THREE.CircleGeometry(0.6 + R11() * 1.8, 12), new THREE.MeshStandardMaterial({ color: ['#7a6a3a', '#6b7a3a', '#8a7a4a'][i % 3], roughness: 1, transparent: true, opacity: 0.7 }), -60 + R11() * 120, -2.15, -4 - R11() * 50, false); s.rotation.x = -Math.PI / 2; s.scale.y = 0.5 + R11(); s.userData.noInk = true; }
  for (let i = 0; i < 10; i++) { const b = kn(SO, i % 3 ? 'crate' : 'barrel', -50 + R11() * 100, -2.5, -6 - R11() * 40, 0.9, R11() * 6); if (b) b.rotation.z = 0.3 + R11(); }
  // kè đá phía gần + lối đi đá lát + lan can + đèn khí + ghế
  box(SO, 200, 4.4, 2.0, P('stacked_stone_wall', [60, 2], { color: '#cbbf9e' }), 0, -0.2, -0.6);
  box(SO, 200, 0.5, 1.0, STONE([60, 1]), 0, 2.1, -1.0);
  box(SO, 200, 0.3, 14, P('cobblestone_floor_01', [50, 4]), 0, 1.9, 7.0);
  railing(SO, -90, 90, -1.2);
  [-40, -24, -8, 8, 24, 40].forEach((x) => gasLamp(SO, x, -0.6));
  [-30, 16].forEach((x) => { const b = group(SO, x, 2.05, 2.4); box(b, 3.2, 0.12, 0.8, P('dark_wooden_planks', [2, 1]), 0, 0.9, 0); box(b, 3.2, 0.8, 0.1, P('dark_wooden_planks', [2, 1]), 0, 1.4, 0.38); [-1.4, 1.4].forEach((dx) => box(b, 0.12, 0.9, 0.8, IRON, dx, 0.45, 0)); });
  // ống xả bẩn từ kè đổ ra sông (câu 3)
  globalThis.OUTFALL = [-18, 10, 34].map((x) => { const g = group(SO, x, 0.2, -1.4); const p = cyl(g, 0.55, 0.55, 1.6, P('old_stone_wall', [1, 1], { color: '#8a8070' }), 0, 0, -0.4, 16); p.rotation.x = Math.PI / 2; torus(g, 0.58, 0.12, IRON, 0, 0, -1.2).rotation.x = 0; const s = mesh(g, new THREE.CylinderGeometry(0.35, 0.55, 2.6, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#6b5a2a', roughness: 0.4, transparent: true, opacity: 0.85 }), 0, -1.3, -1.4, false); s.userData.noInk = true; return s; });
  // khí hôi xanh bốc lên mặt sông
  for (let i = 0; i < 26; i++) { const f = spr(SO, ['#9fbf5a', '#b8c86a', '#7fa64a'][i % 3], 0, false); f.position.set(-50 + R11() * 100, 0, -6 - R11() * 40); f.userData.base = [f.position.x, f.position.z, R11() * 10]; FUMES.push(f); }
}
{ // toà quốc hội bên kia sông: dãy gian Gothic (trụ tường, cửa sổ nhọn, chóp nhọn, lan can răng cưa) + tháp đồng hồ + tháp Victoria
  const PAL = group(SO, 0, -2.2, -78), stone = STONE([1, 2]), stoneR = STONE([4, 1], '#dcc694'), roofM = P('roof_slates_02', [8, 2], { color: '#6f7a86' });
  const NB = 34, BW = 4.2;
  box(PAL, NB * BW + 2, 3.2, 8, P('stacked_stone_wall', [30, 1], { color: '#b8a888' }), 0, 1.6, 4);   // nền kè phía sông
  for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * BW, bay = group(PAL, x, 3.2, 0);
    box(bay, BW, 24, 3, stoneR, 0, 12, 0);
    [5, 12.5, 20].forEach((y, r) => { const wn = plane(bay, 2.4, r === 1 ? 6.2 : 5.0, new THREE.MeshStandardMaterial({ map: GWIN, roughness: 0.6 }), 0, y, 1.53); wn.castShadow = false; box(bay, 3.0, 0.35, 0.5, stone, 0, y - (r === 1 ? 3.3 : 2.7), 1.6); });
    box(bay, 0.7, 26, 0.9, stone, BW / 2, 13, 1.7);                     // trụ tường
    const pin = mesh(bay, new THREE.ConeGeometry(0.42, 3.2, 4), stone, BW / 2, 27.6, 1.7); pin.rotation.y = Math.PI / 4;   // chóp nhọn
    for (let k = 0; k < 3; k++) box(bay, 0.8, 0.9, 0.6, stone, -BW / 2 + 0.7 + k * 1.4, 24.45, 1.3);   // răng cưa
  }
  box(PAL, NB * BW + 2, 6, 12, roofM, 0, 30, -4).rotation.x = 0;
  // tháp đồng hồ (đầu phải) với mặt đồng hồ 4 phía + mái chóp
  const CT = group(PAL, NB * BW / 2 + 6, 3.2, 1); box(CT, 9, 58, 9, stoneR, 0, 29, 0); for (let y = 6; y < 50; y += 6) [[0, 4.56, 0], [4.56, 0, Math.PI / 2], [-4.56, 0, -Math.PI / 2]].forEach(([dx, dz, r]) => { const w = plane(CT, 2.2, 4.4, new THREE.MeshStandardMaterial({ map: GWIN }), dx, y, dz); w.rotation.y = r; });
  const face = canvasTex(256, 256, (g) => { g.fillStyle = '#f6efd8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2a2433'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#2a2433'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 12, 10, 24); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(176, 140); g.stroke(); });
  box(CT, 11, 9, 11, stone, 0, 62.5, 0); [[0, 5.56, 0], [5.56, 0, Math.PI / 2], [-5.56, 0, -Math.PI / 2], [0, -5.56, Math.PI]].forEach(([dx, dz, r]) => { const f = plane(CT, 7, 7, new THREE.MeshStandardMaterial({ map: face, emissive: '#fff2c8', emissiveIntensity: 0.15 }), dx, 62.5, dz); f.rotation.y = r; });
  const sp = mesh(CT, new THREE.ConeGeometry(7.6, 18, 4), P('roof_slates_02', [3, 3], { color: '#4f5a66' }), 0, 76, 0); sp.rotation.y = Math.PI / 4; [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(([dx, dz]) => { const s = mesh(CT, new THREE.ConeGeometry(0.8, 7, 4), stone, dx, 70, dz); s.rotation.y = Math.PI / 4; });
  // tháp Victoria (đầu trái): khối vuông to + 4 tháp góc
  const VT = group(PAL, -NB * BW / 2 - 8, 3.2, -2); box(VT, 15, 64, 15, stoneR, 0, 32, 0); for (let y = 8; y < 58; y += 8) [[0, 7.56, 0], [7.56, 0, Math.PI / 2], [-7.56, 0, -Math.PI / 2]].forEach(([dx, dz, r]) => { const w = plane(VT, 3, 6, new THREE.MeshStandardMaterial({ map: GWIN }), dx, y, dz); w.rotation.y = r; });
  [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(([dx, dz]) => { cyl(VT, 1.4, 1.5, 70, stone, dx, 35, dz, 8); const c = mesh(VT, new THREE.ConeGeometry(1.7, 8, 8), P('roof_slates_02', [1, 1], { color: '#4f5a66' }), dx, 74, dz); });
  kn(VT, 'flag-banner-long', 0, 64, 0, 9);
  // tháp giữa nhỏ
  const MT = group(PAL, -20, 3.2, -6); box(MT, 6, 40, 6, stoneR, 0, 20, 0); const ms = mesh(MT, new THREE.ConeGeometry(5, 16, 8), P('roof_slates_02', [2, 2], { color: '#4f5a66' }), 0, 48, 0);
}
{ // cầu Westminster (nhiều nhịp vòm) phía sau bên phải + bờ xa + tàu thuyền
  const BR = group(SO, 105, -2.2, -40); BR.rotation.y = Math.PI / 2; const st = STONE([2, 1], '#cfc2a0');
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 12; box(BR, 3, 7, 7, st, x, 3.5, 0); const arch = mesh(BR, new THREE.TorusGeometry(4.6, 0.7, 6, 18, Math.PI), st, x + 6, 4.6, 0); arch.scale.z = 9; } box(BR, 90, 1.6, 8, st, 0, 8.6, 0); for (let x = -44; x <= 44; x += 2) box(BR, 0.5, 1.2, 0.5, st, x, 10, 3.6);
  [-34, -6, 22].forEach((x, i) => { const b = kn(SO, i % 2 ? 'boat-row-small' : 'boat-row-large', x, -2.3, -14 - i * 6, 1.8, 0.4 + i, true); });
  // khói ống khói thành phố phía xa
  for (let i = 0; i < 14; i++) { const s = spr(SO, '#9a968c', 0.35, false); s.position.set(-120 + i * 18, 34 + R11() * 10, -120 - R11() * 30); s.scale.set(18, 10, 1); s.userData.base = [s.position.x, s.position.y, R11() * 10]; SMOKES.push(s); }
  for (let i = 0; i < 18; i++) { const x = -130 + i * 15, h = 14 + R11() * 16; box(SO, 13, h, 10, P(i % 2 ? 'red_brick_03' : 'brick_4', [3, 3], { color: '#a89880' }), x, h / 2 - 2.2, -128); cyl(SO, 0.8, 0.8, 5, P('red_brick_03', [1, 1]), x + 3, h + 0.3, -128, 8); }
}

// ============================== PHÒNG HỌP QUỐC HỘI ==============================
const LEATHER = paint('#2f6b45', { roughness: 0.55 }), OAK = P('dark_wooden_planks', [1, 1], { color: '#a5754a' });
{ box(HO, 30, 0.2, 40, P('wood_floor_worn', [8, 10], { color: '#a87a4a' }), 0, -0.1, 2); const carpet = box(HO, 3.6, 0.05, 36, paint('#2f6b45', { roughness: 1 }), 0, 0.03, 2); carpet.receiveShadow = true;
  // dãy ghế da xanh bậc thang, hai bên đối diện
  [-1, 1].forEach((side) => { for (let r = 0; r < 5; r++) { const x = side * (4.2 + r * 2.0), y = r * 0.9; box(HO, 2.0, y + 0.01, 34, OAK, x, y / 2, 2); const seat = box(HO, 1.6, 0.5, 34, LEATHER, x - side * 0.1, y + 0.95, 2); const back = box(HO, 0.35, 1.5, 34, LEATHER, x + side * 0.8, y + 1.55, 2); box(HO, 0.4, 0.15, 34, OAK, x + side * 0.8, y + 2.35, 2); for (let z = -14; z <= 18; z += 4) sph(HO, 0.08, BRASS, x - side * 0.05, y + 1.22, z); } });
  // tường ốp gỗ dưới + đá trên, cửa sổ Gothic có rèm
  [-1, 1].forEach((side) => { const x = side * 14.9; box(HO, 0.3, 6, 40, P('dark_wooden_planks', [10, 2], { color: '#8a5a34' }), x, 3, 2); box(HO, 0.3, 12, 40, BUMP('plastered_stone_wall', [6, 2], '#e9dcbf'), x, 12, 2); for (let z = -12; z <= 16; z += 7) { const w = plane(HO, 3.2, 7.5, new THREE.MeshStandardMaterial({ map: GWINL, emissive: '#ffe8b0', emissiveIntensity: 0.6 }), x - side * 0.2, 11.5, z); w.rotation.y = -side * Math.PI / 2; } });
  box(HO, 30, 18, 0.3, BUMP('plastered_stone_wall', [5, 3], '#e9dcbf'), 0, 9, -18); box(HO, 30, 0.4, 40, P('dark_wooden_planks', [6, 8], { color: '#5a3a22' }), 0, 18, 2);
  for (let x = -12; x <= 12; x += 3) box(HO, 0.4, 0.6, 40, OAK, x, 17.6, 2);
  // rèm cửa sổ (sẽ đổi màu thành vải tẩm vôi ở câu 7) — tấm vải gợn sóng
  globalThis.CURT = []; [-1, 1].forEach((side) => { for (let z = -12; z <= 16; z += 7) { const geo = new THREE.PlaneGeometry(4.0, 8.4, 20, 1); const pz = geo.attributes.position; for (let k = 0; k < pz.count; k++) pz.setZ(k, 0.18 * Math.sin(pz.getX(k) * 5)); geo.computeVertexNormals(); const c = mesh(HO, geo, new THREE.MeshStandardMaterial({ color: '#7a1f2a', roughness: 0.9, side: THREE.DoubleSide }), side * 14.5, 11.4, z); c.rotation.y = -side * Math.PI / 2; CURT.push(c); } });
  // ban công trên (lan can gỗ) hai bên
  [-1, 1].forEach((side) => { box(HO, 3, 0.3, 40, OAK, side * 13.4, 7.2, 2); for (let z = -17; z <= 21; z += 0.8) box(HO, 0.12, 1.1, 0.12, OAK, side * 12, 7.9, z); box(HO, 0.2, 0.15, 40, OAK, side * 12, 8.5, 2); });
  // ghế chủ toạ có mái che Gothic + bàn giữa có chuỳ vàng + hộp văn kiện
  const SP = group(HO, 0, 0, -16); box(SP, 3.2, 1.2, 2.4, OAK, 0, 0.6, 0); box(SP, 3.2, 5.5, 0.4, OAK, 0, 3.2, -1.0); box(SP, 4.2, 0.4, 3.2, OAK, 0, 6.2, -0.2); for (let k = -1; k <= 1; k++) { const s = mesh(SP, new THREE.ConeGeometry(0.35, 3.2, 4), OAK, k * 1.6, 8.0, 0.6); s.rotation.y = Math.PI / 4; } box(SP, 2.2, 0.8, 1.6, LEATHER, 0, 1.6, 0.2);
  const TB = group(HO, 0, 0, -6); box(TB, 3.4, 1.6, 9, OAK, 0, 0.8, 0); box(TB, 3.6, 0.12, 9.2, paint('#2f6b45'), 0, 1.66, 0); cyl(TB, 0.12, 0.12, 2.4, BRASS, 0.4, 1.86, 0.5, 10).rotation.x = Math.PI / 2; sph(TB, 0.28, BRASS, 0.4, 1.86, 1.8); [[-1, -2.6], [-1, 2.6]].forEach(([dx, dz]) => { box(TB, 0.9, 0.5, 1.2, paint('#8a5a34'), dx, 1.97, dz); box(TB, 0.9, 0.06, 1.2, BRASS, dx, 2.24, dz); });
  for (let k = 0; k < 6; k++) { const pp = box(TB, 0.8, 0.02, 1.0, paint('#f4efe0'), -0.6 + (k % 3) * 0.5, 1.73 + k * 0.004, 1.4 + Math.floor(k / 3) * 1.3); pp.rotation.y = R11() - 0.5; }
  // đèn chùm khí đốt
  [-8, 4, 14].forEach((z) => { const g = group(HO, 0, 15.5, z); cyl(g, 0.04, 0.04, 2.4, IRON, 0, 1.2, 0, 6); torus(g, 1.4, 0.08, BRASS, 0, 0, 0).rotation.x = Math.PI / 2; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; sph(g, 0.16, new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: 1.2 }), Math.cos(a) * 1.4, 0.25, Math.sin(a) * 1.4); } const L = new THREE.PointLight('#ffd9a0', 6, 16, 1.6); L.position.y = -0.5; g.add(L); });
}

// ============================== PHỐ LONDON 1858 ==============================
{ box(PS, 80, 0.2, 9, P('cobblestone_floor_01', [16, 2]), 0, -0.1, 2.5); [-1, 1].forEach((s) => { box(PS, 80, 0.32, 4, P('old_stone_wall', [20, 1], { color: '#bdb39e' }), 0, 0.06, 2.5 + s * 6.5); box(PS, 80, 0.36, 0.3, STONE([20, 1], '#a89a80'), 0, 0.08, 2.5 + s * 4.6); });
  const SHOPS = ['BAKER', 'APOTHECARY', 'BUTCHER', 'TAILOR', 'TEA ROOM', 'CHANDLER', 'GROCER'], winT = canvasTex(128, 192, (g) => { g.fillStyle = '#f1ead8'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#2b3550'; g.fillRect(14, 14, 100, 164); g.strokeStyle = '#f1ead8'; g.lineWidth = 7; [[64, 14, 64, 178], [14, 96, 114, 96], [14, 55, 114, 55], [14, 137, 114, 137]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); g.fillStyle = 'rgba(160,200,240,.3)'; g.fillRect(20, 20, 20, 150); });
  [-1, 1].forEach((side) => { for (let i = 0; i < 9; i++) { const x = -32 + i * 8, z = side < 0 ? -9.5 : 14.5, H = 15 + (i % 3) * 2.4, hs = group(PS, x, 0, z); if (side > 0) hs.rotation.y = Math.PI;
    box(hs, 7.8, H, 6, P(i % 2 ? 'red_brick_03' : 'brick_4', [3, 4], { color: i % 3 ? '#ffffff' : '#e8d8c0' }), 0, H / 2, 0);
    box(hs, 8.0, 0.5, 6.4, STONE([3, 1]), 0, H - 0.2, 0); box(hs, 8.0, 0.35, 6.3, STONE([3, 1]), 0, 5.2, 0);
    const roof = mesh(hs, new THREE.CylinderGeometry(0.01, 4.5, 3.4, 4, 1), P('roof_slates_02', [3, 2], { color: '#5f6a76' }), 0, H + 1.7, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95);
    [[-2.2], [2.2]].forEach(([dx]) => { cyl(hs, 0.55, 0.6, 2.6, P('red_brick_03', [1, 1]), dx, H + 2.6, -1.2, 8); for (let k = 0; k < 3; k++) cyl(hs, 0.13, 0.16, 0.6, paint('#b0643c'), dx - 0.3 + k * 0.3, H + 4.2, -1.2, 8); });
    for (let f = 0; f < 2; f++) [-2.2, 0, 2.2].forEach((dx) => { const w = plane(hs, 1.5, 2.4, new THREE.MeshStandardMaterial({ map: winT, roughness: 0.5 }), dx, 7.6 + f * 3.8, 3.02); box(hs, 1.9, 0.18, 0.4, STONE([1, 1]), dx, 6.25 + f * 3.8, 3.1); });
    // mặt tiền cửa hàng tầng trệt: kính lớn, cửa, biển hiệu, mái hiên
    box(hs, 7.6, 4.6, 0.3, paint(['#2f4f3a', '#6b2a2a', '#283a6b', '#5a3a22'][i % 4], { roughness: 0.6 }), 0, 2.4, 3.05); plane(hs, 4.2, 2.6, new THREE.MeshStandardMaterial({ map: winT, roughness: 0.3, color: '#ffe8c0' }), -1.4, 2.4, 3.22); box(hs, 1.4, 3.4, 0.2, paint('#3a2a1e'), 2.4, 1.7, 3.2); sph(hs, 0.08, BRASS, 2.0, 1.8, 3.32);
    const sg = plane(hs, 6.4, 0.9, new THREE.MeshBasicMaterial({ map: label(SHOPS[(i + (side > 0 ? 3 : 0)) % SHOPS.length], 512, 72, { bg: '#1e1a14', color: '#e0b040', font: '700 50px Georgia' }) }), 0, 4.55, 3.22); sg.material.color.multiplyScalar(0.95);
    if (i % 2 === 0) { const aw = box(hs, 6.6, 0.12, 1.8, paint(['#c0392b', '#2e5a8a', '#e8d6a8'][i % 3], { roughness: 0.9 }), 0, 4.0, 3.9); aw.rotation.x = 0.35; }
    const smk = spr(PS, '#a8a49a', 0.4, false); smk.position.set(x + (side > 0 ? 2.2 : -2.2), H + 5, z + (side > 0 ? 1.2 : -1.2)); smk.scale.set(3, 3, 1); smk.userData.base = [smk.position.x, smk.position.y, R11() * 10]; SMOKES.push(smk); } });
  [-22, -6, 10, 26].forEach((x, k) => gasLamp(PS, x, 2.5 + (k % 2 ? 4.4 : -4.4), 7));
  // vòi bơm nước công cộng (câu 20-21): thân gang xanh, tay bơm, máng đá
  const PU = group(PS, 4, 0, 6.4); cyl(PU, 0.5, 0.6, 0.6, STONE([1, 1]), 0, 0.3, 0, 12); cyl(PU, 0.32, 0.36, 3.6, paint('#2f5a3a', { roughness: 0.45, metalness: 0.3 }), 0, 2.4, 0, 12); sph(PU, 0.4, paint('#2f5a3a', { metalness: 0.3 }), 0, 4.3, 0); cyl(PU, 0.08, 0.1, 0.9, paint('#2f5a3a'), 0, 3.1, 0.45, 8).rotation.x = Math.PI / 2.4; const hd = box(PU, 0.12, 0.12, 1.6, IRON, 0.36, 3.7, -0.4); hd.rotation.x = 0.5; box(PU, 1.8, 0.6, 1.0, STONE([1, 1]), 0, 0.3, 1.1); globalThis.PUMP = PU;
  // sạp táo của bà bán hàng + thùng, sọt, dây phơi đồ, áp phích
  const ST1 = group(PS, -10, 0, 6.2); box(ST1, 3.6, 0.15, 1.8, P('green_rough_planks', [1, 1]), 0, 1.6, 0); [[-1.6, -0.7], [1.6, -0.7], [-1.6, 0.7], [1.6, 0.7]].forEach(([dx, dz]) => box(ST1, 0.12, 1.6, 0.12, P('dark_wooden_planks', [1, 1]), dx, 0.8, dz)); for (let k = 0; k < 22; k++) kn(ST1, k % 4 === 3 ? 'cabbage' : 'apple', -1.4 + (k % 8) * 0.38, 1.68, -0.5 + Math.floor(k / 8) * 0.45, 0.3, R11() * 6, true); const can = box(ST1, 4.2, 0.08, 2.4, paint('#c0392b', { roughness: 0.9 }), 0, 3.4, 0); can.rotation.x = 0.15;
  [[-14, 5.5], [14, -0.6], [-3, -0.8], [20, 6.2]].forEach(([x, z], k) => kn(PS, k % 2 ? 'barrel' : 'crate', x, 0, z, 1.3, R11() * 3));
  const line = []; for (let k = 0; k <= 20; k++) { const u = k / 20; line.push(new THREE.Vector3(-28 + u * 0, 10 - 1.2 * Math.sin(u * Math.PI), -8.5 + u * 22)); } PS.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), new THREE.LineBasicMaterial({ color: '#3a3352' }))); for (let k = 2; k < 19; k += 3) { const p = line[k]; const cl = plane(PS, 1.2, 1.4, new THREE.MeshStandardMaterial({ color: ['#e8e2d0', '#c9b7d8', '#b7d0e8', '#f0d8a8'][k % 4], side: THREE.DoubleSide, roughness: 1 }), p.x, p.y - 0.8, p.z); cl.rotation.y = Math.PI / 2; cl.userData.noInk = true; }
  const post = (x, z, t9) => { const p = plane(PS, 2.0, 2.8, new THREE.MeshStandardMaterial({ map: canvasTex(200, 280, (g) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, 200, 280); g.fillStyle = '#241726'; g.font = '900 34px Georgia'; g.textAlign = 'center'; t9.split('|').forEach((l, i) => g.fillText(l, 100, 60 + i * 44)); g.fillStyle = 'rgba(120,90,50,.25)'; g.fillRect(150, 230, 50, 50); }), roughness: 1 }), x, 3.6, z); p.rotation.z = (R11() - 0.5) * 0.1; return p; };
  post(-18, -8.45, 'THE|GREAT|STINK!|Parliament|in peril'); post(13, -8.45, 'CHOLERA|beware|the bad|air!');
}

// ============================== CÔNG TRƯỜNG CỐNG ==============================
{ [[0, 11.25, 80, 17.5], [0, -13.25, 80, 13.5], [-35, -2, 10, 9], [35, -2, 10, 9]].forEach(([x, z, w, d]) => box(CG, w, 0.2, d, P('brown_mud_02', [w / 7, d / 7]), x, -0.1, z));
  // hào đào: hai vách bùn + ván chống + thanh giằng
  const PIT = group(CG, 0, 0, -2); box(PIT, 60, 0.2, 9, P('brown_mud_02', [10, 2], { color: '#8a7a60' }), 0, -6, 0); [-1, 1].forEach((s) => { box(PIT, 60, 6, 0.4, P('brown_mud_02', [10, 1]), 0, -3, s * 4.5); for (let x = -29; x <= 29; x += 1.2) box(PIT, 0.9, 6, 0.12, P('dark_wooden_planks', [1, 2], { color: '#9a7a50' }), x, -3, s * 4.25); }); for (let x = -27; x <= 27; x += 6) { box(PIT, 0.3, 0.3, 9, P('dark_wooden_planks', [1, 3]), x, -1.2, 0); box(PIT, 0.3, 0.3, 9, P('dark_wooden_planks', [1, 3]), x, -4.0, 0); }
  // ống cống gạch hình quả trứng đang xây dở (đoạn hoàn thiện + đoạn còn vòm khung gỗ)
  const egg = (r) => { const pts = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2, s = Math.sin(a) > 0 ? 1.0 : 0.62; pts.push(new THREE.Vector2(Math.cos(a) * r * (Math.sin(a) > 0 ? 1 : 0.78), Math.sin(a) * r * 1.25 * s)); } return pts; };
  const shape = new THREE.Shape(egg(3.0)); shape.holes.push(new THREE.Path(egg(2.4).reverse()));
  const brickM = P('brick_4', [2, 2], { color: '#c98a5a' }); const tube = mesh(PIT, new THREE.ExtrudeGeometry(shape, { depth: 26, bevelEnabled: false, curveSegments: 24 }), brickM, -14, -2.6, 0); tube.rotation.y = Math.PI / 2; tube.position.x = -26;
  for (let k = 0; k < 6; k++) { const rib = mesh(PIT, new THREE.TorusGeometry(2.9, 0.18, 6, 20, Math.PI), P('dark_wooden_planks', [1, 1]), 2 + k * 3.2, -2.6, 0); rib.rotation.y = Math.PI / 2; } for (let k = 0; k < 4; k++) box(PIT, 18, 0.2, 0.3, P('dark_wooden_planks', [4, 1]), 10, -2.6 + Math.sin(k * 0.6) * 2.6, -2.4 + k * 1.6);
  // chồng gạch, xe cút kít, cần trục gỗ, giàn giáo, thang, đèn bão, xẻng
  const BRK = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.15, 0.22), paint('#b86a44', { roughness: 0.9 }), 900); const M = new THREE.Matrix4(); let n = 0; [[-16, 6], [-10, 7], [18, 6.5], [24, 7.2]].forEach(([cx, cz]) => { for (let l = 0; l < 9; l++) for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) { M.makeRotationY(l % 2 ? Math.PI / 2 : 0); M.setPosition(cx + (l % 2 ? b * 0.24 : a * 0.48), 0.08 + l * 0.16, cz + (l % 2 ? a * 0.48 : b * 0.24)); BRK.setMatrixAt(n++, M); } }); BRK.count = n; BRK.castShadow = BRK.receiveShadow = true; CG.add(BRK);
  const barrow = (x, z, r) => { const g = group(CG, x, 0, z); g.rotation.y = r; const t = box(g, 1.4, 0.5, 0.9, P('dark_wooden_planks', [1, 1], { color: '#9a7a50' }), 0, 0.8, 0); for (let k = 0; k < 8; k++) box(g, 0.46, 0.15, 0.22, paint('#b86a44'), -0.4 + (k % 3) * 0.4, 1.12, -0.2 + Math.floor(k / 3) * 0.24); const w = cyl(g, 0.4, 0.4, 0.15, IRON, 0.95, 0.4, 0, 16); w.rotation.x = Math.PI / 2; [-0.35, 0.35].forEach((dz) => { box(g, 1.6, 0.08, 0.08, P('dark_wooden_planks', [1, 1]), -1.1, 0.75, dz); box(g, 0.08, 0.7, 0.08, P('dark_wooden_planks', [1, 1]), -0.4, 0.35, dz); }); };
  barrow(-6, 7.5, 0.3); barrow(12, 8.2, -0.5);
  const CR = group(CG, 6, 0, 8); box(CR, 0.5, 14, 0.5, P('dark_wooden_planks', [1, 4]), 0, 7, 0); const jib = box(CR, 10, 0.4, 0.4, P('dark_wooden_planks', [3, 1]), -3.5, 13, 0); jib.rotation.z = 0.12; box(CR, 0.3, 9, 0.3, P('dark_wooden_planks', [1, 3]), 1.6, 4.5, 0).rotation.z = -0.25; cyl(CR, 0.02, 0.02, 7, paint('#8a7a5a'), -7.6, 9.6, 0, 6); box(CR, 1.0, 0.6, 1.0, P('dark_wooden_planks', [1, 1]), -7.6, 6.0, 0); globalThis.CRANEHOOK = CR;
  kn(CG, 'scaffolding-structure', -22, 0, 7, 9, 0); kn(CG, 'scaffolding-poles', 28, 0, 6, 9, 0.3);
  [[-2, 4.6], [16, 4.6]].forEach(([x, z]) => { const l = group(CG, x, -6, z); l.rotation.x = -0.25; [-0.4, 0.4].forEach((dx) => box(l, 0.1, 8, 0.1, P('dark_wooden_planks', [1, 2]), dx, 4, 0)); for (let k = 0; k < 12; k++) box(l, 0.8, 0.08, 0.08, P('dark_wooden_planks', [1, 1]), 0, 0.5 + k * 0.6, 0); });
  [[-12, 4.9], [8, -6.8], [20, 4.9]].forEach(([x, z]) => kn(CG, 'tool-shovel', x, 0, z, 2.4, R11() * 3)); [[-8, -7], [22, -7.2]].forEach(([x, z]) => kn(CG, 'barrel', x, 0, z, 1.3));
  // nền xa: sông + toà quốc hội nhỏ phía sau (bóng dáng)
  const back = group(CG, 0, 0, -40); box(back, 140, 0.3, 30, new THREE.MeshStandardMaterial({ color: '#7a7a4a', roughness: 0.3 }), 0, -1.5, 0); for (let i = 0; i < 20; i++) { const h = 10 + (i % 4) * 3; box(back, 6, h, 4, STONE([1, 2]), -60 + i * 6.4, h / 2, -18); const c = mesh(back, new THREE.ConeGeometry(0.4, 2.4, 4), STONE([1, 1]), -57 + i * 6.4, h + 1.2, -16); } const ct = box(back, 6, 40, 6, STONE([1, 4]), 70, 20, -18); const cs = mesh(back, new THREE.ConeGeometry(5, 12, 4), P('roof_slates_02', [1, 1], { color: '#4f5a66' }), 70, 46, -18); cs.rotation.y = Math.PI / 4;
}


{ // công trường: thêm đống đất, ván bắc qua hố, lều gỗ, hàng rào, đèn bão, xô, dây thừng, đống ván
  const MUD = P('brown_mud_02', [2, 2], { color: '#8a6a4a' });
  [[-20, 10.5, 2.4], [-6, 12, 1.8], [22, 11, 2.8], [30, -12, 2.2], [-28, -12, 1.6]].forEach(([x, z, r]) => { const m = mesh(CG, new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), MUD, x, -0.05, z); m.scale.y = 0.55; });
  [-18, 4, 20].forEach((x) => { for (let k = 0; k < 5; k++) box(CG, 0.5, 0.12, 9.4, P('dark_wooden_planks', [1, 3], { color: '#a8865a' }), x + k * 0.52, 0.08, -2); });
  const hut = group(CG, -30, 0, 12); box(hut, 6, 4.4, 5, P('green_rough_planks', [3, 2], { color: '#9a8a6a' }), 0, 2.2, 0); const rf = box(hut, 6.8, 0.2, 6, P('dark_wooden_planks', [3, 3]), 0, 4.7, 0); rf.rotation.x = 0.12; box(hut, 1.4, 2.8, 0.1, P('dark_wooden_planks', [1, 2]), 1.2, 1.4, 2.55); plane(hut, 1.2, 0.9, new THREE.MeshStandardMaterial({ color: '#2b3550' }), -1.4, 2.6, 2.52);
  const sign = plane(hut, 4.4, 1.0, new THREE.MeshBasicMaterial({ map: label('METROPOLITAN BOARD OF WORKS', 768, 120, { bg: '#efe6cf', color: '#241726', font: '700 44px Georgia' }) }), 0, 3.9, 2.56);
  for (let x = -38; x <= 38; x += 2.4) { cyl(CG, 0.08, 0.08, 2.2, P('dark_wooden_planks', [1, 1]), x, 1.1, 18, 6); } box(CG, 76, 0.12, 0.08, P('dark_wooden_planks', [10, 1]), 0, 1.9, 18); box(CG, 76, 0.12, 0.08, P('dark_wooden_planks', [10, 1]), 0, 1.0, 18);
  [[-16, 4.7], [6, 4.7], [24, -7]].forEach(([x, z]) => { const l = group(CG, x, 0, z); cyl(l, 0.04, 0.04, 1.6, IRON, 0, 0.8, 0, 6); const lp = group(l, 0, 1.7, 0); cyl(lp, 0.18, 0.22, 0.4, IRON, 0, 0, 0, 8); mesh(lp, new THREE.CylinderGeometry(0.16, 0.16, 0.34, 8), new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: 0.6 }), 0, 0.05, 0, false); });
  for (let k = 0; k < 4; k++) { const b = group(CG, -12 + k * 9, -6, -2 + (k % 2 ? 2 : -2)); cyl(b, 0.35, 0.28, 0.6, P('dark_wooden_planks', [1, 1]), 0, 0.3, 0, 12); torus(b, 0.34, 0.03, IRON, 0, 0.5, 0).rotation.x = Math.PI / 2; }
  { const st = group(CG, 26, 0, 9); for (let l = 0; l < 6; l++) for (let k = 0; k < 4; k++) { const b = box(st, 4.2, 0.15, 0.5, P('dark_wooden_planks', [2, 1], { color: '#a8865a' }), 0, 0.08 + l * 0.16, k * 0.55); b.rotation.y = (l % 2) * 0.05; } }
  const rope = []; for (let k = 0; k <= 16; k++) { const u = k / 16; rope.push(new THREE.Vector3(-30 + u * 60, 3.5 - 1.2 * Math.sin(u * Math.PI), 3.0)); } CG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rope), new THREE.LineBasicMaterial({ color: '#8a7a5a' })));
  for (let k = 0; k < 8; k++) { const f = plane(CG, 0.5, 0.6, new THREE.MeshStandardMaterial({ color: ['#c0392b', '#f2c230'][k % 2], side: THREE.DoubleSide }), -26 + k * 7.5, 2.8 - 0.9 * Math.sin((k + 0.5) / 8 * Math.PI), 3.0); f.userData.noInk = true; }
}

// ================== v2 (sau duyệt): thêm chi tiết cho 4 bối cảnh ==================
{ // --- TOÀ QUỐC HỘI: khối nhô có đầu hồi, hốc tượng, khung cửa nhô, cửa sổ mái, chóp nhỏ trên mái; gian khác nhau ---
  const PAL2 = group(SO, 0, -2.2, -78), stone = STONE([1, 2]), stoneD = STONE([1, 2], '#cdb784'), roofM = P('roof_slates_02', [2, 2], { color: '#5f6a76' });
  const NB = 34, BW = 4.2;
  [-14, -5, 5, 14].forEach((bi) => { const x = bi * BW, pv = group(PAL2, x, 3.2, 2.2);   // khối nhô (pavilion)
    box(pv, BW * 3, 30, 3.4, STONE([3, 3], '#e0cc98'), 0, 15, 0);
    const gab = mesh(pv, new THREE.CylinderGeometry(0.01, BW * 1.7, 7, 3, 1), stone, 0, 33.4, 0.6); gab.rotation.z = Math.PI; gab.rotation.y = Math.PI / 2; gab.scale.set(1, 1, 0.35); gab.rotation.x = Math.PI;
    const gw = plane(pv, 3.2, 8, new THREE.MeshStandardMaterial({ map: GWIN }), 0, 22, 1.72); [-1, 1].forEach((s) => { cyl(pv, 0.5, 0.6, 33, stone, s * BW * 1.5, 16.5, 1.4, 8); const pn = mesh(pv, new THREE.ConeGeometry(0.7, 5, 8), stone, s * BW * 1.5, 35.5, 1.4); });
    for (let k = -1; k <= 1; k++) { const w = plane(pv, 2.2, 4.4, new THREE.MeshStandardMaterial({ map: GWIN }), k * BW, 8, 1.72); } });
  for (let i = 0; i < NB; i++) { const x = (i - (NB - 1) / 2) * BW; if (i % 4 === 1) { const n = group(PAL2, x - BW / 2, 3.2 + 12.5, 1.55); box(n, 1.0, 3.6, 0.5, stoneD, 0, 0, 0); const st = mesh(n, new THREE.CapsuleGeometry(0.28, 1.4, 4, 8), STONE([1, 1], '#ece0c0'), 0, -0.2, 0.25); sph(n, 0.24, STONE([1, 1], '#ece0c0'), 0, 0.95, 0.25); const cp = mesh(n, new THREE.ConeGeometry(0.6, 1.2, 4), stoneD, 0, 2.3, 0.1); cp.rotation.y = Math.PI / 4; }
    [5, 12.5, 20].forEach((y, r) => { const f = group(PAL2, x, 3.2 + y, 1.6); box(f, 0.25, r === 1 ? 6.4 : 5.2, 0.35, stoneD, -1.3, 0, 0); box(f, 0.25, r === 1 ? 6.4 : 5.2, 0.35, stoneD, 1.3, 0, 0); const ar = mesh(f, new THREE.TorusGeometry(1.3, 0.14, 6, 12, Math.PI), stoneD, 0, (r === 1 ? 3.2 : 2.6), 0.05); });
    if (i % 3 === 0) { const d = group(PAL2, x, 3.2 + 30.6, -2.5); box(d, 1.8, 2.2, 1.6, stone, 0, 0, 0); const dr = mesh(d, new THREE.ConeGeometry(1.4, 1.8, 4), roofM, 0, 2.0, 0); dr.rotation.y = Math.PI / 4; plane(d, 1.0, 1.4, new THREE.MeshStandardMaterial({ map: GWIN }), 0, 0, 0.81); }
    if (i % 2 === 0) { const sp = mesh(PAL2, new THREE.ConeGeometry(0.25, 2.6, 6), IRON, x, 3.2 + 34.2, -4); } }
  for (let k = 0; k < 8; k++) { const cx = -60 + k * 17, ch = box(PAL2, 1.4, 6, 1.4, STONE([1, 2], '#c9b384'), cx, 3.2 + 35, -6); }
  for (let x = -70; x <= 70; x += 1.6) box(PAL2, 0.2, 0.9, 0.2, IRON, x, 3.2 + 33.6, -4);   // lan can sắt trên đỉnh mái
  for (let x = -70; x <= 70; x += 14) gasLamp(PAL2, x, 7.5, 6);
}
{ // --- SÔNG: mặt nước gợn thật (lưới có độ phân giải, sóng trong update), bãi bùn nước rút sát kè, thuyền neo, sà lan, tàu hơi nước, phao ---
  const geo = new THREE.PlaneGeometry(400, 120, 120, 40); const wm = SO.children.find((o) => o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 400 && o.geometry.parameters.height === 120);
  if (wm) { wm.geometry.dispose(); wm.geometry = geo; globalThis.RIVERGEO = geo; globalThis.RIVER0 = Float32Array.from(geo.attributes.position.array); }
  const mudF = mesh(SO, new THREE.PlaneGeometry(200, 5, 40, 2), P('brown_mud_02', [40, 1], { color: '#7a6a4a' }), 0, -2.05, -3.4, false); mudF.rotation.x = -Math.PI / 2; mudF.receiveShadow = true;
  for (let i = 0; i < 30; i++) kn(SO, ['rock_smallA', 'log', 'crate', 'barrel'][i % 4], -80 + R11() * 160, -2.1, -2.2 - R11() * 2.4, [0.6, 1.6, 0.7, 0.8][i % 4], R11() * 6, true);
  const barge = (x, z, r) => { const g = group(SO, x, -2.2, z); g.rotation.y = r; box(g, 14, 1.6, 4.4, P('dark_wooden_planks', [6, 1], { color: '#7a5a3a' }), 0, 0.6, 0); box(g, 14.2, 0.2, 4.6, P('dark_wooden_planks', [6, 2], { color: '#5a3a22' }), 0, 1.45, 0); for (let k = 0; k < 6; k++) { const s = mesh(g, new THREE.SphereGeometry(0.9, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), paint(['#e8e4cc', '#d8d2b8'][k % 2], { roughness: 1 }), -5 + k * 2, 1.5, (k % 2 - 0.5) * 1.6); } cyl(g, 0.12, 0.12, 9, P('dark_wooden_planks', [1, 3]), 4, 5.5, 0, 6); return g; };
  barge(-46, -22, 0.1); barge(38, -34, -0.15);
  const steam = group(SO, 0, -2.2, -40); steam.rotation.y = 0.05; box(steam, 22, 2.4, 5, paint('#2e3442', { roughness: 0.6 }), 0, 1.0, 0); box(steam, 22.4, 0.3, 5.4, P('dark_wooden_planks', [8, 2]), 0, 2.3, 0); box(steam, 8, 2.4, 3.6, paint('#e8e2d0'), -2, 3.6, 0); cyl(steam, 0.7, 0.8, 7, paint('#c0392b', { roughness: 0.5 }), 1.5, 7.5, 0, 14); cyl(steam, 0.75, 0.75, 0.8, paint('#241726'), 1.5, 11.2, 0, 14); [-1, 1].forEach((s) => { const wh = mesh(steam, new THREE.CylinderGeometry(2.6, 2.6, 1.0, 16, 1, true), paint('#7a1f2a', { side: THREE.DoubleSide }), 2, 1.6, s * 3.0); wh.rotation.x = Math.PI / 2; });
  for (let k = 0; k < 6; k++) { const s = spr(SO, '#5a5650', 0.5, false); s.userData.base = [1.5, 12 + k * 1.6, k * 1.7]; s.userData.stack = steam; SMOKES.push(s); s.position.set(1.5, 12 + k * 2, -40); s.scale.set(3 + k, 2.5 + k, 1); }
  globalThis.STEAMER = steam; [[-20, -10], [26, -16], [60, -12]].forEach(([x, z]) => { const b = group(SO, x, -2.3, z); cyl(b, 0.6, 0.6, 1.0, paint('#c0392b'), 0, 0.2, 0, 12); cyl(b, 0.05, 0.05, 1.6, IRON, 0, 1.4, 0, 6); globalThis.BUOYS = (globalThis.BUOYS || []).concat([b]); });
  for (let k = 0; k < 4; k++) { const st = group(SO, -70 + k * 45, -2.2, -2.6); for (let j = 0; j < 4; j++) cyl(st, 0.22, 0.25, 5, P('dark_wooden_planks', [1, 2]), j * 0.9 - 1.3, 1.2, 0, 8); box(st, 4, 0.3, 2.2, P('dark_wooden_planks', [2, 1]), 0, 3.7, -0.6); kn(st, 'boat-row-small', 0, 0, -3.4, 1.6, 1.4, true); }
}
{ // --- PHÒNG HỌP: tường sau có dãy vòm Gothic + cửa kính màu, ghế da nút bọc + tay vịn, mũ và giấy trên ghế, khán giả trên ban công ---
  const stain = canvasTex(256, 512, (g) => { g.fillStyle = '#d9c38e'; g.fillRect(0, 0, 256, 512); const cols = ['#c0392b', '#2f5f9f', '#e0b040', '#2e8a5a', '#7d3a8a']; for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { g.fillStyle = cols[(r * 3 + c) % 5]; g.fillRect(30 + c * 33, 60 + r * 31, 31, 29); } g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(28, 500); g.lineTo(28, 150); g.quadraticCurveTo(30, 40, 128, 18); g.quadraticCurveTo(226, 40, 228, 150); g.lineTo(228, 500); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#d9c38e'; g.fillRect(0, 0, 256, 512); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#3a2a1e'; g.lineWidth = 5; for (let c = 1; c < 6; c++) { g.beginPath(); g.moveTo(30 + c * 33, 60); g.lineTo(30 + c * 33, 500); g.stroke(); } });
  for (let k = -3; k <= 3; k++) { const a = group(HO, k * 4.1, 0, -17.8); box(a, 0.45, 15, 0.5, OAK, -2.05, 7.5, 0); const ar = mesh(a, new THREE.TorusGeometry(2.0, 0.22, 6, 14, Math.PI), OAK, 0, 13.5, 0.05); if (Math.abs(k) <= 1) { const w = plane(a, 3.0, 6.5, new THREE.MeshStandardMaterial({ map: stain, emissive: '#ffffff', emissiveMap: stain, emissiveIntensity: 0.5 }), 0, 10.5, 0.1); } else { box(a, 3.6, 6.5, 0.2, P('dark_wooden_planks', [2, 3], { color: '#8a5a34' }), 0, 3.25, 0.05); for (let r = 0; r < 3; r++) box(a, 3.0, 0.08, 0.1, OAK, 0, 1.4 + r * 2, 0.2); } }
  [-1, 1].forEach((side) => { for (let r = 0; r < 5; r++) { const x = side * (4.2 + r * 2.0), y = r * 0.9; for (let z = -14; z <= 18; z += 2.4) for (let h = 0; h < 2; h++) sph(HO, 0.06, paint('#1f4a30'), x + side * 0.62, y + 1.3 + h * 0.5, z + 1.2); for (let z = -14; z <= 18; z += 8) box(HO, 1.6, 0.9, 0.18, OAK, x, y + 1.4, z); } });
  const hatM = paint('#241726', { roughness: 0.5 }); [[-4.2, -10], [-6.2, 4], [4.2, 8], [8.2, -12]].forEach(([x, z]) => { const h = group(HO, x, 0, z); h.position.y = (Math.abs(x) - 4.2) / 2 * 0.9 + 1.22; cyl(h, 0.5, 0.5, 0.06, hatM, 0, 0, 0, 16); cyl(h, 0.32, 0.34, 0.8, hatM, 0, 0.42, 0, 16); });
  for (let k = 0; k < 10; k++) { const pp = box(HO, 0.8, 0.02, 1.0, paint('#f4efe0'), (k % 2 ? 4.2 : -4.2) + (R11() - 0.5) * 0.6, 1.23, -14 + k * 3.2); pp.rotation.y = R11() - 0.5; }
  [-1, 1].forEach((side) => { for (let z = -16; z <= 20; z += 1.6) { const hd = sph(HO, 0.34, paint('#f4efe0'), side * 13.6, 8.6, z); const bd = cyl(HO, 0.32, 0.42, 1.0, paint(['#2a2433', '#3f5a46', '#6b4630', '#283a6b'][Math.floor((z + 16) / 1.6) % 4]), side * 13.6, 7.9, z, 8); } });
}
{ // --- CÔNG TRƯỜNG: máy bơm hơi nước (nồi hơi + ống khói nhả khói), đống ống cống gạch đúc sẵn, xe chở đất, thêm giàn giáo, ván bắc ---
  const EN = group(CG, -14, 0, 12); cyl(EN, 1.3, 1.3, 4.4, paint('#2e3442', { metalness: 0.4, roughness: 0.5 }), 0, 1.6, 0, 18).rotation.z = Math.PI / 2; for (let k = -1; k <= 1; k++) torus(EN, 1.32, 0.08, BRASS, k * 1.4, 1.6, 0).rotation.y = Math.PI / 2; cyl(EN, 0.35, 0.4, 6, paint('#241726'), 1.6, 5.4, 0, 12); const fw = mesh(EN, new THREE.TorusGeometry(1.2, 0.18, 8, 20), IRON, -2.6, 2.2, 1.2); box(EN, 5, 0.3, 3, P('dark_wooden_planks', [2, 1]), 0, 0.15, 0); const wheel = cyl(EN, 0.5, 0.5, 0.2, IRON, -2.6, 2.2, 1.3, 14); wheel.rotation.x = Math.PI / 2; globalThis.FLYW = fw;
  for (let k = 0; k < 7; k++) { const s = spr(CG, '#6a6660', 0.55, false); s.userData.base = [-12.4, 9 + k * 1.4, k * 1.3]; SMOKES.push(s); s.position.set(-12.4, 9 + k * 1.4, 12); s.scale.set(2.5 + k * 0.8, 2 + k * 0.7, 1); }
  for (let k = 0; k < 6; k++) { const pipe = mesh(CG, new THREE.CylinderGeometry(1.1, 1.1, 3.0, 18, 1, true), P('brick_4', [2, 1], { color: '#c98a5a', side: THREE.DoubleSide }), 30 + (k % 3) * 2.3, 1.1 + Math.floor(k / 3) * 1.9, -12 + (k % 2) * 0.2); pipe.rotation.z = Math.PI / 2; }
  const cart = group(CG, -2, 0, 13.5); box(cart, 3.6, 1.2, 2.2, P('dark_wooden_planks', [2, 1], { color: '#8a6a40' }), 0, 1.4, 0); const mud = mesh(cart, new THREE.SphereGeometry(1.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), P('brown_mud_02', [1, 1]), 0, 1.95, 0); mud.scale.set(1.1, 0.4, 0.7); [-1, 1].forEach((s) => { const w = cyl(cart, 0.9, 0.9, 0.18, P('dark_wooden_planks', [1, 1]), 0.4, 0.9, s * 1.2, 16); w.rotation.x = Math.PI / 2; for (let k = 0; k < 6; k++) { const sp = box(cart, 0.08, 1.7, 0.08, P('dark_wooden_planks', [1, 1]), 0.4, 0.9, s * 1.28); sp.rotation.x = 0; sp.rotation.z = k * Math.PI / 6; } }); box(cart, 3.0, 0.12, 0.12, P('dark_wooden_planks', [1, 1]), -3, 1.4, 0);
  kn(CG, 'scaffolding-structure', 14, 0, -9.6, 9, Math.PI); kn(CG, 'scaffolding-structure', -8, 0, -9.6, 9, Math.PI); kn(CG, 'scaffolding-floor', 3, 4.5, -9.6, 0.5, 0, true);
  for (let k = 0; k < 10; k++) kn(CG, ['detail-bricks-type-a', 'detail-bricks-type-b', 'pallet'][k % 3], -30 + R11() * 60, 0, 6 + R11() * 9, 0.6 + (k % 3) * 0.2, R11() * 6, true);
}


// ---------- đạo cụ kể chuyện cho phim ----------
const ACT = plane(HO, 1.6, 2.1, new THREE.MeshStandardMaterial({ map: canvasTex(320, 420, (g) => { g.fillStyle = '#f1ead8'; g.fillRect(0, 0, 320, 420); g.fillStyle = '#241726'; g.font = '900 30px Georgia'; g.textAlign = 'center'; g.fillText('SEWER ACT', 160, 60); g.font = '700 26px Georgia'; g.fillText('1858', 160, 96); g.fillStyle = 'rgba(40,30,40,.5)'; for (let i = 0; i < 12; i++) g.fillRect(40, 130 + i * 20, 240 - (i % 3) * 30, 8); g.fillStyle = '#b02a2a'; g.beginPath(); g.arc(240, 370, 30, 0, 7); g.fill(); g.fillStyle = '#f1ead8'; g.font = '900 16px Georgia'; g.fillText('PASSED', 240, 376); }), roughness: 1 }), 0.9, 1.74, -8.8); ACT.rotation.x = -Math.PI / 2; ACT.rotation.z = 0.1; ACT.visible = false;
const GERMS = Array.from({ length: 8 }, () => { const s = spr(PS, '#ffffff', 0, false, emo('🦠')); s.renderOrder = 6; s.userData.noInk = true; return s; });
const LIME = Array.from({ length: 14 }, () => { const s = spr(SO, '#f4f2ea', 0, false); s.userData.noInk = true; return s; });
const MIAS = Array.from({ length: 14 }, (_, i) => { const s = spr(PS, ['#9fbf5a', '#b8c86a'][i % 2], 0, false); s.userData.noInk = true; s.userData.ph = R11() * 10; return s; });
const STINKICON = spr(SO, '#ffffff', 0, false, emo('🤢')); STINKICON.renderOrder = 6; STINKICON.userData.noInk = true;
const SUNICON = spr(PS, '#ffffff', 0, false, emo('🥵')); SUNICON.renderOrder = 6; SUNICON.userData.noInk = true;
const LIMEBOAT = group(SO, -6, -2.2, -9); kn(LIMEBOAT, 'boat-row-large', 0, 0, 0, 2.0, 0.2, true); { for (let k = 0; k < 3; k++) { const b = mesh(LIMEBOAT, new THREE.SphereGeometry(0.5, 8, 6), paint('#e8e4cc', { roughness: 1 }), -1 + k * 0.8, 0.9, 0.2); b.scale.set(1, 0.7, 0.8); } }
// ---------- vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh (skill nguoi-que-3d-short) ----------
const FG = { lamp: group(SO, 0, -50, 0), crate: group(PS, 0, -50, 0), bricks: group(CG, 0, -50, 0), inkw: group(HO, 0, -50, 0) };
{ const l = gasLamp(FG.lamp, 0, 0, 3.2); }
{ kn(FG.crate, 'crate', 0, 0, 0, 1.0); kn(FG.crate, 'barrel', 0.9, 0, 0.3, 1.2); }
{ for (let l = 0; l < 6; l++) for (let a = 0; a < 3; a++) box(FG.bricks, 0.46, 0.15, 0.22, paint('#b86a44'), a * 0.48, 0.08 + l * 0.16, (l % 2) * 0.1); }
{ box(FG.inkw, 1.2, 0.5, 0.8, paint('#8a5a34'), 0, 0.25, 0); cyl(FG.inkw, 0.12, 0.14, 0.3, paint('#241726'), 0.2, 0.65, 0, 10); const q = cyl(FG.inkw, 0.02, 0.01, 0.9, paint('#f4efe0'), 0.25, 1.0, 0, 6); q.rotation.z = 0.4; }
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


// ====== tập 11 "Cái mũi cứu London" (1858): bờ sông -> phòng họp -> phố -> công trường -> phố/bờ sông; cảnh <= ~3 s ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const bell = (x) => Math.max(0, 1 - Math.abs(x));
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], fan: [[90, 20, 60], [40, -150, 120]], dig: [[90, 140, 80], [60, 290, 160]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const SNIFF = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }, WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const SCARE = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true, extra: noseHanky };
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
const VAR = (b, i, col) => ({ ...b, seed: 1300 + i * 11, outfit: { ...b.outfit, color: col || b.outfit.color } });
// --- nhân vật theo bối cảnh (GY: bờ sông cao 2.05) ---
const nS = makeChar(SO, NGHI, {}, 3.5), runS = [VAR(NGHI2[0], 1), VAR(NGHI2[1], 2), VAR(NGHI, 3, '#5a3a6e')].map((f) => makeChar(SO, f, {}, 3.4)), bS = makeChar(SO, BOY, {}, 2.8), dS = makeChar(SO, DAN, {}, 3.3), cB = makeChar(SO, CN[1], {}, 3.3, 0.9);
const MPS = [NGHI, NGHI2[0], NGHI2[1], VAR(NGHI, 4, '#283a6b'), VAR(NGHI2[0], 5, '#3f5a46'), VAR(NGHI2[1], 6, '#6b4630'), VAR(NGHI, 7, '#5a3a6e'), VAR(NGHI2[0], 8, '#2e3442')];
const h0 = MPS.map((f, i) => makeChar(HO, { ...f, seed: 1400 + i }, {}, 3.4, 1.45)), h1 = MPS.slice(0, 6).map((f, i) => makeChar(HO, { ...f, seed: 1500 + i }, {}, 3.4, 2.35));
const dP = makeChar(PS, DAN, {}, 3.3), bP = makeChar(PS, BOY, {}, 2.8), nP = makeChar(PS, NGHI2[0], {}, 3.4), wP = [VAR(CN[0], 9), VAR(DAN, 10, '#2e5a8a'), VAR(CN[1], 11), VAR(DAN, 12, '#7a3a2a'), VAR(BOY, 13, '#3f5a46')].map((f, i) => makeChar(PS, f, {}, i === 4 ? 2.8 : 3.3));
const zC = makeChar(CG, BAZ, {}, 3.4), cC = Array.from({ length: 9 }, (_, i) => makeChar(CG, VAR(CN[i % 2], 20 + i, ['#efe6d4', '#cfdbe3', '#e8d6a8', '#d8c8b0'][i % 4]), {}, 3.3));
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look ?? [0, z], over: { pose: { armL: armOf(o.armL || 'chin'), armR: armOf(o.armR || 'down'), sitLegs: (c.seated ? 1.45 : 1) / c.Hc * 1400, tilt: o.tilt || 0 }, face: o.face } });
const ROW0 = [[-4.2, -12], [-4.2, -6], [-4.2, 0], [-4.2, 6], [4.2, -10], [4.2, -4], [4.2, 2], [4.2, 8]], ROW1 = [[-6.2, -9], [-6.2, -2], [-6.2, 5], [6.2, -7], [6.2, 0], [6.2, 7]];
function chamber(t, face, o = {}) { h0.forEach((c, i) => { const [x, z] = ROW0[i]; sit(c, x, z, { look: [0, z], face: typeof face === 'function' ? face(i) : face, armL: o.armL ? o.armL(i) : 'chin', armR: o.armR ? o.armR(i) : 'down' }); }); h1.forEach((c, i) => { const [x, z] = ROW1[i]; sit(c, x, z, { look: [0, z], face: typeof face === 'function' ? face(i + 8) : face, armL: o.armL ? o.armL(i + 8) : 'chin', armR: o.armR ? o.armR(i + 8) : 'down' }); }); }
// mốc đổi bối cảnh
const T_PHO = Wq(1) - 0.1, T_SO2 = Wq(2) - 0.1, T_HOP = Wq(5) - 0.1, T_SO3 = Wq(8) - 0.1, T_PHO2 = Wq(10) - 0.1, T_HOP2 = Wq(11) - 0.1, T_CG = Wq(14) - 0.1, T_SO4 = Wq(17) - 0.1, T_PHO3 = Wq(18) - 0.1, T_HOP3 = Wq(21) - 0.1, T_SO5 = Wq(22) - 0.1, T_PHO4 = Wq(23) - 0.1, T_SO6 = Wq(24) - 0.1;
const inR = (a, b, t) => t >= a && t < b;

function direct(t) {
  ST = {}; FLASH = 0;
  if (t < T_PHO || inR(T_SO2, T_HOP, t) || inR(T_SO3, T_PHO2, t) || inR(T_SO4, T_PHO3, t) || inR(T_SO5, T_PHO4, t) || t >= T_SO6) GY = () => 2.05; else GY = () => 0;
  // ================= BỜ SÔNG =================
  if (t < T_PHO) {                                   // câu 0: nghị sĩ bịt mũi; ba nghị sĩ ôm mũ chạy khỏi toà nhà
    ST.stink = 0.7; stand(nS, -3.4, 3.6, { look: [0, -60], face: SNIFF, armL: 'chin' });
    if (t > Wq(0, 8) - 0.2) runS.forEach((c, i) => { const k = (t - Wq(0, 8) + 0.2) * 1.0, x = 8 - k * 3.2 - i * 1.6; stand(c, x, 4.6 + i * 1.1, { look: [x - 4, 4.6], face: i === 1 ? SCARE : SNIFF, armL: 'chin', armR: i === 2 ? 'up' : 'back', walk: t * 14 + i }); });
    if (t > Wq(0, 22)) pop(STINKICON, -3.0, 6.6, 3.8, t - Wq(0, 22), 0.75);
    return;
  }
  if (t < T_SO2) {                                   // câu 1: Luân Đôn nóng như thiêu (phố)
    stand(dP, -1.6, 6.6, { look: [10, 4], face: { eyes: 'closed', brows: true, brow: 8, mouth: 'o', sweat: true }, armL: 'fan', tilt: 0.04 * Math.sin(t * 9) });
    stand(bP, 1.4, 5.4, { look: [10, 4], face: { eyes: 'bored', brows: true, brow: 8, mouth: 'o', sweat: true }, armL: 'fan' }); stand(nP, 2.6, 9.4, { look: [10, 4], face: { ...BRD, sweat: true }, armL: 'fan' });
    pop(SUNICON, -1.6, 4.9, 6.6, t - T_PHO, 0.7);
    return;
  }
  if (t < T_HOP) {                                   // câu 2-4: ống xả đổ ra sông, khí hôi bốc, cậu bé bán báo, toà quốc hội bên bờ
    ST.stink = t > Wq(3) - 0.1 ? 1.0 : 0.6;
    if (t > Wq(3) - 0.1) stand(bS, 3.2, 3.8, { look: [6, 10], face: { eyes: 'wide', brows: true, browUp: 8, mouth: t % 0.3 > 0.15 ? 'o' : 'laugh' }, armL: 'wave', armR: 'hold', prop: kit11({ paper: 'R' }) });
    if (t > Wq(4) - 0.1) { stand(nS, -2.6, 4.2, { look: [0, -60], face: SNIFF, armL: 'chin' }); stand(dS, 1.2, 5.6, { look: [0, -60], face: SNIFF, armL: 'chin', armR: 'hold', prop: kit11({ basket: 'R' }) }); }
    return;
  }
  // ================= PHÒNG HỌP =================
  if (t < T_SO3) {                                   // câu 5-7: họp bịt mũi; rèm tẩm vôi; không ăn thua
    ST.limeCurt = t > Wq(6, 3) ? 1 : 0;
    chamber(t, (i) => (t > Wq(7) - 0.1 ? { eyes: 'closed', brows: true, brow: 12, mouth: 'frown', extra: noseHanky, sweat: i % 3 === 0 } : SNIFF));
    return;
  }
  if (t < T_PHO2) {                                  // câu 8-9: đổ hàng trăm tấn vôi xuống sông; vẫn không ăn thua
    ST.boat = 1; ST.lime = t < Wq(9) - 0.1 ? 1 : 0; ST.stink = t > Wq(9) - 0.1 ? 1.2 : 0.8; GY = () => 2.05;
    cB.show(-6.4, -8.4, 'idle', { y: -1.3, face: [-6, -6], over: { pose: { armL: armOf('dig'), armR: armOf('dig'), sitLegs: 0.001, bow: 0.15 }, face: { eyes: 'closed', brows: true, brow: 8, mouth: 'frown', extra: noseHanky } } });
    if (t > Wq(9) - 0.1) stand(nS, -2.4, 3.4, { look: [0, -60], face: { eyes: 'closed', brows: true, brow: 14, mouth: 'frown', extra: noseHanky, sweat: true }, armL: 'chin', tilt: 0.05 * Math.sin(t * 12) });
    return;
  }
  if (t < T_HOP2) {                                  // câu 10: ai cũng tin bệnh lây qua mùi hôi (khí độc xanh trôi trên phố)
    ST.mias = 1; stand(dP, -6, 6.6, { look: [-14, 6], face: SCARE, armL: 'chin' }); stand(bP, -1, 5.4, { look: [-14, 6], face: SCARE, armL: 'chin' }); wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [-30, 4], face: SNIFF, armL: 'chin', walk: t * 11 + i }));
    return;
  }
  if (t < T_CG) {                                    // câu 11-13: sợ chết; quốc hội làm việc nhanh (giơ tay biểu quyết); luật thông qua
    const vote = t > Wq(12, 10) - 0.1; ST.act = t > Wq(13) - 0.12 ? t - Wq(13) + 0.13 : 0;
    chamber(t, (i) => (vote ? { eyes: 'wide', brows: true, browUp: 6, mouth: i % 2 ? 'o' : 'laugh' } : SCARE), { armL: (i) => (vote ? 'up' : 'chin'), armR: (i) => (vote && i % 2 ? 'up' : 'down') });
    return;
  }
  // ================= CÔNG TRƯỜNG =================
  if (t < T_SO4) {                                   // câu 14-16: kỹ sư Ba-dôn-giét; đào cống dọc bờ sông; hàng nghìn công nhân, hàng triệu viên gạch
    stand(zC, -4, 8.6, { look: t > Wq(15) ? [0, -2] : [6, 14], face: { eyes: 'bored', brows: true, brow: -8, mouth: 'dash' }, armL: t > Wq(14, 4) ? 'point' : 'down', armR: 'hold', prop: kit11({ plans: 'R' }) });
    cC.forEach((c, i) => { const inPit = i < 5, x = -22 + i * 5.2, z = inPit ? -2 + (i % 2 ? 2.4 : -2.2) : 6.0 + (i % 2) * 2.4, dig = Math.sin(t * 5 + i * 1.3);
      c.show(x, inPit ? -2 + (i % 2 ? 5.4 : -5.4) : z, 'idle', { y: 0, face: [x + 3, z - 3], over: { pose: { armL: armOf(dig > 0 ? 'dig' : 'hold'), armR: armOf(dig > 0 ? 'dig' : 'hold'), bow: 0.12 + 0.1 * dig }, face: i % 3 ? BRD : { eyes: 'bored', brows: true, brow: -6, mouth: 'dash', sweat: true }, prop: kit11({ shovel: 'R' }) } }); });
    if (globalThis.CRANEHOOK) CRANEHOOK.rotation.y = 0.3 * Math.sin(t * 0.5);
    return;
  }
  if (t < T_PHO3) {                                  // câu 17: mùi hôi biến mất (bờ sông sạch)
    ST.stink = 0; stand(nS, -2.4, 3.6, { look: [0, -60], face: { eyes: 'happy', brows: false, mouth: 'smile' }, armL: 'up', armR: 'down', tilt: -0.06 });
    return;
  }
  if (t < T_HOP3) {                                  // câu 18-20: dịch tả chấm dứt; bạn thấy đấy (vòi bơm); nước nhiễm bẩn (vi trùng)
    ST.germs = t > Wq(20) - 0.1 ? t - Wq(20) + 0.1 : 0;
    if (t < Wq(19) - 0.1) { wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [10, 4], face: i % 2 ? LAUGH : HAPPY, armL: i % 2 ? 'wave' : 'down', walk: t * 11 + i })); stand(dP, -8, 6.6, { look: [10, 4], face: LAUGH, armL: 'wave', armR: 'hold', prop: kit11({ basket: 'R' }) }); stand(bP, 0, 5.2, { look: [10, 4], face: LAUGH, armL: 'up', armR: 'hold', prop: kit11({ paper: 'R' }) }); }
    else stand(bP, 2.4, 4.2, { look: [4, 6.4], face: t > Wq(20) ? WIDE : { eyes: 'bored', brows: true, mouth: 'dash' }, armL: t > Wq(20) ? 'chin' : 'hold' });
    return;
  }
  if (t < T_SO5) {                                   // câu 21: làm đúng việc vì lý do sai (nghị sĩ tự mãn)
    chamber(t, (i) => (i === 0 ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -3 } : { eyes: 'bored', brows: false, mouth: 'smile' }), { armL: () => 'back', armR: () => 'back' });
    return;
  }
  if (t < T_PHO4) {                                  // câu 22: chỉ muốn thoát khỏi cái mùi (hít một hơi bên bờ sông)
    ST.stink = 0; stand(nS, -2.4, 3.6, { look: [0, -60], face: { eyes: 'closed', brows: false, mouth: 'smile' }, armL: 'up', armR: 'up', tilt: -0.08 });
    return;
  }
  if (t < T_SO6) {                                   // câu 23: cứu hàng chục nghìn người (phố đông vui)
    wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [10, 4], face: i % 2 ? LAUGH : HAPPY, armL: 'wave', walk: t * 11 + i })); stand(dP, -8, 6.6, { look: [10, 4], face: LAUGH, armL: 'wave' }); stand(bP, 0, 5.2, { look: [10, 4], face: LAUGH, armL: 'up', armR: 'up' }); stand(nP, 6, 2.4, { look: [10, 4], face: HAPPY, armL: 'wave' });
    return;
  }
  // câu 24: cú lật — nghị sĩ ngẩng mũi đầy tự hào trước toà quốc hội
  ST.stink = 0; stand(nS, -1.6, 4.0, { look: [0, -60], face: t > Wq(24, 10) ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -4 } : { eyes: 'closed', brows: false, mouth: 'smile' }, armL: 'hip', armR: 'hip', tilt: -0.1 });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
// bờ sông (mặt đi 2.05)
cut(0, 'song', 'song', [-12, 9.0, 22], [4, 14, -70], [-10, 7.6, 18], [4, 13, -70], 54, 52, 0.003);
cut(Wq(0, 8) - 0.2, 'song', 'song', [-6.0, 4.6, 14], [2.0, 4.0, 4.6], [-5.6, 4.6, 13], [0.0, 4.0, 4.6], 44, 44, 0.004);
cut(Wq(0, 20) - 0.1, 'song', 'song', [-1.2, 5.4, 12.4], [-3.4, 4.6, 3.6], [-1.4, 5.4, 11.6], [-3.4, 4.7, 3.6], 38, 36, 0.008, { fg: ['lamp', 1] });
cut(T_PHO, 'pho', 'pho', [0, 4.0, -3.0], [0, 3.2, 6.5], [0, 4.0, -2.2], [0, 3.3, 6.5], 48, 46, 0.004);
cut(T_SO2, 'song', 'song', [-13, 1.0, -10], [-18, 0.6, -1.4], [-13.6, 1.0, -9], [-18, 0.6, -1.4], 44, 42, 0.004);
cut(Wq(2, 9) - 0.1, 'song', 'song', [0, 9.0, 8.0], [0, -1.5, -14], [0, 8.4, 6.6], [0, -1.6, -14], 50, 48, 0.003);
cut(Wq(3) - 0.1, 'song', 'song', [7.0, 4.8, 11.5], [3.2, 4.2, 3.8], [6.6, 4.8, 10.8], [3.2, 4.3, 3.8], 40, 38, 0.006, { fg: ['lamp', -1] });
cut(Wq(4) - 0.1, 'song', 'song', [-1.0, 3.6, 14], [0, 16, -76], [-0.6, 3.8, 13], [0, 17, -76], 50, 50, 0.003);
// phòng họp
cut(T_HOP, 'hop', 'hop', [0, 6.6, 19.5], [0, 3.6, -8], [0, 6.2, 17.5], [0, 3.6, -8], 50, 48, 0.003);
cut(Wq(6) - 0.1, 'hop', 'hop', [-2.0, 6.0, 9.0], [-14.4, 10.5, 2.0], [-2.4, 6.0, 8.0], [-14.4, 10.5, 1.0], 46, 44, 0.004);
cut(Wq(7) - 0.1, 'hop', 'hop', [-0.6, 3.4, 2.4], [-4.2, 3.0, 0.0], [-0.8, 3.4, 2.0], [-4.2, 3.1, 0.0], 38, 36, 0.008);
// thuyền đổ vôi + vẫn không ăn thua
cut(T_SO3, 'song', 'song', [-1.6, 7.4, 1.4], [-6.4, -1.6, -8.6], [-2.2, 7.0, 0.6], [-6.4, -1.6, -8.6], 44, 42, 0.004);
cut(Wq(9) - 0.1, 'song', 'song', [-0.8, 5.2, 9.0], [-2.4, 4.6, 3.4], [-1.0, 5.2, 8.4], [-2.4, 4.7, 3.4], 36, 34, 0.008);
// phố: khí độc
cut(T_PHO2, 'pho', 'pho', [14, 4.4, 5.0], [-14, 3.4, 4.0], [12, 4.4, 4.6], [-14, 3.4, 4.0], 46, 46, 0.004);
// phòng họp: sợ chết, biểu quyết nhanh, luật
cut(T_HOP2, 'hop', 'hop', [3.0, 5.0, 12], [-4.2, 3.2, 0], [2.6, 5.0, 11], [-4.2, 3.2, 0], 42, 40, 0.005);
cut(Wq(12) - 0.1, 'hop', 'hop', [0, 8.0, 18], [0, 3.0, -6], [0, 7.0, 15], [0, 3.0, -6], 52, 50, 0.003);
cut(Wq(12, 10) - 0.1, 'hop', 'hop', [-3.0, 5.4, 10], [4.2, 3.4, 0], [-2.6, 5.4, 9.4], [4.2, 3.4, 0], 44, 42, 0.004, { shake: 0.004 });
cut(Wq(13) - 0.1, 'hop', 'hop', [0.9, 5.2, -8.6], [0.9, 1.7, -8.82], [0.9, 5.0, -8.61], [0.9, 1.7, -8.82], 40, 39, 0.002, { dof: 0, shake: 0 });
// công trường
cut(T_CG, 'cong', 'cong', [-1.4, 3.4, 15.0], [-4, 2.8, 8.6], [-1.8, 3.4, 14.4], [-4, 2.9, 8.6], 40, 38, 0.006, { fg: ['bricks', 1] });
cut(Wq(15) - 0.1, 'cong', 'cong', [-6, 10, 24], [0, -2.6, -2], [0, 9, 23], [2, -2.6, -2], 52, 50, 0.003);
cut(Wq(15, 8) - 0.1, 'cong', 'cong', [6, 14, 14], [-6, -3, -2], [4, 13.4, 13.6], [-8, -3, -2], 50, 50, 0.003, { dof: 0 });
cut(Wq(16) - 0.1, 'cong', 'cong', [16, 6.0, 22], [-6, 1.0, 2], [12, 6.4, 22], [-8, 1.0, 2], 50, 50, 0.003);
// sông sạch
cut(T_SO4, 'sach', 'song', [-1.0, 5.0, 10.2], [-2.4, 4.8, 3.6], [-1.2, 5.0, 9.6], [-2.4, 4.9, 3.6], 38, 36, 0.008);
// phố vui / vòi bơm / vi trùng
cut(T_PHO3, 'sach', 'pho', [26, 4.0, 5.0], [-6, 4.0, 4.0], [23, 4.4, 4.6], [-6, 4.2, 4.0], 48, 46, 0.004);
cut(Wq(19) - 0.1, 'sach', 'pho', [10.6, 3.4, 1.6], [4.4, 2.8, 6.4], [10.0, 3.4, 2.0], [4.4, 2.9, 6.4], 40, 38, 0.006, { fg: ['crate', 1] });
cut(Wq(20) - 0.1, 'sach', 'pho', [-3.0, 3.6, 2.0], [2.3, 3.0, 4.7], [-2.5, 3.6, 2.2], [2.3, 3.1, 4.7], 36, 34, 0.008);
// phòng họp tự mãn
cut(T_HOP3, 'hop', 'hop', [-1.0, 3.6, 4.0], [-4.2, 3.1, -12], [-1.2, 3.6, 3.0], [-4.2, 3.2, -12], 40, 38, 0.006);
// bờ sông hít thở
cut(T_SO5, 'sach', 'song', [1.6, 4.6, 10.0], [-2.4, 4.8, 3.6], [1.2, 4.6, 9.4], [-2.4, 4.9, 3.6], 40, 38, 0.006);
// phố đông vui (cẩu lên)
cut(T_PHO4, 'sach', 'pho', [24, 3.6, 4.0], [-6, 4.0, 4.0], [22, 9.0, 4.0], [-6, 3.0, 4.0], 48, 52, 0.003);
// cú lật: nghị sĩ trước toà quốc hội, lùi xa
cut(T_SO6, 'sach', 'song', [-0.4, 5.2, 9.0], [-1.6, 5.0, 4.0], [-0.4, 5.2, 8.2], [-1.6, 5.1, 4.0], 38, 36, 0.008);
cut(Wq(24, 10) - 0.1, 'sach', 'song', [-1.0, 5.0, 10.0], [-1.6, 6.0, -20], [-2.0, 9.0, 24.0], [0, 14, -70], 44, 54, 0.003);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 6000));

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
    c.m.material.color.copy(tint); c.m.material.emissive.copy(tint);
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const hp = c.hop ? Math.abs(Math.sin(t * c.hopF + c.phase)) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt) - (c.hop ? (1 - hp) * c.hop * 0.25 : 0);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);
    c.blobM.position.set(c.x, c.y + 0.02, c.z + 0.05); c.blobM.scale.set(c.Hc * 0.3 * (1 - hp * c.hop * 0.4), c.Hc * 0.13, 1);
    c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- tập 11: sông gợn + váng trôi, khí hôi bốc lên, khói ống khói bay, ống xả chảy, rèm tẩm vôi ---
  if (sh.set === 'song') { RIVERTEX.offset.set(t * 0.006, t * 0.01); const sk = ST.stink ?? 0.55;
    if (globalThis.RIVERGEO) { const a = RIVERGEO.attributes.position.array; for (let k = 0; k < a.length; k += 3) { const x = RIVER0[k], y = RIVER0[k + 1]; a[k + 2] = 0.12 * Math.sin(x * 0.35 + t * 1.6) + 0.08 * Math.sin(y * 0.5 - t * 1.1 + x * 0.1); } RIVERGEO.attributes.position.needsUpdate = true; RIVERGEO.computeVertexNormals(); }
    STEAMER.position.x = -60 + ((t * 1.2) % 140); (globalThis.BUOYS || []).forEach((b, i) => { b.rotation.z = 0.12 * Math.sin(t * 1.5 + i); b.position.y = -2.3 + 0.08 * Math.sin(t * 1.3 + i); });
    FUMES.forEach((f, i) => { const [x0, z0, ph] = f.userData.base, u = ((t * 0.18 + ph * 0.1) % 1 + 1) % 1; f.position.set(x0 + Math.sin(t * 0.6 + ph) * 1.5, -1.6 + u * 7, z0); f.scale.set(4 + u * 5, 2 + u * 4, 1); f.material.opacity = sk * 0.5 * Math.sin(u * Math.PI); });
    OUTFALL.forEach((s, i) => { s.scale.set(1 + 0.08 * Math.sin(t * 9 + i), 1, 1); s.visible = (ST.outfall ?? 1) > 0; }); }
  SMOKES.forEach((s) => { const [x0, y0, ph] = s.userData.base; if (s.userData.stack) { s.position.x = s.userData.stack.position.x + x0 + ((t * 0.8 + ph) % 6); s.position.y = y0 - 2.2 + ((t * 0.6 + ph) % 4); return; } s.position.x = x0 + Math.sin(t * 0.2 + ph) * 2 + t * 0.3; s.position.y = y0 + ((t * 0.4 + ph) % 4); });
  if (sh.set === 'cong' && globalThis.FLYW) FLYW.rotation.z = t * 2.4;
  if (sh.set === 'hop') CURT.forEach((c) => { c.material.color.set(ST.limeCurt ? '#e8e4cc' : '#7a1f2a'); c.rotation.z = 0.02 * Math.sin(t * 0.8 + c.position.z); });
  ACT.visible = !!ST.act; if (ST.act) ACT.scale.setScalar(Math.min(1, ST.act * 4));
  GERMS.forEach((g, i) => { if (!ST.germs) { g.material.opacity = 0; return; } const u = ((t * 0.5 + i / 8) % 1); g.position.set(3.4 + Math.sin(i * 2.1 + t) * 0.9, 1.6 + u * 3.0, 5.4 + Math.cos(i * 1.3) * 0.5); g.scale.setScalar(0.45 + 0.2 * Math.sin(t * 3 + i)); g.material.opacity = Math.min(1, ST.germs * 3) * Math.sin(u * Math.PI); });
  LIME.forEach((p, i) => { if (!ST.lime) { p.material.opacity = 0; return; } const u = ((t * 0.9 + i / 14) % 1); p.position.set(-6.6 + i * 0.12, -1.2 - u * 1.6, -8.4 + u * 1.2); p.scale.setScalar(0.6 + u * 1.8); p.material.opacity = 0.85 * (1 - u); });
  MIAS.forEach((m, i) => { if (!ST.mias) { m.material.opacity = 0; return; } const ph = m.userData.ph; m.position.set(-20 + ((t * 1.4 + i * 3.1 + ph) % 40), 1.5 + (i % 4) * 0.8 + Math.sin(t + ph) * 0.4, -1 + (i % 5) * 2.2); m.scale.set(5, 2.6, 1); m.material.opacity = ST.mias * 0.35; });
  LIMEBOAT.visible = !!ST.boat; if (ST.boat) { LIMEBOAT.position.y = -2.2 + 0.06 * Math.sin(t * 1.4); LIMEBOAT.rotation.z = 0.04 * Math.sin(t * 1.1); }
  STINKICON.material.opacity = 0; SUNICON.material.opacity = 0;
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
