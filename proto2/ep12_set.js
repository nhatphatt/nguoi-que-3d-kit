// ====== tập 12 "Cưa chân cao của tháp Pisa" ======  (FILE SINH bởi asm_ep12_set.py: sửa ep12_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// Pisa ban ngày: nắng xiên từ sau-bên phải (bóng tháp đổ về phía máy), vùng tối tím xanh
MOOD.pz = { ...MOOD.day, sky: 'day', skyK: [1.04, 1.02, 1.0], sun: ['#fff0d6', 3.5, [14, -12]], hemi: 0.48, hemiC: '#a8b4ff', hemiG: '#7a8a5a', fog: 0.0022, env: 0.55, tint: '#fff8ea', lamp: 0, rain: 0, glare: 0.5 }; SUN_EL.pz = 0.72;
MOOD.xua = { ...MOOD.pz, skyK: [1.08, 1.0, 0.88], sun: ['#ffe0b0', 3.3, [14, -12]], tint: '#ffe8c8', fog: 0.003 }; SUN_EL.xua = 0.62;
MOOD.cat = { ...MOOD.pz, sun: ['#fff4e0', 2.6, [-6, 12]], hemi: 0.9, hemiG: '#8a6a4a', fog: 0, glare: 0 }; SUN_EL.cat = 0.85;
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
// TẬP 12 "Cưa chân cao của tháp Pisa": quảng trường Pisa (SETS.pz) + mặt cắt lòng đất dưới tháp (SETS.cat)
// Tỉ lệ: nhân vật cao ~3.4 đơn vị (~1.7 m) => 1 đơn vị ~ 0.5 m; tháp thu nhỏ còn ~0.5 lần thật cho vừa khung dọc.
// Hướng: tháp nghiêng về +x (phía nam); phía bắc = -x (nơi chất chì, nơi khoan rút đất). Máy nhìn chủ yếu về -z.
// =====================================================================
const PZ = SETS.pz, CT = SETS.cat;
const P = (name, rep, o = {}) => Wd.pbr(name, rep, o);
const R12 = (() => { let s = 1173; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
globalThis.SUNC = { pz: [0, 0, -10], cat: [0, -10, 0] };
const GLTFL = new GLTFLoader(), KN = {};
await Promise.all([['furniture-kit', ['chair', 'chairRounded']], ['city-kit-commercial', ['detail-parasol-a', 'detail-parasol-b', 'detail-awning']], ['nature-kit', ['tree_default', 'tree_cone', 'tree_tall', 'plant_bush', 'plant_bushLarge']],
  ['food-kit', ['pizza', 'cup', 'cup-saucer', 'croissant']], ['retro-urban-kit', ['scaffolding-poles', 'pallet', 'detail-bricks-type-a']], ['pirate-kit', ['barrel', 'crate']], ['city-kit-roads', ['construction-barrier', 'construction-cone', 'construction-light']]]
  .flatMap(([kit, ns]) => ns.map(async (n) => { try { const g = await GLTFL.loadAsync(`./assets/kenney/${kit}/${n}.glb`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); KN[n] = g.scene; } catch (e) { console.log('thieu mo hinh', kit, n); } })));
function kn(p, n, x, y, z, h, ry = 0, byMax = false) { const src = KN[n]; if (!src) return null; const b = new THREE.Box3().setFromObject(src), sz = b.getSize(new THREE.Vector3()), sc = h / Math.max(0.001, byMax ? Math.max(sz.x, sz.y, sz.z) : sz.y), m = src.clone(); m.scale.setScalar(sc); m.position.set(x - (b.min.x + sz.x / 2) * sc, y - b.min.y * sc, z - (b.min.z + sz.z / 2) * sc); const g = group(p, 0, 0, 0); g.add(m); g.position.set(0, 0, 0); if (ry) { g.position.set(x, 0, z); m.position.x -= x; m.position.z -= z; g.rotation.y = ry; } return g; }
const MARB = P('marble_01', [3, 2], { color: '#f6f0e2' }), MARBD = P('marble_01', [2, 1], { color: '#e4dac4' }), MARBG = P('marble_01', [3, 2], { color: '#d8d2c2' });
const GRASS = P('leafy_grass', [70, 70], { color: '#b8d890' }), TILE = P('marble_tiles', [10, 10], { color: '#efe8d8' }), ROOF = P('clay_roof_tiles', [6, 3], { color: '#e8a078' });
const PLAST = (c) => P('clay_plaster', [2, 2], { color: c }), GRAV = P('gravel', [8, 8], { color: '#d8ccb0' }), CONC = P('concrete', [2, 2], { color: '#c8c4bc' }), MUD = P('brown_mud_02', [10, 10], { color: '#9a8058' });
const LEADM = metal('#7d8592', { roughness: 0.45 }), RED = paint('#c0392b', { roughness: 0.6 }), WHITE = paint('#f4f1e8'), WOOD12 = paint('#a87a4a', { roughness: 0.85 }), BELLM = metal('#9a7a3a', { roughness: 0.35 });
// ô vòm tối (bên trong hành lang tháp, cửa chính nhà thờ…): nền đá + vòm tròn tối có mảng sáng hắt
const arcTex = (n, dark = '#4a4452', base = '#efe6d2') => { const t = canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = dark; g.beginPath(); g.moveTo(44, 256); g.lineTo(44, 110); g.arc(128, 110, 84, Math.PI, 0); g.lineTo(212, 256); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,230,190,.18)'; g.fillRect(58, 150, 40, 106); g.strokeStyle = '#c9bca0'; g.lineWidth = 6; g.beginPath(); g.moveTo(44, 256); g.lineTo(44, 110); g.arc(128, 110, 84, Math.PI, 0); g.lineTo(212, 256); g.stroke(); g.strokeStyle = 'rgba(120,110,95,.4)'; g.lineWidth = 3; for (let y = 24; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(40, y); g.moveTo(216, y); g.lineTo(256, y); g.stroke(); } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(n, 1); return t; };
// ---------- THÁP NGHIÊNG (nhóm xoay quanh chân phía nam) ----------
function makeTower(p, x, z, half = false) {
  const piv = group(p, x - 7.5, 0, z), TW = group(piv, 7.5, 0, 0), R = 7.5, NC = 24, ST = [], TH = half ? Math.PI : Math.PI * 2, T0 = half ? Math.PI / 2 : 0, back = (a) => half && Math.sin(a) > -0.02;
  const cylH = (r, h, mat, y, open = false) => { const m = mesh(TW, new THREE.CylinderGeometry(r, r, h, 48, 1, open, T0, TH), mat, 0, y, 0); return m; };
  // tầng trệt: tường đặc + vòm mù gắn tường + cửa
  const s0 = group(TW, 0, 0, 0); ST.push(s0);
  mesh(s0, new THREE.CylinderGeometry(R, R + 0.15, 9, 48, 1, false, T0, TH), new THREE.MeshStandardMaterial({ ...MARB, map: arcTex(15, '#d8cdb4', '#f2ecdc'), normalMap: MARB.normalMap, roughness: 0.7 }), 0, 4.5, 0);
  for (let k = 0; k < 15; k++) { const a = (k / 15) * Math.PI * 2; if (back(a)) continue; cyl(s0, 0.34, 0.36, 7.6, MARBD, Math.cos(a) * (R + 0.2), 3.8, Math.sin(a) * (R + 0.2), 10); }
  mesh(s0, new THREE.CylinderGeometry(R + 0.6, R + 0.6, 0.5, 48, 1, false, T0, TH), MARBD, 0, 9.0, 0); mesh(s0, new THREE.CylinderGeometry(R + 0.5, R + 0.7, 0.6, 48, 1, false, T0, TH), MARBG, 0, 0.3, 0);
  // 6 tầng hành lang: tường trong (ô vòm tối) + vòng cột + vòm + gờ
  for (let s = 0; s < 6; s++) { const y0 = 9.25 + s * 5.6, st = group(TW, 0, y0, 0); ST.push(st);
    mesh(st, new THREE.CylinderGeometry(R - 0.9, R - 0.9, 5.6, 48, 1, false, T0, TH), new THREE.MeshStandardMaterial({ map: arcTex(NC, '#3e3a4a'), roughness: 0.8, color: '#f6f0e2' }), 0, 2.8, 0);
    mesh(st, new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.35, 48, 1, false, T0, TH), MARBD, 0, 0.18, 0);
    for (let k = 0; k < NC; k++) { const a = (k / NC) * Math.PI * 2; if (back(a)) continue; const cx = Math.cos(a) * (R - 0.15), cz = Math.sin(a) * (R - 0.15); cyl(st, 0.17, 0.19, 4.1, MARB, cx, 2.4, cz, 8); box(st, 0.5, 0.25, 0.5, MARBD, cx, 4.5, cz);
      const a2 = a + Math.PI / NC, ar = mesh(st, new THREE.TorusGeometry(R * Math.sin(Math.PI / NC) * 0.98, 0.13, 6, 10, Math.PI), MARB, Math.cos(a2) * (R - 0.15), 4.6, Math.sin(a2) * (R - 0.15)); ar.rotation.y = -a2 + Math.PI / 2; }
    mesh(st, new THREE.CylinderGeometry(R + 0.35, R + 0.25, 0.55, 48, 1, false, T0, TH), MARBD, 0, 5.4, 0);
    // vệt ố xám theo mưa dưới gờ (mỗi tầng một chút khác)
    mesh(st, new THREE.CylinderGeometry(R - 0.85, R - 0.85, 1.2, 48, 1, true, T0, TH), new THREE.MeshStandardMaterial({ color: '#8a8270', transparent: true, opacity: 0.12 + (s % 3) * 0.04, depthWrite: false }), 0, 4.6, 0).userData.noInk = true; }
  // tầng chuông: nhỏ hơn, ô vòm thông, quả chuông bên trong, lan can đỉnh
  const bt = group(TW, 0, 9.25 + 6 * 5.6, 0); ST.push(bt);
  mesh(bt, new THREE.CylinderGeometry(4.8, 4.8, 6, 40, 1, false, T0, TH), new THREE.MeshStandardMaterial({ map: arcTex(12, '#2a2633'), roughness: 0.8, color: '#f6f0e2' }), 0, 3, 0);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; if (back(a)) continue; cyl(bt, 0.2, 0.22, 4.4, MARB, Math.cos(a) * 4.95, 2.6, Math.sin(a) * 4.95, 8); }
  mesh(bt, new THREE.CylinderGeometry(5.3, 5.2, 0.5, 40, 1, false, T0, TH), MARBD, 0, 6.1, 0); for (let k = 0; k < 7; k++) { const b = mesh(bt, new THREE.CylinderGeometry(0.4, 0.9, 1.3, 14, 1, true), BELLM, Math.cos(k * 0.9) * 3.4, 4.3, Math.sin(k * 0.9) * 3.4); b.material.side = THREE.DoubleSide; }
  for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; if (back(a)) continue; box(bt, 0.12, 0.9, 0.12, IRON, Math.cos(a) * 5.15, 6.8, Math.sin(a) * 5.15); }
  if (!half) { cylH(R + 0.6, 0.6, MARBD, 42.9 - 0.3 + 0.3); }
  return { piv, TW, ST };
}
const TOWER = makeTower(PZ, 0, -22);
globalThis.TILT0 = 0.096;   // ~5.5° (năm 1990)
// ---------- MẶT ĐẤT QUẢNG TRƯỜNG ----------
{ const gr = plane(PZ, 600, 600, GRASS, 0, 0, 0); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true;
  const ring = mesh(PZ, new THREE.CircleGeometry(15, 64), TILE, 0, 0.03, -22); ring.rotation.x = -Math.PI / 2; ring.receiveShadow = true;
  const path = plane(PZ, 140, 10, P('marble_tiles', [28, 2], { color: '#ece4d2' }), 0, 0.04, 3); path.rotation.x = -Math.PI / 2; path.receiveShadow = true;   // lối đi lát đá trắng (nhân vật đứng z 0..8)
  const p2 = plane(PZ, 8, 30, P('marble_tiles', [2, 6], { color: '#ece4d2' }), 0, 0.035, -9); p2.rotation.x = -Math.PI / 2; p2.receiveShadow = true;
  for (let k = 0; k < 90; k++) { const x = (R12() - 0.5) * 180, z = -10 - R12() * 70; if (Math.hypot(x, z + 22) < 17 || (Math.abs(x + 46) < 22 && z < -24 && z > -100)) continue; const c = sph(PZ, 0.08, paint(['#ffffff', '#f2c230', '#ffd0e0'][k % 3]), x, 0.1, z); c.castShadow = false; }   // hoa cúc trên cỏ
  // dây xích thấp quanh bãi cỏ (cọc đá trắng + xích sắt)
  for (let x = -60; x <= 60; x += 3) { if (Math.abs(x) < 4.5) continue; cyl(PZ, 0.12, 0.14, 0.9, MARB, x, 0.45, -2.6, 8); if (x + 3 <= 60 && Math.abs(x + 1.5) >= 4.5) { const ch = mesh(PZ, new THREE.TorusGeometry(1.5, 0.03, 4, 16, Math.PI), IRON, x + 1.5, 0.82, -2.6); ch.rotation.z = Math.PI; ch.scale.y = 0.18; } }
}
// ---------- NHÀ THỜ (Duomo) bên trái, mặt tiền nhìn về máy ----------
{ const DM = group(PZ, -46, 0, -34), W = 34;
  box(DM, W, 22, 70, MARB, 0, 11, -35); [-1, 1].forEach((sd) => { const sp = plane(DM, 70, 12, new THREE.MeshStandardMaterial({ map: arcTex(16, '#cdbf9e', '#f4eee0'), roughness: 0.75 }), sd * (W / 2 + 0.03), 6, -35); sp.rotation.y = sd * Math.PI / 2; const up = plane(DM, 70, 8, new THREE.MeshStandardMaterial({ map: arcTex(28, '#3e3a4a', '#f4eee0'), roughness: 0.8 }), sd * (W / 2 + 0.03), 16.5, -35); up.rotation.y = sd * Math.PI / 2; }); const rf = mesh(DM, new THREE.CylinderGeometry(0.01, W * 0.62, 9, 4, 1), ROOF, 0, 26.5, -35); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 2.9); rf.rotation.set(0, 0, 0); rf.scale.set(1.0, 1, 1);
  { const roof = new THREE.Shape(); roof.moveTo(-W / 2 - 0.5, 0); roof.lineTo(0, 9); roof.lineTo(W / 2 + 0.5, 0); roof.closePath(); const rg = mesh(DM, new THREE.ExtrudeGeometry(roof, { depth: 70, bevelEnabled: false }), ROOF, 0, 22, -70); DM.remove(rf); }
  for (let y = 2; y < 22; y += 4.4) box(DM, W + 0.3, 0.35, 70.3, P('marble_01', [8, 1], { color: '#9a9488' }), 0, y, -35);   // sọc đá xám ngang thân nhà thờ
  // mặt tiền: tầng dưới 7 vòm mù + 3 cửa đồng; 4 tầng hành lang cột nhỏ thu hẹp dần theo mái
  plane(DM, W, 12, new THREE.MeshStandardMaterial({ map: arcTex(7, '#cdbf9e', '#f4eee0'), roughness: 0.75 }), 0, 6, 0.02);
  [-11, 0, 11].forEach((x, i) => { box(DM, i === 1 ? 4.6 : 3.4, i === 1 ? 7.4 : 6.2, 0.4, metal('#6b5a2a', { roughness: 0.5 }), x, (i === 1 ? 7.4 : 6.2) / 2, 0.2); });
  for (let k = 0; k < 8; k++) cyl(DM, 0.42, 0.45, 11.4, MARBD, -W / 2 + 0.6 + k * (W - 1.2) / 7, 5.7, 0.6, 10);
  [[W, 12.2], [W, 16.4], [W * 0.66, 20.6], [W * 0.36, 24.8]].forEach(([w, y], r) => { box(DM, w, 0.5, 2.4, MARBD, 0, y, 0.6); plane(DM, w - 1, 3.6, new THREE.MeshStandardMaterial({ map: arcTex(Math.round(w / 1.6), '#4a4452'), roughness: 0.8, color: '#f6f0e2' }), 0, y + 2.1, -0.4); const n = Math.round(w / 1.6); for (let k = 0; k <= n; k++) cyl(DM, 0.14, 0.16, 3.6, MARB, -w / 2 + 0.5 + k * (w - 1) / n, y + 2.1, 1.1, 6); box(DM, w, 0.4, 2.4, MARBD, 0, y + 4.1, 0.6); });
  for (let k = 0; k < 3; k++) { const st = mesh(DM, new THREE.ConeGeometry(0.5, 2.6, 6), MARB, [-W / 2, 0, W / 2][k], [24, 30.4, 24][k], 0.6); }
  const dr = cyl(DM, 7, 7, 6, MARB, 0, 28, -40, 32); const dome = mesh(DM, new THREE.SphereGeometry(7.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), ROOF, 0, 31, -40); mesh(DM, new THREE.ConeGeometry(1.2, 3, 12), MARB, 0, 39.5, -40);
  // cánh ngang (transept) nhô hai bên
  box(DM, W + 34, 20, 18, MARB, 0, 10, -40); { const s = new THREE.Shape(); s.moveTo(-9.5, 0); s.lineTo(0, 7); s.lineTo(9.5, 0); s.closePath(); const t = mesh(DM, new THREE.ExtrudeGeometry(s, { depth: W + 34, bevelEnabled: false }), ROOF, -(W + 34) / 2, 20, -40); t.rotation.y = Math.PI / 2; }
}
// ---------- NHÀ RỬA TỘI tròn (xa bên trái) ----------
{ const B = group(PZ, -110, 0, -46); cyl(B, 15, 15, 16, MARB, 0, 8, 0, 48); cyl(B, 15.6, 15.6, 0.7, MARBD, 0, 16.2, 0, 48); cyl(B, 12, 12, 7, MARB, 0, 20, 0, 48); const d = mesh(B, new THREE.SphereGeometry(12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), ROOF, 0, 23.5, 0); d.scale.y = 1.2; mesh(B, new THREE.CylinderGeometry(2, 2.6, 4, 16), MARB, 0, 37.5, 0); mesh(B, new THREE.SphereGeometry(1.4, 12, 8), BELLM, 0, 40.5, 0);
  mesh(B, new THREE.CylinderGeometry(15.05, 15.05, 7, 48, 1, true), new THREE.MeshStandardMaterial({ map: arcTex(30, '#cdbf9e', '#f4eee0'), roughness: 0.8, transparent: false }), 0, 4.5, 0); }
