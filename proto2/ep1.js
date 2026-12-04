// Tập 1 (người que + cảnh 3D): "Cái bình biết trước bão" — ~60 giây.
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
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, label, INK } = K;
const { WOOD } = Wd;

const TL = await fetch('./out/ep1/timeline.json').then((r) => r.json());
const W = 1080, H = 1920;
export const DURATION = TL.duration;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const stage = document.getElementById('stage'); stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
await Wd.loadModels(['modular_wooden_pier', 'wooden_barrels_01', 'wooden_crate_01', 'wooden_crate_02', 'wicker_basket_01', 'coast_rocks_03', 'coastal_cliff_01', 'rock_moss_set_01']);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.08, 900);
const SETS = { ben: new THREE.Group(), da: new THREE.Group(), cut: new THREE.Group() };
Object.values(SETS).forEach((g) => scene.add(g));

const clamp01 = (x) => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
const easeOut = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeBack = (k) => { k = clamp01(k); const c = 2.2; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// ---------- nhân vật ----------
const CHARS = [];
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
    show(x, z, expr = 'idle', o = {}) { this.on = true; this.x = x; this.z = z; this.y = o.y ?? this.y0; this.expr = expr; this.hop = o.hop || 0; this.hopF = o.hopF || 13; this.lean = o.lean || 0; this.o = o; return this; } };
  CHARS.push(c); return c;
}
// doi dang muot: truoc moc t0 la a, sau do tron sang b trong d giay
const sw = (lt, t0, a, b, d = 0.26) => (lt < t0 ? [a, {}] : [b, { from: a, k: (lt - t0) / d }]);
const THO = { seed: 11, hair: { style: 'messy', color: '#3a2a22' }, outfit: { type: 'apron', color: '#35a59a', apron: '#8a5a34' }, face: { eyes: 'dot', mouth: 'smile' } };
const CHU = { seed: 53, hair: { style: 'side', color: '#8d8f99' }, hat: 'cap', hatColor: '#7a1420', outfit: { type: 'captain', color: '#b3202c', accent: '#2a1216' }, pose: { armL: 'hip', armR: 'hip' }, face: { eyes: 'lid', mouth: 'frown', brow: -9, mustache: '#9a9ca6' } };
const FS = [
  { seed: 61, hat: 'nonla', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#7a5a3c', sash: '#c0392b' }, face: { eyes: 'dot', mouth: 'smile', stubble: true } },
  { seed: 67, hat: 'nonla', strap: '#2a6fdb', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#3d5a80', sash: '#f2c230' }, face: { eyes: 'dot', mouth: 'smile', mustache: true } },
  { seed: 71, hat: 'beanie', hatColor: '#2a9d8f', hair: { style: 'side', color: '#2a2a2a' }, outfit: { type: 'polo', color: '#e9c46a', trim: '#ffffff', accent: '#3b2f2a' }, face: { eyes: 'dot', mouth: 'smile', bags: true } },
  { seed: 73, hair: { style: 'bun', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#8c4a6b', sash: '#f5f0e1' }, face: { eyes: 'dot', mouth: 'smile', blush: true } },
  { seed: 79, hat: 'nonla', strap: '#2f9e57', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#55704a', sash: '#3b2f2a' }, face: { eyes: 'dot', mouth: 'smile', glasses: true } },
];
const FVAR = { laugh: { pose: { armL: 'hip', armR: 'hip', tilt: -0.05 }, face: { eyes: 'happy', mouth: 'laugh' } }, point: { pose: { armL: 'hip', armR: 'point', tilt: 0.05 }, face: { eyes: 'happy', mouth: 'laugh' } }, rain: { pose: { armR: 'out' }, face: { eyes: 'dot', mouth: 'flat', lookY: -16, browUp: 6 } }, smug: { pose: { armL: 'hip' }, face: { eyes: 'lid', mouth: 'smirk' } } };
const THOVAR = {
  hang: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'happy', mouth: 'grin' } },
  tell: { pose: { armL: 'point', armR: 'hip' }, face: { eyes: 'dot', mouth: 'open', browUp: 6 } },
  peek: { pose: { armL: 'chin' }, face: { eyes: 'wide', mouth: 'smile', browUp: 6 } },
  wide: { pose: { armL: 'chin' }, face: { eyes: 'wide', mouth: 'o', browUp: 10 } },
  sad: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'lid', mouth: 'frown', lidSlant: -8, lookY: 10 } },
  shout: { pose: { armL: 'up', armR: 'up', legs: 'wide' }, face: { eyes: 'wide', mouth: 'shout', sweat: true, browUp: 10 } },
  run: { pose: { armL: 'wave', armR: 'out', legs: 'walk', lean: 22 }, face: { eyes: 'wide', mouth: 'shout', sweat: true, browUp: 10 } },
  hurt: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'wavy', lidSlant: -10, lookY: 8 } },
  up: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'wide', mouth: 'o', browUp: 12, lookY: -34, sweat: true } },
};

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

// =====================================================================
// BỐI CẢNH 1 — bến cá
// =====================================================================
const B = SETS.ben, DK = 1.15;
const land = (x, z) => { const d = -7 - z; if (d < 0) return Math.max(-4, d * 0.45); let h = Math.min(1.25, d * 0.42) + 0.12 * Math.sin(x * 0.5) * Math.sin(z * 0.4); if (d > 20) h += (d - 20) * 0.34 * (0.55 + 0.45 * Math.sin(x * 0.07 + 1.3)) + 2.2 * Math.max(0, Math.sin(x * 0.05) * Math.sin(z * 0.045)); return h; };
{ const geo = new THREE.PlaneGeometry(460, 200, 140, 70); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) - 95, h = land(x, z); P.setZ(i, z); P.setY(i, h); const d = -7 - z; c.set(d < 6.5 ? '#fff3d6' : d < 10 ? '#e9dcae' : h > 9 ? '#4f8f4a' : '#86b866').offsetHSL(0, 0, (rnd() - 0.5) * 0.04); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); mesh(B, geo, Wd.pbr('coast_sand_01', [70, 30], { vertexColors: true })); }
// đảo đá xa
const KARST = paint('#4f6a63', { roughness: 1 });
function karst(p, x, z, r, h, col = '#5f7f79') { const g = new THREE.ConeGeometry(r, h, 18, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.22 * Math.sin(P.getY(i) * 0.9 + P.getX(i) * 1.3) + 0.12 * Math.sin(P.getZ(i) * 2.1); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); const m = mesh(p, g, KARST, x, h / 2 - 1, z, false); const top = mesh(p, new THREE.SphereGeometry(r * 0.66, 20, 12), paint('#2f7446', { roughness: 1 }), x, h * 0.34, z, false); top.scale.y = 0.8; return m; }
[[-60, 70, 12, 30], [-38, 96, 9, 22], [-92, 40, 14, 36], [58, 82, 11, 28], [84, 50, 13, 34], [36, 118, 8, 20], [-120, 96, 16, 40], [120, 100, 15, 38], [-26, 140, 10, 24], [70, 150, 12, 30]].forEach(([x, z, r, h]) => karst(B, x, z, r, h));
// cầu gỗ
// cau go: ghep cac doan cau that (rong 2.5 m x dai 2.9 m, mat cau cao ~2.66 m) phong 1.45 lan, dim chan xuong nuoc
{ const S = 1.45, DECK = 2.63, secs = ['modular_wooden_pier_section_01', 'modular_wooden_pier_section_02', 'modular_wooden_pier_section_03'];
  const put = (i, x, z, dy = 0) => Wd.inst(B, 'modular_wooden_pier', secs[i % 3], x - 1.0 * S, DK - DECK * S + dy, z - 1.45 * S, S);
  for (let k = 0; k < 3; k++) put(k, 0, -6.6 + k * 2.9 * S);
  put(0, 0, 4.65, -0.015); put(1, -1.78, 8.85); put(2, 1.78, 8.85); }
