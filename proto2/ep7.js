// Tập 7 "Dầu bão". FILE SINH TỰ ĐỘNG bởi build_ep7.py — sửa ep7_set.js / ep7_shots.js / ep7_update.js.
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
import { BEP, TRG, CUOP, THUY, FRANK, kit } from './ep7_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep7/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.06, 2400);
const SETS = { bien: new THREE.Group() };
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


// ====== tập 7 "Dầu bão": biển có sóng thật (lưới dịch đỉnh), hai thuyền buồm, bão, vệt dầu, con sóng lớn, bát canh, hồ của Franklin ======
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.42, ink: '#2b2228', shade: 0.09, lump: 0.75, fs: 0.88, limb: 0.42, eyeY: -48, eyeA: 0.98, lidW: 1.25, eyeS: 1.45 });   // nét sạch, đều, đậm hơn
MOOD.calm = { ...MOOD.day, sun: ['#fff0d2', 3.4, [10, -16]], skyK: [0.96, 1, 1.06], hemi: 0.16, fog: 0.0016, env: 1.0, tint: '#ffffff', glare: 1.1 }; SUN_EL.calm = 0.75;
MOOD.squall = { ...MOOD.drizzle, sun: ['#cfd8ea', 1.5, [10, -16]], skyK: [0.5, 0.55, 0.66], hemi: 0.26, fog: 0.005, env: 0.7, tint: '#cdd6e6', rain: 260, glare: 0 }; SUN_EL.squall = 0.9;
MOOD.gale = { ...MOOD.storm, skyK: [0.2, 0.23, 0.34], sun: ['#8fa4de', 1.0, [10, -16]], hemi: 0.34, fog: 0.007, env: 0.3, tint: '#a8b4dc', rain: 900 }; SUN_EL.gale = 0.9;
MOOD.pond = { ...MOOD.day, sun: ['#fff2d0', 3.5, [12, 14]], skyK: [1.12, 1.1, 1.08], hemi: 0.16, fog: 0.002, env: 1.0, tint: '#fff8ea', glare: 0.8 }; SUN_EL.pond = 0.7;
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
function subN(t) { const S0 = SHOTS[0], a = camKT(S0, (t - S0.t) / S0.dur), b = camKT(S0, (t - 1 / 30 - S0.t) / S0.dur), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 5; }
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
// BIỂN: lưới 190x190 ô đi theo máy quay; AMP = cỡ sóng, STORMK = độ dữ, OIL = vệt dầu làm lặng sóng nhỏ, GW = con sóng lớn
// =====================================================================
const A = SETS.bien; let AMP = 0.3, STORMK = 0, OIL = null, GW = null, SEAT = 0;
const SN = 230, SS = 520, CELL = SS / SN, seaGeo = new THREE.PlaneGeometry(SS, SS, SN, SN); seaGeo.rotateX(-Math.PI / 2);
const SB = seaGeo.attributes.position.array.slice(); seaGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(SB.length), 3)); seaGeo.setAttribute('aFoam', new THREE.Float32BufferAttribute(new Float32Array(SB.length / 3), 1));
const foamTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = hash(i, 31) * w, y = hash(i, 32) * h, l = 40 + hash(i, 33) * 120; g.lineWidth = 3 + hash(i, 34) * 7; for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + l * 0.3, y + oy - 16, x + ox + l * 0.7, y + oy + 16, x + ox + l, y + oy + (hash(i, 35) - 0.5) * 20); g.stroke(); } } for (let i = 0; i < 160; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(hash(i, 36) * w, hash(i, 37) * h, 2 + hash(i, 38) * 5, 0, 7); g.fill(); } });
foamTex.wrapS = foamTex.wrapT = THREE.RepeatWrapping;
const SEAM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.1, envMapIntensity: 0.8 }); SEAM.userData.u = { uFoam: { value: foamTex }, uT: { value: 0 } };
SEAM.onBeforeCompile = (s) => { Object.assign(s.uniforms, SEAM.userData.u); s.vertexShader = 'attribute float aFoam; varying float vFoam; varying vec2 vWxz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFoam = aFoam; vWxz = position.xz;');
  s.fragmentShader = 'uniform sampler2D uFoam; uniform float uT; varying float vFoam; varying vec2 vWxz;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float sL = max(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)), 0.0001), sQ = max(floor(sqrt(sL) * 9.0 + 0.5) / 9.0, 0.06); diffuseColor.rgb *= sQ * sQ / sL; float fo = texture2D(uFoam, vWxz / 17.0 + vec2(uT * 0.012, 0.0)).r; float fo2 = texture2D(uFoam, vWxz / 6.5 - vec2(uT * 0.02, uT * 0.008)).r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), clamp(fo * (0.16 + vFoam * 0.9) + fo2 * vFoam * 0.6 + smoothstep(0.75, 1.0, vFoam), 0.0, 1.0));'); };
const SEAMESH = mesh(A, seaGeo, SEAM, 0, 0, 0, false); SEAMESH.receiveShadow = true; SEAMESH.frustumCulled = false;
const oilK = (x, z) => { if (!OIL) return 0; const d = Math.hypot((x - OIL.x) / 1.7, z - OIL.z); return OIL.k * smooth(1 - (d - OIL.r * 0.55) / (OIL.r * 0.45)); };
const gwH = (x) => { if (!GW) return 0; const u = (x - GW.x) / (x < GW.x ? GW.w * 0.6 : GW.w * 1.5); return GW.h * Math.exp(-u * u); };
function seaH(x, z, t) { const lo = 0.55 * Math.sin(0.11 * x + 0.8 * t + 0.6 * Math.sin(0.04 * z)) + 0.35 * Math.sin(0.07 * x + 0.16 * z - 0.9 * t + 1.3), hi = 0.2 * Math.sin(0.31 * (x + z) + 1.9 * t) + 0.12 * Math.sin(0.62 * x - 0.41 * z - 2.6 * t) + 0.07 * Math.sin(1.1 * z + 3.1 * t);
  return AMP * (lo + hi * (1 - oilK(x, z)) * (1 + STORMK * 0.9)) + gwH(x); }
const SC = { d0: new THREE.Color('#0a55a0'), l0: new THREE.Color('#3fc8ec'), d1: new THREE.Color('#081a30'), l1: new THREE.Color('#24557e'), foam: new THREE.Color('#f2faff'), oil: new THREE.Color('#7fa6c2') }, _c = new THREE.Color(), _d = new THREE.Color(), _l = new THREE.Color();
function updateSea(t, cx, cz) { SEAT = t; const ox = Math.round(cx / CELL) * CELL, oz = Math.round(cz / CELL) * CELL, P = seaGeo.attributes.position, C = seaGeo.attributes.color, AF = seaGeo.attributes.aFoam; _d.copy(SC.d0).lerp(SC.d1, STORMK); _l.copy(SC.l0).lerp(SC.l1, STORMK);
  for (let i = 0; i < P.count; i++) { const x = SB[i * 3] + ox, z = SB[i * 3 + 2] + oz, h = seaH(x, z, t), g = gwH(x), ok = oilK(x, z);
    const curl = GW && GW.curl ? -GW.curl * (g / GW.h) ** 3 * GW.h * 0.55 * (1 - ok) : 0; P.setXYZ(i, x + curl, h, z);
    const k = clamp01((h - g) / (AMP * 1.5 + 0.01) * 0.5 + 0.5), nz = 0.5 + 0.5 * Math.sin(x * 0.9 + t * 1.1) * Math.sin(z * 1.1 - t * 0.8) * (1 - ok); _c.copy(_d).lerp(_l, clamp01(k * k * 0.85 + nz * 0.22 * (1 - STORMK * 0.5)));
    let f = smooth((k - 0.9 + 0.05 * STORMK) / 0.09) * (0.3 + 0.45 * STORMK) * (1 - ok); if (GW) f = Math.max(f, smooth((g / GW.h - 0.72) / 0.2) * (GW.foam ?? 0.5) * (1 - ok * 0.8));
    if (ok > 0) _c.lerp(SC.oil, ok * 0.3); C.setXYZ(i, _c.r, _c.g, _c.b); AF.setX(i, clamp01(f)); }
  P.needsUpdate = C.needsUpdate = AF.needsUpdate = true; seaGeo.computeVertexNormals(); SEAM.roughness = lerp(0.3, 0.5, STORMK); SEAM.userData.u.uT.value = t; }