// ---------- TƯỜNG THÀNH đỏ + hàng cây phía sau ----------
{ for (let x = -200; x <= 200; x += 8) { box(PZ, 8.05, 13, 3, P('red_brick_03', [3, 4], { color: '#e8b08a' }), x, 6.5, -100); if ((x / 8) % 2 === 0) box(PZ, 2.6, 2.2, 3, P('red_brick_03', [1, 1], { color: '#e8b08a' }), x, 14, -100); }
  for (let x = -200; x <= 200; x += 60) { cyl(PZ, 4.6, 5, 18, P('red_brick_03', [4, 4], { color: '#e0a882' }), x, 9, -100, 16); }
  for (let k = 0; k < 40; k++) kn(PZ, ['tree_default', 'tree_tall', 'tree_cone'][k % 3], -200 + k * 10 + R12() * 4, 0, -110 - R12() * 10, 14 + R12() * 6, R12() * 6);
}
// ---------- DÃY NHÀ Ý bên phải (tường thạch cao vàng/cam, ngói, cửa chớp xanh) + sạp quà lưu niệm ----------
{ const shut = canvasTex(128, 256, (g) => { g.fillStyle = '#3f7a55'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#2a5a3c'; g.lineWidth = 5; for (let y = 10; y < 256; y += 16) { g.beginPath(); g.moveTo(8, y); g.lineTo(120, y); g.stroke(); } g.fillStyle = '#2a5a3c'; g.fillRect(60, 0, 8, 256); });
  const cols = ['#f2c890', '#e8a878', '#f4dca8', '#d89a70', '#f0d0a0', '#e4b88c'];
  for (let i = 0; i < 9; i++) { const z = 10 - i * 11, H = 15 + (i % 3) * 3, hs = group(PZ, 52, 0, z); hs.rotation.y = -Math.PI / 2;
    box(hs, 10.6, H, 9, PLAST(cols[i % cols.length]), 0, H / 2, -4.5); const rf = new THREE.Shape(); rf.moveTo(-5.8, 0); rf.lineTo(0, 3.2); rf.lineTo(5.8, 0); rf.closePath(); mesh(hs, new THREE.ExtrudeGeometry(rf, { depth: 10, bevelEnabled: false }), ROOF, 0, H, -9.5);
    box(hs, 11, 0.5, 9.6, P('plastered_stone_wall', [3, 1], { color: '#f4ecdc' }), 0, H - 0.1, -4.5);
    for (let f = 0; f < 3; f++) [-3.2, 0, 3.2].forEach((dx) => { if (f === 0) return; const y = 3.2 + f * 4.2; plane(hs, 1.3, 2.4, new THREE.MeshStandardMaterial({ color: '#3a3448', roughness: 0.4 }), dx, y, 0.02); [-1, 1].forEach((s) => plane(hs, 0.7, 2.5, new THREE.MeshStandardMaterial({ map: shut }), dx + s * 1.05, y, 0.06)); box(hs, 1.8, 0.16, 0.5, P('plastered_stone_wall', [1, 1], { color: '#f4ecdc' }), dx, y - 1.35, 0.2); });
    plane(hs, 8.6, 3.8, new THREE.MeshStandardMaterial({ color: '#2a2433', roughness: 0.3 }), 0, 2.1, 0.03); kn(hs, 'detail-awning', 0, 3.6, 0.9, 1.2, 0, false);
    const sg = plane(hs, 6, 0.9, new THREE.MeshBasicMaterial({ map: label(['SOUVENIR', 'GELATERIA', 'PIZZERIA', 'BAR CAFFÈ', 'SOUVENIR', 'TABACCHI', 'TRATTORIA', 'SOUVENIR', 'FARMACIA'][i], 512, 72, { bg: '#1e1a14', color: '#f2c230', font: '700 50px Georgia' }) }), 0, 4.75, 0.06); }
  // sạp quà: mô hình tháp nghiêng tí hon, áo phông, bưu thiếp
  for (let k = 0; k < 4; k++) { const st = group(PZ, 40, 0, 4 - k * 9); box(st, 2.2, 1.0, 4.2, P('green_rough_planks', [1, 2], { color: '#d8c8a0' }), 0, 1.0, 0); [[-0.9, -1.9], [0.9, -1.9], [-0.9, 1.9], [0.9, 1.9]].forEach(([dx, dz]) => cyl(st, 0.06, 0.06, 3.4, IRON, dx, 1.7, dz, 6)); box(st, 2.6, 0.12, 4.6, paint(['#c0392b', '#2e5a8a', '#e8d6a8', '#3f7a55'][k], { roughness: 0.9 }), 0, 3.4, 0);
    for (let j = 0; j < 8; j++) { const mt = cyl(st, 0.12, 0.12, 0.7 + (j % 2) * 0.2, WHITE, -0.6 + (j % 4) * 0.4, 1.85, -1.4 + Math.floor(j / 4) * 2.6, 8); mt.rotation.z = -0.12; }
    for (let j = 0; j < 4; j++) plane(st, 0.8, 1.0, paint(['#ffffff', '#f2c230', '#e2666e', '#7fb2e6'][j]), -1.12, 2.4, -1.5 + j * 1.0).rotation.y = -Math.PI / 2; }
}
// ---------- QUÁN CÀ PHÊ ngoài trời (câu 12–13): bàn khập khiễng ở giữa ----------
{ for (let k = 0; k < 5; k++) { const x = 22 + (k % 3) * 5.2, z = 6 + Math.floor(k / 3) * 5; if (k === 1) continue; const t = group(PZ, x, 0, z); cyl(t, 0.9, 0.9, 0.08, WHITE, 0, 1.55, 0, 20); cyl(t, 0.08, 0.1, 1.5, IRON, 0, 0.78, 0, 8); cyl(t, 0.5, 0.5, 0.06, IRON, 0, 0.03, 0, 12); { const um = group(t, 0, 0, 0); cyl(um, 0.05, 0.05, 4.4, IRON, 0, 2.2, 0, 6); const can = mesh(um, new THREE.ConeGeometry(2.0, 0.9, 8, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : ['#c0392b', '#2e5a8a'][x % 2 ? 0 : 1]; g.fillRect(k * 32, 0, 32, 64); } }), side: THREE.DoubleSide, roughness: 0.8 }), 0, 4.5, 0); } kn(t, 'chair', 1.4, 0, 0, 1.9, -Math.PI / 2); kn(t, 'chair', -1.4, 0, 0, 1.9, Math.PI / 2); kn(t, 'cup-saucer', 0.3, 1.6, 0.2, 0.5, 0, true); }
  // bàn vuông 4 chân gỗ, một chân ngắn: ST.cafe.tilt (rad), ST.cafe.cut (0..1 chân cao bị cưa)
  const T = group(PZ, 27.2, 0, 6), top = group(T, 0, 0, 0); box(top, 2.4, 0.14, 2.4, P('wood_floor_worn', [1, 1], { color: '#c89a6a' }), 0, 1.6, 0); globalThis.CAFE = { T, top, legs: [] };
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => { const l = box(top, 0.16, 1.55, 0.16, P('dark_wooden_planks', [1, 1], { color: '#8a5a34' }), sx * 1.0, 0.78, sz * 1.0); CAFE.legs.push(l); });
  const cup = kn(top, 'cup-saucer', 0.3, 1.67, -0.2, 0.5, 0, true); CAFE.cup = cup; kn(PZ, 'chair', 28.8, 0, 6, 1.9, -Math.PI / 2);
  const shavings = mesh(PZ, new THREE.CircleGeometry(0.5, 12), paint('#e8c890'), 28.2, 0.06, 7.0); shavings.rotation.x = -Math.PI / 2; CAFE.shav = shavings;
}
// ---------- ĐẠO CỤ THEO THỜI KỲ (bật/tắt qua ST) ----------
// 1173–1178: công trường trung cổ: nền đất bùn, giàn giáo gỗ, cần trục bánh xe người đạp, khối đá
const ERA = { med: group(PZ, 0, 0, 0), y1838: group(PZ, 0, 0, 0), y1934: group(PZ, 0, 0, 0), y1990: group(PZ, 0, 0, 0), y1999: group(PZ, 0, 0, 0), modern: group(PZ, 0, 0, 0) };
globalThis.ERA = ERA;
{ const E = ERA.med; const mud = mesh(E, new THREE.CircleGeometry(40, 48), MUD, 0, 0.06, -18); mud.rotation.x = -Math.PI / 2; mud.receiveShadow = true;
  for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2, r = 9.2; cyl(E, 0.14, 0.16, 26, WOOD12, Math.cos(a) * r, 13, -22 + Math.sin(a) * r, 6); }
  for (let y = 4; y < 26; y += 5) { const rg = mesh(E, new THREE.TorusGeometry(9.2, 0.1, 4, 48), WOOD12, 0, y, -22); rg.rotation.x = Math.PI / 2; const pl = mesh(E, new THREE.RingGeometry(7.6, 9.3, 48), P('dark_wooden_planks', [8, 1], { color: '#b08860' }), 0, y - 0.1, -22); pl.rotation.x = -Math.PI / 2; pl.material.side = THREE.DoubleSide; }
  // cần trục: cột + cần + bánh xe đạp người
  const cr = group(E, 13, 0, -14); cyl(cr, 0.3, 0.35, 22, WOOD12, 0, 11, 0, 8); const jib = cyl(cr, 0.2, 0.2, 14, WOOD12, -5, 21, 0, 8); jib.rotation.z = Math.PI / 2 - 0.3; const wh = mesh(cr, new THREE.TorusGeometry(2.6, 0.22, 6, 24), WOOD12, 2.6, 2.8, 0); for (let k = 0; k < 8; k++) { const sp = box(cr, 0.12, 5.2, 0.12, WOOD12, 2.6, 2.8, 0); sp.rotation.z = k * Math.PI / 8; } const rope = cyl(cr, 0.03, 0.03, 12, paint('#c8b890'), -11.4, 15, 0, 4); const blk = box(cr, 1.4, 1.0, 1.0, MARB, -11.4, 8.6, 0);
  for (let k = 0; k < 14; k++) box(E, 1.4 + R12(), 0.8, 1.0, MARB, -14 + R12() * 28, 0.4 + (k % 3 === 0 ? 0.8 : 0), 4 + R12() * 6 - 14 * (k % 2)).rotation.y = R12();
  for (let k = 0; k < 6; k++) kn(E, k % 2 ? 'barrel' : 'crate', -20 + k * 7, 0, -4 + (k % 3), 1.3, R12() * 3);
}
// 1838: hố đào vòng quanh chân tháp (catino) + nước ngầm rỉ vào
{ const E = ERA.y1838; const ring = mesh(E, new THREE.RingGeometry(7.7, 11.5, 64), P('brown_mud_02', [6, 1], { color: '#5a4630' }), 0, 0.07, -22); ring.rotation.x = -Math.PI / 2;
  const wall = mesh(E, new THREE.CylinderGeometry(11.5, 11.5, 2.4, 64, 1, true), P('brown_mud_02', [10, 1], { color: '#6a5438' }), 0, -1.1, -22); wall.material.side = THREE.DoubleSide;
  const wat = mesh(E, new THREE.RingGeometry(7.7, 11.4, 64), new THREE.MeshStandardMaterial({ color: '#4a6a7a', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }), 0, 0.1, -22); wat.rotation.x = -Math.PI / 2; globalThis.WATER38 = wat; wat.userData.noInk = true;
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; const m = mesh(E, new THREE.SphereGeometry(1.4, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), MUD, Math.cos(a) * 14, 0, -22 + Math.sin(a) * 14); m.scale.y = 0.45; }
  for (let k = 0; k < 4; k++) kn(E, 'barrel', -12 + k * 8, 0, -6, 1.2, R12() * 3); }
