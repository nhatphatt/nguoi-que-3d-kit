// Tập 3 (người que + cảnh 3D): "Ngôi làng thắng trận với chim sẻ". FILE SINH TỰ ĐỘNG bởi build_ep3.py — sửa ep3_body.js / ep3_update.js.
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
import { drawChar, merge, blendSpec, lerpPts, LEGSET, CW, CH, SEAT_Y, FOOT_Y, BASE_H } from './chars3.js';
import * as K from './kit.js';
import * as Wd from './world.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { TRUONG, TRUONGVAR, BE, BEVAR, VS, VVAR } from './ep3_cast.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep3/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['wicker_basket_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.08, 1400);
const SETS = { lang: new THREE.Group() };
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
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32, 0, Math.PI * 2, 0, 0.55 * Math.PI), skyMat); sky.renderOrder = -10; scene.add(sky);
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


// ====== phần riêng của tập 3 "Ngôi làng thắng trận với chim sẻ" (build_ep3.py ghép vào giữa lõi dùng chung lấy từ ep1.js) ======
Object.values(MOOD).forEach((m) => { m.sea = null; });
MOOD.gold = { ...MOOD.day, sun: ['#ffe6b0', 3.3, [-16, 18]], skyK: [1.02, 1, 0.96], tint: '#fff2d8' }; SUN_EL.gold = 0.62;
MOOD.green = { ...MOOD.day, sun: ['#fff4dc', 3.0, [14, 20]], skyK: [0.98, 1, 1.02] }; SUN_EL.green = 0.8;
MOOD.grey = { ...MOOD.dawn, skyK: [0.86, 0.84, 0.82], sun: ['#e8dccb', 1.5, [-20, 18]], fog: 0.008 }; SUN_EL.grey = 0.6;
MOOD.feast = { ...MOOD.night, hemi: 0.34, env: 1.2 };
MOOD.sunrise = { sky: 'dusk', skyK: [1.05, 0.98, 0.95], sun: ['#ffb066', 3.2, [-8, 30]], hemi: 0.16, fog: 0.004, sea: null, dist: 5, tint: '#ffe2cc', lamp: 0, env: 0.9, rain: 0, wave: 1, glare: 0.45 }; SUN_EL.sunrise = 0.2;
const DUM = new THREE.Object3D();
const hash = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// =====================================================================
// BỐI CẢNH — làng quê: sân đình + kho thóc (z < 0), cánh đồng lúa (z > 1), đồi xa
// =====================================================================
const A = SETS.lang, VY = 0.4;
const XL = [-32, -24, -16, -8, 0, 8, 16, 24, 32], ZL = [1.6, 9, 16.5, 24, 31.5, 39, 46.5];
const inField = (x, z) => z > 0.9 && z < 47.2 && Math.abs(x) < 32.7;
const bundK = (x, z) => { let d = 9; XL.forEach((l) => { d = Math.min(d, Math.max(0, Math.abs(x - l) - (l === 0 ? 0.75 : 0.26))); }); ZL.forEach((l) => { d = Math.min(d, Math.max(0, Math.abs(z - l) - 0.26)); }); return 1 - smooth(d / 0.34); };
const land = (x, z) => {
  if (inField(x, z)) return -0.12 + 0.36 * bundK(x, z);
  const d = Math.max(Math.abs(x) - 32.7, z - 47.2, 0.9 - z); let h = lerp(0.24, VY, smooth(d / 1.2));
  const r = Math.hypot(x, z - 16); if (r > 58) h += 24 * (1 - Math.exp(-(r - 58) / 50)) * (0.6 + 0.4 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.04));
  return h + 0.05 * Math.sin(x * 0.6) * Math.sin(z * 0.5) * smooth(d / 4); };
GY = land;
const GROUND = Wd.pbr('coast_sand_01', [1, 1], { vertexColors: true, envMapIntensity: 0.35 });
function groundMesh(w, d, nx, nz, cx, cz, rep, hf, cf) { const geo = new THREE.PlaneGeometry(w, d, nx, nz); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color(), uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) + cx, z = P.getZ(i) + cz; P.setX(i, x); P.setZ(i, z); P.setY(i, hf(x, z)); c.set(cf(x, z)).offsetHSL(0, 0, (rnd() - 0.5) * 0.04); col.set([c.r, c.g, c.b], i * 3); uv.setXY(i, x / rep, z / rep); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = mesh(A, geo, GROUND); m.castShadow = false; return m; }
const yardK = (x, z) => smooth((27 - Math.abs(x)) / 5) * smooth((z + 25) / 5) * smooth((1.4 - z) / 0.8);
groundMesh(700, 700, 230, 230, 0, 16, 5, (x, z) => (Math.abs(x) < 30 && z > 3.6 && z < 44.5 ? -0.7 : land(x, z)),
  (x, z) => { const r = Math.hypot(x, z - 16), g = r > 58 ? (land(x, z) > 9 ? '#4d8a4c' : '#62a052') : '#84b45c'; return '#' + new THREE.Color(g).lerp(new THREE.Color('#bba072'), yardK(x, z)).getHexString(); });
groundMesh(68, 49.5, 340, 248, 0, 24.15, 3, land,
  (x, z) => { if (!inField(x, z)) return z < 0.9 ? '#b39a6c' : '#84b45c'; const b = bundK(x, z); return b > 0.5 ? (Math.abs(x) < 0.8 ? '#b79d70' : '#86a852') : '#7c6a4a'; });

// ---------- lúa: bụi lá + bông, vẽ bằng InstancedMesh; đung đưa và "bị ăn trụi" tính trong shader ----------
const RICE_U = { uT: { value: 0 }, uEat: { value: 0 }, uCam: { value: new THREE.Vector3() } };
function riceMat(ear) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }); m.userData.u = { ...RICE_U, uEar: { value: 1 }, uTint: { value: new THREE.Color('#fff') }, uStub: { value: new THREE.Color('#8f8262') } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = 'uniform float uT, uEat, uEar; uniform vec3 uTint, uStub, uCam;\n' + s.vertexShader
      .replace('#include <color_vertex>', '#include <color_vertex>\n vec2 ip = instanceMatrix[3].xz; float hsh = fract(sin(dot(ip, vec2(12.9898, 78.233))) * 43758.5453);\n float eat = smoothstep(0.0, 0.06, uEat * 1.3 - (0.3 * hsh + 0.7 * (1.0 - clamp(ip.y / 47.0, 0.0, 1.0))));\n vColor.rgb *= mix(uTint, uStub, eat) * (0.78 + 0.34 * hsh);')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\n float sw = sin(uT * 1.6 + ip.x * 0.55 + ip.y * 0.4) * 0.09 + sin(uT * 2.9 + ip.x * 1.3) * 0.035;\n transformed.x += sw * position.y * position.y * (1.0 - eat) * 1.6;\n ' + (ear ? 'transformed *= uEar * (1.0 - eat);' : 'transformed.y *= mix(1.0, 0.17, eat); transformed.xz *= mix(1.0, 0.6, eat);') + ' transformed *= smoothstep(0.75, 1.15, distance(ip, uCam.xz));'); };
  return m; }