// ---------- thuyền buồm ----------
const hullHalf = (x) => (0.14 + 0.86 * Math.pow(1 - Math.min(1, Math.abs(x)) ** 2.3, 0.62));
function makeShip(o = {}) { const { len = 17, wid = 5.6, hull = '#7a4a2a', stripe = '#e0b040', trim = '#f1e6c8', sail = '#f4ead2', sailStripe = '#c0392b', flag = '#d8262c', pirate = false } = o, g = group(A), DY = 1.15, U = { sails: [], flags: [], DY, len, wid };
  const geo = new THREE.BoxGeometry(len, 2.7, wid, 34, 5, 8), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (len / 2), yk = (P.getY(i) + 1.35) / 2.7; P.setXYZ(i, P.getX(i) * (1 + 0.08 * yk), P.getY(i) + Math.abs(x) ** 2.4 * (x > 0 ? 1.55 : 1.15), P.getZ(i) * hullHalf(x) * (0.5 + 0.5 * yk)); } geo.computeVertexNormals();
  const tex = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = hull; c.fillRect(0, 0, w, h); c.fillStyle = stripe; c.fillRect(0, 26, w, 20); c.fillStyle = trim; c.fillRect(0, 0, w, 26); c.fillStyle = pirate ? '#17171c' : '#4a2a16'; c.fillRect(0, h - 70, w, 70); for (let y = 54; y < h - 70; y += 22) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, y, w, 3); } for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${rnd() * 0.07})`; c.fillRect(rnd() * w, rnd() * h, 40, 2); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(rnd() * w, 54 + Math.floor(rnd() * 6) * 22 + 9, 3, 3); } });
  mesh(g, geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 }));
  // boong theo dáng thân
  { const pos = [], uv = [], idx = [], N = 30; for (let i = 0; i <= N; i++) { const x = lerp(-0.94, 0.94, i / N), w = wid / 2 * hullHalf(x) * 0.95; pos.push(x * len / 2 * 1.06, DY + Math.abs(x) ** 2.4 * (x > 0 ? 0.5 : 0.25), -w, x * len / 2 * 1.06, DY + Math.abs(x) ** 2.4 * (x > 0 ? 0.5 : 0.25), w); uv.push(i / N * 5, 0, i / N * 5, 1.4); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); dg.setIndex(idx); dg.computeVertexNormals(); const dm = mesh(g, dg, Wd.pbr('weathered_planks', [1, 1])); dm.castShadow = false; }
  // lan can: cọc + tay vịn + ván chắn
  const TRM = paint(trim, { roughness: 0.6 }), DRK = paint(pirate ? '#22201f' : '#4a2a16', { roughness: 0.7 }); [-1, 1].forEach((sd) => { let prev = null; for (let i = 0; i <= 26; i++) { const x = lerp(-0.9, 0.9, i / 26), X = x * len / 2 * 1.06, Z = sd * wid / 2 * hullHalf(x) * 0.97, Y = DY + Math.abs(x) ** 2.4 * (x > 0 ? 0.5 : 0.25); if (i % 2 === 0) cyl(g, 0.045, 0.055, 0.85, DRK, X, Y + 0.42, Z, 6);
      if (prev) { const dx = X - prev[0], dz = Z - prev[2], L = Math.hypot(dx, dz), a = Math.atan2(-dz, dx); const r = box(g, L + 0.04, 0.09, 0.14, TRM, (X + prev[0]) / 2, (Y + prev[1]) / 2 + 0.86, (Z + prev[2]) / 2); r.rotation.y = a; const pl = box(g, L + 0.04, 0.44, 0.05, DRK, (X + prev[0]) / 2, (Y + prev[1]) / 2 + 0.24, (Z + prev[2]) / 2); pl.rotation.y = a; } prev = [X, Y, Z]; } });
  // lầu lái ở đuôi: buồng, cửa, cửa sổ sáng, cầu thang, bánh lái
  const CX = -len * 0.36, CW2 = wid * 0.62, CL = len * 0.2, CH2 = 1.7; box(g, CL, CH2, CW2, paint(pirate ? '#3a2f2a' : '#8a5a34', { roughness: 0.7 }), CX, DY + CH2 / 2, 0); box(g, CL + 0.3, 0.12, CW2 + 0.3, TRM, CX, DY + CH2 + 0.06, 0);
  { const win = lit('#ffd98a', 0.95), fr = box(g, 0.06, 1.3, 0.8, DRK, CX + CL / 2 + 0.02, DY + 0.7, 0); [-1, 1].forEach((sd) => { const w = plane(g, 0.6, 0.5, win, CX + CL / 2 + 0.04, DY + 1.05, sd * CW2 * 0.3); w.rotation.y = Math.PI / 2; box(g, 0.05, 0.6, 0.06, DRK, CX + CL / 2 + 0.05, DY + 1.05, sd * CW2 * 0.3); });
    for (let i = 0; i < 4; i++) box(g, 0.34, 0.1, 0.9, DRK, CX + CL / 2 + 0.25 + i * 0.3, DY + CH2 - 0.2 - i * 0.42, -CW2 / 2 + 0.2);
    [-1, 1].forEach((sd) => { for (let i = 0; i <= 4; i++) cyl(g, 0.04, 0.04, 0.8, DRK, CX - CL / 2 + 0.1 + i * (CL - 0.2) / 4, DY + CH2 + 0.5, sd * (CW2 / 2 + 0.05), 6); box(g, CL, 0.08, 0.1, TRM, CX, DY + CH2 + 0.9, sd * (CW2 / 2 + 0.05)); });
    const wh = group(g, CX + 0.4, DY + CH2 + 0.95, 0); cyl(g, 0.07, 0.09, 0.9, DRK, CX + 0.4, DY + CH2 + 0.5, 0, 8); const rim = torus(wh, 0.5, 0.05, DRK, 0, 0, 0); rim.rotation.y = Math.PI / 2; for (let k = 0; k < 4; k++) { const sp = box(wh, 0.05, 1.3, 0.05, paint('#b98a4a'), 0, 0, 0); sp.rotation.x = k * Math.PI / 4; } U.wheel = wh; U.castleY = DY + CH2 + 0.12; U.castleX = CX; }
  // cột buồm, xà, buồm cong, dây, đài quan sát, cờ
  const sailTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = sail; c.fillRect(0, 0, w, h); if (pirate) { c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 9; i++) c.fillRect(rnd() * w, rnd() * h, 60, 40); c.strokeStyle = '#f1ede2'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 170); c.lineTo(362, 370); c.moveTo(362, 170); c.lineTo(150, 370); c.stroke(); c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(256, 250, 74, 0, 7); c.fill(); c.fillStyle = sail; [-28, 28].forEach((dx) => { c.beginPath(); c.arc(256 + dx, 240, 18, 0, 7); c.fill(); }); c.fillRect(236, 286, 40, 14); }
    else { for (let i = 0; i < 5; i++) { c.fillStyle = sailStripe; c.fillRect(0, 30 + i * 104, w, 30); } c.fillStyle = 'rgba(120,90,50,.18)'; for (let i = 0; i < 12; i++) c.fillRect(rnd() * w, rnd() * h, 50, 34); } for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, 0, 3, h); } });
  const SAILM = new THREE.MeshStandardMaterial({ map: sailTex, roughness: 0.95, side: THREE.DoubleSide });
  [[len * 0.06, 12.5, 1], [len * 0.3, 9.6, 0.8]].forEach(([mx, mh, sk], mi) => { cyl(g, 0.13, 0.19, mh, DRK, mx, DY + mh / 2, 0, 10);
    [[0.3, 0.42, 1], [0.76, 0.3, 0.72]].forEach(([yk, hk, wk]) => { const sw = wid * 1.35 * sk * wk, shh = mh * hk, sg2 = new THREE.PlaneGeometry(sw, shh, 10, 8), sp = sg2.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin((sp.getY(i) / shh + 0.5) * Math.PI) * 0.75 * sk + Math.cos(sp.getX(i) / sw * Math.PI) * 0.35); sg2.computeVertexNormals();
      const sm = mesh(g, sg2, SAILM, mx + 0.25, DY + mh * yk + shh / 2, 0); sm.rotation.y = Math.PI / 2; U.sails.push(sm); [0, 1].forEach((e) => { const yd = cyl(g, 0.06, 0.06, sw + 0.5, DRK, mx + 0.1, DY + mh * yk + e * shh, 0, 8); yd.rotation.x = Math.PI / 2; }); });
    cyl(g, 0.5, 0.42, 0.5, DRK, mx, DY + mh * 0.74, 0, 12); [-1, 1].forEach((sd) => { K.cable(g, [mx, DY + mh * 0.98, 0], [mx - 2.4, DY + 0.9, sd * wid * 0.44], 0.2, 0.02, '#3b2a1a'); K.cable(g, [mx, DY + mh * 0.98, 0], [mx + 2.0, DY + 0.9, sd * wid * 0.42], 0.2, 0.02, '#3b2a1a'); });
    const fg = new THREE.PlaneGeometry(1.5, 0.9, 8, 2); fg.translate(-0.75, 0, 0); const fl = mesh(g, fg, new THREE.MeshStandardMaterial({ color: pirate ? '#17171c' : flag, side: THREE.DoubleSide, roughness: 0.9 }), mx, DY + mh + 0.4, 0); cyl(g, 0.03, 0.03, 1.2, DRK, mx, DY + mh + 0.4, 0, 6); U.flags.push(fl); });
  K.cable(g, [len * 0.06, DY + 12.2, 0], [len * 0.3, DY + 9.4, 0], 0.3, 0.02, '#3b2a1a'); K.cable(g, [len * 0.3, DY + 9.4, 0], [len * 0.62, DY + 2.3, 0], 0.4, 0.02, '#3b2a1a');
  { const bs = cyl(g, 0.09, 0.14, len * 0.2, DRK, len * 0.56, DY + 1.55, 0, 8); bs.rotation.z = -Math.PI / 2 + 0.32; U.bowsprit = bs; }
  // đồ trên boong
  [[1.6, 1.3, 0.55], [2.3, 1.7, 0.42], [1.2, -1.5, 0.5], [-1.2, 1.6, 0.46]].forEach(([x, z, s2]) => Wd.crate(g, x, DY, z, s2)); Wd.barrel(g, 3.6, DY, -1.5, 0.95); Wd.barrel(g, -0.6, DY, -1.8, 0.85); { const r = torus(g, 0.34, 0.08, paint('#c9a66b', { roughness: 1 }), 4.6, DY + 0.1, 1.2); r.rotation.x = Math.PI / 2; }
  { const hg = group(g, 3.0, DY + 0.06, 0.2); box(hg, 1.5, 0.12, 1.2, DRK, 0, 0, 0); for (let i = -2; i <= 2; i++) { box(hg, 0.05, 0.05, 1.1, paint('#b98a4a'), i * 0.3, 0.08, 0); box(hg, 1.4, 0.05, 0.05, paint('#b98a4a'), 0, 0.08, i * 0.24); } }
  if (pirate) [-1, 1].forEach((sd) => [-1.5, 1.5].forEach((x) => { const cg = group(g, x, DY, sd * wid * 0.3); box(cg, 0.9, 0.3, 0.6, DRK, 0, 0.2, 0); const cn = cyl(cg, 0.16, 0.2, 1.3, paint('#22252b', { metalness: 0.5, roughness: 0.4 }), 0, 0.5, sd * 0.3, 12); cn.rotation.x = sd * Math.PI / 2; [-0.3, 0.3].forEach((dx) => { const w = cyl(cg, 0.18, 0.18, 0.08, DRK, dx, 0.18, sd * -0.25, 10); w.rotation.x = Math.PI / 2; }); }));
  else { const st = group(g, -1.6, DY, -wid * 0.3 + 0.2); box(st, 1.3, 0.8, 0.9, paint('#9a5a3a', { roughness: 0.95 }), 0, 0.4, 0); box(st, 1.4, 0.08, 1.0, paint('#3a3330'), 0, 0.84, 0); cyl(st, 0.34, 0.28, 0.42, paint('#3b3f4a', { metalness: 0.6, roughness: 0.4 }), 0.1, 1.1, 0, 16); cyl(st, 0.31, 0.31, 0.02, paint('#d9a23a', { roughness: 0.3 }), 0.1, 1.3, 0, 16); cyl(st, 0.07, 0.07, 1.4, paint('#3a3330'), -0.5, 1.5, -0.3, 8); box(st, 0.5, 0.3, 0.04, lit('#ff7a2a', 0.85), 0, 0.3, 0.46); U.stove = st; }
  // lỗ châu mai có nắp, hàng cửa sổ đuôi, tượng mũi, mỏ neo, thang dây lên cột, đèn lồng đuôi
  [-1, 1].forEach((sd) => { for (let i = 0; i < 5; i++) { const x = (-0.3 + i * 0.16), X = x * len / 2 * 1.04, Z = sd * wid / 2 * hullHalf(x) * 0.9; const pt = box(g, 0.62, 0.5, 0.1, paint('#17171c'), X, 0.45, Z); const lid = box(g, 0.66, 0.08, 0.3, paint(stripe, { roughness: 0.6 }), X, 0.74, Z + sd * 0.14); lid.rotation.x = -sd * 0.5; }
    const lad = plane(g, 1.5, 9.6, new THREE.MeshBasicMaterial({ map: LADTEX, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: '#3b2a1a' }), len * 0.06 - 1.0, DY + 5.2, sd * wid * 0.3); lad.rotation.z = -0.2; lad.rotation.x = -sd * 0.2; lad.userData.noInk = true; });
  { const bx2 = -len * 0.53; for (let i = -2; i <= 2; i++) { const w = plane(g, 0.5, 0.6, lit('#ffd98a', 0.95), bx2 - 0.02, DY + 0.75, i * 0.62); w.rotation.y = -Math.PI / 2; } box(g, 0.1, 0.9, wid * 0.6, DRK, bx2 + 0.02, DY + 0.75, 0); box(g, 0.14, 0.1, wid * 0.64, paint(stripe), bx2, DY + 1.24, 0); box(g, 0.14, 0.1, wid * 0.64, paint(stripe), bx2, DY + 0.27, 0);
    const lp = cyl(g, 0.035, 0.035, 1.0, DRK, bx2 + 0.4, DY + CH2 + 1.3, 0, 6); const ln = mesh(g, new THREE.CylinderGeometry(0.16, 0.2, 0.42, 8), lit('#ffcf6a', 1.0), bx2 + 0.4, DY + CH2 + 1.95, 0, false); cyl(g, 0.24, 0.04, 0.16, DRK, bx2 + 0.4, DY + CH2 + 2.24, 0, 8); cyl(g, 0.22, 0.22, 0.05, DRK, bx2 + 0.4, DY + CH2 + 1.72, 0, 8); U.lamp = ln; }
  { const fx2 = len * 0.585, fy2 = DY + 1.15; const fg2 = group(g, fx2, fy2, 0); fg2.rotation.z = -0.5; const GD = paint(pirate ? '#c9ced6' : '#e0b040', { metalness: 0.6, roughness: 0.3 }); sph(fg2, 0.3, GD, 0.2, 0.3, 0); cyl(fg2, 0.22, 0.3, 0.8, GD, 0, -0.2, 0, 10); [-1, 1].forEach((sd) => { const wg = box(fg2, 0.7, 0.05, 0.36, GD, -0.25, 0.05, sd * 0.3); wg.rotation.x = sd * 0.5; wg.rotation.y = sd * 0.4; });
    const an = group(g, len * 0.4, 0.35, wid / 2 * hullHalf(0.76) * 0.86 + 0.1), IR = paint('#2a2d33', { metalness: 0.6, roughness: 0.5 }); cyl(an, 0.05, 0.05, 1.3, IR, 0, 0, 0, 8); const ar = torus(an, 0.42, 0.055, IR, 0, -0.55, 0); ar.scale.set(1, 0.6, 1); const st2 = cyl(an, 0.04, 0.04, 0.7, IR, 0, 0.5, 0, 6); st2.rotation.x = Math.PI / 2; torus(an, 0.11, 0.03, IR, 0, 0.72, 0); }
  g.userData = U; return g; }
const LADTEX = canvasTex(128, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 7; [14, 64, 114].forEach((x) => { c.beginPath(); c.moveTo(x, h); c.lineTo(64 + (x - 64) * 0.12, 0); c.stroke(); }); c.lineWidth = 5; for (let y = h - 20; y > 10; y -= 34) { const k = y / h; c.beginPath(); c.moveTo(64 - 50 * (0.12 + 0.88 * k), y); c.lineTo(64 + 50 * (0.12 + 0.88 * k), y); c.stroke(); } });
const S1 = makeShip({}), S2 = makeShip({ hull: '#2f2a2a', stripe: '#b3202c', trim: '#3a3432', sail: '#3a3136', pirate: true, len: 18.5, wid: 6 });
// đặt thuyền nổi theo sóng: x, z, hướng mũi (rad), độ nghiêng thêm
function floatShip(S, x, z, yaw, t, o = {}) { const L = S.userData.len * 0.4, Wd2 = S.userData.wid * 0.4, c = Math.cos(yaw), s = Math.sin(yaw), H = (dx, dz) => seaH(x + dx * c + dz * s, z - dx * s + dz * c, t), h0 = (H(0, 0) + H(L, 0) + H(-L, 0)) / 3;
  S.position.set(x, h0 + 0.4 + (o.dy || 0), z); S.rotation.set(0, 0, 0); S.rotation.order = 'YZX'; S.rotation.y = yaw; S.rotation.z = Math.atan2(H(L, 0) - H(-L, 0), 2 * L) * 0.75 + (o.pitch || 0); S.rotation.x = Math.atan2(H(0, Wd2) - H(0, -Wd2), 2 * Wd2) * 0.6 + (o.roll || 0);
  S.userData.sails.forEach((m, i) => { m.scale.z = 1 + 0.12 * Math.sin(t * 3 + i * 1.7) * (1 + STORMK); }); S.userData.flags.forEach((f, i) => { const P = f.geometry.attributes.position; for (let k = 0; k < P.count; k++) P.setZ(k, Math.sin(P.getX(k) * 4 + t * (9 + STORMK * 6) + i) * 0.14 * -P.getX(k)); P.needsUpdate = true; }); S.updateMatrixWorld(true); }
// góc quay của nhân vật đứng trên thuyền để nhìn về một điểm (toạ độ thế giới)
const _v = new THREE.Vector3();
function aimOn(S, c, tx, tz) { _v.set(c.x, c.y, c.z); S.localToWorld(_v); const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), cxv = camera.position.x - _v.x, czv = camera.position.z - _v.z, tl = Math.hypot(cxv, czv) || 1, dx = tx - _v.x, dz = tz - _v.z; if (Math.hypot(dx, dz) < 0.4) return 0; return Math.max(-1.25, Math.min(1.25, Math.atan2(dx * camR.x + dz * camR.z, (dx * cxv + dz * czv) / tl))); }
const onShip = (S, c, x, z, o = {}) => { const y = o.y ?? S.userData.DY; c.x = x; c.z = z; c.y = y; let a = 0; if (o.look === 'cam') a = 0; else if (o.look) a = aimOn(S, c, o.look[0], o.look[1]); c.show(x, z, 'idle', { ...o, y, turn: o.turn ?? a * 0.72, hturn: o.hturn ?? a }); };
// ---------- mây đen phía trước, tia sét đã có sẵn trong lõi ----------
const puffTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.55, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const spr = (p, col, op = 1, add = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); p.add(s); return s; };
const CLOUDS = Array.from({ length: 110 }, (_, i) => { const lo = hash(i, 2) ** 1.6, s = spr(A, i >= 70 ? ['#8e9aae', '#aab4c6'][i % 2] : ['#232934', '#343c4a', '#48525f'][i % 3], i >= 70 ? 0.75 : 0.93); if (i >= 70) s.renderOrder = -1; s.userData = i >= 70 ? { x: 520 + hash(i, 1) * 160, y: 110 + hash(i, 2) * 90, z: (hash(i, 3) - 0.5) * 1000, s: 110 + hash(i, 4) * 90 } : { x: 420 + hash(i, 1) * 220, y: 6 + lo * 120, z: (hash(i, 3) - 0.5) * 1000, s: 120 + hash(i, 4) * 130 + (1 - lo) * 60 }; return s; });
const SPRAY = Array.from({ length: 60 }, () => spr(A, '#f2faff', 0)), WAKE = Array.from({ length: 30 }, () => spr(A, '#f2faff', 0)), OILSPR = Array.from({ length: 12 }, () => spr(A, '#f2c230', 0));
// ---------- bát canh (đặt trên thùng gỗ ở boong thuyền mình) ----------
const BOWL = group(S1, 1.6, S1.userData.DY + 0.62, 1.3); { mesh(BOWL, new THREE.LatheGeometry([[0.0, 0.0], [0.26, 0.0], [0.5, 0.2], [0.56, 0.36], [0.53, 0.38], [0.46, 0.22], [0.24, 0.05], [0, 0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 28), new THREE.MeshStandardMaterial({ color: '#f1ede2', roughness: 0.3, side: THREE.DoubleSide })); const st = torus(BOWL, 0.545, 0.012, paint('#2f7de0'), 0, 0.37, 0); st.rotation.x = Math.PI / 2; }
const SOUPG = new THREE.CircleGeometry(0.5, 40, 0, Math.PI * 2); SOUPG.rotateX(-Math.PI / 2); { const P = SOUPG.attributes.position, col = new Float32Array(P.count * 3); SOUPG.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
const SOUPD = (() => { const g2 = new THREE.PlaneGeometry(1, 1, 44, 44); g2.rotateX(-Math.PI / 2); g2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g2.attributes.position.count * 3), 3)); return g2; })(), SOUPB = SOUPD.attributes.position.array.slice();
const SOUP = mesh(BOWL, SOUPD, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, flatShading: true }), 0, 0.3, 0, false), SPOTS = [[-0.16, 0.08, 0.13], [0.14, -0.1, 0.11], [0.05, 0.2, 0.08], [-0.05, -0.22, 0.07], [0.24, 0.12, 0.06]];
function updateSoup(t, blow) { const P = SOUPD.attributes.position, C = SOUPD.attributes.color, c0 = new THREE.Color('#c9731f'), c1 = new THREE.Color('#e8983a'), oc = new THREE.Color('#ffd34a'), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const x = SOUPB[i * 3], z = SOUPB[i * 3 + 2], r = Math.hypot(x, z); let m = 0; SPOTS.forEach(([sx, sz, sr]) => { m = Math.max(m, smooth(1 - (Math.hypot(x - sx, z - sz) - sr * 0.7) / (sr * 0.3))); });
    const rip = r < 0.47 ? blow * 0.022 * (Math.sin(x * 46 - t * 13) + Math.sin((x + z) * 31 - t * 17)) * (1 - m) : 0; P.setXYZ(i, r > 0.47 ? x / r * 0.47 : x, rip, r > 0.47 ? z / r * 0.47 : z); c.copy(c0).lerp(c1, 0.5 + rip * 18).lerp(oc, m); C.setXYZ(i, c.r, c.g, c.b); } P.needsUpdate = C.needsUpdate = true; }
// ---------- đảo nhỏ có hồ: thí nghiệm của Franklin ----------
const ISX = 0, ISZ = -900, ISY = 3.2, ISLE = group(A, ISX, 0, ISZ); { const gm = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5c9f45'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = ['rgba(79,143,60,.35)', 'rgba(107,176,79,.35)', 'rgba(119,189,88,.3)', 'rgba(69,127,54,.35)'][i % 4]; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 26, 6 + rnd() * 14, rnd() * 3, 0, 7); c.fill(); } c.strokeStyle = 'rgba(40,90,40,.5)'; c.lineWidth = 2; for (let i = 0; i < 700; i++) { const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 8); c.stroke(); } for (let i = 0; i < 140; i++) { c.fillStyle = ['#ffe14a', '#ffffff', '#f6a5b8'][i % 3]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2.5, 0, 7); c.fill(); } }), roughness: 1 }); gm.map.wrapS = gm.map.wrapT = THREE.RepeatWrapping; gm.map.repeat.set(7, 7);
  const top = cyl(ISLE, 26, 30, ISY + 3, paint('#6b5a3c', { roughness: 1 }), 0, (ISY - 3) / 2, 0, 40); top.castShadow = false; const lawn = mesh(ISLE, new THREE.CircleGeometry(26, 48), gm, 0, ISY + 0.01, 0, false); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, s2 = 0.28 + hash(i, 98) * 0.3; const st = mesh(ISLE, new THREE.IcosahedronGeometry(s2, 0), paint(['#b9b2a4', '#9d968a', '#cfc8ba'][i % 3], { roughness: 0.95, flatShading: true }), Math.cos(a) * 5.45, ISY + s2 * 0.3, Math.sin(a) * 5.45 * 0.6); st.scale.y = 0.6; } const ring = torus(ISLE, 5.25, 0.16, paint('#8a7a5c', { roughness: 0.95 }), 0, ISY + 0.02, 0); ring.rotation.x = Math.PI / 2; ring.scale.y = 0.6;
  for (let i = 0; i < 16; i++) { const a = i * 0.9 + 0.4, r = 11 + hash(i, 91) * 12, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 3 + hash(i, 92) * 3; if (Math.abs(a % 6.283 - 1.57) < 0.9 && r < 16) continue; cyl(ISLE, 0.22, 0.3, h, WOOD.dark, x, ISY + h / 2, z, 7); const lf = mesh(ISLE, new THREE.IcosahedronGeometry(1.7 + hash(i, 93) * 1.3, 1), paint(['#3f8a45', '#55a04c', '#2f6e3a'][i % 3], { roughness: 0.9, flatShading: true }), x, ISY + h + 1, z); lf.scale.y = 0.85; }
  for (let i = 0; i < 22; i++) { const a = hash(i, 94) * 6.283, r = 6 + hash(i, 95) * 3; const rd = cyl(ISLE, 0.02, 0.03, 1.0 + hash(i, 96), paint('#7fa24a'), Math.cos(a) * r, ISY + 0.5, Math.sin(a) * r, 5); rd.rotation.z = (hash(i, 97) - 0.5) * 0.3; }
  box(ISLE, 2.0, 0.08, 0.5, WOOD.a, 6.6, ISY + 0.5, 4.4).rotation.y = 0.7; [-0.8, 0.8].forEach((d) => box(ISLE, 0.1, 0.5, 0.4, WOOD.dark, 6.6 + d * 0.7, ISY + 0.25, 4.4 + d * 0.6));
  for (let i = 0; i < 40; i++) { const a = hash(i, 101) * 6.283, r = 7.5 + hash(i, 102) * 17, x = Math.cos(a) * r, z = Math.sin(a) * r, s2 = 0.5 + hash(i, 103) * 0.9; const bsh = mesh(ISLE, new THREE.IcosahedronGeometry(s2, 1), paint(['#3f8a45', '#4f9a4a', '#2f6e3a', '#63ad55'][i % 4], { roughness: 0.9, flatShading: true }), x, ISY + s2 * 0.55, z); bsh.scale.y = 0.7; if (i % 3 === 0) for (let k = 0; k < 5; k++) sph(ISLE, 0.09, paint(['#ff5a6e', '#ffd23a', '#ffffff'][i % 3], { roughness: 0.6 }), x + (hash(i * 7 + k, 104) - 0.5) * s2 * 1.4, ISY + s2 * (0.9 + hash(i + k, 105) * 0.3), z + (hash(i * 5 + k, 106) - 0.5) * s2 * 1.4); }
  for (let i = 0; i < 7; i++) { const a = 2.4 + i * 0.5, r = 2.2 + hash(i, 107) * 2.2, pad = mesh(ISLE, new THREE.CircleGeometry(0.34 + hash(i, 108) * 0.2, 14, 0.5, 5.6), paint('#3f9a4a', { roughness: 0.7, side: THREE.DoubleSide }), Math.cos(a) * r, ISY + 0.2, Math.sin(a) * r * 0.6, false); pad.rotation.x = -Math.PI / 2; if (i % 3 === 0) sph(ISLE, 0.11, paint('#ff9ab5'), Math.cos(a) * r, ISY + 0.26, Math.sin(a) * r * 0.6); }
  { const jt = group(ISLE, 3.3, ISY, -3.9); jt.rotation.y = -0.9; for (let i = 0; i < 9; i++) box(jt, 0.4, 0.07, 1.5, WOOD.plank, i * 0.42, 0.5, 0); [0, 3.4].forEach((x) => [-0.7, 0.7].forEach((z) => cyl(jt, 0.07, 0.08, 1.1, WOOD.dark, x, 0.25, z, 7))); }
  [[-12, 9, 6.5], [14, 12, 7.5], [-17, -6, 6], [18, -9, 7]].forEach(([x, z, h]) => Wd.makePalm(ISLE, x, ISY - 0.1, z, h, 0.2 + hash(x, 109) * 0.3)); }
const PONDG = (() => { const g2 = new THREE.PlaneGeometry(10.4, 10.4, 70, 70); g2.rotateX(-Math.PI / 2); g2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g2.attributes.position.count * 3), 3)); return g2; })(), PONDB = PONDG.attributes.position.array.slice();
const POND = mesh(ISLE, PONDG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, metalness: 0.15, flatShading: true }), 0, ISY + 0.12, 0, false);
function updatePond(t, calm) { const P = PONDG.attributes.position, C = PONDG.attributes.color, c0 = new THREE.Color('#2f8fb8'), c1 = new THREE.Color('#8fd8ee'), oc = new THREE.Color('#d9e6b0'), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { let x = PONDB[i * 3], z = PONDB[i * 3 + 2]; const r = Math.hypot(x, z); if (r > 5.1) { x *= 5.1 / r; z *= 5.1 / r; }
    const m = calm * smooth(1 - (Math.hypot(x - 1.2, z - 1.6) - calm * 2.6) / 0.8), rip = (r > 5.05 ? 0 : 0.09 * (Math.sin(x * 2.6 - t * 3.4) + Math.sin((x * 0.7 + z) * 3.3 - t * 4.3) + 0.6 * Math.sin(z * 5.1 + t * 5))) * (1 - m); P.setXYZ(i, x, rip, z * 0.6); c.copy(c0).lerp(c1, clamp01(0.5 + rip * 4)).lerp(oc, m * 0.3); C.setXYZ(i, c.r, c.g, c.b); } P.needsUpdate = C.needsUpdate = true; }
GY = (x, z) => (Math.hypot(x - ISX, z - ISZ) < 27 ? ISY + 0.02 : 0);
// ====== tập 7 "Dầu bão": một cú máy liền; biển lặng -> giông -> bão -> (đảo có hồ, nắng) -> bão ======
let FLASH = 0, ST = {}, CAMH = 0;
const bep = makeChar(S1, BEP, {}, 2.85), trg = makeChar(S1, TRG, {}, 2.95), thuy = THUY.map((f) => makeChar(S1, f, {}, 2.8)), cuop = CUOP.map((f, i) => makeChar(S2, f, {}, 2.9 + (i ? 0 : 0.15))), frank = makeChar(A, FRANK, {}, 3.0);
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const pk = (t, T0, d = 0.25) => clamp01((t - T0) / d), bell = (x) => Math.max(0, 1 - Math.abs(x));
// ---------- diễn hoạt theo mốc ----------
const ARM = { ...ARMSET, pour: [[112, 70, 40], [214, 96, 90]], grab: [[120, 30, 80], [250, 10, 190]], fistU: [[104, -60, 40], [70, -230, 70]], jab: [[130, 40, 90], [280, 30, 210]], wheelL: [[70, 90, 70], [60, 60, 170]], wheelR: [[70, 90, 70], [60, 150, 170]], cling: [[60, 60, 70], [-30, 20, 150]], swing: [[100, -90, 30], [150, -260, 60]], show: [[96, 60, 60], [130, -110, 130]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const NUM = ['bow', 'tilt', 'nod', 'headX', 'headY', 'lean'];
function track(keys) { let cur = { armL: 'down', armR: 'down', bow: 0, tilt: 0, nod: 0, headX: 0, headY: 0, lean: 0, legs: 'stand', face: {}, d: 0.24 }; return keys.map((k) => { cur = { ...cur, ...k, face: { ...(k.faceReset ? {} : cur.face), ...(k.face || {}) }, d: k.d || 0.24 }; return cur; }); }
function anim(t, T) { let i = 0; for (let j = 0; j < T.length; j++) if (t >= T[j].t) i = j; const b = T[i], a = T[Math.max(0, i - 1)], k = i ? clamp01((t - b.t) / b.d) : 1, e = easeBack(k) * 0.55 + smooth(k) * 0.45;
  const pose = { armL: lerpPts(armOf(a.armL), armOf(b.armL), e), armR: lerpPts(armOf(a.armR), armOf(b.armR), e), legs: b.legs }; NUM.forEach((n) => { pose[n] = lerp(a[n], b[n], e); });
  let face = k < 0.45 ? a.face : b.face; if (k > 0.3 && k < 0.6 && (a.face.eyes || 'bored') !== (b.face.eyes || 'bored')) face = { ...face, eyes: 'closed' };
  return { pose, face: { ...face }, k, i }; }
const wob = (t, f, a) => a * Math.sin(t * f);
const SCARED = { eyes: 'wide', brows: true, brow: 0, browUp: 10, mouth: 'o', sweat: true }, ANGRY = { eyes: 'wide', brows: true, brow: -18, mouth: 'shout' }, LAUGH = { eyes: 'happy', mouth: 'laugh' };
// ---------- thuyền cướp: vị trí theo giây ----------
const S2K = [[0, -42, 10], [Wq(1), -32, 9.2], [Wq(3), -25.5, 8.9], [Wq(10), -22, 8.6], [Wq(14), -23, 11.5], [Wq(18) - 0.3, -19, 9.6], [Wq(19) + 0.5, -17.5, 9.4], [Wq(27), -22, 9.6], [Wq(30), -26, 9.2], [DURATION, -27, 9.2]];
const s2p = (t) => [pchip(S2K.map((k) => k[0]), S2K.map((k) => k[1]), t), pchip(S2K.map((k) => k[0]), S2K.map((k) => k[2]), t)];
const Q = (T, lx, y, lz) => { const [x, z] = s2p(T); return [x + lx, y, z + lz]; };
// mốc đổi ánh sáng
const TA = Wq(10) + 0.25, TB = Wq(14) - 0.35, TC = Wq(22) - 0.3, TD = Wq(27) - 0.3;
// đạo cụ thêm: móc sắt + dây, bàn đặt bát canh trên đảo, luồng gió thổi
const HOOKG = group(A); { const IR = paint('#aab3bd', { metalness: 0.7, roughness: 0.35 }); const sh0 = cyl(HOOKG, 0.035, 0.035, 0.7, IR, 0, 0, 0, 8); sh0.rotation.z = Math.PI / 2; [0, 2.09, 4.19].forEach((a) => { const pr = torus(HOOKG, 0.2, 0.03, IR, 0.36, Math.cos(a) * 0.16, Math.sin(a) * 0.16); pr.rotation.x = a; pr.scale.set(1, 1, 0.5); }); }
const ROPE = cyl(A, 0.03, 0.03, 1, paint('#c9a66b', { roughness: 1 }), 0, 0, 0, 6);
const setRope = (a, b2) => { const d = b2.clone().sub(a), L = d.length(); ROPE.position.copy(a).addScaledVector(d, 0.5); ROPE.scale.set(1, L, 1); ROPE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const TBL = [ISX - 7.2, ISZ - 4.2]; { const g = group(ISLE, -7.2, ISY, -4.2); box(g, 1.7, 0.1, 1.2, WOOD.a, 0, 0.95, 0); [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]].forEach(([x, z]) => cyl(g, 0.05, 0.06, 0.95, WOOD.dark, x, 0.47, z, 7)); const cl = plane(g, 1.0, 0.8, paint('#d8262c', { roughness: 0.9, side: THREE.DoubleSide }), 0, 1.005, 0); cl.rotation.x = -Math.PI / 2; ISLE.add(BOWL); BOWL.position.set(-7.2, ISY + 1.01, -4.2); }
[S1, S2].forEach((S) => S.children.forEach((m) => { if (m.userData.noInk && m.position.z > 0) m.visible = false; }));
S2.userData.bowsprit.visible = false;   // thanh gỗ mũi thuyền cướp cắt ngang mặt tên đầu sỏ ở cảnh cận
const OILM = new THREE.MeshBasicMaterial({ color: '#f2c230', fog: false }), OILSEG = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 7), OILM); m.visible = false; A.add(m); return m; });   // dòng dầu chảy từ miệng thùng xuống biển
const WIND = Array.from({ length: 10 }, () => spr(A, '#ffffff', 0));
const RAILP = new THREE.Vector3(-6.4, S1.userData.DY + 0.9, 2.45);   // chỗ móc sắt bám vào lan can thuyền mình (toạ độ trong S1)

// ---------- nhân vật: mốc diễn ----------
const BT = track([
  { t: 0, armL: 'hip', armR: 'pour' },
  { t: Wq(3, 2), armL: 'hip', armR: 'pour', tilt: -0.07, headX: -10, d: 0.15 },
  { t: Wq(5), armL: 'hip', armR: 'pour', tilt: 0, headX: 0, nod: 0.12 },
  { t: Wq(6) - 0.1, armL: 'hip', armR: 'jab', nod: 0, tilt: 0.03, d: 0.25 },
  { t: Wq(7) + 0.1, armL: 'hip', armR: 'jab', bow: 0.06 },
  { t: Wq(8), armL: 'hip', armR: 'pour', bow: 0, tilt: 0 },
  { t: Wq(9) - 0.1, armL: 'hip', armR: 'show', tilt: -0.04, d: 0.22 },
  { t: Wq(10) - 0.2, armL: 'hip', armR: 'pour', tilt: 0 },
  { t: Wq(20) + 0.1, armL: 'hip', armR: 'show', tilt: -0.03 },
  { t: Wq(22) - 0.5, armL: 'hip', armR: 'pour', tilt: 0 },
  { t: Wq(31) + 1.4, armL: 'hip', armR: 'show', tilt: -0.05, face: { mouth: 'smirk' }, d: 0.3 },
]);
const TT = track([
  { t: 0, armL: 'wheelL', armR: 'wheelR', face: {} },
  { t: Wq(3) - 0.5, armL: 'up', armR: 'up', face: ANGRY, d: 0.2 },
  { t: Wq(3, 2) - 0.05, armL: 'hip', armR: 'grab', bow: 0.2, face: ANGRY, d: 0.14 },
  { t: Wq(4), armL: 'fistU', armR: 'grab', bow: 0.26, tilt: -0.05, face: ANGRY },
  { t: Wq(5) - 0.1, armL: 'down', armR: 'down', bow: 0, tilt: 0, face: { eyes: 'wide', brows: true, brow: 0, browUp: 8, mouth: 'dash' }, d: 0.3 },
  { t: Wq(8) - 0.1, armL: 'up', armR: 'up', bow: -0.08, face: SCARED, d: 0.16 },
  { t: Wq(9), armL: 'chin', armR: 'hip', bow: 0, face: { eyes: 'wide', brows: true, brow: -6, mouth: 'frown' } },
  { t: Wq(10, 4), armL: 'up', armR: 'up', bow: -0.1, face: SCARED, d: 0.14 },
  { t: Wq(11) - 0.1, armL: 'wheelL', armR: 'wheelR', bow: 0.12, face: { eyes: 'closed', brows: true, brow: -8, mouth: 'frown', sweat: true }, d: 0.3 },
  { t: Wq(14), armL: 'wheelL', armR: 'wheelR', bow: 0.16, face: SCARED },
  { t: Wq(31) + 1.3, armL: 'up', armR: 'up', bow: -0.06, face: { eyes: 'wide', brows: true, browUp: 10, mouth: 'laugh' }, d: 0.25 },
]);

function direct(t, camP) {
  // --- biển, trời, thuyền ---
  const gale = t >= TB && !(t >= TC && t < TD), pond = t >= TC && t < TD, sq = smooth((t - TA) / 3.5);
  AMP = pond ? 0.3 : gale ? 2.5 : lerp(0.5, 1.5, sq); STORMK = pond ? 0 : gale ? 1 : 0.55 * sq;
  ST.clouds = pond || gale ? 0 : 1; ST.cloudIn = smooth((t - Wq(7)) / (TB - Wq(7))); ST.wake = gale ? 0.5 : 1;
  FLASH = Math.max(0.6 * bell((t - Wq(31) - 0.75) / 0.3), 0.95 * bell((t - TC) / 0.3), 0.95 * bell((t - TD) / 0.3), 0.5 * bell((t - TB) / 0.25), gale ? 0.7 * Math.max(bell((t - Wq(15) - 0.4) / 0.12), bell((t - Wq(19, 10)) / 0.12), bell((t - Wq(30) - 0.2) / 0.1), bell((t - Wq(7, 2)) / 0.1)) : t > Wq(7) && t < TB ? 0.35 * Math.max(bell((t - Wq(7, 2)) / 0.1), bell((t - Wq(9) + 0.3) / 0.1), bell((t - Wq(12, 2)) / 0.1)) : 0);
  OIL = pond ? null : { x: -1, z: 1, r: lerp(5, 17, smooth(t / (TB + 2))), k: 0.6 + 0.4 * smooth(t / 6) };
  // con sóng lớn: hiện ở câu 19, tới gần chậm, nâng thuyền mình (câu 29), cuộn và đổ xuống thuyền cướp (câu 30-31)
  if (!pond && t > Wq(19) - 0.2) { const T29 = Wq(29) + 0.2, T30 = Wq(30), T31 = Wq(31);
    const gx = t < Wq(20) ? lerp(96, 70, smooth((t - Wq(19)) / (Wq(20) - Wq(19)))) : t < TC ? lerp(70, 60, (t - Wq(20)) / (TC - Wq(20))) : t < T29 ? lerp(60, 44, (t - TD) / (T29 - TD)) : t < T30 ? lerp(44, -7, smooth((t - T29) / (T30 - T29))) : t < T31 + 0.2 ? lerp(-7, -18.5, (t - T30) / (T31 + 0.2 - T30)) : lerp(-18.5, -30, smooth((t - T31 - 0.2) / 1.0));
    const hgt = 22 * smooth((t - Wq(19)) / 1.7) * (1 - 0.92 * smooth((t - T31 - 0.5) / 1.3)), curl = smooth((t - T30) / 1.3); if (hgt > 0.2) GW = { x: gx, h: hgt, w: 15, curl: curl * 0.95, foam: 0.3 + 0.7 * Math.max(curl, 0.35 * smooth((t - TD) / 1)) }; }
  const [x2, z2] = s2p(t), crash = smooth((t - Wq(31) - 0.25) / 0.9);
  floatShip(S1, 0, 0, 0, t); floatShip(S2, x2, z2, 0.1 - 0.05 * Math.sin(t * 0.3), t, { dy: -4.5 * crash, roll: 0.55 * crash + (crash > 0 ? 0.08 * Math.sin(t * 9) : 0), pitch: -0.25 * crash });
  S1.userData.wheel.rotation.x = t < Wq(11) ? 0.2 * Math.sin(t * 0.8) : (t - Wq(11)) * (t < Wq(12) ? 5 : 0.6) + 0.5 * Math.sin(t * 2.3);
  const deckK = (t < Wq(1) - 0.2 ? 1 : 0) + bell((t - (Wq(3) + Wq(10)) / 2) / ((Wq(10) - Wq(3)) / 2 + 0.2)) * 0; CAMH = (S1.position.y - 0.4) * camShip(t) + (S2.position.y - 0.4) * camShip2(t);
  // --- móc sắt + dây ---
  { const T0 = Wq(10, 2), T1 = Wq(10, 5), on = t > T0 && t < TB + 1.2; HOOKG.visible = ROPE.visible = on; if (on) { const a = new THREE.Vector3(8.6, S2.userData.DY + 1.1, 2.0); S2.localToWorld(a); const b = RAILP.clone(); S1.localToWorld(b); const k = clamp01((t - T0) / (T1 - T0)), p = a.clone().lerp(b, k); p.y += 3.2 * Math.sin(k * Math.PI); HOOKG.position.copy(p); HOOKG.lookAt(b.x + (b.x - a.x), p.y - (k < 1 ? Math.cos(k * Math.PI) * 3 : 2), b.z + (b.z - a.z)); HOOKG.rotateY(-Math.PI / 2); if (k < 1) HOOKG.rotateX(t * 22); setRope(a, p); } }
  ST.pour = 0;
  // --- thuyền mình: anh bếp, thuyền trưởng, thuỷ thủ ---
  if (!pond) { const P = anim(t, BT), pour = t < Wq(6) - 0.2 || (t > Wq(8) && t < Wq(9) - 0.2) || (t > Wq(10) - 0.2 && t < Wq(20)) || (t > TD && t < Wq(31) + 1.3) ? 1 : 0; ST.pour = pour; if (pour) P.pose.armR = lerpPts(armOf('pour'), armOf('out'), 0.5 + 0.5 * Math.sin(t * 2.2));
    onShip(S1, bep, 0.6, 2.0, { look: t > Wq(6) - 0.1 && t < Wq(8) ? [70, 0] : t > Wq(9) - 0.2 && t < Wq(10) - 0.3 ? 'cam' : t > Wq(31) + 1.3 ? 'cam' : [4, 9], over: { ...P, prop: kit({ jar: 'R', pour }) } });
    const PT = anim(t, TT), grab = t > Wq(3) - 0.5 && t < Wq(11) - 0.4, kIn = smooth((t - Wq(3) + 0.5) / 0.55), kOut = smooth((t - Wq(11) + 0.4) / 0.5), U = S1.userData;
    if (t > Wq(4) - 0.1 && t < Wq(5) - 0.2) { PT.pose.tilt += wob(t, 26, 0.03); PT.pose.armL = lerpPts(armOf('fistU'), armOf('wave'), 0.5 + 0.5 * Math.sin(t * 20)); } if (t > Wq(8) - 0.1 && t < Wq(9)) PT.pose.tilt += wob(t, 30, 0.025);
    if (t > Wq(11) || t < Wq(3) - 0.5) { PT.pose.armL = lerpPts(armOf('wheelL'), armOf('wheelR'), 0.5 + 0.5 * Math.sin(t * (t > Wq(11) && t < Wq(12) ? 9 : 2))); PT.pose.armR = lerpPts(armOf('wheelR'), armOf('wheelL'), 0.5 + 0.5 * Math.sin(t * (t > Wq(11) && t < Wq(12) ? 9 : 2))); }
    const atWheel = !grab || kOut > 0, wx = U.castleX - 0.12, tx = grab ? lerp(lerp(wx, -0.95, kIn), wx, kOut) : wx, ty = grab ? lerp(lerp(U.castleY, U.DY, smooth((kIn - 0.3) / 0.5)), U.castleY, smooth((kOut - 0.3) / 0.5)) : U.castleY, moving = grab && (kIn < 1 || (kOut > 0 && kOut < 1));
    onShip(S1, trg, tx, grab ? lerp(lerp(0, 1.75, kIn), 0, kOut) : 0, { y: ty, look: grab && kOut === 0 ? (t > Wq(8) - 0.2 && t < Wq(9) ? [70, 0] : [0.9, 2.6]) : [-40, 0], ...(grab && kOut === 0 && kIn >= 1 ? {} : !grab || kOut >= 1 ? { turn: 1.5708, hturn: t > Wq(12) && t < TB ? 1.5708 + 0.8 * Math.sin(t * 2) : 1.5708 } : {}), over: PT, ...(moving ? { walk: t * 13, hop: 0.04, hopF: 13 } : {}) });
    thuy.forEach((c, i) => { const cl = gale && t > Wq(15) - 0.6; onShip(S1, c, cl ? 1.45 + i * 0.5 : 3.4 + i * 1.5, cl ? -0.55 + i * 1.1 : -1.1 + i * 1.4, { look: cl ? 'cam' : t < Wq(3) ? [-30, 9] : gale ? [60, 0] : [-30, 9], over: cl ? { pose: { armL: armOf('cling'), armR: armOf('cling'), bow: 0.18, tilt: wob(t + i, 9, 0.05) }, face: { eyes: i ? 'closed' : 'wide', brows: true, browUp: 10, mouth: i ? 'frown' : 'o', sweat: true } } : { pose: { armL: armOf(t > Wq(1) && t < Wq(3) ? 'point' : 'hip'), armR: armOf('hip') }, face: t > Wq(1) - 0.2 ? { eyes: 'wide', brows: true, browUp: 8, mouth: 'o', sweat: t > Wq(10) } : {} } }); }); }
  // --- thuyền cướp ---
  if (!pond) { const jump = t > Wq(18) - 0.3 && t < Wq(19) + 0.6, fear = t > Wq(30) - 0.2, lk = [0, 2];
    cuop.forEach((c, i) => { const w = t * (9 + i) + i * 2.1, laugh = !fear && !jump; let P = { pose: { armL: armOf('hip'), armR: armOf(i === 0 ? 'swing' : 'up'), tilt: wob(t + i, 6 + i, 0.05), bow: laugh ? 0.08 + 0.06 * Math.sin(w) : 0 }, face: laugh ? { eyes: 'happy', mouth: 'laugh' } : {} };
      if (i === 0 && !fear) P.pose.armR = lerpPts(armOf('swing'), armOf('wave'), 0.5 + 0.5 * Math.sin(t * 13)); if (i === 0 && t > Wq(13) && t < Wq(14) - 0.2) { P.pose.armL = armOf('low'); P.face = { mouth: 'grin' }; }
      if (jump) P = { pose: { armL: armOf('brace' in ARM ? 'brace' : 'hold'), armR: armOf('up'), bow: 0.32, tilt: 0, legs: 'kneebend' }, face: { mouth: 'grin' } };
      if (fear) P = { pose: { armL: armOf('up'), armR: armOf('up'), bow: -0.1, tilt: wob(t + i, 22, 0.04) }, face: { eyes: 'wide', brows: true, browUp: 10, mouth: t > Wq(31) ? 'shout' : 'o', sweat: true, patch: i === 0 ? 1 : undefined } };
      onShip(S2, c, i === 0 ? 6.3 : 4.9 - (i - 1) * 1.5, i === 0 ? 0.5 : (i === 1 ? -1.0 : 1.2), { look: fear ? [GW ? GW.x : 0, 6] : lk, over: P, ...(laugh || fear ? { hop: fear ? 0.07 : 0.05, hopF: 8 + i } : {}) }); }); }
  // --- đảo: bát canh + Franklin ---
  if (pond) { ST.blow = smooth((t - Wq(22, 2)) / 0.5) * (0.75 + 0.25 * Math.sin(t * 7)); ST.calm = smooth((t - Wq(25, 9)) / 2.6);
    WIND.forEach((s, i) => { const u = (t * 1.6 + i / WIND.length) % 1; s.position.set(TBL[0] + 1.3 - u * 2.6, ISY + 1.5 + 0.15 * Math.sin(u * 8 + i), TBL[1] + (hash(i, 3) - 0.5) * 0.7); s.scale.set(0.5, 0.09, 1); s.material.opacity = 0.75 * ST.blow * Math.sin(u * Math.PI) * (t < Wq(25) ? 1 : 0); });
    const FT = t > Wq(25) - 0.6; if (FT) { const sp = t > Wq(25, 6) - 0.2, P = { pose: { armL: armOf('back'), armR: lerpPts(armOf('show'), armOf('pour'), smooth((t - Wq(25, 6) + 0.2) / 0.4)), bow: sp ? 0.14 : 0, tilt: 0 }, face: t > Wq(26, 3) ? { eyes: 'wide', brows: true, browUp: 8, mouth: 'o', glasses: true } : {} };
      frank.show(ISX + 4.5, ISZ - 2.7, 'idle', { face: sp ? [ISX + 1.2, ISZ + 0.8] : camP, over: P }); } }
  else WIND.forEach((s) => { s.material.opacity = 0; });
}
// máy quay bám theo nhịp dập dềnh của thuyền mình ở các cảnh trên boong (0..1)
const DECK = [[0, Wq(1) - 0.1], [Wq(3) - 0.3, Wq(12) - 0.3], [Wq(15) - 0.2, Wq(17) - 0.2], [Wq(20) - 0.2, TC - 0.3], [Wq(31) + 1.2, DURATION + 1]];
const DECK2 = [[Wq(2) + 0.2, Wq(3) - 0.25], [Wq(12) + 0.15, Wq(14) - 0.45], [Wq(18) + 0.15, Wq(19) - 0.25]], camShip2 = (t) => DECK2.reduce((m, [a, b2]) => Math.max(m, Math.min(smooth((t - a) / 0.3), 1 - smooth((t - b2) / 0.3))), 0);
const camShip = (t) => DECK.reduce((m, [a, b2]) => Math.max(m, Math.min(smooth((t - a) / 0.4), 1 - smooth((t - b2) / 0.4))), 0);

// ---------- máy quay: [giây, vị trí, điểm nhìn, fov, khẩu độ, cự ly nét] ----------
const I = (x, y, z) => [ISX + x, ISY + y, ISZ + z];
const KEYS = [
  [0, [2.3, 1.3, 6.6], [1.5, 1.0, 3.2], 50, 0.006, 3.4],
  [Wq(0, 3), [3.3, 3.4, 8.6], [0.7, 3.2, 2.0], 44, 0.008, 7],
  [Wq(1) - 0.25, [4.4, 3.9, 8.2], [0.6, 3.3, 2.0], 42, 0.008, 7],
  [Wq(1) + 0.35, [7, 5.2, 7.5], Q(Wq(1) + 0.35, 4, 5, 0), 40, 0, 100],
  [Wq(2) - 0.2, [5, 5.6, 9], Q(Wq(2), 4, 5, 0), 30, 0, 100],
  [Wq(2) + 0.45, Q(Wq(2) + 0.45, 12.5, 4.6, 5.2), Q(Wq(2) + 0.45, 6.0, 4.3, 0.3), 42, 0.006, 8],
  [Wq(3) - 0.35, Q(Wq(3) - 0.35, 11.6, 4.4, 4.6), Q(Wq(3) - 0.35, 6.0, 4.3, 0.3), 36, 0.006, 7],
  [Wq(3) + 0.2, [3.0, 3.7, 8.0], [-0.1, 3.3, 1.9], 44, 0.008, 6.8],
  [Wq(4) + 0.1, [0.5, 3.6, 5.6], [-0.95, 3.6, 1.8], 38, 0.008, 4.1],
  [Wq(5) - 0.3, [0.2, 3.65, 5.2], [-0.95, 3.6, 1.8], 35, 0.008, 3.7],
  [Wq(5) + 0.2, [2.5, 3.95, 6.90], [0.6, 4.02, 2.0], 37, 0.008, 4.1],
  [Wq(6) - 0.3, [2.3, 3.95, 6.50], [0.6, 4.02, 2.0], 35, 0.008, 3.7],
  [Wq(6) + 0.35, [-5.5, 4.6, 9.5], [60, 11, -2], 50, 0.003, 30],
  [Wq(7) + 0.1, [1.0, 6.5, 10.5], [90, 18, -3], 42, 0, 100],
  [Wq(8) - 0.25, [7.0, 7.5, 11], [100, 20, -4], 36, 0, 100],
  [Wq(8) + 0.2, [-2.7, 3.7, 5.2], [-0.95, 3.6, 1.8], 38, 0.008, 3.8],
  [Wq(9) - 0.3, [-2.4, 3.7, 5.0], [-0.95, 3.6, 1.8], 36, 0.008, 3.6],
  [Wq(9) + 0.15, [2.6, 4.05, 7.30], [0.75, 4.12, 2.0], 38, 0.008, 4.4],
  [Wq(10) - 0.3, [2.4, 4.05, 6.90], [0.75, 4.12, 2.0], 36, 0.008, 4.0],
  [Wq(10) + 0.2, [-2.4, 3.4, 7.4], [-6.6, 2.4, 2.4], 46, 0.006, 6],
  [Wq(10, 6), [-3.4, 3.0, 6.2], [-6.5, 2.2, 2.4], 40, 0.006, 5],
  [Wq(11) + 0.3, [-3.9, 5.6, 5.0], [-6.1, 4.7, 0], 42, 0.008, 5.5],
  [Wq(12) - 0.3, [-4.3, 5.5, 4.6], [-6.1, 4.7, 0], 38, 0.008, 5.1],
  [Wq(12) + 0.35, Q(Wq(12) + 0.35, 12.0, 4.6, 5.4), Q(Wq(12) + 0.35, 5.4, 4.3, 0.2), 44, 0.006, 8.5],
  [Wq(13) + 0.2, Q(Wq(13) + 0.2, 12.6, 3.9, 1.8), Q(Wq(13) + 0.2, 6.0, 3.5, 0.3), 36, 0.008, 6.3],
  [Wq(14) - 0.5, Q(Wq(14) - 0.5, 11.8, 3.9, 1.5), Q(Wq(14) - 0.5, 6.0, 3.5, 0.3), 32, 0.008, 5.5],
  [Wq(14) + 0.3, [-12, 9, 36], [-4, 6, 2], 54, 0, 100],
  [Wq(15) - 0.4, [-4, 7.5, 30], [-2, 6, 2], 48, 0, 100],
  [Wq(15) + 0.25, [5.6, 3.5, 6.2], [1.8, 3.3, 0.0], 44, 0.008, 6.6],
  [Wq(16) - 0.3, [5.0, 3.5, 5.6], [1.8, 3.3, 0.0], 40, 0.008, 6],
  [Wq(16) + 0.25, [2.6, 3.95, 6.90], [0.65, 3.97, 2.0], 37, 0.008, 4.1],
  [Wq(17) - 0.35, [2.3, 3.95, 6.50], [0.65, 3.97, 2.0], 35, 0.008, 3.7],
  [Wq(17) + 0.35, [6, 27, 17], [-1, 0, 2], 50, 0, 100],
  [Wq(18) - 0.4, [3, 24, 15], [-3, 0, 2], 46, 0, 100],
  [Wq(18) + 0.3, Q(Wq(18) + 0.3, 13.5, 4.0, 2.4), Q(Wq(18) + 0.3, 5.4, 3.3, 0.2), 40, 0.006, 8.5],
  [Wq(19) - 0.35, Q(Wq(19) - 0.35, 12.4, 3.9, 2.0), Q(Wq(19) - 0.35, 5.4, 3.3, 0.2), 36, 0.006, 7.3],
  [Wq(19) + 0.35, [-27, 10, 31], [56, 15, -6], 54, 0, 100],
  [Wq(20) - 0.4, [-23, 11, 29], [56, 17, -6], 48, 0, 100],
  [Wq(20) + 0.3, [5.6, 3.3, 6.0], [1.2, 3.0, 1.6], 42, 0.008, 6],
  [Wq(21) - 0.2, [3.4, 3.5, 6.0], [0.9, 3.3, 2.0], 34, 0.008, 4.7],
  [Wq(21, 3), [3.0, 3.45, 5.5], [0.95, 3.25, 2.0], 29, 0.008, 4.1],
  [TC - 0.32, [2.9, 3.45, 5.3], [0.95, 3.25, 2.0], 27, 0.008, 3.9],
  // --- đảo: bát canh, hồ của Franklin ---
  [TC + 0.3, I(-5.4, 2.3, -2.4), I(-7.2, 1.25, -4.2), 40, 0.008, 2.8],
  [Wq(23) - 0.2, I(-5.9, 2.25, -2.9), I(-7.2, 1.25, -4.2), 34, 0.008, 2.3],
  [Wq(23) + 0.3, I(-6.9, 2.5, -3.6), I(-7.2, 1.3, -4.2), 36, 0.006, 1.4],
  [Wq(24) - 0.2, I(-7.0, 2.3, -3.5), I(-7.2, 1.3, -4.2), 32, 0.006, 1.25],
  [Wq(24) + 0.3, I(-6.4, 1.62, -3.5), I(-7.2, 1.32, -4.2), 30, 0.006, 1.1],
  [Wq(25) - 0.3, I(-6.5, 1.6, -3.6), I(-7.2, 1.32, -4.2), 27, 0.006, 1.0],
  [Wq(25) + 0.35, I(2.6, 2.7, -13.5), I(3.4, 1.5, 0), 44, 0.004, 13],
  [Wq(25, 8), I(3.2, 2.5, -10.5), I(3.4, 1.5, 0), 40, 0.004, 10],
  [Wq(26) + 0.2, I(6.5, 8.5, -9.5), I(1.2, 0, 0.6), 42, 0.002, 13],
  [TD - 0.32, I(5.5, 10, -8), I(1.2, 0, 0.8), 38, 0.002, 13],
  // --- về bão: sóng không nhỏ đi, chỉ không vỡ; nâng thuyền; cuộn và đổ xuống thuyền cướp ---
  [TD + 0.3, [-16, 6, 16], [40, 15, 0], 52, 0, 100],
  [Wq(28) - 0.3, [-12, 7, 15], [40, 17, 0], 46, 0, 100],
  [Wq(28) + 0.3, [14, 19, 24], [42, 20, -4], 44, 0, 100],
  [Wq(29) - 0.3, [16, 20, 22], [40, 20, -6], 40, 0, 100],
  [Wq(29) + 0.3, [4, 9, 34], [0, 9, 0], 52, 0, 100],
  [Wq(29, 6), [3, 16, 32], [0, 17, 0], 50, 0, 100],
  [Wq(30) - 0.2, [2, 9, 30], [-3, 6, 0], 50, 0, 100],
  [Wq(30) + 0.4, Q(Wq(30) + 0.4, -10, 9, 15), Q(Wq(30) + 0.4, 12, 15, -2), 58, 0, 100],
  [Wq(31) + 0.1, Q(Wq(31) + 0.1, -12, 11, 18), Q(Wq(31) + 0.1, 5, 10, -2), 56, 0, 100],
  [Wq(31) + 1.0, Q(Wq(31) + 1.0, -13, 14, 22), Q(Wq(31) + 1.0, 2, 3, 0), 52, 0, 100],
  [Wq(31) + 1.6, [3.0, 4.05, 7.50], [0.65, 3.97, 2.0], 40, 0.008, 4.6],
  [DURATION, [2.4, 4.00, 6.50], [0.65, 3.97, 2.0], 35, 0.008, 3.6],
];
KEYS.forEach((k, i) => { if (i && k[0] <= KEYS[i - 1][0] + 0.04) throw new Error('moc may quay ' + i + ' khong tang: ' + KEYS[i - 1][0].toFixed(2) + ' -> ' + k[0].toFixed(2)); });
const CAMK = { ease: 'lin', shake: 0.0022, kf: KEYS.map((k) => [k[1], k[2]]), kt: KEYS.map((k) => k[0]), kfov: KEYS.map((k) => k[3]), kap: KEYS.map((k) => k[4]), kfd: KEYS.map((k) => k[5]), on(lt, t) { direct(t, [camera.position.x, camera.position.z]); } };
const SHOTS = [{ t: 0, set: 'bien', mood: 'calm', ...CAMK }, { t: TA, set: 'bien', mood: 'squall', ...CAMK }, { t: TB, set: 'bien', mood: 'gale', shake: 0.006, ...CAMK, shake: 0.006 }, { t: TC, set: 'bien', mood: 'pond', ...CAMK }, { t: TD, set: 'bien', mood: 'gale', ...CAMK, shake: 0.006 }];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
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
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, vig; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5; c += vec3(0.012, 0.0, 0.03) * (1.0 - smoothstep(0.0, 0.45, l)); float d = distance(vUv, vec2(0.5)) * 1.25; c *= 1.0 - vig * smoothstep(0.45, 1.0, d); gl_FragColor = vec4(c, 1.0); }' });
composer.addPass(grade);
// nét viền mực: vẽ trước cảnh bằng vật liệu pháp tuyến (ẩn nhân vật 2D, hạt, mưa) vào NDRT rồi dò mép
const NDRT = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), NMAT = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }), INKHIDE = [], INKALL = [];
const inkPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: NDRT.texture }, tD: { value: NDRT.depthTexture }, near: { value: 0.06 }, far: { value: 2400 }, px: { value: new THREE.Vector2(1.6 / W, 1.6 / H) }, amt: { value: 0.9 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tN, tD; uniform float near, far, amt; uniform vec2 px; varying vec2 vUv; float lin(vec2 u){ float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); } void main(){ vec4 c = texture2D(tDiffuse, vUv); float d0 = lin(vUv); vec3 n0 = texture2D(tN, vUv).xyz * 2.0 - 1.0; float ed = 0.0, en = 0.0; for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * px; float d = lin(vUv + o); ed = max(ed, abs(d - d0) / min(d, d0)); en = max(en, 1.0 - dot(n0, texture2D(tN, vUv + o).xyz * 2.0 - 1.0)); } float e = max(smoothstep(0.035, 0.09, ed), smoothstep(0.45, 0.8, en) * step(d0, 220.0)) * (1.0 - smoothstep(260.0, 700.0, d0)); gl_FragColor = vec4(mix(c.rgb, vec3(0.06, 0.06, 0.09), e * amt), c.a); }' });
composer.passes.splice(1, 0, inkPass); inkPass.uniforms.tN.value = NDRT.texture; inkPass.uniforms.tD.value = NDRT.depthTexture;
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
  ST = {}; FLASH = 0; AMP = 0.3; STORMK = 0; OIL = null; GW = null;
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
    c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- biển (tập 7) ---
  if (sh.set === 'bien') {
    { const fw = camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize(); sun.target.position.set(camera.position.x + fw.x * 12, camera.position.z < -600 ? ISY : 1, camera.position.z + fw.z * 12); sun.position.copy(sun.target.position).addScaledVector(sdir, 60); sun.target.updateMatrixWorld(); }
    if (SUBI === 0) updateSea(t, camera.position.x, camera.position.z);   // lưới biển chỉ tính lại ở khung con đầu (trong 1/50 giây mặt biển gần như không đổi)
    CLOUDS.forEach((s, i) => { const u = s.userData; s.position.set(camera.position.x * 0.2 + u.x - (ST.cloudIn || 0) * 250, u.y, u.z + Math.sin(t * 0.1 + i) * 6); s.scale.setScalar(u.s); s.material.opacity = 0.92 * (ST.clouds ?? 1); });
    // bọt quanh mũi thuyền + vệt đuôi
    [S1, S2].forEach((S, si) => { const L = S.userData.len; for (let i = 0; i < 15; i++) { const s = WAKE[si * 15 + i], u = (t * 0.6 + i / 15) % 1, sd = i % 2 ? 1 : -1; _v.set(L * 0.5 - u * L * 1.3, -0.3 + 0.2 * Math.sin(u * 9), sd * (0.6 + u * 3.4)); S.localToWorld(_v); s.position.set(_v.x, seaH(_v.x, _v.z, t) + 0.15, _v.z); s.scale.setScalar(0.7 + u * 1.9); s.material.opacity = S.visible ? 0.5 * (1 - u) * (ST.wake ?? 1) : 0; } });
    // bụi nước ở đỉnh con sóng lớn
    SPRAY.forEach((s, i) => { if (!GW || !(GW.foam > 0.05)) { s.material.opacity = 0; return; } const u = (t * 1.3 + hash(i, 5)) % 1, z = camera.position.z + (hash(i, 6) - 0.5) * 70, x = GW.x - 1.5 - GW.curl * 3 - u * (2 + GW.curl * 8); s.position.set(x, gwH(GW.x) * (0.96 - u * u * GW.curl * 0.9) + AMP * 0.3 + (1 - GW.curl) * u * 2.5, z); s.scale.setScalar(1.6 + u * 3.5 + hash(i, 7) * 2); s.material.opacity = 0.75 * GW.foam * (1 - u) * (1 - oilK(x, z)); });
    // váng dầu vàng lấp lánh quanh thuyền
    { const M = globalThis.OILMOUTH, on = !!(ST.pour && M && OIL), pts = [];
      if (on) { bep.m.updateWorldMatrix(true, false); const p0 = bep.m.localToWorld(new THREE.Vector3((M.x - 750) / 1400 * bep.Hc, (840 - M.y) / 1400 * bep.Hc, 0.02)), dz = new THREE.Vector3(0, 0, 1).applyQuaternion(S1.quaternion); dz.y = 0; dz.normalize();
        const P = (u) => new THREE.Vector3(p0.x + dz.x * 3.1 * u + 0.03 * Math.sin(t * 9 + u * 14) * u, p0.y - 4.9 * u * u, p0.z + dz.z * 3.1 * u); let uE = 0.2; while (uE < 2 && P(uE).y > seaH(P(uE).x, P(uE).z, t) - 0.1) uE += 0.02;
        for (let k = 0; k <= 24; k++) pts.push(P(uE * k / 24)); }
      OILSEG.forEach((m, k) => { m.visible = on; if (!on) return; const a = pts[k], d = pts[k + 1].clone().sub(a), Ln = d.length(), r = 1 + 0.5 * k / 24 + 0.18 * Math.sin(t * 13 - k * 0.65); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, Ln * 1.06, r); m.quaternion.setFromUnitVectors(_v.set(0, 1, 0), d.normalize()); });
      // vệt dầu vàng: loang từ chỗ dòng dầu chạm nước, trôi dần về phía đuôi thuyền
      if (on) ST.oilAt = [pts[24].x, pts[24].z];
      OILSPR.forEach((s, i) => { const O = ST.oilAt; if (!OIL || !O) { s.material.opacity = 0; return; } const u = (i / 12 + t * 0.07) % 1, x = O[0] - u * 9 + 0.5 * Math.sin(i * 2.7), z = O[1] + (hash(i, 8) - 0.35) * (0.6 + u * 3.2); s.position.set(x, seaH(x, z, t) + 0.14, z); s.scale.set(1.5 + u * 3.2, 0.42 + u * 0.3, 1); s.material.opacity = (ST.pour ? 0.9 : 0.55) * smooth(u / 0.08) * (1 - 0.8 * u); }); }
    updateSoup(t, ST.blow || 0); if (camera.position.z < -600) updatePond(t, ST.calm || 0);
  }
  // --- mưa, chớp ---
  const rn = Math.min(RAIN_N, M.rain); rain.visible = rn > 0;
  if (rn > 0) { const storm = sh.mood === 'storm', sp = storm ? 34 : 16, sl = storm ? 0.45 : 0.1, len = storm ? 1.1 : 0.5; for (let i = 0; i < rn; i++) { const x = camera.position.x + rainBase[i * 4], z = camera.position.z + rainBase[i * 4 + 2], y = camera.position.y - 8 + ((rainBase[i * 4 + 1] - t * sp * rainBase[i * 4 + 3]) % 26 + 26) % 26; rainP.setXYZ(i * 2, x, y, z); rainP.setXYZ(i * 2 + 1, x + sl * len, y + len, z); } rainP.needsUpdate = true; rainGeo.setDrawRange(0, rn * 2); rainMat.opacity = storm ? 0.5 : 0.55; }
  bolts.forEach((b, i) => { b.visible = fl > 0.55 && (Math.floor(t * 3.1) % 3 === i); if (b.visible) { b.position.set(0, -999, 0); b.lookAt(camera.position.x, b.position.y, camera.position.z); } });
  bloom.strength = sh.set === 'cut' ? 0.22 : M.lamp ? 0.5 : 0.24; grade.uniforms.vig.value = sh.set === 'cut' ? 0.2 : 0.34;
  caption(t);
  inkPrepass(); composer.render();
};
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; accC.style.cssText = 'position:absolute;left:0;top:0'; stage.insertBefore(accC, renderer.domElement.nextSibling); const accG = accC.getContext('2d');
renderer.shadowMap.autoUpdate = false;
window.renderAt = (t) => { const N = NSUB > 1 ? subN(t) : 1; for (let i = 0; i < N; i++) { SUBI = i; SUB = N > 1 ? lensP(N, i) : null; renderer.shadowMap.needsUpdate = i === 0; renderCore(Math.max(0, t - SHUT * (1 - (i + 1) / N))); accG.globalAlpha = 1 / (i + 1); accG.drawImage(renderer.domElement, 0, 0); } accG.globalAlpha = 1; };

window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;

window.__dbg = { scene, camera, THREE };
