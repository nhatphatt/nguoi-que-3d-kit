// Đoạn thử tập 6 "Tuyến tàu lạch cạch". FILE SINH TỰ ĐỘNG bởi build_ep6t.py — sửa ep6_set.js / ep6t_shots.js / ep6t_update.js.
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
import { drawChar, merge, blendSpec, lerpPts, LEGSET, ARMSET, CW, CH, SEAT_Y, FOOT_Y, BASE_H } from './chars3.js';
import * as K from './kit.js';
import * as Wd from './world.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { KS, CHUM } from './ep6_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep6t/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { ray: new THREE.Group() };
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


// ====== tập 6 "Tuyến tàu lạch cạch": bối cảnh hẻm núi đỏ + đường ray (build_ep6t.py ghép vào giữa lõi dùng chung lấy từ ep1.js) ======
Object.values(MOOD).forEach((m) => { m.sea = null; });
MOOD.canyon = { ...MOOD.day, sun: ['#ffe2b4', 3.7, [-11, -18]], skyK: [0.92, 1, 1.1], hemi: 0.16, fog: 0.0017, env: 1.0, tint: '#fff4e6', glare: 1.25 }; SUN_EL.canyon = 0.52;
const DUM = new THREE.Object3D();
const hash = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (a, b) => hash(a * 57 + b * 131, 7), u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 9, y * 2.1 + 4) * 0.3 + vn(x * 4.3 + 2, y * 4.3 + 7) * 0.15;
// ---------- lớp phủ gộp khung con (nhoè chuyển động + độ sâu trường ảnh) ----------
const NSUB = Number(new URLSearchParams(location.search).get('n') || 16), SHUT = 0.6 / 30;
const LENSP = Array.from({ length: NSUB }, (_, i) => { const r = Math.sqrt((i + 0.5) / NSUB), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; });
let SUB = null;
function ktK(sh, u) { const lt = u * sh.dur, kt = sh.kt, n = kt.length; if (lt <= kt[0]) return 0; for (let i = 0; i < n - 1; i++) if (lt < kt[i + 1]) { let f = (lt - kt[i]) / (kt[i + 1] - kt[i]); const e = sh.ke && sh.ke[i]; f = e === 'io' ? smooth(f) : e === 'out' ? easeOut(f) : e === 'in' ? f * f : f; return (i + f) / (n - 1); } return 1; }
function pchip(T, Y, t) { const n = T.length; if (t <= T[0]) return Y[0]; if (t >= T[n - 1]) return Y[n - 1]; let i = 0; while (t > T[i + 1]) i++;
  const h = (j) => T[j + 1] - T[j], dl = (j) => (Y[j + 1] - Y[j]) / h(j), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = dl(j - 1), b = dl(j); if (a * b <= 0) return 0; const w1 = 2 * h(j) + h(j - 1), w2 = h(j) + 2 * h(j - 1); return (w1 + w2) / (w1 / a + w2 / b); };
  const hh = h(i), s = (t - T[i]) / hh, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * Y[i] + (s3 - 2 * s2 + s) * hh * m(i) + (-2 * s3 + 3 * s2) * Y[i + 1] + (s3 - s2) * hh * m(i + 1); }
function camKT(sh, u) { const lt = u * sh.dur, P = (c, a) => pchip(sh.kt, sh.kf.map((k) => k[c][a]), lt); return [new THREE.Vector3(P(0, 0), P(0, 1), P(0, 2)), new THREE.Vector3(P(1, 0), P(1, 1), P(1, 2)), ktK(sh, u)]; }
const arrAt = (a, k) => { const x = clamp01(k) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)); return lerp(a[i], a[i + 1], x - i); };
function lensJit(sh, k, cl) { if (!SUB || !sh.kap) return; const ap = arrAt(sh.kap, k); if (ap <= 0) return; const fd = sh.kfd ? arrAt(sh.kfd, k) : camera.position.distanceTo(cl);
  camera.updateMatrixWorld(); const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), U = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), F = camera.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()), fd);
  camera.position.addScaledVector(R, SUB[0] * ap).addScaledVector(U, SUB[1] * ap); camera.lookAt(F); }