function triGeo(tris) { const pos = [], col = [], nor = []; tris.forEach(([a, b, c, ca, cb, cc]) => { [[a, b, c, ca, cb, cc], [a, c, b, ca, cc, cb]].forEach(([p, q, r, x, y, z]) => { pos.push(...p, ...q, ...r); [x, y, z].forEach((k) => col.push(k, k, k)); for (let i = 0; i < 3; i++) nor.push(0, 1, 0); }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g; }
const strip = (t, ca, sa, pts, tone) => { const P = pts.map(([r, y, w]) => [[ca * r - sa * w, y, sa * r + ca * w], [ca * r + sa * w, y, sa * r - ca * w]]); for (let k = 0; k < pts.length - 1; k++) { const c0 = pts[k][3] * tone, c1 = pts[k + 1][3] * tone; t.push([P[k][0], P[k][1], P[k + 1][0], c0, c0, c1]); if (pts[k + 1][2] > 0) t.push([P[k][1], P[k + 1][1], P[k + 1][0], c0, c1, c1]); } };
const bladeG = (() => { const t = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + (i % 2) * 0.35, o = 0.15 + (i % 3) * 0.07, h = 0.6 + (i % 4) * 0.07, w = 0.0085, r = 0.03; strip(t, Math.cos(a), Math.sin(a), [[r, 0, w, 0.36], [r + o * 0.25, h * 0.5, w * 0.95, 0.66], [r + o * 0.65, h * 0.86, w * 0.6, 0.95], [r + o * 1.2, h * 0.97, 0, 1.08]], 0.82 + 0.26 * hash(i, 51)); } return triGeo(t); })();
const earG = (() => { const t = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.5, k = 0.85 + 0.3 * hash(i, 52); strip(t, Math.cos(a), Math.sin(a), [[0.05 * k, 0.58, 0.008, 0.8], [0.12 * k, 0.73, 0.017, 0.95], [0.2 * k, 0.755, 0.02, 1.05], [0.27 * k, 0.68, 0.018, 1], [0.315 * k, 0.56, 0, 0.9]], 0.85 + 0.25 * hash(i, 53)); } return triGeo(t); })();
const RSPOT = []; for (let i = 0; i < XL.length - 1; i++) for (let j = 0; j < ZL.length - 1; j++) { const x0 = XL[i] + (XL[i] === 0 ? 1.15 : 0.62), x1 = XL[i + 1] - (XL[i + 1] === 0 ? 1.15 : 0.62), z0 = ZL[j] + 0.62, z1 = ZL[j + 1] - 0.62;
  for (let x = x0; x < x1; x += 0.4) for (let z = z0; z < z1; z += 0.4) RSPOT.push([x + (rnd() - 0.5) * 0.24, z + (rnd() - 0.5) * 0.24, 0.8 + rnd() * 0.45, rnd() * 6.283]); }
const bladeM = riceMat(false), earM = riceMat(true), bladeI = new THREE.InstancedMesh(bladeG, bladeM, RSPOT.length), earI = new THREE.InstancedMesh(earG, earM, RSPOT.length);
RSPOT.forEach(([x, z, s, ry], i) => { DUM.position.set(x, -0.13, z); DUM.rotation.set(0, ry, 0); DUM.scale.set(s, s * (0.9 + 0.25 * hash(i)), s); DUM.updateMatrix(); bladeI.setMatrixAt(i, DUM.matrix); earI.setMatrixAt(i, DUM.matrix); });
[bladeI, earI].forEach((m) => { m.frustumCulled = false; m.receiveShadow = true; A.add(m); });
const RICE_TINT = [['#a08a34', '#d2a02a'], ['#4a9638', '#8fb244']];

// ---------- mái cong / mái tranh ----------
function hipRoof(p, W2, D2, H2, Lr, mat, o = {}) { const lift = o.lift || 0, sag = o.sag || 1, n = 14, pos = [], uv = [], idx = [];
  const face = (f, ru) => { const b = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const s = i / n * 2 - 1, v = j / n, q = f(s, v); pos.push(q[0], H2 * Math.pow(1 - v, sag) + lift * v * v * v * Math.pow(Math.abs(s), 4), q[1]); uv.push((s + 1) / 2 * ru, v * (o.rv || 5)); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = b + i * (n + 1) + j, c = a + n + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } };
  face((s, v) => [lerp(s * Lr / 2, s * W2 / 2, v), lerp(0, D2 / 2, v)], o.ru || 8); face((s, v) => [lerp(-s * Lr / 2, -s * W2 / 2, v), lerp(0, -D2 / 2, v)], o.ru || 8);
  face((s, v) => [lerp(Lr / 2, W2 / 2, v), lerp(0, -s * D2 / 2, v)], (o.ru || 8) * D2 / W2); face((s, v) => [lerp(-Lr / 2, -W2 / 2, v), lerp(0, s * D2 / 2, v)], (o.ru || 8) * D2 / W2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mesh(p, g, mat); }
const tileTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a4530'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) { const x = c * 32 + (r % 2) * 16, y = r * 32; g.fillStyle = ['#9c5038', '#a85a3e', '#93492f', '#b0623f'][(r * 3 + c * 5 + 16) % 4]; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 18); g.arc(x + 16, y + 18, 15, 0, Math.PI); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,16,10,.55)'; g.lineWidth = 2.5; g.stroke(); } });
tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
const TILE = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.8, side: THREE.DoubleSide }), THATCH = Wd.pbr('thatch_roof_angled', [1, 1], { side: THREE.DoubleSide });
const RED = paint('#8a2c22', { roughness: 0.55 }), STONE = paint('#b9b2a4', { roughness: 0.95 }), MUD = paint('#d9bd8c', { roughness: 0.95 }), DARK = paint('#2b1c12', { roughness: 0.9 }), GOLDP = paint('#d8a93a', { roughness: 0.45, metalness: 0.3 });
const WINS = [];
const winMat = () => { const m = new THREE.MeshBasicMaterial({ color: '#33414f' }); WINS.push(m); return m; };

// ---------- đình làng ----------
const DX = 0, DZ = -14, DB = VY + 0.6, DINH = group(A, DX, 0, DZ);
box(DINH, 13.4, 0.6, 8.6, STONE, 0, VY + 0.3, 0); [0, 1, 2].forEach((i) => box(DINH, 4.6 - i * 0.2, 0.2, 0.5, STONE, 0, VY + 0.1 + i * 0.2, 4.95 - i * 0.42));
box(DINH, 10, 3.1, 5.2, paint('#6a2b22', { roughness: 0.7 }), 0, DB + 1.55, -0.6);
{ const t = canvasTex(1024, 320, (g, w, h) => { g.fillStyle = '#6a2b22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = 14 + i * 111.5, door = i >= 3 && i <= 5; g.fillStyle = door ? '#4a1c16' : '#7a3328'; g.fillRect(x, 20, 100, 286); g.strokeStyle = '#d8a93a'; g.lineWidth = 5; g.strokeRect(x + 6, 26, 88, 274); g.strokeRect(x + 16, 40, 68, 96); g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + 22 + k * 14, 44); g.lineTo(x + 22 + k * 14, 132); g.stroke(); } g.strokeRect(x + 16, 156, 68, 130); g.beginPath(); g.arc(x + 50, 220, 22, 0, 7); g.stroke(); } });
  plane(DINH, 10, 3.1, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), 0, DB + 1.55, 2.01); }
for (let i = 0; i < 6; i++) { const x = -5.75 + i * 2.3; cyl(DINH, 0.2, 0.22, 3.1, RED, x, DB + 1.55, 3.55, 14); cyl(DINH, 0.3, 0.34, 0.22, STONE, x, DB + 0.11, 3.55, 14); box(DINH, 0.5, 0.2, 0.5, RED, x, DB + 3.0, 3.55); }
[-1, 1].forEach((s) => [0.6, -1.9].forEach((z) => cyl(DINH, 0.2, 0.22, 3.1, RED, s * 5.75, DB + 1.55, z, 14)));
box(DINH, 12.4, 0.26, 0.3, RED, 0, DB + 3.02, 3.55);
{ const t = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#7a1f1a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e2b84a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#e2b84a'; g.font = '900 72px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ĐÌNH LÀNG', w / 2, h / 2 + 4); }); const b = box(DINH, 2.9, 0.74, 0.08, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0, DB + 2.62, 3.75); b.rotation.x = 0.12; }
const DROOF = { W: 15.4, D: 11, H: 3.5, L: 7.4, y: DB + 3.1, lift: 1.7 };
{ const r = hipRoof(DINH, DROOF.W, DROOF.D, DROOF.H, DROOF.L, TILE, { lift: DROOF.lift, sag: 1.75, ru: 14, rv: 7 }); r.position.set(0, DROOF.y, 0.4);
  box(DINH, DROOF.L + 0.5, 0.36, 0.34, paint('#5a2a20'), 0, DROOF.y + DROOF.H + 0.08, 0.4); [-1, 1].forEach((s) => { const c = mesh(DINH, new THREE.ConeGeometry(0.2, 0.9, 8), paint('#5a2a20'), s * (DROOF.L / 2 + 0.35), DROOF.y + DROOF.H + 0.5, 0.4); c.rotation.z = -s * 0.6; });
  const sunD = cyl(DINH, 0.42, 0.42, 0.12, GOLDP, 0, DROOF.y + DROOF.H + 0.66, 0.4, 24); sunD.rotation.x = Math.PI / 2; }
[-1, 1].forEach((s) => { const g = group(DINH, s * 3.4, VY + 0.6, 5.2); cyl(g, 0.28, 0.34, 0.5, STONE, 0, 0.25, 0, 12); cyl(g, 0.16, 0.2, 0.7, STONE, 0, 0.85, 0, 10); box(g, 0.6, 0.12, 0.6, STONE, 0, 1.26, 0); box(g, 0.42, 0.4, 0.42, STONE, 0, 1.52, 0); mesh(g, new THREE.ConeGeometry(0.46, 0.34, 4), STONE, 0, 1.89, 0).rotation.y = Math.PI / 4; });

// ---------- kho thóc ----------
const KX = 12.2, KZ = -6.4, KRY = -0.62, KHO = group(A, KX, VY, KZ); KHO.rotation.y = KRY;
[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]].forEach(([a, b]) => cyl(KHO, 0.16, 0.2, 0.8, STONE, a * 2.4, 0.4, b * 1.8, 10));
box(KHO, 5.8, 0.16, 4.6, WOOD.plank, 0, 0.86, 0); box(KHO, 5.2, 3.0, 4.0, WOOD.a, 0, 2.44, 0);
[-1, 1].forEach((s) => { box(KHO, 0.2, 3.0, 0.2, WOOD.dark, s * 2.6, 2.44, 2.02); box(KHO, 0.18, 2.5, 0.12, WOOD.dark, s * 1.28, 2.2, 2.04); }); box(KHO, 2.74, 0.2, 0.14, WOOD.dark, 0, 3.52, 2.04); box(KHO, 5.4, 0.18, 0.12, WOOD.dark, 0, 3.86, 2.04);
plane(KHO, 2.4, 2.56, new THREE.MeshBasicMaterial({ color: '#150e09' }), 0, 2.22, 2.012);
const grainTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e0b23c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#f3cf5c', '#c9962a', '#eec04a', '#b88422'][i % 4]; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 5, 2.6, rnd() * 3, 0, 7); g.fill(); } });
const GRAINM = new THREE.MeshStandardMaterial({ map: grainTex, roughness: 0.75, emissive: '#5a4208', emissiveIntensity: 0.12, color: '#d8c9a0' });
const grainP = plane(KHO, 2.4, 2.56, GRAINM, 0, 0.94, 2.03), grainS = mesh(KHO, new THREE.SphereGeometry(1.25, 24, 12), GRAINM, 0, 0.94, 2.25); grainS.scale.set(1, 0.34, 0.5);
[-1, 1].forEach((s) => { const d = box(KHO, 1.24, 2.5, 0.08, WOOD.b, s * 1.9, 2.2, 2.62); d.rotation.y = s * 1.15; });
{ const r = hipRoof(KHO, 7.2, 6.2, 2.5, 2.6, THATCH, { sag: 1.2, ru: 3, rv: 2 }); r.position.y = 3.94; }
for (let i = 0; i < 4; i++) box(KHO, 1.4, 0.07, 0.3, WOOD.a, 0, 0.14 + i * 0.2, 2.95 - i * 0.22);
const SACKM = paint('#cdb489', { roughness: 1 }); const SACKS = group(A);
[[8.2, -3.5, 0, 0], [8.9, -3.1, 0, 1.2], [8.55, -3.3, 0.42, 0.5], [9.6, -2.6, 0, 2.2], [15.2, -3.2, 0, 0.3]].forEach(([x, z, y, ry]) => { const m = mesh(SACKS, new THREE.CapsuleGeometry(0.26, 0.42, 6, 12), SACKM, x, VY + 0.26 + y, z); m.rotation.set(Math.PI / 2, 0, ry); m.scale.set(1.15, 1, 0.8); });

// ---------- nhà tranh ----------
function house(x, z, ry, w = 5, d = 3.6) { const y = land(x, z) - 0.05, g = group(A, x, y, z); g.rotation.y = ry; box(g, w + 0.5, 0.2, d + 1.6, STONE, 0, 0.1, 0.35);
  box(g, w, 2.3, d, MUD, 0, 1.35, 0); plane(g, 0.85, 1.7, DARK, -w * 0.18, 1.05, d / 2 + 0.006); const wm = winMat(); plane(g, 0.9, 0.7, wm, w * 0.24, 1.45, d / 2 + 0.006); box(g, 1.0, 0.07, 0.05, WOOD.dark, w * 0.24, 1.07, d / 2 + 0.02); box(g, 0.05, 0.72, 0.03, WOOD.dark, w * 0.24, 1.45, d / 2 + 0.015);
  [-1, 0, 1].forEach((s) => cyl(g, 0.07, 0.08, 2.1, WOOD.dark, s * (w / 2 - 0.1), 1.25, d / 2 + 0.95, 8));
  const r = hipRoof(g, w + 1.5, d + 2.6, 2.0, w * 0.42, THATCH, { sag: 1.15, ru: 3, rv: 2 }); r.position.set(0, 2.42, 0.3); return g; }
[[-13, -5.2, 0.55], [-21, -11, 0.4], [-14, -22, 0.12], [20, -14, -0.45], [12.5, -22, -0.15], [25, -3.6, -0.8], [-27, -22, 0.3], [1.5, -29, 0], [27, -25, -0.3], [-30, -3, 0.9]].forEach(([x, z, ry], i) => house(x, z, ry, 4.4 + (i % 3) * 0.6, 3.4 + (i % 2) * 0.4));

// ---------- cây đa, giếng, cây rơm, tre, cau, bù nhìn ----------
const LEAF = [paint('#2f6e3a', { roughness: 0.9, flatShading: true }), paint('#3f8a45', { roughness: 0.9, flatShading: true }), paint('#55a04c', { roughness: 0.9, flatShading: true })], BARK = paint('#5b4a3c', { roughness: 0.95 });
{ const g = group(A, -8.2, VY, -10.2); const tr = cyl(g, 0.62, 1.05, 4.6, BARK, 0, 2.3, 0, 12); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 1.1 + (i % 3) * 0.7; const c = cyl(g, 0.045, 0.06, 4.2 + (i % 2), BARK, Math.cos(a) * r, 2.4, Math.sin(a) * r, 5); c.rotation.z = Math.cos(a) * 0.1; }
  [[1.6, 0.5], [-1.4, 1.2], [0.3, -1.6]].forEach(([dx, dz]) => { const b = cyl(g, 0.2, 0.34, 3.2, BARK, dx * 0.9, 5.2, dz * 0.9, 8); b.rotation.z = -dx * 0.4; b.rotation.x = dz * 0.4; });
  const lf = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = i ? 1.4 + hash(i) * 3.2 : 0, s = new THREE.IcosahedronGeometry(1.9 + hash(i, 2) * 1.3, 1); s.scale(1, 0.72, 1); s.translate(Math.cos(a) * r, 6.6 + hash(i, 3) * 2.4, Math.sin(a) * r); lf.push(s); } mesh(g, BGU.mergeGeometries(lf), LEAF[0]);
  const lf2 = []; for (let i = 0; i < 10; i++) { const a = i * 1.9 + 1, r = 1 + hash(i, 5) * 3.4, s = new THREE.IcosahedronGeometry(1.2 + hash(i, 6) * 0.8, 1); s.scale(1, 0.7, 1); s.translate(Math.cos(a) * r, 8 + hash(i, 7) * 1.6, Math.sin(a) * r); lf2.push(s); } mesh(g, BGU.mergeGeometries(lf2), LEAF[1]); }
{ const g = group(A, -4.6, VY, -5.4); mesh(g, new THREE.CylinderGeometry(0.95, 1.02, 0.78, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#a9a295', roughness: 0.95, side: THREE.DoubleSide }), 0, 0.39, 0); const rim = torus(g, 0.95, 0.09, STONE, 0, 0.78, 0); rim.rotation.x = Math.PI / 2;
  const w = mesh(g, new THREE.CircleGeometry(0.9, 24), new THREE.MeshStandardMaterial({ color: '#27485a', roughness: 0.05, metalness: 0.4 }), 0, 0.42, 0, false); w.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) => cyl(g, 0.05, 0.06, 2.0, WOOD.dark, s * 1.05, 1.0, 0, 8)); const bar = cyl(g, 0.05, 0.05, 2.3, WOOD.dark, 0, 1.95, 0, 8); bar.rotation.z = Math.PI / 2; cyl(g, 0.16, 0.13, 0.26, WOOD.a, 0.3, 1.2, 0, 12); cyl(g, 0.008, 0.008, 0.62, DARK, 0.3, 1.63, 0, 4); }