// 1934: máy trộn bê tông, ống bơm vào chân tháp, bao xi măng, xe cút kít
{ const E = ERA.y1934, M = group(E, 12, 0, -8); box(M, 3, 1.0, 1.8, IRON, 0, 1.1, 0); const drum = mesh(M, new THREE.CylinderGeometry(0.9, 1.3, 2.2, 16), paint('#c9713a', { roughness: 0.5 }), 0, 2.6, 0); drum.rotation.z = 0.9; globalThis.DRUM34 = drum; [-1, 1].forEach((s) => { const w = cyl(M, 0.6, 0.6, 0.2, paint('#241726'), -0.6, 0.6, s * 1.0, 14); w.rotation.x = Math.PI / 2; });
  const pts = [new THREE.Vector3(11, 1.2, -8), new THREE.Vector3(8, 0.3, -11), new THREE.Vector3(5, 0.3, -15), new THREE.Vector3(3.4, 0.6, -16.4)]; mesh(E, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.22, 8), paint('#2a2433', { roughness: 0.6 }), 0, 0, 0);
  for (let k = 0; k < 10; k++) { const b = box(E, 1.0, 0.4, 0.7, paint('#d8d0c0', { roughness: 1 }), 15 + (k % 3) * 1.1, 0.2 + Math.floor(k / 3) * 0.4, -5 + (k % 2) * 0.3); b.rotation.y = R12() * 0.3; }
  const wb = group(E, 8, 0, -4); box(wb, 1.4, 0.6, 1.0, IRON, 0, 0.9, 0); const ww = cyl(wb, 0.35, 0.35, 0.14, paint('#241726'), 1.0, 0.35, 0, 12); ww.rotation.x = Math.PI / 2; [-0.4, 0.4].forEach((z) => { const h = box(wb, 1.8, 0.08, 0.08, WOOD12, -0.9, 0.9, z); h.rotation.z = -0.2; }); }
