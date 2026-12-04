// Bộ dựng đạo cụ làng chài cho tập "Cái bình biết trước bão": bình báo bão, thuyền, nhà sàn, dừa, đồ bến cá, bầu trời.
import * as THREE from 'three';
import * as K from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const { rnd, pick, canvasTex, paint, metal, lit, mesh, box, rbox, cyl, sph, torus, plane, group, INK } = K;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- chất liệu gỗ, tranh, cát ----------
export const woodTex = (base = '#8a5a34', o = {}) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,225,180' : '40,20,5'},${0.04 + rnd() * 0.09})`; g.fillRect(0, rnd() * h, w, 1 + rnd() * 3); }
  for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(40,20,5,.3)'; g.lineWidth = 2; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 14, 3 + rnd() * 4, 0, 0, 7); g.stroke(); }
  if (o.planks) { g.fillStyle = 'rgba(30,15,5,.55)'; for (let i = 0; i < o.planks; i++) g.fillRect(0, i * h / o.planks, w, 4); }
}, o);
// ---------- vat lieu that (Poly Haven, CC0): mau + phap tuyen + do nham ----------
const TLd = new THREE.TextureLoader();
export function pbr(name, rep = [1, 1], o = {}) {
  const t = (s, srgb) => { const x = TLd.load(`./assets/ph/tex/${name}_${s}.jpg`); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rep[0], rep[1]); x.anisotropy = 16; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return new THREE.MeshStandardMaterial({ map: t('diff', true), normalMap: t('nor'), roughnessMap: t('rough'), roughness: 1, ...o });
}
export const WOOD = { a: pbr('weathered_brown_planks'), b: pbr('brown_planks_09'), c: pbr('weathered_planks', [1, 1], { color: '#f0d9b8' }), dark: pbr('brown_planks_09', [1, 2], { color: '#6f5646' }), plank: pbr('weathered_planks', [2, 2]), grey: pbr('weathered_planks', [1, 1], { color: '#b9b2a6' }) };
const thatch = pbr('thatch_roof_angled', [3, 2]);
export const thatchTex = thatch.map;
// ---------- mo hinh that (glTF) ----------
export const MODELS = {};
export async function loadModels(names) {
  const L = new GLTFLoader();
  await Promise.all(names.map(async (n) => { const g = await L.loadAsync(`./assets/ph/models/${n}/${n}.gltf`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 16; } }); MODELS[n] = g.scene; }));
}
// dat mot mo hinh (hoac mot phan ten `part`) vao p; goc cua phan do duoc dua ve (0,0,0) cua nhom tra ve
export function inst(p, name, part, x = 0, y = 0, z = 0, s = 1, ry = 0) {
  const g = group(p, x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
  const src = part ? MODELS[name].getObjectByName(part) : MODELS[name]; const c = src.clone(true); if (part) c.position.set(0, 0, 0); g.add(c); return g;
}
const rope = paint('#c9a66b', { roughness: 1 });

// ---------- bình báo bão ----------
export function makeBottle(p, s = 1) {
  const g = group(p); g.scale.setScalar(s);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#cfeee4', transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.2 });
  // viền thuỷ tinh: càng nhìn xiên càng đục/sáng (hiệu ứng Fresnel) -> ra dáng thuỷ tinh dày thổi tay
  const rimU = { value: 1 };
  const rimM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: rimU },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4); gl_FragColor = vec4(vec3(0.80, 0.97, 0.93) * (0.25 + 0.95 * uK), f * 0.9); }' });
  const waterM = new THREE.MeshStandardMaterial({ color: '#1f86e0', roughness: 0.07, metalness: 0.05, emissive: '#0a3fae', emissiveIntensity: 0.34 });
  const lathe = (pts, mat, smooth = true) => { const P = pts.map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(P).getPoints(34) : P, 40), mat); g.add(m); return m; };
  const water = lathe([[0, 0.014], [0.17, 0.014], [0.214, 0.05], [0.232, 0.17], [0.224, 0.27], [0, 0.27]], waterM, false); water.renderOrder = 1;
  const air = lathe([[0, 0.275], [0.222, 0.275], [0.205, 0.33], [0.12, 0.43], [0.06, 0.5], [0, 0.5]], new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), false); air.renderOrder = 2;
  const body = lathe([[0, 0], [0.19, 0], [0.235, 0.05], [0.25, 0.18], [0.22, 0.32], [0.13, 0.43], [0.07, 0.5], [0.07, 0.58]], glassM); body.renderOrder = 4;
  const BODYP = new THREE.SplineCurve([[0, 0], [0.19, 0], [0.235, 0.05], [0.25, 0.18], [0.22, 0.32], [0.13, 0.43], [0.07, 0.5], [0.07, 0.58]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(34);
  { const rim = new THREE.Mesh(body.geometry, rimM); rim.renderOrder = 6; g.add(rim); }
  // vệt sáng cong ôm theo thân bình (thay cho miếng trắng phẳng)
  const hlM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const strip = BODYP.filter((v) => v.y > 0.075 && v.y < 0.37).map((v) => new THREE.Vector2(v.x * 1.006, v.y));
  [[-0.95, 0.2], [-0.66, 0.05], [2.2, 0.16], [2.44, 0.04]].forEach(([a, len]) => { const m = new THREE.Mesh(new THREE.LatheGeometry(strip, 8, a, len), hlM); m.renderOrder = 7; m.castShadow = false; g.add(m); });
  // đáy thuỷ tinh dày + vành miệng
  { const b = lathe([[0, 0.002], [0.185, 0.002], [0.2, 0.022], [0, 0.03]], new THREE.MeshPhysicalMaterial({ color: '#a9d9c8', transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false }), false); b.renderOrder = 3; }
  { const lip = torus(g, 0.074, 0.012, new THREE.MeshPhysicalMaterial({ color: '#d9f3ea', transparent: true, opacity: 0.7, roughness: 0.04, clearcoat: 1 }), 0, 0.578, 0); lip.rotation.x = Math.PI / 2; lip.castShadow = false; }
  // mặt nước sáng hơn + vành nước bám thành + bọt khí (gắn vào khối nước để co giãn cùng mực nước)
  { const top = new THREE.Mesh(new THREE.CircleGeometry(0.222, 40), new THREE.MeshStandardMaterial({ color: '#58b4f5', roughness: 0.04, emissive: '#1560c8', emissiveIntensity: 0.4 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.2712; water.add(top);
    const men = new THREE.Mesh(new THREE.TorusGeometry(0.2215, 0.0045, 6, 40), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.75 })); men.rotation.x = Math.PI / 2; men.position.y = 0.272; water.add(men);
    const bm = new THREE.MeshBasicMaterial({ color: '#e6f6ff', transparent: true, opacity: 0.5, depthWrite: false });
    [[0.09, 0.07, 0.11, 0.011], [-0.12, 0.13, 0.06, 0.008], [0.03, 0.19, -0.14, 0.009], [-0.05, 0.05, -0.1, 0.007], [0.15, 0.21, 0.02, 0.006], [-0.14, 0.22, -0.03, 0.007]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bm); b.position.set(x, y, z); b.renderOrder = 2; water.add(b); }); }
  // vòi cong như vòi ấm trà
  const curve = new THREE.CubicBezierCurve3(V3(0.2, 0.07, 0), V3(0.42, 0.04, 0), V3(0.4, 0.34, 0), V3(0.52, 0.62, 0));
  const SEG = 48, RAD = 10;
  const spout = mesh(g, new THREE.TubeGeometry(curve, SEG, 0.043, 14), glassM, 0, 0, 0, false); spout.renderOrder = 4; { const r2 = new THREE.Mesh(spout.geometry, rimM); r2.renderOrder = 6; g.add(r2); }
  const spW = mesh(g, new THREE.TubeGeometry(curve, SEG, 0.03, RAD), waterM, 0, 0, 0, false); spW.renderOrder = 1;
  const cap = sph(g, 0.03, waterM, 0, 0, 0); cap.castShadow = false;
  const tip = curve.getPointAt(1), tan = curve.getTangentAt(1);
  const ringAt = (u, r, tube, mat) => { const t = mesh(g, new THREE.TorusGeometry(r, tube, 8, 24), mat, 0, 0, 0, false); t.position.copy(curve.getPointAt(u)); t.quaternion.setFromUnitVectors(V3(0, 0, 1), curve.getTangentAt(u)); return t; };
  ringAt(1, 0.046, 0.011, paint('#eaf6ff', { roughness: 0.1 }));
  [0.72, 0.84, 0.94].forEach((u, i) => ringAt(u, 0.045, 0.005, paint(i === 2 ? '#e11d2e' : INK)));
  let rest = 0.5; for (let u = 0; u <= 1; u += 0.01) if (curve.getPointAt(u).y >= 0.27) { rest = u; break; }
  // nút bần + sáp + dây
  cyl(g, 0.074, 0.066, 0.075, new THREE.MeshStandardMaterial({ roughness: 0.96, map: K.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c59a63'; c.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { c.fillStyle = ['rgba(92,58,26,.5)', 'rgba(236,205,150,.5)', 'rgba(60,38,18,.42)'][i % 3]; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 3.4, 0.8 + Math.random() * 1.6, Math.random() * 3, 0, 7); c.fill(); } }) }), 0, 0.605, 0, 18);
  // thẻ giấy buộc ở cổ bình
  { const tg = plane(g, 0.085, 0.12, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, map: K.canvasTex(128, 180, (c, w, h) => { c.fillStyle = '#efe2bf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6b4a2b'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#6b4a2b'; c.beginPath(); c.arc(w / 2, 20, 7, 0, 7); c.fill(); c.strokeStyle = '#3b2f2a'; c.lineWidth = 4; [62, 88, 114, 140].forEach((y, i) => { c.beginPath(); c.moveTo(22, y); c.lineTo(w - 22 - (i % 2) * 22, y + (i % 2 ? 2 : -2)); c.stroke(); }); }) }), -0.06, 0.47, 0.105); tg.rotation.set(0.12, -0.5, 0.14); K.cable(g, [-0.03, 0.55, 0.066], [-0.058, 0.525, 0.103], -0.01, 0.003, '#c9a66b'); }
  const wax = sph(g, 0.092, paint('#b3202c', { roughness: 0.35 }), 0, 0.635, 0); wax.scale.y = 0.5;
  [[0.07, 0], [-0.05, 0.06], [-0.03, -0.07]].forEach(([x, z]) => { const d = mesh(g, new THREE.CapsuleGeometry(0.014, 0.05, 4, 8), wax.material, x, 0.58, z); d.castShadow = false; });
  torus(g, 0.073, 0.009, rope, 0, 0.55, 0).rotation.x = Math.PI / 2; torus(g, 0.245, 0.008, rope, 0, 0.19, 0).rotation.x = Math.PI / 2;
  [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2 + 0.8; K.cable(g, [Math.cos(a) * 0.245, 0.19, Math.sin(a) * 0.245], [Math.cos(a) * 0.075, 0.55, Math.sin(a) * 0.075], -0.03, 0.007, '#c9a66b'); });
  [-1, 1].forEach((sg) => K.cable(g, [sg * 0.07, 0.56, 0], [0, 0.95, 0], 0, 0.008, '#c9a66b')); torus(g, 0.035, 0.009, metal('#6b7280'), 0, 0.975, 0);
  // giọt tràn
  const drips = Array.from({ length: 7 }, () => { const d = sph(g, 0.02, waterM, 0, 0, 0); d.scale.y = 1.5; d.castShadow = false; d.visible = false; return d; });
  const api = { g, air, water, tip, curve, rest, level: 0, glass: glassM,
    setLevel(L) { api.level = L; rimU.value = Math.min(1, glassM.envMapIntensity / 1.6); const f = Math.min(1, rest + Math.max(0, L) * (1 - rest)); spW.geometry.setDrawRange(0, Math.round(SEG * f) * RAD * 6); cap.position.copy(curve.getPointAt(Math.min(0.999, f))); },
    drip(t, on, fall = 1.2) { drips.forEach((d, i) => { const a = (t * 1.5 + i / drips.length) % 1; d.visible = on; d.position.set(tip.x + tan.x * 0.02 + 0.015, tip.y - 0.02 - a * a * fall, 0); }); },
  };
  api.setLevel(0); return api;
}

// ---------- thuyền đánh cá ----------
const HULL_NOR = (() => { const x = TLd.load('./assets/ph/tex/blue_painted_planks_nor.jpg'); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(3, 1); return x; })();
export function makeBoat(p, o = {}) {
  const { len = 7, wid = 2.3, color = '#1f6fb5', stripe = '#e63946', sail = '#c96f3b', mast = true } = o, g = group(p);
  const geo = new THREE.BoxGeometry(len, 1.2, wid, 26, 4, 8), P = geo.attributes.position, half = (x) => (0.14 + 0.86 * Math.pow(1 - Math.min(1, Math.abs(x)) ** 2.3, 0.62));
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (len / 2), yk = (P.getY(i) + 0.6) / 1.2; P.setXYZ(i, P.getX(i) * (1 + 0.07 * yk), P.getY(i) + Math.abs(x) ** 2.4 * (x > 0 ? 0.85 : 0.5), P.getZ(i) * half(x) * (0.5 + 0.5 * yk)); }
  geo.computeVertexNormals();
  const tex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = stripe; c.fillRect(0, 0, w, 22); c.fillStyle = '#f5f0e1'; c.fillRect(0, 22, w, 8); c.fillStyle = '#6b2a1c'; c.fillRect(0, h - 30, w, 30); c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 44; y < h - 30; y += 20) c.fillRect(0, y, w, 2); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${rnd() * 0.07})`; c.fillRect(rnd() * w, rnd() * h, 30, 2); } });
  mesh(g, geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, normalMap: HULL_NOR, normalScale: new THREE.Vector2(0.9, 0.9) }));
  const deck = mesh(g, new THREE.CircleGeometry(1, 28), WOOD.plank, 0, 0.42, 0); deck.rotation.x = -Math.PI / 2; deck.scale.set(len * 0.46, wid * 0.4, 1);
  // mắt thuyền
  [-1, 1].forEach((s) => { const e = mesh(g, new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 32, 30, 20, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(38, 32, 11, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.ellipse(32, 32, 29, 19, 0, 0, 7); c.stroke(); }), transparent: true, color: '#ddd' }), len * 0.36, 0.52, s * (wid / 2 * half(0.72) * 0.93 + 0.02), false); e.rotation.y = s > 0 ? 0.25 : Math.PI - 0.25; });
  // ca-bin
  rbox(g, len * 0.24, 0.95, wid * 0.55, paint('#f1ead6', { roughness: 0.7 }), -len * 0.22, 0.9, 0, 0.04); rbox(g, len * 0.28, 0.1, wid * 0.66, paint(stripe, { roughness: 0.6 }), -len * 0.22, 1.42, 0, 0.03);
  const win = new THREE.MeshBasicMaterial({ color: '#27384f' });
  [-1, 1].forEach((s) => plane(g, len * 0.13, 0.36, win, -len * 0.22, 1.0, s * (wid * 0.275 + 0.005)).rotation.y = s > 0 ? 0 : Math.PI); plane(g, wid * 0.36, 0.36, win, -len * 0.22 + len * 0.121, 1.0, 0).rotation.y = Math.PI / 2;
  let sailM = null;
  if (mast) {
    const mh = len * 0.62; cyl(g, 0.055, 0.075, mh, WOOD.dark, len * 0.08, 0.4 + mh / 2, 0, 10);
    const sg = new THREE.PlaneGeometry(len * 0.4, mh * 0.72, 8, 6), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin((sp.getX(i) / (len * 0.4) + 0.5) * Math.PI) * 0.32);
    sg.computeVertexNormals();
    const st = canvasTex(256, 256, (c, w, h) => { c.fillStyle = sail; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60,30,10,.55)'; c.fillRect(0, 18 + i * 42, w, 6); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 26 + i * 42, w, 16); } for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(rnd() * w, rnd() * h, 26, 20); } });
    sailM = mesh(g, sg, new THREE.MeshStandardMaterial({ map: st, roughness: 0.95, side: THREE.DoubleSide }), len * 0.08 - len * 0.16, 0.4 + mh * 0.58, 0.02); sailM.rotation.y = 0.12;
    [0.22, 0.94].forEach((k) => { const y = cyl(g, 0.03, 0.03, len * 0.44, WOOD.dark, len * 0.08 - len * 0.16, 0.4 + mh * k, 0, 8); y.rotation.z = Math.PI / 2; });
    const fl = mesh(g, new THREE.ConeGeometry(0.16, 0.6, 3), paint(pick(['#ffb703', '#e63946', '#ffffff']), { side: THREE.DoubleSide }), len * 0.08 - 0.3, 0.4 + mh + 0.05, 0); fl.rotation.z = Math.PI / 2; fl.scale.z = 0.08;
    K.cable(g, [len * 0.08, 0.4 + mh, 0], [len * 0.46, 1.15, 0], 0.15, 0.012, '#3b2a1a'); K.cable(g, [len * 0.08, 0.4 + mh, 0], [-len * 0.46, 0.85, 0], 0.15, 0.012, '#3b2a1a');
  }
  // đèn mũi + đồ trên boong
  cyl(g, 0.03, 0.03, 0.9, WOOD.dark, len * 0.34, 0.95, 0, 8);
  const lantern = sph(g, 0.12, new THREE.MeshBasicMaterial({ color: '#5a4a2a' }), len * 0.34, 1.46, 0); lantern.castShadow = false;
  for (let i = 0; i < 3; i++) crate(g, len * 0.2 + (rnd() - 0.5) * 0.5, 0.42, (rnd() - 0.5) * wid * 0.4, 0.34 + rnd() * 0.12);
  const net = sph(g, 0.42, paint('#3d6b5a', { roughness: 1, flatShading: true }), -len * 0.02, 0.5, wid * 0.14); net.scale.y = 0.45;
  [-0.25, 0.02, 0.26].forEach((k) => [-1, 1].forEach((s) => { const b = sph(g, 0.14, paint(pick(['#ff8a1f', '#f5f0e1', '#e63946']), { roughness: 0.5 }), len * k, 0.2, s * (wid / 2 * half(k * 2) * 0.86 + 0.1)); b.castShadow = false; }));
  torus(g, 0.2, 0.05, rope, -len * 0.36, 0.5, 0).rotation.x = Math.PI / 2;
  return { g, lantern, sailM, ph: rnd() * 6, len };
}

// ---------- đồ bến cá ----------
export function crate(p, x, y, z, s = 0.5) { const two = rnd() < 0.5; return inst(p, two ? 'wooden_crate_02' : 'wooden_crate_01', null, x, y, z, two ? s / 0.5 : s / 0.42, rnd() * 3); }
export function barrel(p, x, y, z, s = 1) { return inst(p, 'wooden_barrels_01', rnd() < 0.5 ? 'wooden_barrels_01_barrel01' : 'wooden_barrels_01_barrel02', x, y, z, s * 0.95, rnd() * 6); }
const fishM = [metal('#b9c7d6', { roughness: 0.3 }), metal('#8fb3c9', { roughness: 0.35 }), paint('#e9a15b', { roughness: 0.5 })];
export function basket(p, x, y, z, s = 1) { const g = group(p, x, y, z); g.scale.setScalar(s); inst(g, 'wicker_basket_01', null, 0, 0, 0, 2.3, rnd() * 3); for (let i = 0; i < 9; i++) { const f = sph(g, 0.09, pick(fishM), (rnd() - 0.5) * 0.46, 0.2 + rnd() * 0.07, (rnd() - 0.5) * 0.34); f.scale.set(1.7, 0.45, 0.7); f.rotation.y = rnd() * 6; } return g; }
export function lanternPost(p, x, y, z, h = 2.6, ry = 0) { const g = group(p, x, y, z); g.rotation.y = ry; cyl(g, 0.07, 0.09, h, WOOD.dark, 0, h / 2, 0, 10); const a = cyl(g, 0.035, 0.035, 0.7, WOOD.dark, 0.3, h - 0.1, 0, 8); a.rotation.z = Math.PI / 2; K.cable(g, [0.6, h - 0.1, 0], [0.6, h - 0.34, 0], 0, 0.008, '#222');
  const lm = new THREE.MeshBasicMaterial({ color: '#6b5a33' }); rbox(g, 0.22, 0.04, 0.22, metal('#2a2a2e'), 0.6, h - 0.34, 0, 0.01); const core = rbox(g, 0.18, 0.26, 0.18, lm, 0.6, h - 0.49, 0, 0.03); core.castShadow = false; rbox(g, 0.22, 0.04, 0.22, metal('#2a2a2e'), 0.6, h - 0.64, 0, 0.01); return { g, lm, pos: V3(x, y + h - 0.49, z).add(V3(0.6, 0, 0).applyAxisAngle(V3(0, 1, 0), ry)) }; }
export function dryRack(p, x, y, z, ry = 0) { const g = group(p, x, y, z); g.rotation.y = ry; [-1, 1].forEach((s) => { cyl(g, 0.04, 0.04, 1.7, WOOD.a, s * 1.1, 0.85, 0.2, 8).rotation.x = 0.14; cyl(g, 0.04, 0.04, 1.7, WOOD.a, s * 1.1, 0.85, -0.2, 8).rotation.x = -0.14; }); [1.6, 1.15].forEach((yy) => { cyl(g, 0.025, 0.025, 2.4, WOOD.dark, 0, yy, 0, 8).rotation.z = Math.PI / 2; for (let i = 0; i < 7; i++) { const f = sph(g, 0.09, pick(fishM), -0.95 + i * 0.32, yy - 0.2, 0); f.scale.set(0.5, 1.9, 0.25); f.rotation.z = (rnd() - 0.5) * 0.2; } }); return g; }
const netTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#2f5d50'; g.lineWidth = 3; for (let i = -h; i < w + h; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } }, { repeat: [3, 2] });
export function hangNet(p, a, b, drop = 1.2) { const w = V3(...a).distanceTo(V3(...b)), geo = new THREE.PlaneGeometry(w, drop, 12, 4), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w + 0.5; P.setY(i, P.getY(i) - Math.sin(u * Math.PI) * 0.35); P.setZ(i, Math.sin(u * 9) * 0.06); } const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: netTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: '#9fc9b8' })); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - drop / 2, (a[2] + b[2]) / 2); m.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); p.add(m); return m; }
export function bunting(p, a, b, n = 9, sag = 0.5) { K.cable(p, a, b, sag, 0.012, '#3b2a1a'); for (let i = 1; i < n; i++) { const u = i / n, f = mesh(p, new THREE.ConeGeometry(0.14, 0.3, 3), (() => { const c = pick(['#e63946', '#ffb703', '#2a9d8f', '#f5f0e1', '#3a86ff']); return paint(c, { side: THREE.DoubleSide, roughness: 0.8, emissive: c, emissiveIntensity: 0.45 }); })(), a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag - 0.17, a[2] + (b[2] - a[2]) * u, false); f.rotation.x = Math.PI; f.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); f.scale.z = 0.1; } }

// ---------- nhà sàn mái tranh ----------
export function makeHut(p, x, y, z, ry = 0, o = {}) {
  const { w = 3.2, d = 2.8, h = 2.1, stilt = 1.3, wall = pick([WOOD.a, WOOD.b, WOOD.c]) } = o, g = group(p, x, y, z); g.rotation.y = ry;
  [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]].forEach(([a, b]) => cyl(g, 0.09, 0.11, stilt + 0.1, WOOD.dark, a * (w / 2 - 0.15), stilt / 2, b * (d / 2 - 0.15), 8));
  box(g, w + 0.9, 0.12, d + 0.9, WOOD.plank, 0, stilt, 0.25); box(g, w, h, d, wall, 0, stilt + h / 2 + 0.06, 0);
  const roof = mesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.95, 1.7, 4), thatch, 0, stilt + h + 0.9, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w * 1.05);
  plane(g, 0.8, 1.5, paint('#2b1c12'), -w * 0.2, stilt + 0.82, d / 2 + 0.006);
  const win = new THREE.MeshBasicMaterial({ color: '#33414f' }); plane(g, 0.75, 0.6, win, w * 0.22, stilt + 1.15, d / 2 + 0.006); box(g, 0.85, 0.06, 0.05, WOOD.dark, w * 0.22, stilt + 0.82, d / 2 + 0.02); box(g, 0.05, 0.62, 0.03, WOOD.dark, w * 0.22, stilt + 1.15, d / 2 + 0.015);
  const sw = plane(g, 0.7, 0.55, win, 0, stilt + 1.15, 0); sw.position.x = w / 2 + 0.006; sw.rotation.y = Math.PI / 2;
  [-1, 1].forEach((s) => { const r = cyl(g, 0.035, 0.035, stilt * 1.25, WOOD.dark, -w * 0.2 + s * 0.3, stilt / 2, d / 2 + 0.95, 6); r.rotation.x = -0.45; }); for (let i = 0; i < 4; i++) box(g, 0.6, 0.04, 0.1, WOOD.a, -w * 0.2, 0.2 + i * 0.3, d / 2 + 1.22 - i * 0.15);
  [-1, 1].forEach((s) => cyl(g, 0.04, 0.04, 0.8, WOOD.dark, s * (w / 2 + 0.35), stilt + 0.45, d / 2 + 0.6, 6)); box(g, w + 0.8, 0.05, 0.05, WOOD.dark, 0, stilt + 0.85, d / 2 + 0.6);
  return { g, win };
}
const PALM_BARK = pbr('palm_tree_bark', [1, 1]);
const frondTex = canvasTex(1024, 384, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 64; i++) { const u = i / 63, x = 20 + u * (w - 60), len = (h * 0.47) * Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI) * (0.82 + rnd() * 0.18); [-1, 1].forEach((s) => { const gr = g.createLinearGradient(x, h / 2, x + 46, h / 2 + s * len); gr.addColorStop(0, '#2f7d3a'); gr.addColorStop(1, rnd() < 0.2 ? '#b6c35a' : '#54a744'); g.strokeStyle = gr; g.lineWidth = 9 + rnd() * 4; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 22, h / 2 + s * len * 0.55, x + 50 + rnd() * 16, h / 2 + s * len); g.stroke(); }); } g.strokeStyle = '#7a8a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 20, h / 2); g.stroke(); });
const FROND = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 }), FROND_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frondTex, alphaTest: 0.45 });
export function makePalm(p, x, y, z, h = 5, lean = 0.5) {
  const g = group(p, x, y, z); g.rotation.y = rnd() * 6; let cur = g; const n = 7, trunk = PALM_BARK;
  for (let i = 0; i < n; i++) { const s = group(cur, 0, i ? h / n : 0, 0); s.rotation.z = lean / n * (1 + i * 0.25); cyl(s, 0.16 - i * 0.012, 0.19 - i * 0.012, h / n + 0.04, trunk, 0, h / n / 2, 0, 8); torus(s, 0.175 - i * 0.012, 0.018, paint('#6b4f33'), 0, h / n * 0.5, 0).rotation.x = Math.PI / 2; cur = s; }
  const top = group(cur, 0, h / n, 0), leaves = [];
  for (let i = 0; i < 13; i++) { const a = group(top); a.rotation.y = i * 0.52 + rnd() * 0.3; const b = group(a); b.rotation.z = (i % 3 === 2 ? 0.25 : -0.25) - rnd() * 0.75; const LN = 3.4, geo = new THREE.PlaneGeometry(LN, 1.25, 10, 2), P = geo.attributes.position; for (let j = 0; j < P.count; j++) { const u = P.getX(j) / LN + 0.5; P.setX(j, P.getX(j) + LN / 2); P.setZ(j, Math.abs(P.getY(j)) * -0.45 * (0.4 + u)); P.setY(j, P.getY(j) - 0); } geo.rotateX(Math.PI / 2); const P2 = geo.attributes.position; for (let j = 0; j < P2.count; j++) { const u = P2.getX(j) / LN; P2.setY(j, P2.getY(j) - u * u * 1.5); } geo.computeVertexNormals(); const l = mesh(b, geo, FROND); l.customDepthMaterial = FROND_DEPTH; leaves.push(b); }
  for (let i = 0; i < 3; i++) sph(top, 0.15, paint('#5a3d22'), Math.cos(i * 2.1) * 0.2, -0.12, Math.sin(i * 2.1) * 0.2);
  return { g, leaves };
}

// ---------- bầu trời ----------
function cloud(g, x, y, s, col, a = 1) { g.globalAlpha = a; g.fillStyle = col; [[0, 0, 1], [0.9, 0.1, 0.8], [-0.9, 0.12, 0.75], [0.4, -0.35, 0.8], [-0.4, -0.3, 0.7], [1.6, 0.2, 0.5], [-1.6, 0.22, 0.5]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.62, 0, 0, 7); g.fill(); }); g.fillRect(x - s * 1.9, y + s * 0.1, s * 3.8, s * 0.42); g.globalAlpha = 1; }
export function skyTex(kind) {
  return canvasTex(2048, 1024, (g, w, h) => {
    const S = { day: ['#1e63d8', '#4f9bf0', '#bfe3ff'], drizzle: ['#6f8296', '#9aa9b8', '#cfd6dc'], dusk: ['#2a2a6e', '#b3508a', '#ffb36b'], night: ['#03040f', '#0a1030', '#1c2b5a'], storm: ['#020308', '#0a0d1c', '#1b2238'], dawn: ['#56607a', '#a79a9a', '#f1cfa6'] }[kind];
    const gr = g.createLinearGradient(0, 0, 0, h * 0.56); gr.addColorStop(0, S[0]); gr.addColorStop(0.6, S[1]); gr.addColorStop(1, S[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = S[2]; g.fillRect(0, h * 0.56, w, h);
    if (kind === 'night' || kind === 'storm') { for (let i = 0; i < (kind === 'night' ? 900 : 120); i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; const r = rnd() < 0.06 ? 2.6 : 1.2; g.fillRect(rnd() * w, rnd() * h * 0.5, r, r); } }
    const cc = { day: ['#ffffff', '#e4f1ff'], drizzle: ['#b9c2cc', '#8c98a6'], dusk: ['#ff9a76', '#7a4a8c'], night: ['#1a2450', '#0d1433'], storm: ['#1c2233', '#0b0e18'], dawn: ['#d9c2b2', '#8e8a96'] }[kind];
    const n = { day: 16, drizzle: 44, dusk: 16, night: 8, storm: 60, dawn: 26 }[kind];
    for (let i = 0; i < n; i++) { const x = rnd() * w, y = h * (0.16 + rnd() * 0.36), s = 30 + rnd() * 60; cloud(g, x, y + s * 0.12, s, cc[1], 0.9); cloud(g, x, y, s * 0.94, cc[0], 0.95); if (x < 200) { cloud(g, x + w, y, s * 0.94, cc[0], 0.95); } }
  });
}
export function stormEye() { // xoáy bão nhìn từ dưới lên
  return canvasTex(1024, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2);
    for (let i = 0; i < 2600; i++) { const r = 40 + Math.pow(rnd(), 0.7) * 470, a = rnd() * 6.283 + r * 0.012, s = 14 + rnd() * 46 * (r / 500 + 0.3); const sh = rnd(); g.fillStyle = `rgba(${Math.round(18 + sh * 60)},${Math.round(22 + sh * 62)},${Math.round(40 + sh * 80)},${0.25 + rnd() * 0.35})`; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, s, s * 0.5, a + 1.3, 0, 7); g.fill(); }
    const e = g.createRadialGradient(0, 0, 0, 0, 0, 90); e.addColorStop(0, 'rgba(190,210,255,.95)'); e.addColorStop(0.5, 'rgba(90,110,170,.6)'); e.addColorStop(1, 'rgba(30,40,70,0)'); g.fillStyle = e; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fill();
    const v = g.createRadialGradient(0, 0, 380, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,3,8,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(-w / 2, -h / 2, w, h);
  });
}
export function boltTex(seed = 1) { return canvasTex(256, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); const path = (x, y, len, wd) => { g.beginPath(); g.moveTo(x, y); let n = 0; while (y < len && n++ < 60) { x += (rnd() - 0.5) * 60; y += 18 + rnd() * 40; g.lineTo(x, y); if (wd > 5 && rnd() < 0.16) { const bx = x, by = y; g.stroke(); path(bx, by, Math.min(h, by + 260), wd * 0.5); g.beginPath(); g.moveTo(bx, by); } } g.lineWidth = wd; g.stroke(); }; g.strokeStyle = 'rgba(238,244,255,.96)'; g.lineCap = 'round'; g.shadowColor = '#9fc0ff'; g.shadowBlur = 24; path(128, 0, h, 16); g.strokeStyle = '#ffffff'; g.shadowBlur = 8; }); }