const HAYM = Wd.pbr('thatch_roof_angled', [2, 2], { color: '#f0d27a' });
const HAY = [[17.2, -1.9, 1], [-18.5, -2.2, 1.15], [22, -9.5, 0.9]].map(([x, z, s]) => { const g = group(A, x, VY, z); g.scale.setScalar(s); mesh(g, new THREE.LatheGeometry([[1.38, 0], [1.3, 0.25], [1.42, 0.9], [1.15, 1.9], [0.5, 2.7], [0.02, 3.0]].map(([r, y]) => new THREE.Vector2(r, y)), 18), HAYM); cyl(g, 0.05, 0.06, 0.9, WOOD.dark, 0, 3.3, 0, 6); return [x, VY + 3.0 * s, z]; });
const BAMB = paint('#7fa24a', { roughness: 0.6 });
function bamboo(x, z, n = 10) { const g = group(A, x, land(x, z), z), st = [], lf = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(), ln = 6 + rnd() * 3.2, tl = 0.1 + rnd() * 0.24, c = new THREE.CylinderGeometry(0.035, 0.06, ln, 6); c.translate(0, ln / 2, 0); c.rotateZ(tl); c.rotateY(a); c.translate(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); st.push(c);
    for (let k = 0; k < 4; k++) { const h = ln * (0.55 + k * 0.13), s = new THREE.IcosahedronGeometry(0.75 + rnd() * 0.5, 0); s.scale(1.25, 0.42, 1.25); s.translate(Math.cos(a + Math.PI) * -(0.35 + Math.sin(tl) * h) + (rnd() - 0.5), h * Math.cos(tl), Math.sin(a + Math.PI) * -(0.35 + Math.sin(tl) * h) + (rnd() - 0.5)); lf.push(s); } }
  mesh(g, BGU.mergeGeometries(st), BAMB); mesh(g, BGU.mergeGeometries(lf), LEAF[2]); }
[[-28, -9], [-32, -17], [31, -9], [33, -18], [-20, -28], [9, -33], [21, -31], [-7, -31], [-36, 2], [36, 3], [-9, -24], [17.5, -5.5]].forEach(([x, z]) => bamboo(x, z));
const PALMS = [[-16.5, -8], [-25, -15], [16, -17], [6.5, -22], [28, -12], [-4, -24], [-33, -11]].map(([x, z]) => Wd.makePalm(A, x, land(x, z) - 0.1, z, 6.2 + rnd() * 2.2, 0.12 + rnd() * 0.2));
const SCARE = [8, 0.24, 9]; { const g = group(A, ...SCARE); g.rotation.y = 0.5; cyl(g, 0.04, 0.05, 2.3, WOOD.dark, 0, 1.15, 0, 6); const a = cyl(g, 0.035, 0.035, 2.0, WOOD.dark, 0, 1.62, 0, 6); a.rotation.z = Math.PI / 2 - 0.06;
  box(g, 0.74, 0.82, 0.12, paint('#a8483a', { roughness: 1 }), 0, 1.3, 0); [-1, 1].forEach((s) => { const sl = box(g, 0.62, 0.26, 0.1, paint('#a8483a', { roughness: 1 }), s * 0.66, 1.6, 0); sl.rotation.z = -s * 0.06; cyl(g, 0.07, 0.02, 0.22, HAYM, s * 1.02, 1.56, 0, 6).rotation.z = s * 1.4; });
  sph(g, 0.24, paint('#e2c98c', { roughness: 1 }), 0, 2.02, 0); mesh(g, new THREE.ConeGeometry(0.52, 0.3, 16), paint('#ecd28c', { roughness: 0.9 }), 0, 2.3, 0); [-1, 1].forEach((s) => sph(g, 0.03, DARK, s * 0.09, 2.05, 0.22)); }