// 1990: rào chắn đỏ trắng, biển CHIUSO, dây cáp thép neo phía bắc
{ const E = ERA.y1990; const strip = canvasTex(256, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#d8262c'; g.fillRect(k * 32, 0, 32, 32); } }); strip.wrapS = THREE.RepeatWrapping; strip.repeat.set(3, 1);
  for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, x = Math.cos(a) * 14, z = -22 + Math.sin(a) * 14, f = group(E, x, 0, z); f.rotation.y = -a; cyl(f, 0.07, 0.07, 1.3, IRON, 0, 0.65, -1.6, 6); box(f, 0.08, 0.3, 3.4, new THREE.MeshStandardMaterial({ map: strip, roughness: 0.6 }), 0, 1.0, 0); box(f, 0.08, 0.3, 3.4, new THREE.MeshStandardMaterial({ map: strip, roughness: 0.6 }), 0, 0.45, 0); }
  const sg = group(E, 4, 0, -7); cyl(sg, 0.08, 0.08, 3.4, IRON, -1.2, 1.7, 0, 6); cyl(sg, 0.08, 0.08, 3.4, IRON, 1.2, 1.7, 0, 6); plane(sg, 3.2, 1.8, new THREE.MeshBasicMaterial({ map: canvasTex(400, 225, (g) => { g.fillStyle = '#c0392b'; g.fillRect(0, 0, 400, 225); g.fillStyle = '#fff'; g.fillRect(10, 10, 380, 205); g.fillStyle = '#c0392b'; g.fillRect(18, 18, 364, 189); g.fillStyle = '#fff'; g.font = '900 86px Arial'; g.textAlign = 'center'; g.fillText('CHIUSO', 200, 112); g.font = '700 40px Arial'; g.fillText('CLOSED · 1990', 200, 176); }) }), 0, 2.8, 0.06);
  for (let k = 0; k < 6; k++) kn(E, 'construction-cone', -6 + k * 2.4, 0, -6.4, 0.9); }