const PILES = []; for (let z = -8; z <= 6; z += 2.8) [-1, 1].forEach((s) => PILES.push([s * 1.72, z])); [[-3.5, 6.8], [3.5, 6.8], [-3.5, 11], [3.5, 11], [-1.2, 11], [1.2, 11], [-3.5, 8.9], [3.5, 8.9]].forEach((p) => PILES.push(p));
PILES.forEach(([x, z]) => { cyl(B, 0.11, 0.13, 0.75, WOOD.dark, x, DK + 0.25, z, 10); cyl(B, 0.13, 0.13, 0.05, WOOD.grey, x, DK + 0.63, z, 10); torus(B, 0.14, 0.03, paint('#c9a66b', { roughness: 1 }), x, DK + 0.3, z).rotation.x = Math.PI / 2; });
for (let i = 0; i + 2 < 12; i += 2) [0, 1].forEach((k) => { const a = PILES[i + k], b = PILES[i + k + 2]; K.cable(B, [a[0], DK + 0.42, a[1]], [b[0], DK + 0.42, b[1]], 0.16, 0.022, '#c9a66b'); });
// cổng bến + biển tên
[-1, 1].forEach((s) => cyl(B, 0.12, 0.14, 4.2, WOOD.dark, s * 1.9, DK + 1.9, -8.7, 10)); box(B, 4.6, 0.7, 0.12, WOOD.b, 0, DK + 3.9, -8.7);
[1, -1].forEach((s) => { const pl = plane(B, 4.3, 0.56, new THREE.MeshBasicMaterial({ map: label('BẾN CÁ GÀNH ĐÔNG', 1024, 134, { color: '#fff2c9', font: '900 92px "Segoe UI"' }), transparent: true, color: '#d8d8d8' }), 0, DK + 3.9, -8.7 + s * 0.065); if (s < 0) pl.rotation.y = Math.PI; });
// cột đèn + dây cờ
const LAMPS = [[-1.72, -5.2, 0], [1.72, -0.5, Math.PI], [-1.72, 3.6, 0], [3.5, 6.8, Math.PI], [-3.5, 11, 0]].map(([x, z, ry]) => Wd.lanternPost(B, x, DK, z, 3.0, ry));
const lampLights = LAMPS.slice(1).map((l) => { const p = new THREE.PointLight('#ffb45a', 0, 16, 1.5); p.position.copy(l.pos); B.add(p); return p; });
Wd.bunting(B, [-1.72, DK + 2.95, -5.2], [1.72, DK + 2.95, -0.5], 9, 0.5); Wd.bunting(B, [1.72, DK + 2.95, -0.5], [-1.72, DK + 2.95, 3.6], 9, 0.5); Wd.bunting(B, [-1.72, DK + 2.95, 3.6], [3.5, DK + 2.95, 6.8], 10, 0.6);
// cột treo bình ở đầu bến
const POST = [2.75, 9.7];
cyl(B, 0.1, 0.12, 3.7, WOOD.dark, POST[0], DK + 1.85, POST[1], 10); { const a = cyl(B, 0.06, 0.06, 1.75, WOOD.dark, POST[0] - 0.75, DK + 3.42, POST[1], 8); a.rotation.z = Math.PI / 2; const br = cyl(B, 0.04, 0.04, 1.0, WOOD.dark, POST[0] - 0.36, DK + 3.1, POST[1], 8); br.rotation.z = -0.82; }
const HOOK = new THREE.Vector3(POST[0] - 1.45, DK + 3.36, POST[1]);
const BS = 1.7, bottle = Wd.makeBottle(B, BS); bottle.g.rotation.y = Math.PI;
const hookRope = K.cable(B, [HOOK.x, HOOK.y + 0.06, HOOK.z], [HOOK.x, HOOK.y - 0.06, HOOK.z], 0, 0.012, '#c9a66b');
const BHANG = new THREE.Vector3(HOOK.x, HOOK.y - 0.975 * BS - 0.05, HOOK.z);          // gốc bình khi treo
const tipOf = (b, s) => b.g.localToWorld(b.tip.clone());
// thùng, sọt, lưới trên cầu
const BARREL = [-0.9, 8.3]; Wd.barrel(B, BARREL[0], DK, BARREL[1], 1.05);
[[-2.9, 7.3], [2.9, 7.6], [-1.3, -3], [1.25, 1.8], [-1.25, 5.2]].forEach(([x, z]) => Wd.crate(B, x, DK, z, 0.5 + rnd() * 0.2)); Wd.crate(B, -2.85, DK + 0.62, 7.35, 0.42);
[[3.0, 10.4], [-2.9, 10.3], [1.2, -5.6], [-1.2, 0.2]].forEach(([x, z]) => Wd.basket(B, x, DK, z, 1.1)); Wd.barrel(B, 3.05, DK, 8.6, 0.9); Wd.barrel(B, 1.3, DK, -6.8, 0.95);
Wd.hangNet(B, [-3.5, DK + 0.6, 6.8], [-3.5, DK + 0.6, 8.9], 1.0); Wd.hangNet(B, [1.72, DK + 0.6, -8], [1.72, DK + 0.6, -5.2], 1.0);
{ const jug = group(B, 0, 0, 0); jug.visible = false; B.userData.jug = jug; const jm = paint('#b5653a', { roughness: 0.7 }); const j = mesh(jug, new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.24, 0.16], [0.2, 0.34], [0.09, 0.42], [0.11, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 20), jm); j.material.side = THREE.DoubleSide; torus(jug, 0.1, 0.022, jm, -0.26, 0.28, 0); }
const stream = cyl(B, 0.022, 0.03, 1, new THREE.MeshStandardMaterial({ color: '#39a0ff', emissive: '#0b49c9', emissiveIntensity: 0.5, roughness: 0.1 }), 0, 0, 0, 10); stream.castShadow = false; stream.visible = false;
// làng: nhà sàn, dừa, giàn phơi, thuyền nằm bãi
const HUTS = [[-9, -14, 0.25], [-4.2, -17.5, -0.1], [4.4, -15, 0.1], [9.8, -13, -0.3], [15, -18, -0.2], [-15.5, -19, 0.4], [0.6, -22.5, 0], [-21, -13.5, 0.5], [20.5, -12.5, -0.5], [9, -24.5, 0.1], [-9.5, -25, 0.2]].map(([x, z, ry]) => Wd.makeHut(B, x, land(x, z) - 0.1, z, ry, { w: 2.8 + rnd() * 1.2, h: 1.9 + rnd() * 0.5 }));
const PALMS = [[-6.2, -10.5], [6.6, -11], [-12.5, -11.5], [13, -9.8], [-2.6, -12.8], [2.8, -19], [-18, -16], [18.2, -16.5], [-24, -10.5], [24.5, -11], [-7, -21], [12.5, -21.5], [-28, -17], [29, -18]].map(([x, z]) => Wd.makePalm(B, x, land(x, z) - 0.1, z, 4.2 + rnd() * 2.4, 0.3 + rnd() * 0.5));
Wd.dryRack(B, -5.2, land(-5.2, -9.8), -9.8, 0.2); Wd.dryRack(B, 6.4, land(6.4, -9.4), -9.4, -0.3); Wd.dryRack(B, 11.5, land(11.5, -10), -10.2, 0.1);
[[-10.5, -8.4, 0.5, '#2a9d8f'], [8.8, -8.2, -0.4, '#e9c46a'], [16.5, -8.4, 0.2, '#e76f51']].forEach(([x, z, ry, c]) => { const b = Wd.makeBoat(B, { len: 4.4, wid: 1.5, color: c, mast: false }); b.g.position.set(x, land(x, z) + 0.45, z); b.g.rotation.set(0.1, ry, 0.16); });
for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * 46, z = -8.5 - rnd() * 14; if (Math.abs(x) < 2.4) continue; const k = rnd(); if (k < 0.3) Wd.crate(B, x, land(x, z), z, 0.4 + rnd() * 0.3); else if (k < 0.5) Wd.barrel(B, x, land(x, z), z, 0.8 + rnd() * 0.3); else if (k < 0.65) Wd.basket(B, x, land(x, z), z, 1); else { const r = mesh(B, new THREE.IcosahedronGeometry(0.25 + rnd() * 0.5, 0), paint(pick(['#9a9488', '#b3ab9c', '#7f7a70']), { flatShading: true, roughness: 1 }), x, land(x, z) + 0.1, z); r.scale.y = 0.6; r.rotation.y = rnd() * 6; } }
{ const bm = [paint('#3f8a4c', { roughness: 1 }), paint('#58a55a', { roughness: 1 }), paint('#2f7440', { roughness: 1 })]; for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 110, z = -19 - rnd() * 34, r = 1.2 + rnd() * 1.8; for (let k = 0; k < 3; k++) { const b = mesh(B, new THREE.IcosahedronGeometry(r * (0.6 + rnd() * 0.5), 2), bm[(i + k) % 3], x + (rnd() - 0.5) * r * 1.4, land(x, z) + r * 0.35 + rnd() * r * 0.4, z + (rnd() - 0.5) * r * 1.4); b.scale.y = 0.75; b.castShadow = false; } } }
for (let i = 0; i < 16; i++) { const x = (rnd() - 0.5) * 80, z = -14 - rnd() * 16; if (Math.abs(x) < 3) continue; Wd.makePalm(B, x, land(x, z) - 0.1, z, 4.5 + rnd() * 3, 0.2 + rnd() * 0.5); }
// đá bờ biển thật hai bên chân cầu + vách đá sau làng
Wd.inst(B, 'coast_rocks_03', null, -17, 0.15, -6.5, 0.8, 0.4); Wd.inst(B, 'coast_rocks_03', null, 18, 0.15, -6.8, 0.75, 2.6);
[[-70, -62, 0.1], [40, -66, -0.12]].forEach(([x, z, ry]) => { const c = Wd.inst(B, 'coastal_cliff_01', null, x, land(x, z) - 4, z, 2.4, ry); c.traverse((o) => { o.castShadow = false; }); });
[[-7.5, -9.2], [8.2, -9.6], [-3.2, -8.6], [13, -8.8]].forEach(([x, z], i) => Wd.inst(B, 'rock_moss_set_01', 'rock_moss_set_01_rock0' + (1 + i), x, land(x, z) + 0.15, z, 0.7, i));
// đội thuyền
const BCOL = [['#1f6fb5', '#e63946', '#c96f3b'], ['#2a9d8f', '#f4a261', '#e9c46a'], ['#3d5a80', '#ee6c4d', '#d9d2b8'], ['#e9c46a', '#264653', '#b5653a'], ['#457b9d', '#ffb703', '#c96f3b'], ['#6a994e', '#bc4749', '#e9d8a6']];
const FLEET = [[-4.9, -3.2, 6.6], [4.9, -4.0, 6.2], [-5.0, 2.6, 7], [5.0, 2.0, 6.6], [6.4, 9.6, 7.2], [-12, 8, 6.4], [13.5, -1.5, 6], [-13, -2, 6.4], [15, 13, 6.6], [-17, 16, 6.2], [7, 21, 6.8], [-24, 5, 6], [23, 4, 6.4], [-4, 24, 6.4], [17, 25, 6.2], [-13, 27, 6.6]].map(([x, z, len], i) => { const c = BCOL[i % 6], b = Wd.makeBoat(B, { len, wid: len * 0.33, color: c[0], stripe: c[1], sail: c[2] }); b.x = x; b.z = z; b.ry = -Math.PI / 2 + (i < 5 ? 0 : (rnd() - 0.5) * 1.4); return b; });
const BIG = Wd.makeBoat(B, { len: 11.5, wid: 3.6, color: '#7a1420', stripe: '#f2c230', sail: '#d62839' }); Object.assign(BIG, { x: -8.6, z: 13.2, ry: -Math.PI / 2 + 0.25 }); FLEET.push(BIG);
// hải âu + màn mưa xa + mảnh vỡ
const gullTex = canvasTex(128, 64, (g) => { g.strokeStyle = '#f7f7f2'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 44); g.quadraticCurveTo(36, 6, 64, 38); g.quadraticCurveTo(92, 6, 120, 44); g.stroke(); });
const GULLS = Array.from({ length: 9 }, (_, i) => { const m = plane(B, 1.5, 0.75, new THREE.MeshBasicMaterial({ map: gullTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, fog: false }), 0, 0, 0); return { m, r: 10 + rnd() * 22, h: 9 + rnd() * 9, v: 0.25 + rnd() * 0.3, ph: rnd() * 6, cz: 6 + rnd() * 14 }; });
const farRain = plane(B, 150, 60, new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(40,52,70,.95)'); gr.addColorStop(0.3, 'rgba(60,74,92,.8)'); gr.addColorStop(1, 'rgba(90,104,122,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(210,225,240,.35)'; g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = rnd() * w, y = 60 + rnd() * 190; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 34); g.stroke(); } const m = g.createLinearGradient(0, 0, w, 0); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.2, 'rgba(0,0,0,0)'); m.addColorStop(0.8, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false }), 20, 28, 210); farRain.rotation.y = Math.PI;
const DEBRIS = group(B); const DEB = [];
for (let i = 0; i < 56; i++) { const m = box(DEBRIS, 0.9 + rnd() * 2.4, 0.13, 0.3 + rnd() * 0.22, pick([WOOD.a, WOOD.b, WOOD.grey, WOOD.dark]), 0, 0, 0); DEB.push({ m, x: (rnd() - 0.5) * 16 - 1, z: 11.5 + rnd() * 13, ry: rnd() * 6, ph: rnd() * 6 }); }
{ const g2 = group(DEBRIS); cyl(g2, 0.07, 0.09, 5.2, WOOD.dark, 0, 0, 0, 8).rotation.z = Math.PI / 2; const s = plane(g2, 2.4, 1.6, new THREE.MeshStandardMaterial({ color: '#d62839', roughness: 1, side: THREE.DoubleSide }), 0.6, 0.02, 0.8); s.rotation.x = -Math.PI / 2; DEB.push({ m: g2, x: 3.4, z: 15, ry: 0.5, ph: 1 }); }
const HATS = [[-0.9, 12.6], [2.6, 17.5], [-4.4, 19]].map(([x, z]) => { const h = mesh(DEBRIS, new THREE.ConeGeometry(0.5, 0.26, 26), new THREE.MeshStandardMaterial({ color: '#ecd9a0', roughness: 0.8 }), 0, 0, 0); DEB.push({ m: h, x, z, ry: 0, ph: x, hat: true }); return h; });
{ const cap = Wd.makeBoat(DEBRIS, { len: 6, wid: 2, color: '#1f6fb5', mast: false }); DEB.push({ m: cap.g, x: -6.5, z: 16.5, ry: 0.9, ph: 2, hull: true }); const bl = Wd.barrel(DEBRIS, 0, 0, 0, 0.9); DEB.push({ m: bl, x: 4.8, z: 11.8, ry: 0, ph: 4, lay: true }); }
// nhân vật ở bến
const tho = makeChar(B, THO, THOVAR), chu = makeChar(B, CHU, { laugh: { pose: { tilt: -0.07 }, face: { eyes: 'happy', mouth: 'laugh', brow: 0 } }, point: { pose: { armR: 'point', tilt: 0.04 }, face: { eyes: 'lid', mouth: 'shout', brow: 12, anger: true } }, smirk: { pose: { armR: 'chin' }, face: { eyes: 'lid', mouth: 'smirk', brow: -6 } }, flick: { pose: { armR: 'reach' }, face: { eyes: 'bored', mouth: 'smirk', brow: -4 } }, grin: { pose: { armL: 'shrug', armR: 'shrug' }, face: { eyes: 'happy', mouth: 'grin', brow: 0 } } }, 3.05);
const fs = FS.map((f, i) => makeChar(B, f, FVAR, 2.7 + (i % 3) * 0.08));
[tho, chu, ...fs].forEach((c) => { c.y0 = DK; });

// =====================================================================
// BỐI CẢNH 2 — mỏm đá ngoài xa
// =====================================================================
const ROCKD = Wd.pbr('rock_wall_08', [2, 2], { color: '#8a8690' });
const D = SETS.da, SEA_D = -17;
{ const g = new THREE.IcosahedronGeometry(9.5, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = 1 + 0.16 * Math.sin(x * 0.9 + y * 0.6) + 0.1 * Math.sin(z * 1.4 + y) + 0.05 * Math.sin(x * 3.1) * Math.sin(z * 2.7); let yy = y * k * 2.1 - 13.2; if (yy > 0) yy = 0.05 * Math.sin(x * 2.3) * Math.sin(z * 1.9); P.setXYZ(i, x * k, yy, z * k); } g.computeVertexNormals(); const col = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { c.set(P.getY(i) > -0.2 ? '#9ab074' : P.getY(i) > -1.4 ? '#c9bfae' : '#b0a8ac').offsetHSL(0, 0, (rnd() - 0.5) * 0.05); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); mesh(D, g, Wd.pbr('rock_wall_08', [9, 5], { vertexColors: true })); }
[[-2.4, 4.8, 1], [-3.6, 3.2, 2], [4.6, -0.6, 3], [-1.2, -4.6, 5], [5.4, 0.9, 6]].forEach(([x, z, i]) => Wd.inst(D, 'rock_moss_set_01', 'rock_moss_set_01_rock0' + i, x, 0.12, z, 0.42, i * 1.3));
for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = 10 + rnd() * 9, s = 0.8 + rnd() * 2.6; const m = mesh(D, new THREE.IcosahedronGeometry(s, 2), ROCKD, Math.cos(a) * r, SEA_D + s * 0.3, Math.sin(a) * r); m.scale.y = 1.4; }
const hutD = Wd.makeHut(D, -2.9, 0, -2.6, 0.45, { w: 3.0, d: 2.6, h: 2.0, stilt: 0.45, wall: WOOD.b });
// lò nấu thuỷ tinh + ống thổi + lọ
{ const f = group(D, 3.0, 0, -2.9); const dome = sph(f, 0.95, paint('#a0563a', { roughness: 1, flatShading: true }), 0, 0.45, 0); dome.scale.y = 1.1; cyl(f, 0.2, 0.26, 0.9, paint('#8a4a32', { roughness: 1 }), 0, 1.75, 0, 10); const mouth = mesh(f, new THREE.CircleGeometry(0.34, 20), lit('#ff7a1a', 1.5), -0.55, 0.55, 0.72, false); mouth.rotation.y = -0.65; D.userData.mouth = mouth; for (let i = 0; i < 7; i++) { const l = cyl(D, 0.07, 0.08, 0.8, WOOD.a, 4.2 + (i % 4) * 0.17, 0.09 + Math.floor(i / 4) * 0.15, -1.7, 8); l.rotation.x = Math.PI / 2; } [0, 1, 2].forEach((i) => { const r = cyl(D, 0.018, 0.018, 1.7, metal('#7d8798'), 2.1 + i * 0.12, 0.8, -2.2, 6); r.rotation.z = 0.3 - i * 0.05; r.rotation.x = -0.2; }); }
const furnaceL = new THREE.PointLight('#ff7a2a', 0, 9, 1.6); furnaceL.position.set(2.2, 0.8, -1.9); D.add(furnaceL);
const JARC = ['#9fe3c8', '#ffd27a', '#b9a6ff', '#ff9aa8', '#9fd4ff'];
for (let i = 0; i < 13; i++) { const x = -1.0 + (i % 5) * 0.34 + rnd() * 0.06, z = -1.2 - Math.floor(i / 5) * 0.32, s = 0.7 + rnd() * 0.7; const m = mesh(D, new THREE.LatheGeometry([[0, 0], [0.11, 0], [0.13, 0.1], [0.1, 0.24], [0.045, 0.3], [0.05, 0.36]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 14), new THREE.MeshPhysicalMaterial({ color: pick(JARC), transparent: true, opacity: 0.55, roughness: 0.06, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 }), x, 0.02, z, false); m.renderOrder = 3; }
Wd.crate(D, -0.5, 0, -1.9, 0.6); Wd.barrel(D, 0.2, 0, -2.6, 0.95); Wd.basket(D, -4.3, 0, 0.4, 1);
const STUMP = [0.1, 1.5]; cyl(D, 0.3, 0.36, 0.55, WOOD.b, STUMP[0], 0.275, STUMP[1], 12); cyl(D, 0.29, 0.29, 0.02, WOOD.c, STUMP[0], 0.56, STUMP[1], 12);
// cây khô + dây phơi
{ const t = group(D, -4.8, 0, 1.6), tm = paint('#4a3a2e', { roughness: 1 }); const br = (p, len, r, d) => { cyl(p, r * 0.6, r, len, tm, 0, len / 2, 0, 6); if (d > 0) [-1, 1].forEach((s) => { const b = group(p, 0, len * (0.6 + rnd() * 0.35), 0); b.rotation.set((rnd() - 0.5) * 0.9, rnd() * 6, s * (0.5 + rnd() * 0.4)); br(b, len * 0.68, r * 0.6, d - 1); }); }; br(t, 2.4, 0.2, 3); K.cable(D, [-4.6, 2.2, 1.5], [-3.4, 2.3, -1.3], 0.3, 0.012, '#c9a66b'); [0.3, 0.55, 0.78].forEach((u, i) => { const m = plane(D, 0.5, 0.6, paint(['#e9c46a', '#f5f0e1', '#35a59a'][i], { side: THREE.DoubleSide, roughness: 1 }), -4.6 + 1.2 * u, 1.72, 1.5 - 2.8 * u); m.rotation.y = 1.15; D.userData['cloth' + i] = m; }); }
for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, r = 1.5 + rnd() * 4.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (rnd() < 0.93) { const g2 = mesh(D, new THREE.ConeGeometry(0.035, 0.25 + rnd() * 0.3, 3), paint(pick(['#2f5a2c', '#3a6a33', '#274d27']), { roughness: 1 }), x, 0.16, z); g2.rotation.z = (rnd() - 0.5) * 0.5; g2.castShadow = false; } else { const m = mesh(D, new THREE.IcosahedronGeometry(0.1 + rnd() * 0.22, 0), ROCKD, x, 0.06, z); m.scale.y = 0.6; } }
// giá treo bình
const FR = [1.9, 1.3];
// giá một cột đặt bên đối diện vòi (bên vòi để trống hẳn, không cột nào chạm hay che vòi)
cyl(D, 0.075, 0.1, 3.7, WOOD.dark, FR[0] - 1.3, 1.85, FR[1] - 0.3, 10); { const br = cyl(D, 0.04, 0.045, 1.05, WOOD.dark, FR[0] - 0.95, 2.95, FR[1] - 0.3, 8); br.rotation.z = -Math.PI / 4; } { const a = cyl(D, 0.05, 0.055, 1.85, WOOD.dark, FR[0] - 0.5, 3.3, FR[1] - 0.3, 8); a.rotation.z = Math.PI / 2; K.cable(D, [FR[0], 3.3, FR[1] - 0.3], [FR[0], 3.2, FR[1] - 0.3], 0, 0.012, '#c9a66b'); }
const bottleD = Wd.makeBottle(D, BS); const BD = new THREE.Vector3(FR[0], 3.24 - 0.975 * BS, FR[1] - 0.3); bottleD.g.position.copy(BD);
const lampD = Wd.lanternPost(D, -1.5, 0, 2.5, 2.3, -0.4); const lampDL = new THREE.PointLight('#ffb45a', 0, 12, 1.5); lampDL.position.copy(lampD.pos); D.add(lampDL);
const puddle = mesh(D, new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: '#16304f', roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.85 }), 0, 0.07, 0, false); puddle.rotation.x = -Math.PI / 2;
const RINGS = [0, 1, 2].map(() => { const r = mesh(D, new THREE.RingGeometry(0.9, 1, 28), new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, depthWrite: false }), 0, 0.085, 0, false); r.rotation.x = -Math.PI / 2; return r; });
// trăng, đèn làng xa, bờ mây giông, mắt bão
const moon = sph(D, 9, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.25), fog: false }), -60, 70, -200); moon.castShadow = false;
const farVillage = group(D, -70, SEA_D, -150); for (let i = 0; i < 34; i++) sph(farVillage, 0.55 + rnd() * 0.5, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.7), fog: false }), (rnd() - 0.5) * 60, 1 + rnd() * 5, (rnd() - 0.5) * 10).castShadow = false;
mesh(farVillage, new THREE.BoxGeometry(90, 6, 22), new THREE.MeshBasicMaterial({ color: '#0a0f24', fog: false }), 0, 1.5, -6, false);
const stormBank = plane(D, 520, 150, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 300, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 240; i++) { const x = rnd() * w, y = 80 + rnd() * 220, s = 26 + rnd() * 54, sh = rnd(); g.fillStyle = `rgba(${Math.round(10 + sh * 26)},${Math.round(13 + sh * 28)},${Math.round(26 + sh * 44)},.9)`; g.beginPath(); g.ellipse(x, y, s * 1.5, s, 0, 0, 7); g.fill(); } }), transparent: true, depthWrite: false, fog: false }), 150, 46, 260); stormBank.rotation.y = Math.PI + 0.5;
const eyeMat = new THREE.MeshBasicMaterial({ map: Wd.stormEye(), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
const eyeG = group(D, 0, 120, -95); eyeG.rotation.x = Math.PI / 2 - 0.62; const eye = mesh(eyeG, new THREE.PlaneGeometry(640, 640), eyeMat, 0, 0, 0, false); eye.renderOrder = -5;
const thoD = makeChar(D, THO, THOVAR), thoS = makeChar(D, merge(THO, { pose: { armL: 'hold', armR: 'hold' } }), { sleep: { pose: { armL: 'hold', armR: 'hold', tilt: 0.16 }, face: { eyes: 'closed', mouth: 'flat' } }, wake: { pose: { armL: 'hold', armR: 'chin' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, look: 22 } }, lonely: { pose: { armL: 'hold', armR: 'hold', tilt: 0.05 }, face: { eyes: 'lid', mouth: 'frown', lidSlant: -8, lookY: 8 } } }, 2.9, 0.57);

// =====================================================================
// BỐI CẢNH 3 — mặt cắt cái bình
// =====================================================================
const C = SETS.cut;
const cutBg = plane(C, 60, 60, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 1024, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h / 2, 720); r.addColorStop(0, '#2b6c8f'); r.addColorStop(0.55, '#123d5c'); r.addColorStop(1, '#061726'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,230,255,.1)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } g.strokeStyle = 'rgba(190,230,255,.2)'; for (let i = 0; i <= w; i += 160) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }), fog: false }), 0, 6, -7);
const cutCloud = plane(C, 26, 9, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 360, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const x = 60 + rnd() * (w - 120), y = 90 + rnd() * 190, s = 30 + rnd() * 50, sh = rnd(); g.fillStyle = `rgba(${Math.round(20 + sh * 40)},${Math.round(26 + sh * 44)},${Math.round(44 + sh * 60)},.96)`; g.beginPath(); g.ellipse(x, y, s * 1.5, s, 0, 0, 7); g.fill(); } g.strokeStyle = '#fff7b0'; g.lineWidth = 9; g.lineJoin = 'round'; [[330, 250], [660, 240]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 24, y + 50); g.lineTo(x + 8, y + 50); g.lineTo(x - 22, y + 104); g.stroke(); }); }), transparent: true, depthWrite: false }), 0, 12, -5.5);
cyl(C, 3.4, 3.4, 0.3, WOOD.plank, 0, -0.15, 0, 48); cyl(C, 3.5, 3.5, 0.1, WOOD.dark, 0, -0.33, 0, 48);
const CS = 6.2, bottleC = Wd.makeBottle(C, CS); bottleC.g.position.set(-0.7, 0, 0);
const arrowMesh = (p, color, len = 1) => { const g = group(p); const m = lit(color, 1.25); cyl(g, 0.07, 0.07, len, m, 0, len / 2 + 0.3, 0, 10).castShadow = false; const h = mesh(g, new THREE.ConeGeometry(0.2, 0.34, 14), m, 0, 0.14, 0, false); h.rotation.x = Math.PI; return g; };
const CTIP = new THREE.Vector3(-0.7 + 0.52 * CS, 0.62 * CS, 0);
const outArrows = [-0.34, 0, 0.34].map((dx) => { const a = arrowMesh(C, '#ffb21e', 1.15); a.position.set(CTIP.x + dx, CTIP.y + 0.28, 0); return a; });
const inArrows = [-0.75, 0, 0.75].map((dx) => { const a = arrowMesh(C, '#ffffff', 0.55); a.position.set(-0.7 + dx, 0.285 * CS, 0.2); return a; });
const lbl = (text, w, x, y, z, col = '#ffffff', bg = 'rgba(8,20,36,.88)') => { const m = plane(C, w, w * 0.2, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 205, (g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, W2 - 16, H2 - 16, 46); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.stroke(); g.fillStyle = col; g.font = '900 112px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W2 / 2, H2 / 2 + 6); }), transparent: true, depthWrite: false }), x, y, z); m.renderOrder = 9; return m; };
const lblAir = lbl('KHÔNG KHÍ', 2.0, -0.7, 0.385 * CS, 1.7), lblOut = lbl('ÁP SUẤT NGOÀI', 2.5, CTIP.x - 0.5, CTIP.y + 2.15, 0.3, '#ffcf5a'), lblUp = lbl('NƯỚC DÂNG', 1.9, 1.55, 5.05, 0.6, '#7fd0ff');

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const laughRow = (hop, expr = ['laugh', 'point', 'laugh', 'point', 'laugh']) => [[-2.75, 7.5], [-1.5, 7.2], [1.35, 7.25], [2.55, 7.6], [0.05, 7.0]].forEach(([x, z], i) => fs[i].show(x, z, expr[i], { hop: hop * (0.7 + (i % 3) * 0.25), hopF: 12 + i * 1.3 }));
const hang = (t, swing = 0) => { bottle.g.position.copy(BHANG); bottle.g.rotation.set(0, Math.PI, swing); hookRope.visible = true; };
const BOT_TIP = new THREE.Vector3(HOOK.x - 0.52 * BS, BHANG.y + 0.62 * BS, HOOK.z);   // miệng vòi khi treo
const TB = [HOOK.x, BHANG.y + 0.3 * BS, HOOK.z];                                    // tâm bình khi treo
const TD = [BD.x, BD.y + 0.3 * BS, BD.z], DTIP = new THREE.Vector3(BD.x + 0.52 * BS, BD.y + 0.62 * BS, BD.z);
puddle.position.set(DTIP.x + 0.03, 0.07, DTIP.z); RINGS.forEach((r) => r.position.set(DTIP.x + 0.03, 0.085, DTIP.z));
let LV = 0, LVD = 0, DRIP = false, FLASH = 0, SAIL = 0;   // trạng thái theo khung
const flashAt = (t, times) => times.reduce((a, t0) => { const d = t - t0; return Math.max(a, d >= 0 && d < 0.5 ? (d < 0.05 ? 1 : d < 0.11 ? 0.25 : d < 0.17 ? 0.9 : Math.exp(-(d - 0.17) * 9) * 0.8) : 0); }, 0);

const SHOTS = [
  // --- câu 0: đổ nước, treo bình, cảnh báo ---
  { t: 0, set: 'ben', mood: 'day', fov: [62, 50], kf: [[[-0.2, 1.7, 10.6], [-0.85, 2.25, 8.3]], [[0.25, 2.15, 9.9], [-0.9, 2.3, 8.3]]],
    on(lt) { const k = ramp(lt, 0.1, Wt(0, 9) - 0.25); bottle.g.position.set(BARREL[0], DK + 0.86, BARREL[1]); bottle.g.rotation.set(0, Math.PI * 0.55, 0); hookRope.visible = false; bottle.water.scale.y = lerp(0.12, 1, k); LV = lerp(-1.1, 0, k);
      bottle.g.updateMatrixWorld(true); const tp = tipOf(bottle); stream.visible = k < 1; stream.position.set(tp.x, tp.y + 0.62, tp.z); stream.scale.y = 1.2; const jug = B.userData.jug; jug.visible = true; jug.position.set(tp.x + 0.08, tp.y + 1.2, tp.z + 0.05); jug.rotation.set(0, 0.6, 1.95 - 0.25 * Math.sin(lt * 3));
      tho.show(-1.8, 7.1, 'peek', { face: BARREL, bow: 0.46 * (1 - smooth(ramp(lt, Wt(0, 9) - 0.8, Wt(0, 9) - 0.15))) + 0.03 * Math.sin(lt * 3) }); } },
  { t: Wt(0, 9), set: 'ben', mood: 'day', fov: [78, 64], kf: [[[0.2, DK + 0.22, 6.4], [1.2, 3.0, 9.6]], [[-0.5, DK + 1.2, 6.9], [1.1, 3.3, 9.6]]],
    on(lt) { hang(0, 0.32 * Math.exp(-lt * 1.6) * Math.cos(lt * 7)); tho.show(0.8, 9.9, 'hang', { from: 'peek', k: lt / 0.3, face: [HOOK.x, HOOK.z] }); } },
  { t: Wt(0, 13), set: 'ben', mood: 'day', fov: [70, 58], kf: [[[-2.6, DK + 0.35, 11.6], [-1.3, 3.2, 8.4]], [[-1.2, DK + 0.6, 12.2], [-0.7, 3.25, 8.4]]],
    focus: [-0.3, 9.25], on(lt) { hang(0, 0.04 * Math.sin(lt * 3)); chu.show(-2.2, 8.5, 'idle'); const [e, o] = sw(lt, 0.15, 'idle', 'tell', 0.3); tho.show(-0.3, 9.25, e, { ...o, face: [-2.2, 8.5], faceFrom: [HOOK.x, HOOK.z], fk: (lt - 0.05) / 0.5 }); laughRow(0, ['idle', 'idle', 'smug', 'idle', 'idle']); } },
  { t: Wt(0, 18), set: 'ben', mood: 'day', fov: [36, 28], kf: [[[-1.0, BOT_TIP.y - 0.5, 11.6], [BOT_TIP.x + 0.25, BOT_TIP.y - 0.28, BOT_TIP.z]], [[-0.55, BOT_TIP.y - 0.2, 11.2], [BOT_TIP.x + 0.1, BOT_TIP.y - 0.1, BOT_TIP.z]]],
    on(lt) { hang(0, 0.03 * Math.sin(lt * 3)); tho.show(2.45, 8.1, 'peek', { face: [BOT_TIP.x, BOT_TIP.z] }); }, whip: 1 },
  { t: Wt(0, 24), set: 'ben', mood: 'day', fov: [74, 66], ease: 'out', kf: [[[1.2, 2.6, 15.5], [0.3, 3.0, 9]], [[4.5, 6.5, 25], [0, 1.6, 8]], [[8, 13, 36], [-1, 0, 6]]],
    on(lt) { hang(0, 0.03 * Math.sin(lt * 3)); chu.show(-2.2, 8.5, 'idle', { face: [-0.3, 9.25] }); tho.show(-0.3, 9.25, 'tell', { face: [-2.2, 8.5] }); } },
  // --- câu 1: cả bến cười ---
  { t: Wt(1), set: 'ben', mood: 'day', fov: [82, 76], shake: 0.012, kf: [[[-2.3, DK + 0.25, 10.7], [-1.6, 2.9, 7.4]], [[1.9, DK + 0.4, 10.5], [0.9, 3.0, 7.4]]],
    on(lt) { hang(0, 0.03 * Math.sin(lt * 3)); bottle.g.visible = false; laughRow(0.16); chu.show(0.2, 8.6, 'laugh', { hop: 0.12, hopF: 11 }); { const k = smooth((lt - 0.25) / 1.3); tho.show(3.1, 9.0, 'hurt', { turn: lerp(-0.7, 1.35, k), hturn: lerp(-0.9, 1.15, smooth((lt - 0.45) / 1.3)), nod: 0.32 * k, bow: 0.14 * k }); } }, focus: [3.1, 9.0] },
  // --- câu 2: cái bình ---
  { t: Wt(2), set: 'ben', mood: 'day', fov: [30, 26], kf: [[[TB[0] - 1.3, TB[1] + 1.25, TB[2] + 1.9], [TB[0], BHANG.y + 0.57 * BS, TB[2]]], [[TB[0] + 0.9, TB[1] + 1.05, TB[2] + 2.0], [TB[0], BHANG.y + 0.6 * BS, TB[2]]]],
    on(lt) { hang(0, 0.02 * Math.sin(lt * 3)); } },
  { t: Wt(2, 7), set: 'ben', mood: 'day', fov: [40, 30], kf: [[[TB[0] + 0.5, TB[1] - 0.5, TB[2] + 2.6], [TB[0] - 0.3, TB[1] + 0.1, TB[2]]], [[TB[0] - 1.1, TB[1] + 0.35, TB[2] + 2.3], [BOT_TIP.x + 0.15, BOT_TIP.y - 0.3, TB[2]]]],
    on(lt) { hang(0, 0.02 * Math.sin(lt * 3)); tho.show(2.3, 7.7, 'peek', { face: [BOT_TIP.x, BOT_TIP.z], bow: 0.2 * smooth(lt / 0.7) }); } },
  // --- câu 3: ông chủ và đội thuyền ---
  { t: Wt(3), set: 'ben', mood: 'day', fov: [64, 58], ease: 'lin', kf: [[[-21, 5.2, 25], [-7, 2.4, 11]], [[-13, 3.4, 20.5], [-3, 2.6, 6]]], on() { hang(0, 0); chu.show(-2.2, 8.5, 'smirk', { face: [-0.3, 9.25] }); tho.show(-0.3, 9.25, 'idle', { face: [-2.2, 8.5] }); } },
  { t: Wt(3, 9), set: 'ben', mood: 'day', fov: [76, 66], roll: [-0.06, -0.1], kf: [[[-0.9, DK + 0.3, 11.5], [-0.55, 3.25, 9.3]], [[-0.4, DK + 0.5, 11.1], [-0.3, 3.3, 9.3]]],
    on(lt) { const k = lt - 0.85; hang(0, k > 0 ? -0.5 * Math.exp(-k * 2.2) * Math.cos(k * 8) : 0); const [e, o] = sw(lt, 0.5, 'smirk', 'flick', 0.32); chu.show(-0.95, 9.3, e, { ...o, face: [HOOK.x, HOOK.z] }); } },
  // --- câu 4-6: báo động giả ---
  { t: Wt(4) - 0.2, set: 'ben', mood: 'drizzle', fov: [34, 26], kf: [[[-1.05, BOT_TIP.y - 0.75, 11.7], [BOT_TIP.x + 0.2, BOT_TIP.y - 0.5, BOT_TIP.z]], [[-0.7, BOT_TIP.y - 0.45, 11.3], [BOT_TIP.x + 0.12, BOT_TIP.y - 0.3, BOT_TIP.z]]],
    on(lt) { hang(0, 0.05 * Math.sin(lt * 4)); LV = 0.42 * smooth(ramp(lt, 0.5, 1.7)); const [e, o] = sw(lt, 0.95, 'peek', 'wide', 0.3); tho.show(2.45, 8.1, e, { ...o, face: [BOT_TIP.x, BOT_TIP.z], bow: 0.26 * (1 - smooth((lt - 0.95) / 0.3)) }); } },
  { t: Wt(5), set: 'ben', mood: 'drizzle', fov: [80, 72], kf: [[[0.9, DK + 0.2, 6.9], [-0.3, 3.6, 3.6]], [[0.3, DK + 0.35, 7.3], [-0.4, 4.4, 3.4]]],
    on(lt) { hang(0, 0.05); LV = 0.42; const [e, o] = sw(lt, 0.2, 'idle', 'rain', 0.4); fs[0].show(-0.5, 4.2, e, { ...o, nod: -0.3 * smooth((lt - 0.2) / 0.5) }); fs[3].show(1.1, 3.2, 'idle', { face: [-0.5, 4.2] }); chu.show(-1.3, 2.4, 'smirk', { face: [-0.5, 4.2] }); } },
  { t: Wt(6), set: 'ben', mood: 'drizzle', fov: [72, 64], roll: [0.12, 0.16], shake: 0.02, kf: [[[1.6, DK + 0.3, 10.2], [0.3, 3.0, 7.6]], [[-0.6, DK + 0.4, 9.7], [-0.3, 3.05, 7.6]]],
    on(lt) { hang(0, 0.05); LV = 0.42; bottle.g.visible = false; laughRow(0.24); chu.show(0.2, 8.4, 'laugh', { hop: 0.2, hopF: 12 }); }, focus: [3.2, 9.4] },
  // --- câu 7: bị đuổi ---
  { t: Wt(7), set: 'ben', mood: 'drizzle', fov: [58, 50], kf: [[[2.3, TB[1] + 0.1, 11.5], [-0.7, 3.25, 8.2]], [[1.9, TB[1] + 0.2, 11.2], [-0.9, 3.3, 8.2]]],
    on(lt) { hang(0, 0.04 * Math.sin(lt * 3)); LV = 0.3; const [e, o] = sw(lt, 0.45, 'grin', 'point', 0.3); chu.show(-1.5, 8.2, e, { ...o, hop: lt > 0.45 ? 0 : 0.1 }); fs[1].show(-3.0, 7.0, 'laugh', { hop: 0.12 }); fs[4].show(0.4, 6.9, 'point', { hop: 0.1 }); }, focus: [HOOK.x, HOOK.z] },
  { t: Wt(7, 11), set: 'ben', mood: 'drizzle', fov: [56, 50], ease: 'lin', kf: [[[1.8, 6.2, 13.6], [0, 1.6, 2]], [[2.8, 9.4, 15.2], [0, 1.2, -1]]],
    on(lt) { const z = lerp(4.6, -3.6, ramp(lt, 0, 2.6)); const lk = smooth(ramp(lt, 1.0, 1.45)) * (1 - smooth(ramp(lt, 2.1, 2.6))); tho.show(0.1, z, 'sad', { hop: 0.05, hopF: 9, walk: lt * 9, turn: Math.PI + 0.12 * Math.sin(lt * 4.5) - 0.5 * lk, hturn: Math.PI - 1.75 * lk, nod: 0.25 * (1 - lk), bow: 0.1 }); bottle.g.position.set(0.5, DK + 0.75 + Math.abs(Math.sin(lt * 9)) * 0.07, z - 0.2); bottle.g.rotation.set(0, Math.PI * 0.5, 0.1); hookRope.visible = false; LV = 0.3;
      chu.show(-1.2, 8.9, 'point', { turn: 0.2, hturn: 0.3 }); laughRow(0.14); }, focus: [1.5, 12.5] },
  // --- câu 8: mỏm đá ---
  { t: Wt(8) - 0.3, set: 'da', mood: 'dusk', fov: [46, 40], ease: 'lin', kf: [[[34, -4, 44], [0, 2, 0]], [[25, -1.5, 33], [0, 2.4, 0]]], on(lt) { thoD.show(0.4, 2.2, 'sad'); LVD = 0; } },
  { t: Wt(8, 8) - 0.1, set: 'da', mood: 'dusk', fov: [52, 46], kf: [[[5.4, 6.4, 8.4], [0.8, 1.2, 1.2]], [[4.4, 5.0, 7.4], [0.8, 1.3, 1.2]]], on(lt) { thoS.show(STUMP[0], STUMP[1], 'lonely', { face: [BD.x, BD.z], nod: 0.2, bow: 0.12 }); LVD = 0; } },
  // --- câu 9-11: đêm bão ---
  { t: Wt(9) - 0.5, set: 'da', mood: 'night', fov: [44, 36], kf: [[[TD[0] - 1.9, 1.3, TD[2] + 6.4], [TD[0] - 1.0, 1.9, TD[2]]], [[TD[0] - 1.2, 1.6, TD[2] + 5.2], [TD[0] - 0.7, 2.1, TD[2]]]],
    on(lt, t) { thoS.show(STUMP[0], STUMP[1], 'sleep', { nod: 0.3 + 0.05 * Math.sin(lt * 1.8), bow: 0.16 + 0.03 * Math.sin(lt * 1.8) }); LVD = 0.55 * smooth(ramp(t, Wt(9, 3), Wt(10))); FLASH = flashAt(t, [Wt(9) - 0.3]) * 0.35; } },
  { t: Wt(10), set: 'da', mood: 'night', fov: [34, 27], kf: [[[DTIP.x - 0.9, DTIP.y - 0.55, DTIP.z + 3.1], [DTIP.x - 0.1, DTIP.y - 0.4, DTIP.z]], [[DTIP.x - 0.6, DTIP.y - 0.4, DTIP.z + 2.7], [DTIP.x, DTIP.y - 0.28, DTIP.z]]],
    on(lt, t) { thoD.show(DTIP.x + 0.35, DTIP.z - 1.3, 'wide', { from: 'peek', k: lt / 0.25, face: [DTIP.x, DTIP.z], bow: 0.24 }); LVD = lerp(0.55, 0.93, smooth(ramp(lt, 0, 0.7))); } },
  { t: Wt(11) - 0.15, set: 'da', mood: 'night', fov: [38, 60], kf: [[[DTIP.x + 0.5, DTIP.y + 0.1, DTIP.z + 1.6], [DTIP.x, DTIP.y - 0.05, DTIP.z]], [[DTIP.x + 0.9, 1.4, DTIP.z + 2.3], [DTIP.x, 1.5, DTIP.z]], [[DTIP.x + 1.1, 0.16, DTIP.z + 2.6], [DTIP.x - 0.2, 0.9, DTIP.z]]],
    on(lt, t) { LVD = lerp(0.93, 1.08, ramp(lt, 0, 0.35)); DRIP = lt > 0.35; thoD.show(-0.6, -0.4, 'wide', { face: [DTIP.x, DTIP.z] }); FLASH = flashAt(t, [this.t + 1.3]) * 0.5; }, whip: -1 },
  // --- câu 12-15: chạy đi báo, bị cười, thuyền ra khơi ---
  { t: Wt(12) - 0.3, set: 'ben', mood: 'night', fov: [80, 74], shake: 0.03, ease: 'lin', kf: [[[0.5, DK + 0.5, -2.4], [0, 3.1, -6]], [[-0.4, DK + 0.6, 5.2], [0, 3.1, 1.6]]],
    on(lt) { const z = lerp(-6.3, 1.5, ramp(lt, 0, 1.45)); tho.show(0, z, 'run', { hop: 0.16, hopF: 17, lean: 0.05 * Math.sin(lt * 17), walk: lt * 17, turn: 0.18 * Math.sin(lt * 8.5), bow: 0.24 }); hang(0, 0.08 * Math.sin(lt * 5)); LV = 0.3; } },
  { t: Wt(12, 4), set: 'ben', mood: 'night', fov: [66, 58], roll: [0.05, 0.02], kf: [[[2.9, DK + 0.5, 4.6], [0.2, 3.1, 7.6]], [[1.9, DK + 0.7, 4.2], [-0.2, 3.15, 7.8]]],
    on(lt) { tho.show(0.9, 6.1, 'shout', { from: 'run', k: lt / 0.3, hop: 0.08, hopF: 15, face: [-0.5, 9.3] }); hang(0, 0.08 * Math.sin(lt * 5)); LV = 0.3; fs[0].show(-1.9, 8.6, 'idle'); fs[1].show(-0.5, 9.3, 'smug'); fs[2].show(-3.0, 9.9, 'idle'); chu.show(1.3, 9.6, 'smirk'); }, focus: [0.9, 6.1] },
  { t: Wt(13), set: 'ben', mood: 'night', fov: [74, 64], roll: [-0.08, -0.12], kf: [[[-1.6, DK + 0.25, 10.9], [-1.75, 3.2, 8.6]], [[-1.2, DK + 0.4, 10.5], [-1.7, 3.3, 8.6]]],
    on(lt) { fs[0].show(-1.9, 8.6, 'point', { from: 'idle', k: lt / 0.28, hop: 0.14 }); fs[2].show(-3.1, 7.3, 'laugh', { hop: 0.12 }); fs[3].show(-0.4, 7.2, 'laugh', { hop: 0.1 }); hang(0, 0.08); }, focus: [1.2, 11.5] },
  { t: Wt(14), set: 'ben', mood: 'night', fov: [58, 44], roll: [0.06, 0.1], kf: [[[1.9, 3.0, 12.6], [1.3, 3.5, 9.6]], [[1.6, 3.2, 12.0], [1.3, 3.55, 9.6]]],
    on(lt) { { const [e, o] = sw(lt, 0.38, 'smirk', 'laugh', 0.26); chu.show(1.3, 9.6, e, { ...o, hop: lt > 0.5 ? 0.16 : 0, turn: lerp(-1.35, 0.1, smooth(lt / 0.7)) }); } fs[1].show(-0.3, 8.0, 'laugh', { hop: 0.14 }); fs[4].show(3.0, 8.2, 'point', { hop: 0.12 }); bottle.g.visible = false; } },
  { t: Wt(15), set: 'ben', mood: 'night', fov: [80, 74], shake: 0.02, kf: [[[-2.2, DK + 0.3, 10.8], [-1.2, 2.9, 7.4]], [[0.6, DK + 0.4, 10.6], [0.4, 3.0, 7.4]]],
    on(lt) { bottle.g.visible = false; laughRow(0.24); chu.show(0.2, 8.6, 'laugh', { hop: 0.2 }); hang(0, 0.08); }, focus: [3.0, 12] },
  { t: Wt(15, 2), set: 'ben', mood: 'storm', fov: [60, 68], ease: 'out', kf: [[[0.6, 3.5, 5.5], [0, 3.1, 14]], [[0.4, 4.6, 5.1], [0, 2.6, 30]], [[0.1, 6.0, 4.8], [0, 2.6, 46]]],
    on(lt, t) { SAIL = lt; tho.show(0, 8.3, 'hurt', { turn: Math.PI + 0.3 * Math.sin(lt * 0.8), hturn: Math.PI + 0.75 * Math.sin(lt * 0.8), bow: 0.1 * smooth(lt / 3) }); hang(0, 0.14 * Math.sin(lt * 4)); LV = 1.08; DRIP = true; FLASH = flashAt(t, [this.t + 1.45, this.t + 2.7, this.t + 3.25]); } },
  // --- câu 16: sáng hôm sau ---
  { t: Wt(16) - 0.5, set: 'ben', mood: 'dawn', fov: [70, 62], ease: 'lin', kf: [[[-2.6, 2.3, 27], [-1.4, 0.0, 17]], [[-1.9, 1.5, 17.0], [-1.0, 0.6, 10]]], on(lt) { hang(0, 0.02); LV = 0.1; tho.show(0.2, 9.9, 'hurt', { face: [-1.0, 13], nod: 0.3, bow: 0.16 }); } },
  { t: Wt(16, 6), set: 'ben', mood: 'dawn', fov: [50, 44], kf: [[[-2.4, 0.8, 15.4], [-1.0, 0.3, 12.7]], [[-2.2, 1.6, 15.4], [-0.3, 2.6, 10.2]], [[-1.8, 2.6, 15.0], [0.1, 3.3, 9.9]]], on(lt) { hang(0, 0.02); LV = 0.1; { const k = smooth(lt / 2.2); tho.show(0.2, 9.9, 'hurt', { turn: lerp(-1.0, 0.15, k), hturn: lerp(-1.25, 0.2, k), nod: 0.32 * (1 - k), bow: 0.18 * (1 - k) }); } }, whip: 1 },
  // --- câu 17-19: nguyên lý ---
  { t: Wt(17) - 0.35, set: 'cut', mood: 'cut', fov: [44, 34], kf: [[[2.6, 3.2, 12.5], [0.4, 2.4, 0]], [[0.6, 2.9, 9.4], [-0.5, 2.3, 0]]], on(lt, t) { C.userData.a = [ramp(t, Wt(17, 4), Wt(17, 4) + 0.25), 0, 0]; } },
  { t: Wt(18), set: 'cut', mood: 'cut', fov: [46, 42], kf: [[[2.2, 3.4, 10.5], [1.6, 4.0, 0]], [[2.9, 3.9, 9.6], [2.0, 4.4, 0]]], on(lt, t) { C.userData.a = [1, ramp(lt, 0, 0.25), 0]; C.userData.p = smooth(ramp(t, Wt(18, 4), Wt(18, 11))); } },
  { t: Wt(19), set: 'cut', mood: 'cut', fov: [48, 40], kf: [[[1.4, 1.9, 10.0], [0.3, 1.9, 0]], [[2.3, 3.0, 9.0], [1.6, 3.2, 0]]], on(lt, t) { C.userData.a = [1, 1, ramp(lt, 0, 0.2)]; C.userData.p = 1; C.userData.up = smooth(ramp(t, Wt(19, 3), Wt(19, 8) + 0.2)); }, whip: -1 },
  // --- câu 20-21: kết ---
  { t: Wt(20) - 0.25, set: 'ben', mood: 'drizzle', fov: [46, 40], kf: [[[-0.6, BOT_TIP.y - 0.25, 7.9], [BOT_TIP.x + 0.3, BOT_TIP.y - 0.35, 9.7]], [[-1.0, BOT_TIP.y - 0.1, 8.1], [BOT_TIP.x + 0.2, BOT_TIP.y - 0.3, 9.7]]],
    on(lt) { hang(0, 0.03 * Math.sin(lt * 3)); LV = 0.34; farRain.visible = true; B.userData.clear = true; }, whip: 1 },
  { t: Wt(21) - 0.25, set: 'da', mood: 'storm', fov: [52, 84], ease: 'io', kf: [[[DTIP.x + 0.7, DTIP.y - 0.2, DTIP.z + 2.0], [DTIP.x - 0.1, DTIP.y - 0.1, DTIP.z]], [[DTIP.x + 0.2, 1.0, DTIP.z + 4.4], [0.4, 5.5, 0]], [[1.6, 0.35, 11.5], [0.5, 9.5, -2]]],
    on(lt, t) { LVD = 1.08; DRIP = true; thoD.show(-0.4, 0.6, 'up', { from: 'wide', k: (lt - 0.7) / 0.4, turn: lerp(1.3, 0, smooth((lt - 0.4) / 0.9)), nod: -0.4 * smooth((lt - 0.7) / 0.6) }); const e = TL.sents[21].end; FLASH = flashAt(t, [Wt(21, 5), Wt(21, 11), e + 0.25, e + 0.75, e + 1.25]); D.userData.eye = smooth(ramp(t, Wt(21, 3) - 0.2, Wt(21, 6))); } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);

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
  LV = 0; LVD = 0; DRIP = false; FLASH = 0; SAIL = 0; bottle.g.visible = true; bottle.water.scale.y = 1; stream.visible = false; B.userData.jug.visible = false; farRain.visible = false; B.userData.clear = false;
  C.userData.a = [0, 0, 0]; C.userData.p = 0; C.userData.up = 0; D.userData.eye = 0;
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
  if (M.sea) { const U = sea.material.uniforms; U.waterColor.value.set(M.sea); U.sunDirection.value.copy(sdir); U.sunColor.value.set(M.sun[0]).multiplyScalar(Math.min(1, M.sun[1] / 3)); U.distortionScale.value = M.dist; U.time.value = t * (0.5 + M.wave * 0.25); sea.position.y = sh.set === 'da' ? SEA_D : 0; }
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
    else { let a = foc ? ang(foc) : 0; a = Math.max(-1.1, Math.min(1.1, a)); if (o.faceFrom) a = lerp(Math.max(-1.1, Math.min(1.1, ang(o.faceFrom))), a, smooth(o.fk)); else a *= 0.5 + 0.5 * smooth(lt / 0.55); hturn = o.hturn ?? a; turn = a * 0.72; }
    hturn += Math.sin(t * 0.9 + c.phase) * 0.06; turn += Math.sin(t * 0.7 + c.phase) * 0.03;
    const lb = c.hop && /laugh|point|grin/.test(c.expr) ? 0.09 + 0.09 * Math.sin(t * c.hopF * 0.5 + c.phase) : 0;      // cười gập người
    const ext = { turn, hturn, pose: { bow: (spec.pose.bow || 0) + (o.bow || 0) + lb, nod: (spec.pose.nod || 0) + (o.nod || 0), tilt: (spec.pose.tilt || 0) + (c.hop ? Math.sin(t * c.hopF * 0.5 + c.phase) * 0.045 : Math.sin(t * 1.3 + c.phase) * 0.012), headY: (spec.pose.headY || 0) + Math.sin(t * 2.1 + c.phase) * 2.5 } };
    if (o.walk !== undefined) ext.pose.legs = lerpPts(LEGSET.walk, LEGSET.walk2, 0.5 + 0.5 * Math.sin(o.walk));
    spec = merge(spec, ext);
    c.ctx.clearRect(0, 0, CW, CH); c.ctx.save(); drawChar(c.ctx, spec); c.ctx.restore(); c.tex.needsUpdate = true;
    c.m.material.color.copy(tint);
    const dp = t - c.pop, pop = dp >= 0 && dp < 0.5 ? 0.09 * Math.exp(-9 * dp) * Math.cos(26 * dp) : 0;
    const hp = c.hop ? Math.abs(Math.sin(t * c.hopF + c.phase)) : 0;
    const sy = 1 + Math.sin(t * 4.2 + c.phase) * 0.008 + pop + 0.03 * Math.exp(-10 * lt) * Math.cos(22 * lt) - (c.hop ? (1 - hp) * c.hop * 0.25 : 0);
    c.m.scale.set(1 - (sy - 1) * 0.6, sy, 1);
    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);
    c.m.lookAt(camera.position.x, c.m.position.y, camera.position.z); if (c.lean) c.m.rotateZ(c.lean);
  });
  // --- bến cá ---
  if (sh.set === 'ben') {
    const dawn = sh.mood === 'dawn', night = M.lamp > 0;
    bottle.glass.envMapIntensity = night ? 0.4 : 2.2; bottle.setLevel(LV); bottle.drip(t, DRIP, 0.9);
    FLEET.forEach((b, i) => {
      b.g.visible = !dawn; const out = SAIL > 0 ? smooth(ramp(SAIL, 0.1 + (i % 5) * 0.12, 4.6)) : 0;
      const x = lerp(b.x, b.x * 0.75 + (i % 2 ? 3 : -3), out), z = b.z + out * (34 + i * 3.3), a = M.wave;
      b.g.position.set(x, wave(x, z, t, a) * 0.8 + 0.18, z); b.g.rotation.set(Math.sin(t * 1.1 + b.ph) * 0.035 * a, lerp(b.ry, -Math.PI / 2, out), Math.sin(t * 0.9 + b.ph * 2) * 0.04 * a);
      b.lantern.material.color.setRGB(...(night ? [3.2, 2.0, 0.7] : [0.42, 0.34, 0.2]));
      if (b.sailM) b.sailM.rotation.y = 0.12 + Math.sin(t * 1.4 + b.ph) * 0.05 * a;
    });
    LAMPS.forEach((l) => l.lm.color.setRGB(...(night ? [3.4, 2.1, 0.8] : [0.5, 0.42, 0.25]))); lampLights.forEach((p, i) => { p.intensity = night ? 26 * (0.92 + 0.08 * Math.sin(t * 11 + i * 2)) : 0; });
    HUTS.forEach((h, i) => h.win.color.setRGB(...(night && i % 3 !== 1 ? [2.6, 1.7, 0.6] : dawn ? [0.3, 0.3, 0.34] : [0.2, 0.25, 0.31])));
    farRain.position.set(camera.position.x + 120, 26, camera.position.z + 165); farRain.lookAt(camera.position.x, 26, camera.position.z);
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * (1.3 + M.wave * 0.6) + i + j) * 0.05 * M.wave; }));
    GULLS.forEach((g2) => { const a = t * g2.v + g2.ph; g2.m.visible = sh.mood === 'day' || sh.mood === 'drizzle'; g2.m.position.set(Math.cos(a) * g2.r, g2.h + Math.sin(t * 2 + g2.ph) * 0.4, g2.cz + Math.sin(a) * g2.r); g2.m.quaternion.copy(camera.quaternion); g2.m.scale.y = 0.6 + 0.4 * Math.sin(t * 9 + g2.ph); });
    DEBRIS.visible = dawn; if (dawn) DEB.forEach((d) => { const x = d.x + Math.sin(t * 0.4 + d.ph) * 0.3, z = d.z - t * 0.0; d.m.position.set(x, wave(x, z, t, M.wave) + (d.hat ? 0.2 : d.hull ? 0.3 : 0.13), z); d.m.rotation.set(d.hull ? Math.PI * 0.93 : d.lay ? Math.PI / 2 : Math.sin(t * 1.2 + d.ph) * 0.08, d.ry + t * 0.05, Math.sin(t + d.ph) * 0.08); });
  }
  // --- mỏm đá ---
  if (sh.set === 'da') {
    const night = sh.mood !== 'dusk', storm = sh.mood === 'storm';
    bottleD.glass.envMapIntensity = night ? 0.3 : 1.6; bottleD.setLevel(LVD); bottleD.drip(t, DRIP, (DTIP.y - 0.1) / BS);
    lampD.lm.color.setRGB(3.4, 2.1, 0.8); lampDL.intensity = (night ? 9 : 7) * (0.92 + 0.08 * Math.sin(t * 11)); furnaceL.intensity = 5 * (0.85 + 0.15 * Math.sin(t * 7));
    hutD.win.color.setRGB(2.4, 1.5, 0.5);
    moon.visible = sh.mood === 'night'; farVillage.visible = night; stormBank.visible = night; stormBank.material.color.setScalar(1 + fl * 6);
    const pk = DRIP ? smooth(ramp(lt, 0.4, 1.8)) : (storm ? 1 : 0); puddle.visible = pk > 0; puddle.scale.setScalar(0.05 + pk * 0.5);
    RINGS.forEach((r, i) => { const a = (t * 1.5 + i / 3) % 1; r.visible = DRIP; r.scale.setScalar(0.06 + a * 0.5); r.material.opacity = (1 - a) * 0.7; });
    const ek = D.userData.eye; eye.visible = storm; eyeMat.opacity = ek; eye.rotation.z = t * 0.12; eyeMat.color.setScalar(1.7 + fl * 3.2);
    [0, 1, 2].forEach((i) => { D.userData['cloth' + i].rotation.x = Math.sin(t * (storm ? 9 : 2.5) + i) * (storm ? 0.5 : 0.12); });
  }
  // --- mặt cắt ---
  if (sh.set === 'cut') {
    const [a0, a1, a2] = C.userData.a, p = C.userData.p, up = C.userData.up;
    bottleC.setLevel(up * 0.92); bottleC.water.scale.y = 1 - up * 0.07; bottleC.air.material.opacity = a0 * (0.2 + 0.08 * Math.sin(t * 5)); bottleC.drip(t, false);
    lblAir.visible = a0 > 0; lblAir.scale.setScalar(Math.max(0.001, easeBack(a0))); lblAir.quaternion.copy(camera.quaternion);
    outArrows.forEach((a, i) => { a.visible = a1 > 0; const s = lerp(1, 0.4, p); a.scale.set(lerp(1, 0.55, p) * easeBack(a1), s * easeBack(a1), 1); a.position.y = CTIP.y + 0.28 + lerp(0, 0.5, p) + Math.sin(t * 5 + i) * 0.07 * (1 - p * 0.6); });
    lblOut.visible = a1 > 0; lblOut.scale.setScalar(Math.max(0.001, easeBack(a1))); lblOut.material.color.setScalar(lerp(1, 0.55, p)); lblOut.quaternion.copy(camera.quaternion);
    cutCloud.position.set(lerp(-26, -1.5, p), 11.2, -5.5); cutBg.material.color.setScalar(lerp(1, 0.5, p));
    inArrows.forEach((a, i) => { a.visible = a2 > 0; a.scale.setScalar(Math.max(0.001, easeBack(a2))); a.position.y = (0.285 - up * 0.02) * CS + Math.abs(Math.sin(t * 6 + i)) * 0.16; });
    lblUp.visible = up > 0.25; lblUp.scale.setScalar(Math.max(0.001, easeBack((up - 0.25) * 4))); lblUp.quaternion.copy(camera.quaternion);
  }
  // --- mưa, chớp ---
  const rn = Math.min(RAIN_N, M.rain); rain.visible = rn > 0;
  if (rn > 0) { const storm = sh.mood === 'storm', sp = storm ? 34 : 16, sl = storm ? 0.45 : 0.1, len = storm ? 1.1 : 0.5; for (let i = 0; i < rn; i++) { const x = camera.position.x + rainBase[i * 4], z = camera.position.z + rainBase[i * 4 + 2], y = camera.position.y - 8 + ((rainBase[i * 4 + 1] - t * sp * rainBase[i * 4 + 3]) % 26 + 26) % 26; rainP.setXYZ(i * 2, x, y, z); rainP.setXYZ(i * 2 + 1, x + sl * len, y + len, z); } rainP.needsUpdate = true; rainGeo.setDrawRange(0, rn * 2); rainMat.opacity = storm ? 0.5 : 0.55; }
  bolts.forEach((b, i) => { b.visible = fl > 0.55 && (Math.floor(t * 3.1) % 3 === i); if (b.visible) { const dir = sh.set === 'ben' ? [(-70 + i * 60), 62, 300] : [(-90 + i * 90) + 40, 70, -260 + i * 60]; b.position.set(...dir); b.lookAt(camera.position.x, b.position.y, camera.position.z); } });
  bloom.strength = sh.set === 'cut' ? 0.22 : M.lamp ? 0.5 : 0.24; grade.uniforms.vig.value = sh.set === 'cut' ? 0.2 : 0.34;
  caption(t);
  composer.render();
};

window.CUTS = CUTS; window.DURATION = DURATION;
window.renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
window.__ready = true;