// rặng cây + đồi xa
{ const gs = [[], [], []]; for (let i = 0; i < 230; i++) { const a = hash(i, 11) * 6.283, r = 58 + hash(i, 12) * 46, x = Math.cos(a) * r * 1.05, z = 16 + Math.sin(a) * r; if (Math.abs(x) < 30 && z < 0 && z > -30) continue; const s = new THREE.IcosahedronGeometry(2.6 + hash(i, 13) * 3.2, 1); s.scale(1, 0.85, 1); s.translate(x, land(x, z) + 2.6, z); gs[i % 3].push(s); }
  for (let i = 0; i < 26; i++) { const x = -40 + i * 3.2 + hash(i, 14) * 2, z = -36 - hash(i, 15) * 8, s = new THREE.IcosahedronGeometry(2.4 + hash(i, 16) * 2, 1); s.translate(x, land(x, z) + 2.4, z); gs[i % 3].push(s); }
  gs.forEach((g, i) => { const m = mesh(A, BGU.mergeGeometries(g), LEAF[i]); m.castShadow = false; }); }
// chum vại, rổ, hàng rào tre ở mép sân
const JARM = paint('#8a5a3c', { roughness: 0.55 });
[[-11, -2.6, 1], [-10.2, -2.9, 0.8], [15.6, -2.2, 0.9], [4.2, -9.8, 1]].forEach(([x, z, s]) => { const m = mesh(A, new THREE.LatheGeometry([[0.16, 0], [0.34, 0.25], [0.38, 0.5], [0.28, 0.76], [0.2, 0.82], [0.24, 0.88]].map(([r, y]) => new THREE.Vector2(r, y)), 16), JARM, x, VY, z); m.scale.setScalar(s); });
Wd.basket(A, -9.2, VY, -2.2, 1); Wd.basket(A, 10.4, VY, -2.0, 0.9);
for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; for (let k = 0; k < 9; k++) { const x = s * (3 + k * 1.4); cyl(A, 0.035, 0.04, 1.0, BAMB, x, VY + 0.5, 0.15 + Math.sin(k) * 0.08, 6); } [0.35, 0.75].forEach((y) => { const r = cyl(A, 0.025, 0.025, 11.6, BAMB, s * 8.6, VY + y, 0.15, 6); r.rotation.z = Math.PI / 2; }); }

// ---------- tiệc đêm: dây đèn lồng + bàn tiệc ----------
const FEASTG = group(A); const LANT = [];
function lanternLine(a, b, n, sag) { K.cable(FEASTG, a, b, sag, 0.012, '#3b2a1a'); for (let i = 1; i < n; i++) { const u = i / n, p = V(a).lerp(V(b), u); p.y -= Math.sin(u * Math.PI) * sag; const col = i % 2 ? '#ff5a36' : '#ffb03a', m = mesh(FEASTG, new THREE.SphereGeometry(0.17, 14, 10), lit(col, 1.25), p.x, p.y - 0.26, p.z, false); m.scale.y = 1.2; cyl(FEASTG, 0.07, 0.07, 0.05, DARK, p.x, p.y - 0.01, p.z, 8); LANT.push(m); } }
[[-7.5, -2.6], [7.5, -2.6]].forEach(([x, z]) => cyl(FEASTG, 0.07, 0.09, 3.8, WOOD.dark, x, VY + 1.9, z, 8));
lanternLine([-7.5, VY + 3.7, -2.6], [7.5, VY + 3.7, -2.6], 10, 0.7); lanternLine([-7.5, VY + 3.7, -2.6], [-5.75, DB + 3.0, DZ + 3.55], 7, 0.5); lanternLine([7.5, VY + 3.7, -2.6], [5.75, DB + 3.0, DZ + 3.55], 7, 0.5);
const FLIGHTS = [[-4, 3.4, -4], [4, 3.4, -4], [0, 3.2, -8.5]].map((p) => { const l = new THREE.PointLight('#ffa64a', 0, 26, 1.4); l.position.set(p[0], VY + p[1], p[2]); FEASTG.add(l); return l; });
{ const g = group(FEASTG, 0, VY, -5.6); box(g, 4.4, 0.08, 1.2, WOOD.b, 0, 0.82, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, 0.1, 0.8, 0.1, WOOD.dark, a * 2.0, 0.4, b * 0.48));
  for (let i = 0; i < 9; i++) { const x = -1.8 + i * 0.45, z = (i % 2 ? 0.25 : -0.25); cyl(g, 0.13, 0.08, 0.1, paint(i % 3 ? '#f1ede2' : '#3d5a80', { roughness: 0.3 }), x, 0.91, z, 14); sph(g, 0.1, paint(['#f6f1e4', '#e0b23c', '#c9552f'][i % 3], { roughness: 0.8 }), x, 0.96, z).scale.y = 0.5; }
  cyl(g, 0.3, 0.22, 0.34, JARM, 1.95, 1.03, 0, 14); }

// ---------- đàn chim sẻ (InstancedMesh: thân + 2 cánh) ----------
const NB = 240, BSC = 1.35;
const colGeo = (g, hex) => { g = g.toNonIndexed(); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const birdG = BGU.mergeGeometries([colGeo(new THREE.SphereGeometry(0.05, 8, 6).scale(0.78, 0.8, 1.5), '#a3764a'), colGeo(new THREE.SphereGeometry(0.036, 8, 6).translate(0, 0.04, 0.066), '#7a4426'), colGeo(new THREE.BoxGeometry(0.036, 0.01, 0.09).translate(0, 0.004, -0.105), '#4a362a'), colGeo(new THREE.ConeGeometry(0.011, 0.03, 5).rotateX(Math.PI / 2).translate(0, 0.036, 0.108), '#2a2622'), colGeo(new THREE.SphereGeometry(0.03, 6, 5).scale(0.8, 0.6, 1.2).translate(0, -0.02, 0.015), '#e3d2b2'), colGeo(new THREE.SphereGeometry(0.0075, 6, 4).translate(0.024, 0.05, 0.086), '#111114'), colGeo(new THREE.SphereGeometry(0.0075, 6, 4).translate(-0.024, 0.05, 0.086), '#111114'), colGeo(new THREE.SphereGeometry(0.016, 6, 4).scale(0.4, 1, 1).translate(0.03, 0.034, 0.07), '#efe8d8'), colGeo(new THREE.SphereGeometry(0.016, 6, 4).scale(0.4, 1, 1).translate(-0.03, 0.034, 0.07), '#efe8d8')]);
const wingG = colGeo(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.045), new THREE.Vector3(0.14, 0, 0.0), new THREE.Vector3(0, 0, -0.05), new THREE.Vector3(0, 0, 0.045), new THREE.Vector3(0, 0, -0.05), new THREE.Vector3(0.14, 0, 0.0)]).setIndex(null), '#6b4a34');
wingG.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
const BIRDM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
const birdI = new THREE.InstancedMesh(birdG, BIRDM, NB), wingIL = new THREE.InstancedMesh(wingG, BIRDM, NB), wingIR = new THREE.InstancedMesh(wingG, BIRDM, NB);
[birdI, wingIL, wingIR].forEach((m) => { m.frustumCulled = false; m.castShadow = true; A.add(m); });
// chỗ đậu: nóc đình, mép mái đình, mái kho, cây rơm, bù nhìn, hàng rào
const PERCH = []; { const ry = DROOF.y + DROOF.H + 0.3;
  for (let i = 0; i < 26; i++) PERCH.push([DX - DROOF.L / 2 + 0.3 + (DROOF.L - 0.6) * i / 25, ry, DZ + 0.4]);
  for (let i = 0; i < 70; i++) { const s = hash(i, 21) * 2 - 1, v = 0.25 + hash(i, 22) * 0.72; PERCH.push([DX + lerp(s * DROOF.L / 2, s * DROOF.W / 2, v), DROOF.y + DROOF.H * Math.pow(1 - v, 1.75) + DROOF.lift * v * v * v * Math.pow(Math.abs(s), 4) + 0.07, DZ + 0.4 + lerp(0, DROOF.D / 2, v)]); }
  for (let i = 0; i < 40; i++) { const s = hash(i, 23) * 2 - 1, v = 0.2 + hash(i, 24) * 0.7, lx = lerp(s * 1.3, s * 3.6, v), lz = lerp(0, 3.1, v), c = Math.cos(KRY), sn = Math.sin(KRY); PERCH.push([KX + lx * c + lz * sn, VY + 3.94 + 2.5 * Math.pow(1 - v, 1.2) + 0.08, KZ - lx * sn + lz * c]); }
  HAY.forEach(([x, y, z]) => { for (let i = 0; i < 8; i++) { const a = i * 0.8, r = 0.3 + (i % 3) * 0.3; PERCH.push([x + Math.cos(a) * r, y - r * 0.9, z + Math.sin(a) * r]); } });
  for (let i = 0; i < 10; i++) PERCH.push([SCARE[0] + Math.cos(0.5) * (-0.9 + i * 0.2), SCARE[1] + 1.68, SCARE[2] - Math.sin(0.5) * (-0.9 + i * 0.2)]);
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1; PERCH.push([s * (3 + hash(i, 25) * 11), VY + 0.8, 0.15]); } }
const FPERCH = Array.from({ length: NB }, (_, i) => { const a = hash(i, 31) * 6.283, r = 0.8 + hash(i, 32) * 9; return [2.2 + Math.cos(a) * r, 0.62, 6.4 + Math.sin(a) * r * 0.75]; });
// ---------- châu chấu ----------
const NL = 3200; const locG = BGU.mergeGeometries([colGeo(new THREE.OctahedronGeometry(0.03, 0).scale(0.55, 0.55, 2.4), '#ffffff'), colGeo(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.01, 0.02), new THREE.Vector3(0.05, 0.025, -0.04), new THREE.Vector3(0, 0.01, -0.06), new THREE.Vector3(0, 0.01, 0.02), new THREE.Vector3(-0.05, 0.025, -0.04), new THREE.Vector3(0, 0.01, -0.06)]).setIndex(null), '#e9e4c4')].map((g) => { g.computeVertexNormals(); return g; }));
const locI = new THREE.InstancedMesh(locG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), NL); locI.frustumCulled = false; A.add(locI);
{ const c = new THREE.Color(); for (let i = 0; i < NL; i++) { c.set(['#8c8f2c', '#6f6a28', '#a39a3a', '#5c5422'][i % 4]); locI.setColorAt(i, c); } }