// 1993–1999: chì chất phía bắc (vành bê tông + thỏi chì), máy khoan nghiêng rút đất
{ const L = group(PZ, -12.6, 0, -22); globalThis.LEADG = L; box(L, 4.2, 0.8, 12, CONC, 0, 0.4, 0);   // vành bê tông phía bắc + chồng thỏi chì xếp so le
  for (let r = 0; r < 8; r++) { const n = 7 - Math.floor(r / 2); for (let k = 0; k < n * 2; k++) { const zz = -((n * 2 - 1) * 0.75) / 2 + k * 0.75, b = box(L, (r % 2 ? 0.7 : 3.2), 0.34, (r % 2 ? 0.7 : 0.7), LEADM, r % 2 ? -1.2 + (k % 4) * 0.8 : 0, 0.97 + r * 0.35, r % 2 ? -4.2 + Math.floor(k / 4) * 0.9 + (k % 2) * 0.1 : zz); } } }
{ const E = ERA.y1999; for (let k = 0; k < 4; k++) { const z = -28 + k * 3.8, rg = group(E, -16, 0, z); box(rg, 2.2, 1.4, 1.4, paint('#f2c230', { roughness: 0.5 }), 0, 0.7, 0); const mast = box(rg, 0.3, 5.4, 0.3, paint('#f2c230'), 0.6, 2.6, 0); mast.rotation.z = -0.55; const pipe = cyl(rg, 0.1, 0.1, 5, STEEL, 1.6, 0.4, 0, 6); pipe.rotation.z = -1.1; kn(rg, 'pallet', -1.8, 0, 0.6, 0.3, 0, false); const pl = group(rg, -1.6, 0, -0.9); const pb = mesh(pl, new THREE.CylinderGeometry(0.4, 0.32, 0.6, 12), metal('#7d8896'), 0, 0.3, 0); mesh(pl, new THREE.CircleGeometry(0.38, 12), MUD, 0, 0.58, 0).rotation.x = -Math.PI / 2; }
  const cab = group(E, -18, 0, -6); box(cab, 5, 2.8, 2.4, paint('#e8ecef'), 0, 1.4, 0); plane(cab, 1.6, 1.0, paint('#3a5a8a'), -1, 1.8, 1.21); plane(cab, 3.6, 0.6, new THREE.MeshBasicMaterial({ map: label('CANTIERE', 512, 90, { bg: '#2e5a8a', color: '#fff', font: '800 64px Arial' }) }), 0.6, 2.4, 1.22); }