// =====================================================================
// BỐI CẢNH — thềm đá ven hẻm núi: đường ray chạy dọc trục z; vách đá đỏ bên phải (x > 8), vực bên trái (x < -6)
// =====================================================================
const A = SETS.ray, TY = 0.22, GAUGE = 0.95, RS = 1.7, RAILH = 0.15 * RS, SLP = 0.85, SEG = 12, GAP = 0.1, RY = TY + 0.2;
GY = (x) => (Math.abs(x) < 2.3 ? TY : 0);
const strataTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); let y = 0, i = 0; while (y < h) { const t = 3 + hash(i, 81) * 22; g.fillStyle = `rgba(${hash(i, 82) > 0.5 ? '255,255,255' : '60,20,10'},${0.06 + hash(i, 83) * 0.22})`; g.fillRect(0, y, w, t); g.fillStyle = 'rgba(50,15,8,.38)'; g.fillRect(0, y + t - 1.5, w, 1.5 + hash(i, 84) * 2); y += t; i++; }
  for (let k = 0; k < 150; k++) { const x = hash(k, 85) * w, y0 = hash(k, 86) * h, l = 20 + hash(k, 87) * 110; g.strokeStyle = `rgba(45,14,8,${0.12 + hash(k, 88) * 0.25})`; g.lineWidth = 1 + hash(k, 89) * 2.5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (hash(k, 90) - 0.5) * 16, y0 + l); g.stroke(); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${k % 2 ? '255,240,220' : '50,16,8'},${hash(k, 91) * 0.16})`; g.fillRect(hash(k, 92) * w, hash(k, 93) * h, 2 + hash(k, 94) * 9, 1 + hash(k, 95) * 3); } });
strataTex.wrapS = strataTex.wrapT = THREE.RepeatWrapping; strataTex.anisotropy = 16;
const ROCKM = new THREE.MeshStandardMaterial({ map: strataTex, vertexColors: true, side: THREE.DoubleSide, roughness: 0.95, envMapIntensity: 0.35 });
const STRATA = ['#c23a22', '#e2552a', '#f58a3c', '#cf4526', '#ffab58', '#b0301f', '#ee6c30', '#ffc27a', '#d24a2a'];
// một mảng vách đá: lưới (dài theo z, cao theo y), mặt nhìn về hướng nx (+1 hoặc -1), phồng lõm bằng nhiễu, tô vỉa đá theo độ cao
function cliff(x0, nx, y0, y1, z0, z1, nz, ny, amp = 2.4, rep = 7, lean = 0.1) { const ya = lean > 0 ? y0 : y1; const pos = [], col = [], uv = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) { const z = lerp(z0, z1, i / nz), y = lerp(y0, y1, j / ny), led = Math.floor(y / 5.5 + fbm(z * 0.03, 3) * 1.6), step = (hash(led, 3) - 0.5) * 1.6;
    const bulge = (fbm(z * 0.06, y * 0.09) - 0.5) * amp * 2 + (fbm(z * 0.35, y * 0.5) - 0.5) * 0.7 + step + (y - ya) * lean; pos.push(x0 + nx * -bulge, y, z);
    const band = y / 2.6 + fbm(z * 0.02, y * 0.05) * 3.2; c.set(STRATA[((Math.floor(band) % STRATA.length) + STRATA.length) % STRATA.length]).offsetHSL(0, 0, (fbm(z * 0.6, y * 0.9) - 0.5) * 0.14); col.push(c.r, c.g, c.b); uv.push(z / rep, y / rep); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) { const a = j * (nz + 1) + i, b = a + nz + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mesh(A, g, ROCKM); }
cliff(9.5, -1, -1, 64, -260, 260, 260, 44);                                   // vách đá bên phải đường ray
cliff(-6.2, 1, -90, 0.02, -260, 260, 200, 40, 1.6, 7, -0.1).castShadow = false;        // mép vực phía mình
{ const m = cliff(-118, -1, -90, -4, -520, 520, 220, 36, 5, 14, -0.1); m.castShadow = false; }   // vách bên kia hẻm núi
// thềm đất, đáy vực, sông, cao nguyên bên kia, núi bàn xa
const SANDM = Wd.pbr('coast_sand_01', [5, 150], { color: '#f0a878', envMapIntensity: 0.35 });
{ const g = new THREE.PlaneGeometry(17, 520, 34, 260); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + 1.6, z = P.getZ(i); P.setX(i, x); P.setY(i, Math.abs(x) < 2.6 ? 0 : (fbm(x * 0.5, z * 0.5) - 0.5) * 0.12); } g.computeVertexNormals(); mesh(A, g, SANDM).castShadow = false; }
{ const flT = strataTex.clone(); flT.repeat.set(9, 60); flT.needsUpdate = true; const fl = plane(A, 130, 1100, new THREE.MeshStandardMaterial({ map: flT, color: '#a8432c', roughness: 1 }), -62, -90, 0); fl.rotation.x = -Math.PI / 2; const pts = []; for (let i = 0; i <= 60; i++) { const z = -520 + i * 17.4; pts.push(new THREE.Vector3(-62 + Math.sin(z * 0.012) * 26 + Math.sin(z * 0.031) * 9, -89.6, z)); }
  const cv = new THREE.CatmullRomCurve3(pts), pos = [], idx = []; for (let i = 0; i <= 240; i++) { const p = cv.getPoint(i / 240), tg = cv.getTangent(i / 240), nx = tg.z, nz = -tg.x, w = 5 + 2 * Math.sin(i * 0.3); pos.push(p.x - nx * w, p.y, p.z - nz * w, p.x + nx * w, p.y, p.z + nz * w); if (i < 240) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); mesh(A, g, new THREE.MeshStandardMaterial({ color: '#2aa6c4', roughness: 0.08, metalness: 0.3, side: THREE.DoubleSide }), 0, 0, 0, false);
  const top = plane(A, 700, 1300, paint('#e3975c', { roughness: 1 }), -466, -4, 0); top.rotation.x = -Math.PI / 2;
  const top2 = plane(A, 600, 1300, paint('#d98a52', { roughness: 1 }), 320, 63.5, 0); top2.rotation.x = -Math.PI / 2;
  [[-260, -180, 46, 34], [-340, 90, 70, 52], [-230, 330, 38, 44], [-420, -380, 90, 60], [-300, -520, 60, 40], [-520, 260, 110, 76], [-200, -420, 30, 30]].forEach(([x, z, r, h], k) => { const g2 = new THREE.CylinderGeometry(r * 0.74, r, h, 9, 8), P = g2.attributes.position, col = [], c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) + h / 2; c.set(STRATA[(Math.floor(y / 6 + k) % STRATA.length)]).offsetHSL(0, -0.05, 0.05); col.push(c.r, c.g, c.b); P.setX(i, P.getX(i) * (1 + (hash(i, k) - 0.5) * 0.12)); } g2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g2.computeVertexNormals();
    mesh(A, g2, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), x, -4 + h / 2, z, false); });
  // đáy vực: gò đá rải rác cho có chiều sâu
  for (let i = 0; i < 46; i++) { const r = 4 + hash(i, 41) * 9, h = 5 + hash(i, 42) * 22, g3 = new THREE.CylinderGeometry(r * 0.55, r, h, 7, 4), P = g3.attributes.position, col = [], c = new THREE.Color(); for (let k = 0; k < P.count; k++) { c.set(STRATA[Math.floor((P.getY(k) + h / 2) / 4 + i) % STRATA.length]).offsetHSL(0, -0.08, -0.08); col.push(c.r, c.g, c.b); } g3.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    mesh(A, g3, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), -18 - hash(i, 43) * 88, -90 + h / 2, -260 + hash(i, 44) * 520, false); } }

// ---------- nền đá dăm + tà vẹt + ray có khe hở ----------
const BALM = Wd.pbr('coast_sand_rocks_02', [2.2, 240], { color: '#b7a59c', envMapIntensity: 0.3 });
{ const sh = new THREE.Shape(); sh.moveTo(-2.75, 0); sh.lineTo(2.75, 0); sh.lineTo(2.2, TY); sh.lineTo(-2.2, TY); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 520, bevelEnabled: false }); g.translate(0, 0, -260); const uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 2.5, P.getZ(i) / 2.2); mesh(A, g, Wd.pbr('coast_sand_rocks_02', [1, 1], { color: '#b7a59c', envMapIntensity: 0.3 })); }
{ const N = 15000, g = new THREE.DodecahedronGeometry(1, 0), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true }), N), c = new THREE.Color(), PAL = ['#8d8580', '#a59a92', '#6f6763', '#b9aaa0', '#94705c', '#7a5a4c', '#c4b8ae', '#5e5753'];
  for (let i = 0; i < N; i++) { const x = (hash(i, 1) - 0.5) * 5.3, z = -22 + hash(i, 2) * 50, sl = Math.abs(x) > 2.2, y = sl ? TY * (1 - (Math.abs(x) - 2.2) / 0.55) : TY, s = 0.035 + hash(i, 3) * 0.06;
    DUM.position.set(x, y + s * 0.25, z); DUM.rotation.set(hash(i, 4) * 6, hash(i, 5) * 6, hash(i, 6) * 6); DUM.scale.set(s * 1.25, s * 0.75, s); DUM.updateMatrix(); m.setMatrixAt(i, DUM.matrix); m.setColorAt(i, c.set(PAL[i % PAL.length]).offsetHSL(0, 0, (hash(i, 7) - 0.5) * 0.1)); }
  m.castShadow = m.receiveShadow = true; A.add(m); }
{ const N = 600, m = new THREE.InstancedMesh(new THREE.BoxGeometry(3.3, 0.2, 0.36), WOOD.dark, N); for (let i = 0; i < N; i++) { DUM.position.set((hash(i, 11) - 0.5) * 0.08, TY + 0.1, (i - 300) * SLP); DUM.rotation.set(0, (hash(i, 12) - 0.5) * 0.05, 0); DUM.scale.set(1, 1, 1); DUM.updateMatrix(); m.setMatrixAt(i, DUM.matrix); } m.castShadow = m.receiveShadow = true; A.add(m);
  const tp = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.03, 0.3), metal('#4f4541', { roughness: 0.6 }), 240); let k = 0; for (let i = 0; i < 60; i++) [-1, 1].forEach((s) => [0].forEach(() => { DUM.position.set(s * GAUGE, RY + 0.012, (i - 26) * SLP); DUM.rotation.set(0, 0, 0); DUM.updateMatrix(); tp.setMatrixAt(k++, DUM.matrix); })); tp.count = k; tp.receiveShadow = true; A.add(tp);
  const sp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.02, 0.07, 6), metal('#3b3431', { roughness: 0.5 }), 480); k = 0; for (let i = 0; i < 60; i++) [-1, 1].forEach((s) => [-1, 1].forEach((d) => { DUM.position.set(s * GAUGE + d * 0.14, RY + 0.045, (i - 26) * SLP + d * 0.07); DUM.updateMatrix(); sp.setMatrixAt(k++, DUM.matrix); })); sp.count = k; A.add(sp); }
const RAILM = metal('#7d7773', { roughness: 0.42, envMapIntensity: 1.2 }), RUSTM = metal('#6b4a3c', { roughness: 0.75, metalness: 0.4 }), SHINE = metal('#9aa0a8', { roughness: 0.42, envMapIntensity: 0.9 });
const railGeo = (len) => { const s = new THREE.Shape(), P = [[-0.07, 0], [0.07, 0], [0.07, 0.02], [0.012, 0.036], [0.012, 0.104], [0.036, 0.116], [0.036, 0.15], [-0.036, 0.15], [-0.036, 0.116], [-0.012, 0.104], [-0.012, 0.036], [-0.07, 0.02]]; P.forEach(([x, y], i) => (i ? s.lineTo(x * RS, y * RS) : s.moveTo(x * RS, y * RS))); const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2); return g; };
{ const g = railGeo(SEG - GAP), m = new THREE.InstancedMesh(g, RAILM, 88), top = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05 * RS, 0.006, SEG - GAP - 0.02), SHINE, 88); let k = 0; for (let i = -22; i < 22; i++) [-1, 1].forEach((s) => { DUM.position.set(s * GAUGE, RY, i * SEG + SEG / 2); DUM.rotation.set(0, 0, 0); DUM.scale.set(1, 1, 1); DUM.updateMatrix(); m.setMatrixAt(k, DUM.matrix); DUM.position.y = RY + RAILH + 0.002; DUM.updateMatrix(); top.setMatrixAt(k++, DUM.matrix); }); m.castShadow = m.receiveShadow = true; top.receiveShadow = true; A.add(m, top); }
// mối nối: thanh nẹp + bu lông (chỉ làm kỹ ở gần máy quay), cọc cờ đỏ đánh dấu từng khe
const JOINTS = []; for (let i = -6; i <= 6; i++) JOINTS.push(i * SEG);
JOINTS.forEach((z) => { [-1, 1].forEach((s) => { [-1, 1].forEach((d) => { box(A, 0.03, 0.11, 0.74, RUSTM, s * GAUGE + d * 0.042, RY + 0.12, z); [-0.26, -0.1, 0.1, 0.26].forEach((dz) => { const b = cyl(A, 0.026, 0.026, 0.05, metal('#3a3330', { roughness: 0.5 }), s * GAUGE + d * 0.075, RY + 0.12, z + dz, 6); b.rotation.z = Math.PI / 2; }); }); });
  const f = group(A, 2.75, 0, z + 0.4); cyl(f, 0.022, 0.028, 1.3, WOOD.dark, 0, 0.65, 0, 6); const fl = plane(f, 0.46, 0.3, new THREE.MeshStandardMaterial({ color: '#d8262c', side: THREE.DoubleSide, roughness: 0.8 }), 0.25, 1.12, 0); fl.castShadow = true; f.rotation.y = 0.5 + hash(z, 3); f.userData.flag = fl; });
const FLAGS = A.children.filter((g) => g.userData.flag).map((g) => g.userData.flag);
// ---------- đồ nghề công trường ----------
const ROCKG = paint('#b9553a', { roughness: 0.95, flatShading: true });
for (let i = 0; i < 70; i++) { const side = i % 3 === 0 ? -1 : 1, x = side > 0 ? 6.4 + hash(i, 21) * 2.6 : -5.2 - hash(i, 21) * 0.9, z = -60 + hash(i, 22) * 110, s = 0.18 + hash(i, 23) ** 2 * 0.95, g = new THREE.IcosahedronGeometry(s, 1), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const q = 1 + (hash(Math.round(P.getX(k) * 91 + P.getY(k) * 53 + P.getZ(k) * 17), i) - 0.5) * 0.36; P.setXYZ(k, P.getX(k) * q, P.getY(k) * q * 0.72, P.getZ(k) * q); } g.computeVertexNormals(); const m = mesh(A, g, ROCKG, x, s * 0.4, z); m.rotation.y = hash(i, 24) * 6; }
[[3.9, 1.6, 0.62], [4.7, 2.1, 0.5], [4.1, 2.5, 0.45]].forEach(([x, z, s]) => Wd.crate(A, x, 0, z, s)); Wd.barrel(A, 5.2, 0, 0.9, 1);
{ const g = group(A, 4.6, 0.02, -4.2); g.rotation.y = 0.12; for (let i = 0; i < 5; i++) { const r = mesh(g, railGeo(7), RAILM, (i % 3 - 1) * 0.3 + (i > 2 ? 0.15 : 0), i > 2 ? 0.27 : 0, 0); r.rotation.y = (hash(i, 31) - 0.5) * 0.05; } [-2.6, 2.6].forEach((z) => box(g, 1.4, 0.1, 0.2, WOOD.dark, 0, -0.01, z)); }
{ const g = group(A, -3.7, 0, -5.2); g.rotation.y = 0.3; for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - (l % 2); i++) { const b = box(g, 3.3, 0.2, 0.36, WOOD.dark, 0, 0.1 + l * 0.2, (i - 1.5 + (l % 2) * 0.5) * 0.42); if (l % 2) b.rotation.y = 0.03; } }
{ const g = group(A, -3.3, 0, 3.4); [0, 2.09, 4.19].forEach((a) => { const l = cyl(g, 0.025, 0.03, 1.75, WOOD.a, Math.cos(a) * 0.36, 0.8, Math.sin(a) * 0.36, 6); l.rotation.z = Math.cos(a) * 0.42; l.rotation.x = -Math.sin(a) * 0.42; }); box(g, 0.2, 0.06, 0.2, RUSTM, 0, 1.62, 0); const sc = cyl(g, 0.055, 0.055, 0.44, metal('#c9a23c', { roughness: 0.3 }), 0, 1.76, 0, 12); sc.rotation.x = Math.PI / 2; sc.rotation.z = 0.5; cyl(g, 0.07, 0.07, 0.04, RAILM, 0, 1.68, 0, 12); }
// lan can dây thừng dọc mép vực + cột điện báo dọc vách
for (let i = -12; i <= 12; i++) { const z = i * 6; cyl(A, 0.06, 0.07, 1.25, WOOD.dark, -5.3, 0.62, z, 7); if (i < 12) [1.1, 0.62].forEach((y) => K.cable(A, [-5.3, y, z], [-5.3, y, z + 6], 0.12, 0.018, '#b9935a')); }
for (let i = -5; i <= 5; i++) { const z = i * 26 + 9, g = group(A, 6.3, 0, z); cyl(g, 0.11, 0.14, 7.4, WOOD.dark, 0, 3.7, 0, 8); const arm = box(g, 0.12, 0.12, 1.9, WOOD.dark, 0, 6.6, 0); [-0.8, -0.4, 0.4, 0.8].forEach((d) => cyl(g, 0.035, 0.045, 0.14, paint('#5fb3a8', { roughness: 0.2 }), 0, 6.73, d, 8)); if (i < 5) [-0.8, 0.8].forEach((d) => K.cable(A, [6.3, 6.8, z + d], [6.3, 6.8, z + 26 + d], 0.9, 0.012, '#2a211c')); }
// biển treo thưởng
{ const g = group(A, 5.0, 0, -9.5); g.rotation.y = -0.5; [-1.75, 1.75].forEach((x) => cyl(g, 0.09, 0.11, 4.7, WOOD.dark, x, 2.35, -0.19, 8)); box(g, 4.4, 2.3, 0.12, WOOD.c, 0, 3.4, 0); [2.5, 4.3].forEach((y) => box(g, 3.9, 0.14, 0.1, WOOD.dark, 0, y, -0.11));
  const t = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#f4e3bd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2a1c'; c.lineWidth = 18; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 5; c.strokeRect(40, 40, w - 80, h - 80); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7a2a1c'; c.font = '900 96px "Segoe UI"'; c.fillText('TUYẾN NÀO XONG TRƯỚC', w / 2, 150, w - 110); c.fillStyle = '#17171c'; c.font = '900 150px "Segoe UI"'; c.fillText('ĂN CẢ HỢP ĐỒNG', w / 2, 330, w - 110); });
  plane(g, 4.2, 2.1, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 3.4, 0.065); }
// ---------- tuyến của công ty kia trên bờ vực đối diện ----------
const RIV = group(A, -128, -4, 0);
box(RIV, 5, 0.5, 1000, paint('#8f8580', { roughness: 1 }), 0, 0.25, 0).castShadow = false; [-1, 1].forEach((s) => { box(RIV, 0.2, 0.26, 1000, metal('#aeb4bc', { roughness: 0.35 }), s * 1.3, 0.78, 0).castShadow = false; });
{ const m = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 0.24, 0.55), paint('#4a3528', { roughness: 0.9 }), 260); for (let i = 0; i < 260; i++) { DUM.position.set(0, 0.56, -230 + i * 1.5); DUM.rotation.set(0, 0, 0); DUM.scale.set(1, 1, 1); DUM.updateMatrix(); m.setMatrixAt(i, DUM.matrix); } RIV.add(m); }
for (let i = -14; i <= 14; i++) { cyl(RIV, 0.16, 0.2, 9, WOOD.dark, -4.5, 4.5, i * 30, 6).castShadow = false; box(RIV, 0.16, 0.16, 2.4, WOOD.dark, -4.5, 8.3, i * 30).castShadow = false; }
[[-34, 0], [-50, 1], [-66, 0], [18, 1], [40, 0]].forEach(([z, k]) => { const tnt = mesh(RIV, new THREE.ConeGeometry(3.4, 4.4, 4), paint(k ? '#f4ead2' : '#e9dcc0', { roughness: 0.9 }), 9 + k * 3, 2.2, z, false); tnt.rotation.y = Math.PI / 4; });
// đoàn tàu hơi nước của tuyến kia: đầu máy (nồi hơi, ống khói, vòm hơi, buồng lái, gạt đá, bánh nan hoa, thanh truyền) + toa than + 3 toa khách; đầu tàu quay về -z
const WHEELS = [], RODS = [], TRAIN = group(RIV, 0, 0.9, 0), LOCO = TRAIN; TRAIN.scale.setScalar(1.3);
{ const P = (c, o = {}) => paint(c, { roughness: 0.55, ...o }), GRN = P('#1f6b55', { metalness: 0.3, roughness: 0.4 }), BLK = P('#1c1f24', { metalness: 0.4, roughness: 0.45 }), RED = P('#c22a2a'), BRS = P('#e0b040', { metalness: 0.7, roughness: 0.25 }), STL = metal('#c9ced6', { roughness: 0.3 }), CRM = P('#f2e6c8'), TEAL = P('#2a7d86'), ROOF = P('#3a3f48'), GLASS = lit('#ffe2a0', 1.25), WD = P('#7a4a2a');
  const xc = (p, r1, r2, len, m, x, y, z, seg = 20) => { const c = cyl(p, r1, r2, len, m, x, y, z, seg); c.rotation.x = Math.PI / 2; return c; };          // trụ nằm dọc thân tàu
  function wheel(p, r, x, y, z, col = RED) { const g = group(p, x, y, z), sgn = x > 0 ? 1 : -1; const d = cyl(g, r * 0.93, r * 0.93, 0.16, col, 0, 0, 0, 22); d.rotation.z = Math.PI / 2; const rim = torus(g, r - 0.07, 0.085, STL, sgn * 0.02, 0, 0); rim.rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) { const sp = box(g, 0.05, r * 1.7, 0.1, STL, sgn * 0.1, 0, 0); sp.rotation.x = k * Math.PI / 4; } const hub = cyl(g, r * 0.2, r * 0.2, 0.3, BLK, sgn * 0.08, 0, 0, 10); hub.rotation.z = Math.PI / 2; WHEELS.push({ g, r }); return g; }
  const L = group(TRAIN);
  // khung gầm + sàn đi bộ
  box(L, 2.3, 0.45, 10.6, BLK, 0, 1.25, 0.6); [-1, 1].forEach((sd) => box(L, 0.5, 0.08, 7.6, BLK, sd * 1.45, 1.62, -0.4));
  // nồi hơi + đai đồng + hộp khói
  xc(L, 1.18, 1.18, 6.3, GRN, 0, 2.75, 0.05, 28); [-2.6, -1.2, 0.3, 1.8, 3.0].forEach((z) => xc(L, 1.21, 1.21, 0.1, BRS, 0, 2.75, z, 28));
  xc(L, 1.26, 1.26, 1.15, BLK, 0, 2.75, -3.65, 28); xc(L, 1.05, 1.05, 0.06, STL, 0, 2.75, -4.24, 24); xc(L, 0.2, 0.2, 0.1, BRS, 0, 2.75, -4.28, 10); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; sph(L, 0.05, BRS, Math.cos(a) * 0.9, 2.75 + Math.sin(a) * 0.9, -4.26); }
  // ống khói loe + vòm hơi + vòm cát + chuông + van an toàn
  cyl(L, 0.3, 0.34, 1.0, BLK, 0, 4.4, -3.65, 16); cyl(L, 0.62, 0.3, 0.7, BLK, 0, 5.2, -3.65, 16); cyl(L, 0.66, 0.66, 0.1, BRS, 0, 5.58, -3.65, 16);
  cyl(L, 0.5, 0.56, 0.7, BRS, 0, 4.1, -1.2, 16); sph(L, 0.5, BRS, 0, 4.45, -1.2); cyl(L, 0.42, 0.5, 0.5, GRN, 0, 4.0, 0.9, 16); sph(L, 0.42, GRN, 0, 4.25, 0.9);
  [-1, 1].forEach((sd) => cyl(L, 0.03, 0.03, 0.9, BRS, sd * 0.3, 4.3, -2.3, 6)); box(L, 0.7, 0.05, 0.05, BRS, 0, 4.75, -2.3); const bell = cyl(L, 0.1, 0.24, 0.34, BRS, 0, 4.52, -2.3, 12); cyl(L, 0.06, 0.06, 0.5, BRS, 0, 4.1, 2.3, 8);
  // đèn pha
  box(L, 0.62, 0.62, 0.55, BLK, 0, 4.25, -4.05); xc(L, 0.24, 0.24, 0.06, lit('#fff3c0', 2.6), 0, 4.25, -4.35, 14); box(L, 0.2, 0.4, 0.3, BLK, 0, 3.86, -4.0);
  // buồng lái: vách, cửa sổ, mái cong
  box(L, 3.0, 2.7, 2.5, RED, 0, 3.05, 4.55); box(L, 3.06, 0.14, 2.56, BRS, 0, 1.76, 4.55); [-1, 1].forEach((sd) => { const w = plane(L, 1.3, 0.95, GLASS, sd * 1.515, 3.5, 4.55); w.rotation.y = sd * Math.PI / 2; box(L, 0.06, 1.1, 0.08, BRS, sd * 1.53, 3.5, 4.55); box(L, 0.06, 0.08, 1.46, BRS, sd * 1.53, 4.02, 4.55); box(L, 0.06, 0.08, 1.46, BRS, sd * 1.53, 2.98, 4.55); });
  [-0.75, 0.75].forEach((x) => { const w = plane(L, 0.6, 0.7, GLASS, x, 3.75, 3.29); w.rotation.y = Math.PI; }); { const r = xc(L, 1.9, 1.9, 3.3, ROOF, 0, 3.25, 4.7, 24); r.scale.set(1, 0.42, 1); const cl = box(L, 3.9, 2.0, 3.4, BLK, 0, 2.3, 4.7); cl.visible = false; }
  box(L, 3.3, 0.12, 3.2, ROOF, 0, 4.42, 4.7);
  // xi lanh + cần đẩy
  [-1, 1].forEach((sd) => { xc(L, 0.44, 0.44, 1.5, GRN, sd * 1.5, 1.15, -3.0, 16); xc(L, 0.47, 0.47, 0.1, BRS, sd * 1.5, 1.15, -3.78, 16); xc(L, 0.47, 0.47, 0.1, BRS, sd * 1.5, 1.15, -2.22, 16); xc(L, 0.06, 0.06, 2.0, STL, sd * 1.5, 1.15, -1.3, 8); });
  // gạt đá (thanh chéo chụm về mũi) + thanh cản + móc
  box(L, 3.1, 0.34, 0.3, RED, 0, 1.1, -4.55); for (let k = -5; k <= 5; k++) { const b = box(L, 0.07, 0.07, 1.75, RED, k * 0.27, 0.52, -5.25); b.rotation.x = -0.52; b.rotation.y = -k * 0.085; } box(L, 0.5, 0.1, 0.1, RED, 0, 0.12, -5.98); box(L, 3.0, 0.08, 0.08, BLK, 0, 0.95, -4.72);
  // bánh: 2 bánh dẫn nhỏ + 3 bánh chủ động nan hoa mỗi bên, thanh truyền nối 3 bánh
  [-1, 1].forEach((sd) => { [-4.3, -3.2].forEach((z) => wheel(L, 0.52, sd * 1.3, 0.52, z)); [-0.9, 1.25, 3.4].forEach((z) => wheel(L, 1.0, sd * 1.3, 1.0, z)); const rod = box(L, 0.1, 0.16, 4.7, STL, sd * 1.52, 1.0, 1.25); RODS.push({ m: rod, sd }); [-0.9, 1.25, 3.4].forEach((z, k) => { const pin = cyl(L, 0.09, 0.09, 0.16, BRS, sd * 1.52, 1.0, z, 8); pin.rotation.z = Math.PI / 2; RODS.push({ m: pin, sd, z }); }); });
  // toa than
  const T = group(TRAIN, 0, 0, 8.9); box(T, 2.2, 0.4, 4.4, BLK, 0, 1.25, 0); box(T, 2.9, 1.9, 4.2, GRN, 0, 2.4, 0); box(T, 2.96, 0.12, 4.26, BRS, 0, 3.36, 0); box(T, 2.96, 0.1, 4.26, BRS, 0, 1.5, 0);
  for (let k = 0; k < 26; k++) { const c = mesh(T, new THREE.IcosahedronGeometry(0.24 + hash(k, 51) * 0.2, 0), P('#17181c', { roughness: 0.35, flatShading: true }), (hash(k, 52) - 0.5) * 2.2, 3.4 + hash(k, 53) * 0.45 * (1 - Math.abs(hash(k, 52) - 0.5) * 1.6), (hash(k, 54) - 0.5) * 3.4, false); c.rotation.set(k, k * 2, k * 3); }
  [-1, 1].forEach((sd) => [-1.3, 1.3].forEach((z) => wheel(T, 0.6, sd * 1.3, 0.6, z, BLK))); box(TRAIN, 0.2, 0.2, 1.2, BLK, 0, 1.2, 6.3);
  // 3 toa khách: thân hai màu, dãy cửa sổ sáng, mái cong, ban công hai đầu, giá chuyển hướng
  for (let n = 0; n < 3; n++) { const C = group(TRAIN, 0, 0, 16.6 + n * 10.6), LEN = 9.2; box(C, 2.2, 0.36, LEN + 0.9, BLK, 0, 1.22, 0); box(C, 3.0, 1.15, LEN, n % 2 ? WD : TEAL, 0, 1.98, 0); box(C, 3.0, 1.35, LEN, CRM, 0, 3.23, 0); box(C, 3.06, 0.1, LEN + 0.04, BRS, 0, 2.56, 0);
    [-1, 1].forEach((sd) => { for (let k = 0; k < 7; k++) { const w = plane(C, 0.78, 0.9, GLASS, sd * 1.515, 3.25, -3.6 + k * 1.2); w.rotation.y = sd * Math.PI / 2; } box(C, 0.05, 0.08, LEN - 0.6, n % 2 ? WD : TEAL, sd * 1.52, 3.78, 0); box(C, 0.05, 0.08, LEN - 0.6, n % 2 ? WD : TEAL, sd * 1.52, 2.72, 0); });
    const r = xc(C, 1.75, 1.75, LEN + 0.9, ROOF, 0, 3.72, 0, 24); r.scale.set(1, 0.36, 1); box(C, 1.1, 0.3, LEN - 1.6, ROOF, 0, 4.42, 0); for (let k = 0; k < 4; k++) cyl(C, 0.12, 0.12, 0.22, BLK, 0, 4.66, -3 + k * 2, 8);
    [-1, 1].forEach((e) => { box(C, 2.6, 0.08, 0.7, WD, 0, 1.44, e * (LEN / 2 + 0.36)); [-1.2, 0, 1.2].forEach((x) => cyl(C, 0.03, 0.03, 1.0, BRS, x, 1.95, e * (LEN / 2 + 0.66), 6)); box(C, 2.5, 0.05, 0.05, BRS, 0, 2.45, e * (LEN / 2 + 0.66)); box(C, 0.18, 0.18, 0.9, BLK, 0, 1.15, e * (LEN / 2 + 0.9)); });
    [-1, 1].forEach((e) => { box(C, 2.4, 0.3, 2.3, BLK, 0, 0.75, e * 2.9); [-1, 1].forEach((sd) => [-0.7, 0.7].forEach((dz) => wheel(C, 0.55, sd * 1.3, 0.55, e * 2.9 + dz, BLK))); }); }
  TRAIN.traverse((o) => { if (o.isMesh) o.castShadow = false; }); }
const puffTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.55, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const spr = (p, col, op = 1, add = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); p.add(s); return s; };
const SMOKE = Array.from({ length: 16 }, () => spr(A, '#f4f0ea', 0.8)), DUST = Array.from({ length: 46 }, () => spr(A, '#ffd9a0', 0.16, true)), ANGER = Array.from({ length: 8 }, () => spr(A, '#ffffff', 0)), SAWD = Array.from({ length: 12 }, () => spr(A, '#ffd27a', 0, true));
// ====== đoạn thử tập 6 "Tuyến tàu lạch cạch": MỘT cú máy liền 17 giây, nhân vật diễn theo mốc thời gian ======
let FLASH = 0, ANG = null, SAWK = 0;
const ks = makeChar(A, KS, {}, 2.9), chum = makeChar(A, CHUM, {}, 3.1);
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
// ---------- diễn hoạt theo mốc: mỗi mốc là một tư thế; giữa hai mốc chuyển mượt có đà (vọt nhẹ quá rồi về) ----------
const ARM = { ...ARMSET, sawA: [[96, 150, 60], [150, 318, 120]], sawB: [[130, 140, 80], [262, 300, 150]], fistU: [[104, -60, 40], [70, -230, 70]], jab: [[130, 40, 90], [280, 30, 210]], jab2: [[110, 70, 60], [210, 90, 120]], brace: [[80, 150, 70], [70, 300, 130]], specs: [[96, 60, 60], [40, -150, 118]], fold: [[92, 130, 60], [-60, 96, 110]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const NUM = ['bow', 'tilt', 'nod', 'headX', 'headY', 'lean'];
function track(keys) { let cur = { armL: 'down', armR: 'down', bow: 0, tilt: 0, nod: 0, headX: 0, headY: 0, lean: 0, face: {}, d: 0.24 }; return keys.map((k) => { cur = { ...cur, ...k, face: { ...cur.face, ...(k.face || {}) }, d: k.d || 0.24 }; return cur; }); }
function anim(t, T) { let i = 0; for (let j = 0; j < T.length; j++) if (t >= T[j].t) i = j; const b = T[i], a = T[Math.max(0, i - 1)], k = i ? clamp01((t - b.t) / b.d) : 1, e = easeBack(k) * 0.55 + smooth(k) * 0.45;
  const pose = { armL: lerpPts(armOf(a.armL), armOf(b.armL), e), armR: lerpPts(armOf(a.armR), armOf(b.armR), e) }; NUM.forEach((n) => { pose[n] = lerp(a[n], b[n], e); }); if (b.legs) pose.legs = b.legs;
  let face = k < 0.45 ? a.face : b.face; if (k > 0.3 && k < 0.6 && a.face.eyes !== b.face.eyes) face = { ...face, eyes: 'closed' };
  return { pose, face: { ...face }, k, i }; }
const osc = (P, n, a, b, w) => { P.pose[n] = lerpPts(armOf(a), armOf(b), 0.5 + 0.5 * Math.sin(w)); };
const mixHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString();

// ---------- kỹ sư trẻ ----------
const KSX = 1.72, KSZ = 0.25, T4 = Wt(4), T5 = Wt(5), T6 = Wt(6);
const KST = track([
  { t: 0, armL: 'sawA', armR: 'brace', bow: 0.5, legs: 'kneebend', face: { eyes: 'lid', mouth: 'flat', brow: -5 } },
  { t: Wt(0, 9) - 0.1, armL: 'low', armR: 'specs', bow: 0.12, legs: 'stand', face: { eyes: 'dot', mouth: 'smile', brow: 0 }, d: 0.3 },
  { t: Wt(0, 11), armL: 'low', armR: 'jab', bow: 0.05, tilt: -0.04, face: { eyes: 'happy', mouth: 'grin' } },
  { t: Wt(1) - 0.1, armL: 'down', armR: 'hip', tilt: 0, face: { eyes: 'dot', mouth: 'smile' }, d: 0.35 },
  { t: Wt(3) - 0.25, armL: 'hip', armR: 'specs', tilt: -0.05, bow: -0.03, face: { eyes: 'happy', mouth: 'grin' }, d: 0.28 },
  { t: Wt(3, 4), armL: 'hip', armR: 'wave', tilt: 0.05, headY: -8, face: { eyes: 'happy', mouth: 'laugh' }, d: 0.2 },
  { t: T4 - 0.3, armL: 'down', armR: 'down', tilt: 0, headY: 0, face: { eyes: 'dot', mouth: 'o', browUp: 5 }, d: 0.25 },
  { t: T4 + 0.9, armL: 'brace', armR: 'chin', tilt: 0.03, face: { eyes: 'wide', mouth: 'flat', browUp: 8 } },
  { t: T5 - 0.05, armL: 'shrug', armR: 'shrug', tilt: 0.09, bow: -0.08, headX: 14, face: { eyes: 'wide', mouth: 'frown', browUp: 10, sweat: true }, d: 0.16 },
  { t: T6 - 0.25, armL: 'hip', armR: 'specs', tilt: 0, bow: 0, headX: 0, face: { eyes: 'lid', mouth: 'smirk', browUp: 0, brow: -2, sweat: false }, d: 0.3 },
  { t: T6 + 0.35, armL: 'hip', armR: 'hip', face: { eyes: 'closed', mouth: 'smirk' }, d: 0.22 },
  { t: T6 + 1.15, armL: 'sawA', armR: 'brace', bow: 0.5, legs: 'kneebend', face: { eyes: 'lid', mouth: 'smile', brow: -3 }, d: 0.4 },
]);
function actKS(t, camP) { const P = anim(t, KST), sawing = t < Wt(0, 9) - 0.15 || t > T6 + 1.4;
  if (sawing) { const w = t * 15; osc(P, 'armL', 'sawA', 'sawB', w); P.pose.bow += 0.03 * Math.sin(w); P.pose.headY = 4 * Math.sin(w + 1); SAWK = 1; }
  if (t > T5 && t < T6 - 0.3) { P.pose.tilt += 0.012 * Math.sin(t * 31); }
  if (t > T6 + 0.3 && t < T6 + 1.1) P.pose.headX = 16 * Math.sin((t - T6 - 0.3) * 13);                                      // lắc đầu "không"
  const look = t < Wt(0, 9) ? [GAUGE, 0] : t < Wt(1) ? [0.5, -30] : t < T4 - 0.3 ? camP : t < T6 - 0.25 ? [0.1, -1.3] : t < T6 + 1.1 ? camP : [GAUGE, 0];
  ks.show(KSX, KSZ, 'idle', { face: look, over: P }); }
// ---------- ông chủ ----------
const CHX = 0.1, CHZ = -1.3, TIN = T4 - 0.75, TST = T4 + 0.55, TRED = Wt(4, 5) - 0.1;
const CHT = track([
  { t: 0, armL: 'hip', armR: 'down', face: { eyes: 'lid', mouth: 'flat', brow: -4 } },
  { t: TST, armL: 'hip', armR: 'chin', bow: 0.42, nod: 0.2, face: { eyes: 'lid', mouth: 'flat', brow: -8 }, d: 0.3 },
  { t: TST + 0.45, armL: 'hip', armR: 'jab2', bow: 0.5, face: { eyes: 'wide', mouth: 'o', browUp: 8, brow: 0 }, d: 0.16 },
  { t: TRED, armL: 'fold', armR: 'hip', bow: 0.08, nod: 0, tilt: 0.02, face: { eyes: 'lid', mouth: 'frown', brow: -16, browUp: 0, anger: true }, d: 0.3 },
  { t: T5 - 0.12, armL: 'fistU', armR: 'jab', bow: 0.3, tilt: -0.05, headY: -6, face: { eyes: 'wide', mouth: 'shout', brow: -18, anger: true }, d: 0.14 },
  { t: Wt(5, 3) - 0.05, armL: 'fistU', armR: 'jab2', bow: 0.36, tilt: 0.05, face: { eyes: 'lid', mouth: 'shout', brow: -18, anger: true }, d: 0.16 },
  { t: Wt(5, 5) - 0.05, armL: 'fistU', armR: 'fistU', bow: 0.2, tilt: 0, headY: -12, face: { eyes: 'closed', mouth: 'shout', brow: -18, anger: true }, d: 0.14 },
  { t: T6 - 0.3, armL: 'fold', armR: 'hip', bow: 0.05, headY: 0, face: { eyes: 'lid', mouth: 'frown', brow: -14, anger: true }, d: 0.3 },
  { t: T6 + 1.0, armL: 'fold', armR: 'facepalm', bow: 0.12, nod: 0.25, face: { eyes: 'closed', mouth: 'frown', brow: -8, anger: false }, d: 0.35 },
]);
function actCH(t, camP) { if (t < TIN) return; const P = anim(t, CHT), walking = t < TST, k = smooth((t - TIN) / (TST - TIN)), z = lerp(-8.2, CHZ, k), red = smooth((t - TRED) / 0.55);
  if (t > T5 - 0.1 && t < T6 - 0.3) { const w = t * 26; P.pose.tilt += 0.03 * Math.sin(w); osc(P, 'armL', 'fistU', 'wave', w * 0.9); if (t < Wt(5, 5)) P.pose.armR = lerpPts(P.pose.armR, armOf('reach'), 0.5 + 0.5 * Math.sin(w * 0.7)); P.pose.headY += 5 * Math.sin(w * 1.3); }
  if (t > TRED && t < T5) P.pose.tilt += 0.014 * Math.sin(t * 40) * red;                                                     // run lên vì tức
  if (t > T6 - 0.3 && t < T6 + 1.0) P.pose.tilt += 0.01 * Math.sin(t * 36);
  const look = t < TRED ? [GAUGE, 0] : t < T6 - 0.3 ? [lerp(KSX, camP[0], 0.55), lerp(KSZ, camP[1], 0.55)] : [KSX, KSZ];
  chum.show(CHX, z, 'idle', { face: look, over: { ...P, skin: mixHex('#ffffff', '#f0553f', red * 0.92) }, ...(walking ? { walk: (t - TIN) * 11, hop: 0.035, hopF: 11 } : {}) });
  if (t > TRED + 0.25) ANG = { x: CHX, y: TY + 3.1 * 0.93, z, k: red * (t < T6 + 1.0 ? 1 : 0.5) }; }

// ---------- máy quay: [giây, vị trí, điểm nhìn, fov, khẩu độ, cự ly nét, kiểu vào đoạn] ----------
const KEYS = [
  [0.0, [0.0, 0.62, 3.7], [1.3, 1.3, 0], 56, 0.009, 3.9],
  [Wt(0, 8), [0.35, 0.6, 2.5], [1.3, 1.25, 0], 54, 0.009, 2.8],
  [Wt(0, 12) + 0.05, [-0.2, 1.5, 6.6], [1.1, 0.5, -28], 52, 0.003, 14, 'io'],
  [Wt(1) - 0.2, [-1.3, 2.3, 8.4], [0.4, 0.6, -40], 50, 0.002, 20],
  [Wt(1, 3), [-5.6, 7.2, 6.4], [-128, -1.5, -22], 22, 0, 100],
  [Wt(1, 9), [-6.4, 7.8, 5.4], [-128, -1.5, -31], 15, 0, 100],
  [Wt(2) - 0.2, [-8.8, 4.8, 3.6], [-52, -88, -14], 60, 0, 100, 'io'],
  [Wt(2, 3), [-3.6, 2.6, -0.3], [5.0, 3.4, -9.5], 52, 0.003, 12, 'io'],
  [Wt(2, 8) + 0.2, [-2.9, 2.7, -1.2], [5.0, 3.4, -9.5], 47, 0.003, 11],
  [Wt(3) + 0.15, [-0.4, 1.0, 3.7], [1.7, 2.0, 0.25], 46, 0.008, 4.1, 'io'],
  [Wt(3, 7) + 0.3, [0.0, 1.15, 3.1], [1.72, 2.08, 0.25], 43, 0.008, 3.5],
  [T4 + 0.25, [-0.2, 0.56, 1.7], [0.3, 1.65, -1.4], 60, 0.01, 3.3, 'io'],
  [TRED + 0.2, [-0.15, 1.5, 1.9], [0.1, 2.2, -1.3], 50, 0.007, 3.3],
  [T5 + 0.1, [0.0, 1.95, 1.25], [0.1, 2.2, -1.3], 52, 0.006, 2.6],
  [T6 - 0.35, [-0.05, 1.9, 1.6], [0.1, 2.15, -1.3], 50, 0.006, 2.9],
  [T6 + 0.45, [-3.3, 1.6, 4.4], [0.9, 1.75, -0.45], 55, 0.006, 6.4],
  [T6 + 1.6, [-3.9, 2.0, 5.2], [0.9, 1.6, -0.7], 52, 0.005, 7.4],
  [DURATION, [-4.3, 2.6, 6.8], [0.9, 1.2, -3], 50, 0.004, 9.0],
];
const SHOTS = [{ t: 0, set: 'ray', mood: 'canyon', ease: 'lin', shake: 0.0022, kf: KEYS.map((k) => [k[1], k[2]]), kt: KEYS.map((k) => k[0]), ke: KEYS.slice(1).map((k) => k[6]), kfov: KEYS.map((k) => k[3]), kap: KEYS.map((k) => k[4]), kfd: KEYS.map((k) => k[5]),
  on(lt, t) { const cp = [camera.position.x, camera.position.z]; actKS(t, cp); actCH(t, cp); } }];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3500));   // chờ ảnh chất liệu tải xong trước khung đầu tiên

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
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, vig; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5; c += vec3(0.012, 0.0, 0.03) * (1.0 - smoothstep(0.0, 0.45, l)); float d = distance(vUv, vec2(0.5)) * 1.25; c *= 1.0 - vig * smoothstep(0.45, 1.0, d); gl_FragColor = vec4(c, 1.0); }' });
composer.addPass(grade);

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
  ANG = null; SAWK = 0;
  if (sh.on) sh.on(lt, t);
  // --- không khí theo cảnh ---
  const fl = FLASH;
  const S = M.sky ? SKY[M.sky] : null, azD = Math.atan2(M.sun[2][1], M.sun[2][0]), el = SUN_EL[sh.mood] ?? (S ? S.el : 1), sdir = new THREE.Vector3(Math.cos(azD) * Math.cos(el), Math.sin(el), Math.sin(azD) * Math.cos(el));
  sky.visible = !!S; scene.background = S ? null : new THREE.Color('#061726');
  if (S) { skyMat.map = S.tex; skyMat.color.setRGB(M.skyK[0] * (1 + fl * 2.2), M.skyK[1] * (1 + fl * 2.2), M.skyK[2] * (1 + fl * 2.4)); sky.rotation.y = S.az - azD; sky.position.set(camera.position.x, -8, camera.position.z); scene.environment = S.env; scene.environmentRotation.y = S.az - azD; }
  const fogC = S ? S.hz.clone().multiply(new THREE.Color(M.skyK[0], M.skyK[1], M.skyK[2])).lerp(new THREE.Color('#aab8e8'), fl * 0.5) : new THREE.Color('#061726');
  scene.fog = M.fog ? new THREE.FogExp2(fogC, M.fog) : null;
  sun.color.set(M.sun[0]); sun.intensity = M.sun[1] + fl * 5; sun.position.copy(sdir).multiplyScalar(60).add(new THREE.Vector3(0, 0, sh.set === 'ben' ? 2 : 0)); sun.target.position.set(0, 0, sh.set === 'ben' ? 2 : 0);
  hemi.color.set('#cfe0ff'); hemi.groundColor.set('#6b6258'); hemi.intensity = M.hemi + fl * 2.2;
  scene.environmentIntensity = M.env; sea.visible = !!M.sea;
  glare.visible = M.glare > 0; glare.position.copy(camera.position).addScaledVector(sdir, 1500); glare.scale.setScalar(glare.scale.x > 700 ? glare.scale.x : glare.scale.x * 2.1); glare.material.color.set(M.sun[0]).multiplyScalar(M.glare * 1.6);
  if (M.sea) { const U = sea.material.uniforms; U.waterColor.value.set(M.sea); U.sunDirection.value.copy(sdir); U.sunColor.value.set(M.sun[0]).multiplyScalar(Math.min(1, M.sun[1] / 3)); U.distortionScale.value = M.dist; U.time.value = t * (0.5 + M.wave * 0.25); sea.position.y = 0; }
  const tint = tmpC.set(M.tint).clone().multiplyScalar(1 + fl * 0.5);
  // --- máy quay ---
  const [cp, cl, k] = camAt(sh, u);
  const sk = sh.shake || 0.0035; cl.x += Math.sin(t * 7.3) * sk * 4 + Math.sin(t * 13.1) * sk * 2; cl.y += Math.sin(t * 9.1 + 1) * sk * 4 + Math.sin(t * 17.3) * sk * 2;
  camera.position.copy(cp); camera.up.set(0, 1, 0); camera.lookAt(cl); lensJit(sh, k, cl);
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
    c.m.lookAt(camera.position.x, c.m.position.y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- hẻm núi + đường ray (tập 6) ---
  if (sh.set === 'ray') {
    FLAGS.forEach((f, i) => { f.rotation.y = 0.35 * Math.sin(t * 5 + i * 1.7) + 0.15 * Math.sin(t * 11 + i); });
    TRAIN.position.z = 12 - t * 9; const trav = t * 9 / 1.3; WHEELS.forEach((w) => { w.g.rotation.x = -trav / w.r; }); RODS.forEach((r) => { const a = -trav / 1.0; r.m.position.y = 1.0 - 0.42 * Math.cos(a + (r.sd > 0 ? 0 : 1.57)); r.m.position.z = (r.z ?? 1.25) + 0.42 * Math.sin(a + (r.sd > 0 ? 0 : 1.57)); });
    SMOKE.forEach((s, i) => { const u = (t * 0.22 + i / SMOKE.length) % 1; s.position.set(RIV.position.x + u * 5, RIV.position.y + 8.4 + u * 24, TRAIN.position.z - 4.7 + u * 40); s.scale.setScalar(2.2 + u * 15); s.material.opacity = 0.75 * (1 - u) * Math.min(1, u * 8); });
    DUST.forEach((s, i) => { const u = (t * 0.05 + hash(i, 61)) % 1; s.position.set((hash(i, 62) - 0.5) * 9 + Math.sin(t * 0.4 + i) * 0.4, 0.3 + hash(i, 63) * 3.4 + Math.sin(t * 0.6 + i * 2) * 0.15, 6 - u * 16); s.scale.setScalar(0.05 + hash(i, 64) * 0.09); s.material.opacity = 0.34 * Math.sin(u * Math.PI); });
    // khói tức trên đầu ông chủ
    ANGER.forEach((s, i) => { if (!ANG) { s.material.opacity = 0; return; } const u = (t * 1.5 + i / ANGER.length) % 1, sd = i % 2 ? 1 : -1; s.position.set(ANG.x + sd * (0.62 + u * 0.5), ANG.y + 0.1 + u * 0.75, ANG.z + 0.02); s.scale.setScalar(0.16 + u * 0.4); s.material.opacity = 0.9 * ANG.k * (1 - u); });
    // mạt sắt bắn ra khi cưa
    SAWD.forEach((s, i) => { const u = (t * 3.2 + i / SAWD.length) % 1, a = i * 2.4; s.position.set(GAUGE + Math.cos(a) * 0.3 * u, RY + RAILH + 0.03 + 0.34 * Math.sin(u * Math.PI) * (0.5 + hash(i, 71)), 0.02 + Math.sin(a) * 0.3 * u); s.scale.setScalar(0.05); s.material.opacity = SAWK ? 0.95 * (1 - u) : 0; });
  }
  // --- mưa, chớp ---
  const rn = Math.min(RAIN_N, M.rain); rain.visible = rn > 0;
  if (rn > 0) { const storm = sh.mood === 'storm', sp = storm ? 34 : 16, sl = storm ? 0.45 : 0.1, len = storm ? 1.1 : 0.5; for (let i = 0; i < rn; i++) { const x = camera.position.x + rainBase[i * 4], z = camera.position.z + rainBase[i * 4 + 2], y = camera.position.y - 8 + ((rainBase[i * 4 + 1] - t * sp * rainBase[i * 4 + 3]) % 26 + 26) % 26; rainP.setXYZ(i * 2, x, y, z); rainP.setXYZ(i * 2 + 1, x + sl * len, y + len, z); } rainP.needsUpdate = true; rainGeo.setDrawRange(0, rn * 2); rainMat.opacity = storm ? 0.5 : 0.55; }
  bolts.forEach((b, i) => { b.visible = fl > 0.55 && (Math.floor(t * 3.1) % 3 === i); if (b.visible) { b.position.set(0, -999, 0); b.lookAt(camera.position.x, b.position.y, camera.position.z); } });
  bloom.strength = sh.set === 'cut' ? 0.22 : M.lamp ? 0.5 : 0.24; grade.uniforms.vig.value = sh.set === 'cut' ? 0.2 : 0.34;
  caption(t);
  composer.render();
};
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; accC.style.cssText = 'position:absolute;left:0;top:0'; stage.insertBefore(accC, renderer.domElement.nextSibling); const accG = accC.getContext('2d');
renderer.shadowMap.autoUpdate = false;
window.renderAt = (t) => { for (let i = 0; i < NSUB; i++) { SUB = NSUB > 1 ? LENSP[i] : null; renderer.shadowMap.needsUpdate = i === 0; renderCore(Math.max(0, t - SHUT * (1 - (i + 1) / NSUB))); accG.globalAlpha = 1 / (i + 1); accG.drawImage(renderer.domElement, 0, 0); } accG.globalAlpha = 1; };

window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;

window.__dbg = { scene, camera, THREE };