// ---------- nhân vật cận: chim sẻ + châu chấu + bông lúa + cọc tre ----------
const heroB = group(A); const hbHead = group(heroB, 0, 0.03, 0.05), hbWings = [];
{ const P = (c, o = {}) => paint(c, { roughness: 0.8, ...o }), el = (p, r, sc, c, x, y, z) => { const m = mesh(p, new THREE.SphereGeometry(r, 20, 14), P(c), x, y, z); m.scale.set(...sc); return m; };
  el(heroB, 0.046, [1, 0.98, 1.5], '#9a6a40', 0, 0.004, 0); el(heroB, 0.044, [0.96, 0.9, 1.4], '#e6d6b8', 0, -0.006, 0.006);
  [-1, 1].forEach((s) => { const w = group(heroB, s * 0.036, 0.012, 0.0); const m = el(w, 0.042, [0.26, 0.62, 1.3], '#6e4a30', 0, 0, -0.016);  el(w, 0.02, [0.25, 0.45, 1.6], '#3f2c20', 0, -0.012, -0.05); hbWings.push(w); });
  const tl = box(heroB, 0.032, 0.007, 0.075, P('#4a362a'), 0, 0.012, -0.092); tl.rotation.x = -0.28;
  el(hbHead, 0.034, [1, 0.96, 1], '#d9cbb0', 0, 0, 0); mesh(hbHead, new THREE.SphereGeometry(0.0352, 20, 12, 0, 6.283, 0, 1.2), P('#7a4022'), 0, 0.002, -0.003);
  [-1, 1].forEach((s) => { el(hbHead, 0.012, [0.3, 0.85, 1], '#efe8d8', s * 0.0305, -0.009, 0.006); el(hbHead, 0.0068, [1, 1, 1], '#111114', s * 0.0235, 0.009, 0.021).material = new THREE.MeshStandardMaterial({ color: '#0c0c10', roughness: 0.15 }); const hl = mesh(hbHead, new THREE.SphereGeometry(0.0017, 8, 6), lit('#ffffff', 2), s * 0.0262, 0.0122, 0.0262, false); });
  el(hbHead, 0.013, [1, 1.1, 0.7], '#1c1a1c', 0, -0.02, 0.026); const bk = mesh(hbHead, new THREE.ConeGeometry(0.0095, 0.024, 10), P('#3a3028', { roughness: 0.4 }), 0, -0.002, 0.043); bk.rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => { cyl(heroB, 0.0022, 0.0022, 0.04, P('#c08a6a'), s * 0.014, -0.058, 0.004, 6); [-0.5, 0, 0.5].forEach((a) => { const t = cyl(heroB, 0.0018, 0.0012, 0.022, P('#c08a6a'), s * 0.014 + Math.sin(a) * 0.009, -0.078, 0.004 + Math.cos(a) * 0.009, 5); t.rotation.set(Math.PI / 2, 0, -a); }); }); }
const heroL = group(A); const hlLegs = [];
{ const P = (c, o = {}) => paint(c, { roughness: 0.55, ...o }); const body = mesh(heroL, new THREE.CapsuleGeometry(0.0075, 0.042, 6, 12), P('#93a03a'), 0, 0, -0.008); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 1.15);
  for (let i = 0; i < 6; i++) torus(heroL, 0.0078, 0.0008, P('#6f7a2a'), 0, 0, -0.03 + i * 0.006);
  const pr = mesh(heroL, new THREE.SphereGeometry(0.0098, 16, 10), P('#7c8c2c'), 0, 0.002, 0.016); pr.scale.set(1, 1, 1.3); sph(heroL, 0.0096, P('#a3ae42'), 0, -0.001, 0.03).scale.set(0.95, 1.15, 0.85);
  [-1, 1].forEach((s) => { sph(heroL, 0.0042, new THREE.MeshStandardMaterial({ color: '#3a2412', roughness: 0.15 }), s * 0.0072, 0.004, 0.033); const an = cyl(heroL, 0.0005, 0.0003, 0.034, P('#4a3a1a'), s * 0.006, 0.02, 0.046, 4); an.rotation.set(0.9, 0, -s * 0.25);
    const wg = mesh(heroL, new THREE.SphereGeometry(0.01, 12, 8), new THREE.MeshStandardMaterial({ color: '#cfc38a', roughness: 0.4, transparent: true, opacity: 0.85 }), s * 0.004, 0.0085, -0.02); wg.scale.set(0.5, 0.22, 3.4); wg.rotation.z = s * 0.5;
    const hip = group(heroL, s * 0.008, -0.002, -0.004); const fm = cyl(hip, 0.0016, 0.0042, 0.04, P('#a9a83e'), 0, 0.016, -0.011, 8); fm.rotation.x = -0.6; const tb = cyl(hip, 0.0011, 0.0013, 0.042, P('#7a6a2a'), s * 0.003, 0.012, -0.036, 6); tb.rotation.x = 0.55; hlLegs.push(hip);
    [0.012, 0.024].forEach((z) => { const l1 = cyl(heroL, 0.0008, 0.0008, 0.018, P('#7a6a2a'), s * 0.013, -0.002, z, 4); l1.rotation.z = s * 1.1; const l2 = cyl(heroL, 0.0008, 0.0006, 0.018, P('#7a6a2a'), s * 0.021, -0.012, z, 4); l2.rotation.z = -s * 0.25; }); }); }
const GRAING = new THREE.SphereGeometry(0.0085, 8, 6).scale(0.62, 1, 0.62), GRM = paint('#e9bd3c', { roughness: 0.6, emissive: '#5a4208', emissiveIntensity: 0.35 }), STALKM = paint('#b9a44a', { roughness: 0.8 });
function panicle(p, x, y, z, ry, bend = 1) { const g = group(p, x, y, z); g.rotation.y = ry; const pts = [[0, 0], [0.02, 0.4], [0.07, 0.72], [0.17, 0.9], [0.3, 0.9], [0.4, 0.8], [0.46, 0.68]].map(([a, b]) => new THREE.Vector3(a * bend, b, 0)), cv = new THREE.CatmullRomCurve3(pts);
  mesh(g, new THREE.TubeGeometry(cv, 24, 0.0042, 5), STALKM); const gs = []; for (let i = 0; i < 26; i++) { const u = 0.62 + i / 25 * 0.38, q = cv.getPoint(u), s = GRAING.clone(); s.rotateZ(-0.9 - (u - 0.62) * 2); s.rotateY(i * 2.4); s.translate(q.x + Math.cos(i * 2.4) * 0.011, q.y - 0.006, q.z + Math.sin(i * 2.4) * 0.011); gs.push(s); } mesh(g, BGU.mergeGeometries(gs), GRM);
  const lf = new THREE.PlaneGeometry(0.02, 0.6, 1, 6), LP = lf.attributes.position; for (let i = 0; i < LP.count; i++) { const v = LP.getY(i) / 0.6 + 0.5; LP.setZ(i, -v * v * 0.22); LP.setX(i, LP.getX(i) * (1 - v * 0.9)); LP.setY(i, v * 0.52); } lf.computeVertexNormals(); const l = mesh(g, lf, new THREE.MeshStandardMaterial({ color: '#b7a03c', side: THREE.DoubleSide, roughness: 0.8 }), 0.01, 0.2, 0); return g; }
const HSPOT = [2.6, 0.24, 9]; // cọc tre trên bờ ruộng, giữa đám bông lúa cận cảnh
const HEROSET = group(A); cyl(HEROSET, 0.017, 0.02, 1.0, paint('#cdb873', { roughness: 0.55 }), HSPOT[0], HSPOT[1] + 0.5, HSPOT[2], 10); [0.3, 0.62, 0.9].forEach((y) => torus(HEROSET, 0.0185, 0.003, paint('#8a7a42'), HSPOT[0], HSPOT[1] + y, HSPOT[2]).rotation.x = Math.PI / 2);
const PAN = [[0.42, -0.3, 2.6, 1], [-0.2, -0.42, 0.4, 1.1], [0.55, 0.1, 3.4, 0.9], [-0.5, 0.05, 5.6, 1], [0.1, 0.42, 4.6, 1.05], [-0.42, -0.5, 1.2, 0.9], [0.75, -0.5, 2.2, 1.1], [0.2, -0.62, 1.7, 1]].map(([dx, dz, ry, b]) => panicle(HEROSET, HSPOT[0] + dx, -0.1, HSPOT[2] + dz, ry, b));

// ---------- nhân vật ----------
const truong = makeChar(A, TRUONG, TRUONGVAR, 3.05), be = makeChar(A, BE, BEVAR, 2.05), vs = VS.map((f, i) => makeChar(A, f, VVAR(i), 2.75 + (i % 3) * 0.07));