// ngày nay: du khách đông, gậy chụp ảnh — (người phụ đặt trong cảnh quay)
Object.values(ERA).forEach((g) => { g.visible = false; });
// ---------- MẶT CẮT LÒNG ĐẤT (SETS.cat): một lát cắt đất khổng lồ trước mặt máy ----------
const CAT = {};
{ const W = 80, D = 40, H = 26, FZ = 0;
  const soil = canvasTex(1024, 336, (g, w, h) => { const L = [[0, '#c8b080', 'cát pha'], [0.22, '#8a7a62', 'sét mềm'], [0.5, '#a89870', 'cát'], [0.66, '#6e6458', 'sét'], [0.86, '#b8a478', 'cát chặt']]; L.forEach(([y, c], i) => { const y1 = i + 1 < L.length ? L[i + 1][0] : 1; g.fillStyle = c; g.beginPath(); g.moveTo(0, y * h); for (let x = 0; x <= w; x += 32) g.lineTo(x, y * h + Math.sin(x * 0.02 + i) * 6); g.lineTo(w, y1 * h); g.lineTo(0, y1 * h); g.closePath(); g.fill(); });
    g.fillStyle = 'rgba(40,30,20,.18)'; for (let k = 0; k < 500; k++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(60,120,190,.8)'; g.lineWidth = 4; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(0, h * 0.1); g.lineTo(w, h * 0.1); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(80,140,210,.12)'; g.fillRect(0, h * 0.1, w, h * 0.9); });
  const blk = box(CT, W, H, D, P('brown_mud_02', [8, 4], { color: '#9a8460' }), 0, -H / 2, FZ - D / 2); const face = plane(CT, W, H, new THREE.MeshStandardMaterial({ map: soil, roughness: 1 }), 0, -H / 2, FZ + 0.02); face.receiveShadow = true;
  const top = plane(CT, W, D, P('leafy_grass', [16, 8], { color: '#b8d890' }), 0, 0.02, FZ - D / 2); top.rotation.x = -Math.PI / 2; top.receiveShadow = true;
  const far = plane(CT, 600, 300, P('leafy_grass', [80, 40], { color: '#b8d890' }), 0, 0, FZ - D - 150); far.rotation.x = -Math.PI / 2;
  const pit = plane(CT, 200, 60, P('brown_mud_02', [30, 8], { color: '#5a4a38' }), 0, -H, FZ + 30); pit.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) => { const sw = box(CT, 60, H, 80, P('brown_mud_02', [10, 4], { color: '#7a6448' }), s * (W / 2 + 30), -H / 2, FZ); });
  // tháp bổ đôi (nửa sau) đứng trên lát cắt, chân lún vào đất; móng vòng thấy rõ trong mặt cắt
  const T = makeTower(CT, 0, FZ - 0.01, true); CAT.T = T; T.TW.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } }); T.piv.position.y = -2.2;
  const fnd = canvasTex(256, 64, (g) => { g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#4a4452'; g.fillRect(40, 0, 176, 64); g.strokeStyle = '#8a8270'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60); });
  CAT.fnd = plane(T.TW, 16.4, 2.3, new THREE.MeshStandardMaterial({ map: fnd, roughness: 0.9 }), 0, 1.05, 0.09);
  // ống khoan nghiêng (vẽ ngay trên mặt cắt) + hốc đất bị rút (to dần)
  CAT.drills = []; CAT.cav = [];
  for (let k = 0; k < 5; k++) { const x0 = -26 + k * 2.0, len = 16 + k * 1.2, a = -0.62 + k * 0.03; const g = group(CT, x0, 0.3, FZ + 0.15); g.rotation.z = a; const tube = cyl(g, 0.16, 0.16, len, STEEL, len / 2, 0, 0, 8); tube.rotation.z = Math.PI / 2; CAT.drills.push(g);
    const ex = x0 + Math.cos(a) * len, ey = 0.3 + Math.sin(a) * len; const cv = mesh(CT, new THREE.CircleGeometry(0.8, 16), new THREE.MeshBasicMaterial({ color: '#3a2a1e' }), ex, ey, FZ + 0.1); cv.scale.set(1.4, 0.7, 1); CAT.cav.push(cv); }
  for (let k = 0; k < 5; k++) { const rg = group(CT, -27 + k * 2.0, 0, FZ - 2.6); box(rg, 1.6, 1.2, 1.2, paint('#f2c230', { roughness: 0.5 }), 0, 0.6, 0); }
  // chì phía bắc trên mặt đất
  CAT.lead = group(CT, -10, 0, FZ - 6); for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) box(CAT.lead, 1.5, 0.36, 0.7, LEADM, -2 + (k % 3) * 1.6, 0.18 + r * 0.38, -1 + Math.floor(k / 3) * 0.8);
  // dây dọi từ đỉnh tháp: cho thấy đỉnh lệch bao nhiêu
  CAT.plumb = group(CT, 0, 0, FZ + 0.4); }
