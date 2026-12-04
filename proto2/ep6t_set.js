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