// ---------- đạo cụ thêm cho phim: lông vũ rơi, bàn tính rơi dưới đất ----------
const featTex = canvasTex(128, 48, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#b9895a'; g.beginPath(); g.moveTo(6, h / 2); g.quadraticCurveTo(w * 0.45, -6, w - 6, h / 2); g.quadraticCurveTo(w * 0.45, h + 6, 6, h / 2); g.fill(); g.fillStyle = '#f1e6d2'; g.beginPath(); g.moveTo(6, h / 2); g.quadraticCurveTo(w * 0.3, 8, w * 0.5, h / 2); g.quadraticCurveTo(w * 0.3, h - 8, 6, h / 2); g.fill(); g.strokeStyle = '#5a3d22'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 8, h / 2); g.stroke(); });
const FEATM = new THREE.MeshStandardMaterial({ map: featTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
const FEATH = Array.from({ length: 14 }, () => { const m = mesh(A, new THREE.PlaneGeometry(0.2, 0.075), FEATM, 0, 0, 0, false); m.visible = false; return m; });
const ABAC = group(A, 10.15, VY + 0.03, -2.2); { const t = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#e9d8b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a4a21'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 9; g.beginPath(); g.moveTo(12, 54); g.lineTo(w - 12, 54); g.stroke(); for (let i = 0; i < 6; i++) { const x = 40 + i * 35; g.strokeStyle = '#3b2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 16); g.lineTo(x, h - 16); g.stroke(); [34, h - 30, h - 52, h - 80].forEach((y, j) => { g.fillStyle = j ? '#b3202c' : '#2a2622'; g.beginPath(); g.ellipse(x, y, 14, 9, 0, 0, 7); g.fill(); }); } });
  const b = box(ABAC, 0.62, 0.05, 0.39, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 0, 0); ABAC.rotation.y = 0.7; ABAC.rotation.z = 0.05; }

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
let FLASH = 0, RICE = 0, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
const bang = (lt, f = 17, ph = 0) => ({ from: 'cheer', k: 0.5 + 0.5 * Math.sin(lt * f + ph) });
const T5 = Wt(5), D5 = (Wt(6) - 0.1 - T5) / 3;
const solo = (c, x, z, lt, ph) => c.show(x, z, 'bang', { ...bang(lt, 19, ph), hop: 0.16, hopF: 15 });
const KD = [KX - 0.58 * 4.4, KZ + 0.81 * 4.4];   // điểm đứng trước cửa kho
const BOY = [0, 3.2], SHO = [0.31, 0.24 + 0.99, 3.3];   // cậu bé ở cảnh kết + vị trí vai

const SHOTS = [
  // --- câu 0: ngôi làng và cánh đồng lúa chín ---
  { t: 0, set: 'lang', mood: 'gold', birds: 'roof', fov: [56, 52], ease: 'lin', kf: [[[17, 15, 47], [0, 2, -2]], [[13, 8.5, 37], [0, 2, -4]]],
    on() { truong.show(-1.2, -1.4, 'proud'); vs[0].show(-4.2, -2.2, 'idle', { turn: 0.5 }); vs[1].show(3, -3, 'idle', { turn: -0.4 }); be.show(1.2, 0.2, 'happy'); } },
  // --- câu 1: kẻ thù là chim sẻ ---
  { t: Wt(1) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [36, 30], kf: [[[3.0, 1.38, 9.66], [2.6, 1.31, 9]], [[2.92, 1.37, 9.58], [2.6, 1.31, 9]]],
    on(lt) { HB = { p: [HSPOT[0], HSPOT[1] + 1.078, HSPOT[2]], ry: 0.9 + 0.3 * smooth((lt - 0.9) / 0.3), peck: Math.max(0, Math.sin(lt * 9)) * (lt < 0.9 ? 1 : 0), s: 1 }; } },
  // --- câu 2: trưởng làng tính ---
  { t: Wt(2) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [58, 50], roll: [-0.05, -0.08], kf: [[[KD[0] - 2.4, 1.0, KD[1] + 2.6], [KD[0], 2.7, KD[1]]], [[KD[0] - 2.1, 1.15, KD[1] + 2.9], [KD[0], 2.8, KD[1]]]],
    on(lt) { truong.show(KD[0], KD[1], 'calc', { bow: 0.12 + 0.05 * Math.sin(lt * 9), nod: 0.2 }); } },
  { t: Wt(2, 4), set: 'lang', mood: 'gold', birds: 'field', fov: [48, 42], kf: [[[6.4, 3.0, 14.6], [2.2, 0.5, 6.4]], [[5.8, 2.7, 13.8], [2.2, 0.5, 6.4]]], on() {} },
  // --- câu 3: cả vạn con ---
  { t: Wt(3) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [54, 48], ease: 'lin', kf: [[[-1.6, 1.9, -0.6], [-0.5, 3.0, -14]], [[-1.2, 2.5, -1.6], [-0.5, 6.4, -14]]],
    on(lt) { truong.show(2.6, -6.2, 'order', { turn: -0.6, hturn: -0.9 }); vs[3].show(-3.4, -6.4, 'idle', { turn: 0.5 }); } },
  // --- câu 4: cả làng ra đồng ---
  { t: Wt(4) - 0.15, set: 'lang', mood: 'gold', birds: 'roof', fov: [70, 62], shake: 0.01, kf: [[[0.5, 1.0, 8.4], [0, 1.9, 1]], [[0.3, 1.1, 9.4], [0, 1.9, 2]]],
    on(lt) { const d = lt * 2.6; be.show(0.1, 1.6 + d, 'bang', { ...bang(lt, 16), walk: lt * 15, hop: 0.06 }); [[-0.42, 0.2], [0.45, -0.9], [-0.4, -2.0], [0.42, -3.1]].forEach(([x, z], i) => vs[i].show(x, z + d, 'bang', { ...bang(lt, 15, i), walk: lt * 14 + i, hop: 0.05 })); truong.show(2.4, -1.6, 'order', { turn: 0.5 }); } },
  // --- câu 5: gõ nồi, gõ chảo, gõ trống (3 nhát cắt nhanh) ---
  { t: T5 - 0.05, set: 'lang', mood: 'gold', birds: 'air', fov: [74, 70], shake: 0.03, roll: [0.07, 0.1], kf: [[[-1.3, 0.55, 7.5], [-0.42, 2.25, 5.6]], [[-1.2, 0.6, 7.4], [-0.42, 2.3, 5.6]]], on(lt) { solo(vs[0], -0.42, 5.6, lt, 0); } },
  { t: T5 + D5, set: 'lang', mood: 'gold', birds: 'air', fov: [74, 70], shake: 0.03, roll: [-0.08, -0.11], kf: [[[1.4, 0.55, 6.4], [0.45, 2.25, 4.5]], [[1.3, 0.6, 6.3], [0.45, 2.3, 4.5]]], on(lt) { solo(vs[1], 0.45, 4.5, lt, 1); } },
  { t: T5 + D5 * 2, set: 'lang', mood: 'gold', birds: 'air', fov: [78, 72], shake: 0.035, roll: [0.05, 0.08], kf: [[[0.3, 0.5, 9.6], [-0.1, 2.1, 7.2]], [[0.25, 0.55, 9.5], [-0.1, 2.15, 7.2]]], on(lt) { solo(vs[2], -0.55, 7.0, lt, 2); solo(be, 0.5, 7.5, lt, 3); } },
  // --- câu 6: chim bay mãi ---
  { t: Wt(6) - 0.1, set: 'lang', mood: 'gold', birds: 'air', fov: [80, 76], shake: 0.012, kf: [[[-3.4, 0.6, 8.2], [1.5, 6.0, 1]], [[-3.0, 0.7, 7.6], [1.5, 7.5, 1]]],
    on(lt) { [[-1.6, 4.4], [1.5, 3.4], [-0.4, 2.2], [0.6, 5.8]].forEach(([x, z], i) => vs[i].show(x, z, 'bang', { ...bang(lt, 16, i), hop: 0.12, hopF: 11 + i, turn: [0.5, -0.5, 0.3, -0.3][i] })); be.show(0.2, 6.8, 'bang', { ...bang(lt, 18), hop: 0.16, hopF: 14 }); } },
  // --- câu 7: kiệt sức rơi xuống (chỉ thấy lông vũ rơi) ---
  { t: Wt(7) - 0.1, set: 'lang', mood: 'gold', birds: 'air', fov: [50, 44], ease: 'lin', kf: [[[-5.4, 0.75, 8.6], [-5, 1.9, 6.4]], [[-5.3, 0.7, 8.5], [-5, 1.1, 6.4]]],
    on(lt) { BK = 0.35 + 0.65 * smooth(lt / 1.6); FE = { c: [-5, 0.9, 6.9], lt }; } },
  // --- câu 8: không mất một hạt thóc ---
  { t: Wt(8) - 0.3, set: 'lang', mood: 'gold', grain: 1, fov: [60, 52], roll: [0.04, 0.06], kf: [[[KD[0] - 2.2, 0.9, KD[1] + 2.8], [KD[0] + 0.6, 2.7, KD[1] - 1]], [[KD[0] - 1.9, 1.05, KD[1] + 3.1], [KD[0] + 0.6, 2.8, KD[1] - 1]]],
    on(lt) { const [e, o] = sw(lt, 0.7, 'proud', 'laugh', 0.3); truong.show(KD[0], KD[1], e, { ...o, hop: lt > 0.8 ? 0.05 : 0 }); } },
  // --- câu 9: tiệc ăn mừng ---
  { t: Wt(9) - 0.15, set: 'lang', mood: 'feast', grain: 1, feast: 1, fov: [62, 54], kf: [[[1.6, 1.5, 5.2], [0, 2.5, -9]], [[1.0, 1.7, 3.8], [0, 2.6, -9]]],
    on(lt) { truong.show(0, -3.4, 'laugh', { hop: 0.09, hopF: 9 }); vs.forEach((c, i) => c.show([-3.8, 3.5, -2.3, 2.1][i], [-4.2, -4.4, -7.4, -7.6][i], i % 2 ? 'cheer' : 'laugh', { hop: 0.12, hopF: 10 + i * 1.3, turn: [0.5, -0.5, 0.3, -0.3][i] })); be.show(1.7, -2.4, 'cheer', { hop: 0.16, hopF: 13 }); } },
  // --- câu 10: mùa sau, im lặng ---
  { t: Wt(10) - 0.4, set: 'lang', mood: 'green', rice: 1, fov: [58, 54], ease: 'lin', kf: [[[13, 7.5, 33], [0, 1, 2]], [[11, 6.4, 29], [0, 1, 2]]], on(lt) { be.show(0, 12, 'look', { hturn: 0.8 * Math.sin(lt * 1.6) }); } },
  { t: Wt(10, 4), set: 'lang', mood: 'green', rice: 1, fov: [44, 38], kf: [[[1.3, 1.25, 15.2], [0, 1.72, 12]], [[1.0, 1.3, 14.7], [0, 1.74, 12]]], on(lt) { be.show(0, 12, 'look', { turn: 0.25 * Math.sin(lt * 2.2), hturn: 1.0 * Math.sin(lt * 2.2) }); } },
  // --- câu 11: tiếng rào rào từ chân trời ---
  { t: Wt(11) - 0.1, set: 'lang', mood: 'green', rice: 1, loc: 'cloud', fov: [40, 36], kf: [[[-1.0, 1.3, 8.9], [0, 1.74, 12]], [[-0.8, 1.35, 9.2], [0, 1.74, 12]]],
    on(lt) { LK = 0.1; const k = smooth((lt - 0.35) / 0.4); be.show(0, 12, 'listen', { turn: Math.PI - 0.5 - 0.6 * (1 - k), hturn: Math.PI - 1.5 * (1 - k) - 0.25 }); } },
  { t: Wt(11, 5), set: 'lang', mood: 'green', rice: 1, loc: 'cloud', fov: [64, 70], shake: 0.012, kf: [[[-1.6, 1.5, 7.2], [0.5, 4.0, 40]], [[-1.2, 1.7, 6.4], [0.5, 6.0, 40]]],
    on(lt, t) { LK = lerp(0.45, 0.8, ramp(t, this.t, Wt(12) - 0.15)); be.show(0, 12, 'scared', { turn: Math.PI, hturn: Math.PI + 0.2 * Math.sin(lt * 3) }); } },
  // --- câu 12: châu chấu ---
  { t: Wt(12) - 0.15, set: 'lang', mood: 'green', rice: 1, loc: 'field', fov: [34, 30], shake: 0.006, kf: [[[2.62, 0.9, 8.97], [2.884, 0.812, 8.618]], [[2.64, 0.9, 8.95], [2.884, 0.812, 8.618]]],
    on(lt) { LK = 1; const d = 1 - easeOut(lt / 0.22); HL = { p: [2.874 + d * 0.1, 0.8125 + d * 0.16, 8.612 + d * 0.05], ry: -2.12, rx: -0.5 * d }; } },
  // --- câu 13: không còn con chim nào ---
  { t: Wt(13) - 0.1, set: 'lang', mood: 'green', rice: 1, loc: 'field', fov: [64, 58], shake: 0.012, kf: [[[4.8, 2.3, 3.2], [7.6, 1.3, 12]], [[5.3, 2.0, 4.2], [7.8, 1.2, 13]]], on(lt) { LK = 1; EAT = 0.5 * ramp(lt, 0.2, 2.2); } },
  // --- câu 14: chỉ còn gốc rạ ---
  { t: Wt(14) - 0.15, set: 'lang', mood: 'grey', rice: 1, eat: 1, grain: 0, fov: [52, 56], ease: 'lin', kf: [[[13, 8.5, 37], [0, 2, -4]], [[17, 15, 47], [0, 2, -2]]],
    on() { truong.show(-1.2, 0.2, 'shock'); vs[0].show(-4.0, 0.3, 'sad', { nod: 0.3 }); vs[1].show(2.6, 0.3, 'shock'); be.show(1.0, 0.4, 'look'); } },
  // --- câu 15: mở kho đếm lại ---
  { t: Wt(15) - 0.1, set: 'lang', mood: 'grey', rice: 1, eat: 1, grain: 0, fov: [56, 50], kf: [[[KD[0] - 2.6, 1.5, KD[1] + 3.2], [KD[0] + 1.2, 2.2, KD[1] - 1.6]], [[KD[0] - 2.2, 1.6, KD[1] + 3.0], [KD[0] + 1.2, 2.2, KD[1] - 1.6]]],
    on(lt) { AB = 1; const [e, o] = sw(lt, 0.5, 'shock', 'sad', 0.4); truong.show(KD[0] - 0.4, KD[1] + 0.2, e, { ...o, nod: 0.4 * smooth((lt - 0.6) / 0.5), bow: 0.12 * smooth((lt - 0.6) / 0.5) }); } },
  // --- câu 16: mua chim sẻ về thả ---
  { t: Wt(16) - 0.2, set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'release', grain: 0, fov: [70, 78], kf: [[[-3.6, 0.9, 5.6], [0.4, 2.3, 2]], [[-3.2, 0.9, 4.8], [0.6, 5.6, 1]]],
    on(lt) { BK = ramp(lt, 0.25, 2.4); truong.show(-1.5, 1.4, 'free', { turn: 0.5, hturn: 0.3 }); vs[0].show(1.7, 1.0, 'free', { turn: -0.5 }); vs[1].show(3.2, 1.8, 'cheer', { hop: 0.06 }); vs[2].show(-3.0, 2.4, 'cheer', { hop: 0.06, turn: 0.6 }); } },
  // --- câu 17: thứ lấy của bạn một nắm thóc... ---
  { t: Wt(17) - 0.3, set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'air', grain: 0, fov: [40, 34], kf: [[[1.25, 1.5, 6.3], [0.12, 1.62, 3.2]], [[0.95, 1.52, 5.7], [0.12, 1.64, 3.2]]],
    on(lt) { BK = 0.2; const k = easeOut(lt / 0.9), fl = lt < 0.9; HB = { p: [lerp(2.6, SHO[0], k), lerp(3.4, SHO[1], k) + Math.sin(k * Math.PI) * 0.3, lerp(4.0, SHO[2], k)], ry: lerp(-1.2, -0.5, k), peck: 0, s: 1.5, flap: fl ? Math.sin(lt * 30) * 0.9 : 0 };
      const [e, o] = sw(lt, 1.0, 'look', 'happy', 0.35); be.show(BOY[0], BOY[1], e, { ...o, turn: 0.15, hturn: lerp(0.9, 0.45, smooth((lt - 0.9) / 0.6)) }); } },
  { t: Wt(17, 8), set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'air', grain: 0, fov: [56, 62], ease: 'lin', kf: [[[3.5, 2.2, 10], [0, 2.2, 0]], [[6, 6.5, 17], [0, 3, -4]], [[9, 12, 26], [0, 4, -8]]],
    on(lt) { BK = 0.2; HB = { p: SHO, ry: -0.5, peck: 0, s: 1.5 }; be.show(BOY[0], BOY[1], 'happy', { turn: 0.15, hturn: 0.45 }); truong.show(-2.2, 0.3, 'free', { turn: 0.4 }); vs[0].show(2.4, 0.4, 'cheer'); vs[1].show(4.0, 0.2, 'laugh'); } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));   // chờ ảnh chất liệu tải xong trước khung đầu tiên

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
function camAt(sh, u) {
  const k = sh.ease === 'lin' ? u : sh.ease === 'out' ? easeOut(u) : lerp(u, smooth(u), 0.55);
  if (!curveCache.has(sh)) curveCache.set(sh, [new THREE.CatmullRomCurve3(sh.kf.map((a) => V(a[0])), false, 'catmullrom', 0.5), new THREE.CatmullRomCurve3(sh.kf.map((a) => V(a[1])), false, 'catmullrom', 0.5)]);
  const [cp, cl] = curveCache.get(sh);
  return [sh.kf.length > 2 ? cp.getPoint(k) : V(sh.kf[0][0]).lerp(V(sh.kf[1][0]), k), sh.kf.length > 2 ? cl.getPoint(k) : V(sh.kf[0][1]).lerp(V(sh.kf[1][1]), k), k];
}

window.renderAt = (t) => {
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t - 1e-6) si = i;
  const sh = SHOTS[si], t1 = si + 1 < SHOTS.length ? SHOTS[si + 1].t : DURATION, lt = t - sh.t, u = clamp01(lt / (t1 - sh.t)), M = MOOD[sh.mood];
  for (const [k, g] of Object.entries(SETS)) g.visible = k === sh.set;
  // --- trạng thái mặc định mỗi khung ---
  CHARS.forEach((c) => { c.on = false; c.hop = 0; c.lean = 0; });
  RICE = sh.rice || 0; EAT = sh.eat || 0; GRAIN = sh.grain ?? 0.6; FEAST = sh.feast || 0; BM = sh.birds || 'none'; BK = 0; LM = sh.loc || 'none'; LK = 0; HB = null; HL = null; FE = null; AB = 0;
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
  glare.visible = M.glare > 0; glare.position.copy(camera.position).addScaledVector(sdir, 700); glare.material.color.set(M.sun[0]).multiplyScalar(M.glare * 1.6);
  if (M.sea) { const U = sea.material.uniforms; U.waterColor.value.set(M.sea); U.sunDirection.value.copy(sdir); U.sunColor.value.set(M.sun[0]).multiplyScalar(Math.min(1, M.sun[1] / 3)); U.distortionScale.value = M.dist; U.time.value = t * (0.5 + M.wave * 0.25); sea.position.y = 0; }
  const tint = tmpC.set(M.tint).clone().multiplyScalar(1 + fl * 0.5);
  // --- máy quay ---
  const [cp, cl, k] = camAt(sh, u);
  const sk = sh.shake || 0.0035; cl.x += Math.sin(t * 7.3) * sk * 4 + Math.sin(t * 13.1) * sk * 2; cl.y += Math.sin(t * 9.1 + 1) * sk * 4 + Math.sin(t * 17.3) * sk * 2;
  camera.position.copy(cp); camera.up.set(0, 1, 0); camera.lookAt(cl);
  camera.fov = sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50; camera.updateProjectionMatrix();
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
    else { let a = foc ? ang(foc) : 0; a = Math.max(-1.1, Math.min(1.1, a)); if (o.faceFrom) a = lerp(Math.max(-1.1, Math.min(1.1, ang(o.faceFrom))), a, smooth(o.fk)); else a *= 0.5 + 0.5 * smooth(lt / 0.9); hturn = o.hturn ?? a; turn = a * 0.72; }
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
  // --- làng + cánh đồng ---
  if (sh.set === 'lang') {
    const night = M.lamp > 0;
    RICE_U.uT.value = t; RICE_U.uCam.value.copy(camera.position); RICE_U.uEat.value = EAT; const tint = RICE_TINT[RICE ? 1 : 0];
    bladeM.userData.u.uTint.value.set(tint[0]); earM.userData.u.uTint.value.set(tint[1]); earM.userData.u.uEar.value = RICE ? 0.55 : 1;
    grainP.visible = grainS.visible = GRAIN > 0.02; grainP.scale.y = Math.max(0.01, GRAIN); grainP.position.y = 0.94 + 1.28 * GRAIN; grainS.scale.set(1, 0.34 * GRAIN + 0.02, 0.5);
    SACKS.visible = GRAIN > 0.3;
    FEASTG.visible = !!FEAST; FLIGHTS.forEach((l, i) => { l.intensity = FEAST ? 20 * (0.9 + 0.1 * Math.sin(t * 9 + i * 2)) : 0; });
    WINS.forEach((m, i) => m.color.setRGB(...(night && i % 3 !== 1 ? [2.4, 1.6, 0.6] : [0.2, 0.25, 0.31])));
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.5 + i + j) * 0.05; }));
    // đàn chim sẻ
    const cg = [0.4, 1.6, 2.2];   // điểm thả chim (cảnh kết)
    for (let i = 0; i < NB; i++) {
      const h1 = hash(i, 1), h2 = hash(i, 2), h3 = hash(i, 3);
      let gp = BM === 'field' ? FPERCH[i] : BM === 'release' ? cg : PERCH[i % PERCH.length], k = 0, vis = BM !== 'none';
      const air = (tt) => { const sp = 0.55 + h1 * 0.5, a = tt * sp + h2 * 6.283, R = 5 + h3 * 9; return [2 + Math.cos(a) * R + Math.sin(tt * 0.9 + i) * 1.5, (7.5 + h1 * 6 + Math.sin(tt * 1.3 + i * 0.7) * 1.6) * (BM === 'air' ? 1 - 0.55 * BK : 1), 5 + Math.sin(a) * R * 0.8 + Math.cos(tt * 0.7 + i) * 1.5]; };
      if (BM === 'air') { k = 1; if (BK > 0.3 && i % 3) vis = false; } else if (BM === 'rise') k = smooth(BK * 1.4 - h2 * 0.4); else if (BM === 'release') { k = smooth((BK * 1.5 - h2 * 0.5) / 0.6); vis = k > 0.01; }
      else if (BM === 'roof' && i % 9 === 0) k = 0.5 + 0.5 * Math.sin(t * 0.5 + i);
      else if (BM === 'field' && i % 6 === 0) k = 0.12 * Math.max(0, Math.sin(t * 1.4 + i));
      const a0 = air(t), a1 = air(t + 0.06), fly = k > 0.03, hop = fly ? 0 : Math.max(0, Math.sin(t * 5 + i * 1.9)) * 0.03 * (i % 3 === 0 ? 1 : 0);
      DUM.position.set(lerp(gp[0], a0[0], k), lerp(gp[1] + 0.045 * BSC + hop, a0[1], k), lerp(gp[2], a0[2], k));
      const yaw = fly ? Math.atan2(a1[0] - a0[0], a1[2] - a0[2]) : h1 * 6.283 + Math.sin(t * 0.7 + i) * 0.5, peck = fly ? -0.1 : 0.5 * Math.max(0, Math.sin(t * 6 + i * 2.3)) * (BM === 'field' ? 1 : 0.4);
      DUM.rotation.set(peck, yaw, 0, 'YXZ'); DUM.scale.setScalar(vis ? BSC : 0.0001); DUM.updateMatrix(); birdI.setMatrixAt(i, DUM.matrix);
      const fl = fly ? Math.sin(t * 26 + i * 1.7) * 0.95 : -1.25;
      [wingIL, wingIR].forEach((w, s) => { const sg = s ? 1 : -1; DUM.rotation.set(peck, yaw, sg * fl, 'YXZ'); DUM.scale.set(sg * BSC * (vis && fly ? 1 : 0.0001), BSC, BSC); DUM.updateMatrix(); w.setMatrixAt(i, DUM.matrix); });
    }
    birdI.instanceMatrix.needsUpdate = wingIL.instanceMatrix.needsUpdate = wingIR.instanceMatrix.needsUpdate = true;
    // châu chấu
    locI.visible = LM !== 'none';
    if (locI.visible) { for (let i = 0; i < NL; i++) { const h1 = hash(i, 41), h2 = hash(i, 42), h3 = hash(i, 43); let x, y, z, s = 1.7;
        if (LM === 'cloud') { const zc = lerp(150, 18, LK); x = (h1 - 0.5) * 110 + Math.sin(t * 1.7 + i) * 2; y = 2.5 + h2 * h2 * 26 + Math.sin(t * 2.3 + i * 0.6) * 1.2; z = zc + (h3 - 0.5) * 60 + Math.cos(t * 1.9 + i) * 2; s = 4.5; }
        else { const jump = Math.abs(Math.sin(t * (2.5 + h3 * 3) + i)); x = (h1 - 0.5) * 64 + Math.sin(t * 0.8 + i) * 0.6; z = 1.2 + h2 * 45; y = (i % 3 ? 0.45 + jump * (0.3 + h3 * 2.2) : 0.5 + h3 * 0.2); if (i % 16 === 0) { x = HSPOT[0] + (h1 - 0.5) * 3; z = HSPOT[2] - h2 * 2.5; y = 0.5 + h3 * 0.45 + jump * 0.1; s = 1; } }
        if (Math.hypot(x - camera.position.x, z - camera.position.z) < 1.3) s = 0.0001;
        DUM.position.set(x, y, z); DUM.rotation.set(Math.sin(t * 3 + i) * 0.5, h1 * 6.283 + t * (LM === 'cloud' ? 0 : 0.6), 0); DUM.scale.setScalar(s); DUM.updateMatrix(); locI.setMatrixAt(i, DUM.matrix); }
      locI.instanceMatrix.needsUpdate = true; }
    // nhân vật cận
    heroB.visible = !!HB; if (HB) { heroB.scale.setScalar(HB.s || 1); hbWings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (HB.flap ? -0.9 - HB.flap : 0); w.scale.x = HB.flap ? 4.5 : 1; }); heroB.position.set(...HB.p); heroB.rotation.set(0.25 * HB.peck, HB.ry, 0, 'YXZ'); hbHead.rotation.set(0.7 * HB.peck, 0.3 * Math.sin(t * 2.2), 0); }
    FEATH.forEach((f, i) => { f.visible = !!FE; if (FE) { const h1 = hash(i, 61), h2 = hash(i, 62), h3 = hash(i, 63); f.position.set(FE.c[0] + (h1 - 0.5) * 1.5 + Math.sin(FE.lt * 1.6 + i) * 0.14, Math.max(0.5, FE.c[1] + 0.9 + h2 * 1.5 - FE.lt * 0.6), FE.c[2] + (h3 - 0.5) * 1.3); f.rotation.set(Math.sin(FE.lt * 2.1 + i) * 0.7, i * 1.3, Math.sin(FE.lt * 1.7 + i * 2) * 0.9); } });
    ABAC.visible = !!AB;
    heroL.visible = !!HL; if (HL) { heroL.position.set(...HL.p); heroL.rotation.set(HL.rx || 0, HL.ry, 0, 'YXZ'); hlLegs.forEach((l, i) => { l.rotation.x = 0.08 * Math.sin(t * 9 + i); }); }
  }
  // --- mưa, chớp ---
  const rn = Math.min(RAIN_N, M.rain); rain.visible = rn > 0;
  if (rn > 0) { const storm = sh.mood === 'storm', sp = storm ? 34 : 16, sl = storm ? 0.45 : 0.1, len = storm ? 1.1 : 0.5; for (let i = 0; i < rn; i++) { const x = camera.position.x + rainBase[i * 4], z = camera.position.z + rainBase[i * 4 + 2], y = camera.position.y - 8 + ((rainBase[i * 4 + 1] - t * sp * rainBase[i * 4 + 3]) % 26 + 26) % 26; rainP.setXYZ(i * 2, x, y, z); rainP.setXYZ(i * 2 + 1, x + sl * len, y + len, z); } rainP.needsUpdate = true; rainGeo.setDrawRange(0, rn * 2); rainMat.opacity = storm ? 0.5 : 0.55; }
  bolts.forEach((b, i) => { b.visible = fl > 0.55 && (Math.floor(t * 3.1) % 3 === i); if (b.visible) { const fz = camera.getWorldDirection(new THREE.Vector3()).z > 0 ? 1 : -1; b.position.set(camera.position.x - 70 + i * 60, 62, camera.position.z + fz * 290); b.lookAt(camera.position.x, b.position.y, camera.position.z); } });
  bloom.strength = sh.set === 'cut' ? 0.22 : M.lamp ? 0.5 : 0.24; grade.uniforms.vig.value = sh.set === 'cut' ? 0.2 : 0.34;
  caption(t);
  composer.render();
};

window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;

window.__dbg = { scene, camera, THREE };