globalThis.CAT = CAT;

// ---------- dây dọi từ đỉnh tháp (câu 7, 18) + đống đất rút ra (câu 17) ----------
const PLUMB = group(PZ, 0, 0, 0); globalThis.PLUMB = PLUMB; PLUMB.visible = false;
{ const ln = cyl(PLUMB, 0.2, 0.2, 1, paint('#d8262c'), 0, 0.5, 0, 6); ln.userData.noInk = true; PLUMB.userData.ln = ln; const bob = mesh(PLUMB, new THREE.ConeGeometry(0.45, 1.0, 10), BELLM, 0, 0.5, 0); bob.rotation.x = Math.PI; PLUMB.userData.bob = bob;
  const ar = box(PLUMB, 1, 0.5, 0.5, paint('#f2c230'), 0, 0.4, 0); const ax = cyl(PLUMB, 0.12, 0.12, 1, paint('#ffffff'), 0, 0.5, 0, 6); ax.userData.noInk = true; ar.userData.noInk = true; PLUMB.userData.ar = ar;
  const lb = spr(PLUMB, '#ffffff', 1, false, txt('hơn 4 m', 512, 160, { bg: '#241726', color: '#f2c230' })); lb.scale.set(7, 2.2, 1); lb.renderOrder = 7; lb.userData.noInk = true; PLUMB.userData.lb = lb; }
{ const E = ERA.y1999; const m = mesh(E, new THREE.SphereGeometry(2.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), P('brown_mud_02', [2, 2], { color: '#7a6040' }), -21, 0, -1.5); m.scale.y = 0.6; globalThis.MOUND = m;
  const lb = spr(E, '#ffffff', 1, false, txt('< 40 m³', 512, 160, { bg: '#241726', color: '#ffffff' })); lb.scale.set(3.0, 0.95, 1); lb.position.set(-20.6, 4.0, -2.8); lb.renderOrder = 7; lb.userData.noInk = true; globalThis.MOUNDL = lb; }
// ---------- nhóm tiền cảnh ----------
const FG = { bush: group(PZ, 0, -50, 0), cup: group(PZ, 0, -50, 0), rock: group(CT, 0, -50, 0) };
kn(FG.bush, 'plant_bushLarge', 0, 0, 0, 1.6); kn(FG.cup, 'cup-saucer', 0, 0, 0, 0.6, 0, true); { const r = mesh(FG.rock, new THREE.DodecahedronGeometry(0.6), P('brown_mud_02', [1, 1]), 0, 0.3, 0); }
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
