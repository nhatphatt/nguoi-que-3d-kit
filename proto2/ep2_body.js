// ====== phần riêng của tập 2 (được build_ep2.py ghép vào giữa lõi dùng chung lấy từ ep1.js) ======
MOOD.sunrise = { sky: 'dusk', skyK: [1.05, 0.98, 0.95], sun: ['#ffb066', 3.2, [-8, 30]], hemi: 0.14, fog: 0.004, sea: '#3a5f8c', dist: 5, tint: '#ffe2cc', lamp: 0, env: 0.9, rain: 0, wave: 1, glare: 0.45 }; SUN_EL.sunrise = 0.17;
MOOD.morning = { ...MOOD.day, sun: ['#ffe6bf', 2.5, [-22, 22]], skyK: [0.96, 0.97, 1.02], tint: '#fff4e4' }; SUN_EL.morning = 0.42;
const mixHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const flashAt = (t, times) => times.reduce((a, t0) => { const d = t - t0; return Math.max(a, d >= 0 && d < 0.5 ? (d < 0.05 ? 1 : d < 0.11 ? 0.25 : d < 0.17 ? 0.9 : Math.exp(-(d - 0.17) * 9) * 0.8) : 0); }, 0);

// ---------- nhân vật ----------
const seedProp = (g, { hands, ink, fillPts }) => { const h = hands.find((x) => x.side === 'R'); if (!h) return; ink([[h.x, h.y + 26], [h.x + 4, h.y - 116]], 10, 7, '#5b4a3c', 0.6);
  [[-1, -66], [1, -98], [-1, -128]].forEach(([s, dy]) => { const P = [[h.x + 4, h.y + dy], [h.x + 4 + s * 50, h.y + dy - 38], [h.x + 4 + s * 70, h.y + dy - 8], [h.x + 4 + s * 34, h.y + dy + 10]]; fillPts(P, '#3f8f4a'); ink(P, 6, 6, INK, 0.5, true); }); };
const LAO = { seed: 91, hat: 'nonla', hair: { style: 'buzz', color: '#6a645e' }, outfit: { type: 'baba', color: '#7b6a4c', sash: '#3f6b4a' }, face: { eyes: 'dot', mouth: 'smile', mustache: '#cfcfd4', stubble: true } };
const LAOVAR = { plant: { pose: { armL: 'low', armR: 'low' }, face: { eyes: 'happy', mouth: 'smile' } }, wipe: { pose: { armL: 'hip', armR: 'facepalm' }, face: { eyes: 'happy', mouth: 'grin' } },
  say: { pose: { armL: 'down', armR: 'out' }, face: { eyes: 'dot', mouth: 'open', browUp: 4 } }, calm: { pose: {}, face: { eyes: 'lid', mouth: 'smile' } },
  sad: { pose: {}, face: { eyes: 'lid', mouth: 'frown', lidSlant: -8 } }, give: { pose: { armL: 'down', armR: 'reach' }, face: { eyes: 'happy', mouth: 'smile' } }, watch: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'dot', mouth: 'flat' } } };
const CHU = { seed: 97, hair: { style: 'side', color: '#1e1e24' }, outfit: { type: 'polo', color: '#c8452f', trim: '#f2c230', accent: '#2a2622', badge: '#f2c230' }, pose: { armL: 'hip', armR: 'hip' }, face: { eyes: 'lid', mouth: 'smirk', brow: -8, mustache: true } };
const CHUVAR = { laugh: { pose: { armL: 'hip', armR: 'hip', tilt: -0.06 }, face: { eyes: 'happy', mouth: 'laugh', brow: 0 } }, point: { pose: { armL: 'hip', armR: 'point' }, face: { eyes: 'lid', mouth: 'grin', brow: -6 } },
  scared: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'shout', brow: 0, browUp: 10, sweat: true } }, run: { pose: { armL: 'wave', armR: 'up', legs: 'walk' }, face: { eyes: 'wide', mouth: 'shout', brow: 0, browUp: 10, sweat: true } },
  sorry: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'wavy', brow: 0, lidSlant: -10 } }, take: { pose: { armL: 'reach', armR: 'down' }, face: { eyes: 'wide', mouth: 'o', brow: 0, browUp: 8 } },
  plant: { pose: { armL: 'low', armR: 'low' }, face: { eyes: 'happy', mouth: 'smile', brow: 0 } } };
const VS = [
  { seed: 61, hat: 'nonla', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#3d5a80', sash: '#f2c230' }, face: { eyes: 'dot', mouth: 'smile', mustache: true } },
  { seed: 73, hair: { style: 'bun', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#8c4a6b', sash: '#f5f0e1' }, face: { eyes: 'dot', mouth: 'smile', blush: true } },
  { seed: 71, hat: 'beanie', hatColor: '#2a9d8f', hair: { style: 'side', color: '#2a2a2a' }, outfit: { type: 'polo', color: '#e9c46a', trim: '#ffffff', accent: '#3b2f2a' }, face: { eyes: 'dot', mouth: 'smile', bags: true } },
  { seed: 79, hat: 'nonla', strap: '#2f9e57', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#55704a', sash: '#3b2f2a' }, face: { eyes: 'dot', mouth: 'smile', glasses: true } },
];
const VVAR = { laugh: { pose: { armL: 'hip', armR: 'hip', tilt: -0.05 }, face: { eyes: 'happy', mouth: 'laugh' } }, point: { pose: { armL: 'hip', armR: 'point', tilt: 0.05 }, face: { eyes: 'happy', mouth: 'laugh' } } };
const HMB = { hat: 'beanie', hatColor: '#23272f', hair: { style: 'buzz', color: '#1a1a1a' }, outfit: { type: 'polo', color: '#39424e', trim: '#23272f', accent: '#1c1f26' }, face: { eyes: 'lid', mouth: 'smirk', brow: -8 } };
const HMVAR = { pull: { pose: { armL: 'low', armR: 'low' }, face: { eyes: 'lid', mouth: 'smirk' } }, yank: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'happy', mouth: 'grin' } } };

// =====================================================================
// BỐI CẢNH — làng biển: bãi bùn (z > 0), bờ đất (z < -3), biển ở +z
// =====================================================================
const A = SETS.bai, LY = 1.1;
const land = (x, z) => { const n = 0.06 * Math.sin(x * 0.7) * Math.sin(z * 0.6);
  if (z < -3) { let h = LY + n; const d = -3 - z; if (d > 26) h += (d - 26) * 0.3 * (0.6 + 0.4 * Math.sin(x * 0.07 + 1)); return h; }
  if (z < 0) return lerp(LY, 0.14, smooth((z + 3) / 3)) + n * 0.5;
  if (z < 15) return 0.14 - z * 0.006 + 0.03 * Math.sin(x * 1.3) * Math.sin(z * 1.1);
  return Math.max(-4, 0.05 - (z - 15) * 0.5); };
GY = land;
{ const geo = new THREE.PlaneGeometry(440, 210, 160, 100); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) - 72, h = land(x, z); P.setZ(i, z); P.setY(i, h);
    c.set(z > -0.6 ? '#6f5d4d' : z > -3.4 ? '#9a8565' : z > -9 ? '#c9b98a' : h > 6 ? '#4f8f4a' : '#86b866').offsetHSL(0, 0, (rnd() - 0.5) * 0.05); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); mesh(A, geo, Wd.pbr('coast_sand_01', [70, 34], { vertexColors: true, envMapIntensity: 0.5 })); }
// vũng nước đọng trên bùn
{ const pm = new THREE.MeshStandardMaterial({ color: '#5d5248', roughness: 0.08, metalness: 0.3 }); for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * 56, z = 1 + rnd() * 12.5; if (Math.hypot(x + 3, z - 6.5) < 7) continue; const m = mesh(A, new THREE.CircleGeometry(0.4 + rnd() * 1.1, 18), pm, x, land(x, z) + 0.012, z, false); m.rotation.x = -Math.PI / 2; m.scale.y = 0.5 + rnd() * 0.5; m.receiveShadow = true; } }
const KARST = paint('#4f6a63', { roughness: 1 });
function karst(p, x, z, r, h) { const g = new THREE.ConeGeometry(r, h, 18, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.22 * Math.sin(P.getY(i) * 0.9 + P.getX(i) * 1.3) + 0.12 * Math.sin(P.getZ(i) * 2.1); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); mesh(p, g, KARST, x, h / 2 - 1, z, false); const top = mesh(p, new THREE.SphereGeometry(r * 0.66, 20, 12), paint('#2f7446', { roughness: 1 }), x, h * 0.34, z, false); top.scale.y = 0.8; }
[[-70, 90, 12, 30], [-40, 120, 9, 22], [-105, 60, 14, 36], [62, 100, 11, 28], [95, 66, 13, 34], [30, 140, 8, 20], [-130, 120, 16, 40], [130, 120, 15, 38]].forEach(([x, z, r, h]) => karst(A, x, z, r, h));
// nhà ông lão (bên trái) + đèn
const hutL = Wd.makeHut(A, -8.6, LY - 0.1, -6.2, 0.3, { w: 3.3, d: 2.8, h: 2.1 });
const lampA = Wd.lanternPost(A, -11.9, LY, -4.0, 2.7, 0.4), lampAL = new THREE.PointLight('#ffb45a', 0, 16, 1.5); lampAL.position.copy(lampA.pos); A.add(lampAL);
Wd.barrel(A, -6.6, LY, -7.6, 0.95); Wd.basket(A, -10.4, LY, -4.6, 1); Wd.crate(A, -10.9, LY, -6.6, 0.55);
// làng phía sau + dừa
const HUTS = [[-17, -13, 0.3], [-2.5, -17, -0.1], [-24, -18, 0.4], [3, -24, 0.1], [-12, -22, 0.2], [20, -22, -0.3], [-32, -14, 0.5], [27, -15, -0.4]].map(([x, z, ry]) => Wd.makeHut(A, x, land(x, z) - 0.1, z, ry, { w: 2.8 + rnd() * 1.2, h: 1.9 + rnd() * 0.5 }));
const PALMS = [[-13.5, -6], [-20, -9], [1.2, -14], [-28, -11], [27, -19], [-9, -15], [-36, -18], [33, -10]].map(([x, z]) => Wd.makePalm(A, x, land(x, z) - 0.1, z, 4.2 + rnd() * 2.4, 0.3 + rnd() * 0.5));
// đầm tôm (bên phải): 6 ô nước có bờ đất + nhà chủ đầm
const PONDS = group(A); { const wm = new THREE.MeshStandardMaterial({ color: '#2f8f8a', roughness: 0.08, metalness: 0.25 }), bm = paint('#7d6a52', { roughness: 1 });
  [4.6, 9.6, 14.6].forEach((x) => [-5.2, -9.2].forEach((z) => { const w = mesh(PONDS, new THREE.PlaneGeometry(4.1, 3.1), wm, x, LY + 0.1, z, false); w.rotation.x = -Math.PI / 2; w.receiveShadow = true;
    [[0, -1.75, 4.9, 0.4], [0, 1.75, 4.9, 0.4], [-2.25, 0, 0.4, 3.9], [2.25, 0, 0.4, 3.9]].forEach(([dx, dz, sx, sz]) => rbox(PONDS, sx, 0.34, sz, bm, x + dx, LY + 0.1, z + dz, 0.12));
    const st = cyl(PONDS, 0.025, 0.025, 1.3, WOOD.dark, x - 1.7, LY + 0.75, z - 1.2, 6); const fl = plane(PONDS, 0.36, 0.22, paint('#e63946', { side: THREE.DoubleSide }), x - 1.5, LY + 1.25, z - 1.2); fl.castShadow = true; })); }
const houseG = group(A, 10.4, LY, -14.2); const hutR = Wd.makeHut(houseG, 0, -0.1, 0, -0.15, { w: 5.2, d: 4.0, h: 2.9, wall: WOOD.b });
Wd.barrel(A, 6.8, LY, -12.6, 1.05); Wd.crate(A, 14.2, LY, -12.4, 0.6);
// nước tràn + bùn sau bão + mảnh vỡ (bên phải)
const flood = mesh(A, new THREE.PlaneGeometry(70, 46), new THREE.MeshStandardMaterial({ color: '#0d2440', roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.93 }), 35.5, 0, -22, false); flood.rotation.x = -Math.PI / 2;
const mudR = mesh(A, new THREE.PlaneGeometry(40, 18.6), paint('#5d4a3a', { roughness: 0.45 }), 20.6, LY + 0.2, -12.6, false); mudR.rotation.x = -Math.PI / 2; mudR.receiveShadow = true;
const DEBR = group(A); for (let i = 0; i < 22; i++) { const m = box(DEBR, 0.5 + rnd() * 1.8, 0.07, 0.16 + rnd() * 0.14, pick([WOOD.a, WOOD.b, WOOD.dark]), 2 + rnd() * 17, LY + 0.26, -3.5 - rnd() * 9); m.rotation.set((rnd() - 0.5) * 0.3, rnd() * 3, (rnd() - 0.5) * 0.25); }
// nước mỏng quanh nhà ông lão đêm bão + vòng gợn
const film = mesh(A, new THREE.PlaneGeometry(13, 6), new THREE.MeshStandardMaterial({ color: '#16283a', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.8 }), -7.4, LY + 0.09, -6.4, false); film.rotation.x = -Math.PI / 2;
const RINGS = [[-6.9, -4.6], [-8.9, -4.4], [-5.6, -3.9], [-7.9, -3.7], [-6.0, -5.6]].map(([x, z]) => { const r = mesh(A, new THREE.RingGeometry(0.86, 1, 28), new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, depthWrite: false }), x, LY + 0.11, z, false); r.rotation.x = -Math.PI / 2; return r; });
// đèn của bọn nhổ cây
const hmLamp = sph(A, 0.11, lit('#ffb45a', 2.6), -0.7, 0.62, 6.6); hmLamp.castShadow = false; const hmL = new THREE.PointLight('#ffb45a', 0, 18, 1.2); hmL.position.set(-0.7, 0.9, 6.6); A.add(hmL);

// ---------- cây đước ----------
const BARK = paint('#5b4a3c', { roughness: 0.95 }), LEAFM = [paint('#2e6b3a', { roughness: 0.85, flatShading: true }), paint('#3c7f44', { roughness: 0.85, flatShading: true })];
function mangrove(p, x, z, sc = 1) {
  const bark = [], leaf = [], h = 1.4 + rnd() * 0.7, H = 4.0 + rnd() * 1.6;
  const tg = new THREE.CylinderGeometry(0.08, 0.14, H - h + 0.4, 7); tg.translate(0, h + (H - h) / 2 - 0.2, 0); bark.push(tg);
  const n = 9 + Math.floor(rnd() * 4);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd() * 0.5, R = 0.8 + rnd() * 0.95, y0 = h * (0.5 + rnd() * 0.55);
    bark.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, y0, 0), new THREE.Vector3(Math.cos(a) * R * 0.8, y0 * 0.95, Math.sin(a) * R * 0.8), new THREE.Vector3(Math.cos(a) * R, -0.2, Math.sin(a) * R)), 8, 0.032 + rnd() * 0.02, 5)); }
  for (let i = 0; i < 3; i++) { const a = rnd() * 6.283, L = 0.9 + rnd() * 0.7, g = new THREE.CylinderGeometry(0.035, 0.06, L, 5); g.translate(0, L / 2, 0); g.rotateZ(0.7 + rnd() * 0.4); g.rotateY(a); g.translate(0, H - 0.5 - rnd() * 0.8, 0); bark.push(g); }
  for (let i = 0; i < 6; i++) { const a = rnd() * 6.283, rr = i ? 0.5 + rnd() * 1.0 : 0, g = new THREE.IcosahedronGeometry(0.85 + rnd() * 0.6, 1); g.scale(1, 0.6, 1); g.translate(Math.cos(a) * rr, H - 0.1 + rnd() * 0.9, Math.sin(a) * rr); leaf.push(g); }
  const g = group(p, x, 0, z); g.rotation.y = rnd() * 6.283;
  mesh(g, BGU.mergeGeometries(bark.map((b) => b.toNonIndexed())), BARK); const lf = mesh(g, BGU.mergeGeometries(leaf), pick(LEAFM));
  return { g, lf, x, z, sc, ph: rnd() * 6, d: rnd() };
}
const TREES = []; for (let x = -27; x < -1; x += 2.35) for (let z = 2.6; z < 14; z += 2.4) { const X = x + (rnd() - 0.5) * 1.1, Z = z + (rnd() - 0.5) * 1.1; if (Math.abs(X + 8) < 1.15) continue; TREES.push(mangrove(A, X, Z, 0.8 + rnd() * 0.45)); }
for (let i = 0; i < 16; i++) { const X = -29 - rnd() * 30, Z = 2.5 + rnd() * 11; TREES.push(mangrove(A, X, Z, 0.8 + rnd() * 0.5)); }
// cây con: 1 cây "chính" (chỉ số 0) + cả bãi trái + bãi phải ở cảnh kết; vẽ bằng InstancedMesh
const S0 = [-3, 6];
const SEEDS = [{ x: S0[0], z: S0[1], ord: 0.4, pull: true, pk: 0.5, sc: 1.15, ry: 0.4 }];
for (let x = -14; x < -0.8; x += 1.55) for (let z = 2.8; z < 12.6; z += 1.5) { const X = x + (rnd() - 0.5) * 0.5, Z = z + (rnd() - 0.5) * 0.5; if (Math.hypot(X - S0[0], Z - S0[1]) < 1.0) continue; SEEDS.push({ x: X, z: Z, ord: rnd(), pull: X > -6.6, pk: clamp01((0.5 - X) / 7.5) * 0.9 + rnd() * 0.08, sc: 0.8 + rnd() * 0.5, ry: rnd() * 6 }); }
const NL = SEEDS.length; for (let x = 1.2; x < 10; x += 1.5) for (let z = 3.2; z < 10.4; z += 1.5) SEEDS.push({ x: x + (rnd() - 0.5) * 0.4, z: z + (rnd() - 0.5) * 0.4, right: true, rk: clamp01((Math.hypot(x - 3.2, z - 6.5)) / 9) * 0.9 + rnd() * 0.08, sc: 0.8 + rnd() * 0.5, ry: rnd() * 6 });
const stemG = new THREE.CylinderGeometry(0.014, 0.02, 0.46, 5); stemG.translate(0, 0.23, 0);
const lfG = BGU.mergeGeometries([[-0.085, 0.4, 0, 0.5], [0.085, 0.44, 0.01, -0.5], [0, 0.5, 0.06, 0], [0.02, 0.33, -0.07, 0.2]].map(([x, y, z, rz]) => { const g = new THREE.SphereGeometry(0.085, 7, 5); g.scale(1, 0.3, 0.55); g.rotateZ(rz); g.translate(x, y, z); return g; }));
const stemI = new THREE.InstancedMesh(stemG, BARK, SEEDS.length), leafI = new THREE.InstancedMesh(lfG, paint('#46a052', { roughness: 0.7, emissive: '#1d5a2a', emissiveIntensity: 0.55 }), SEEDS.length), holeI = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 10).rotateX(-Math.PI / 2), paint('#2f2620', { roughness: 0.9 }), SEEDS.length);
[stemI, leafI].forEach((m) => { m.castShadow = true; m.frustumCulled = false; A.add(m); }); holeI.frustumCulled = false; A.add(holeI);
// sóng bão: gờ sóng có bọt, chạy từ biển vào bờ
function waveGeo(w, nx = 46) { const prof = [[5.5, 0], [3.2, 0.22], [1.7, 0.78], [0.75, 1.0], [0.05, 0.94], [-0.32, 0.6], [-0.5, 0.22], [-0.95, 0]], np = prof.length, pos = [], col = [], idx = [], c = new THREE.Color();
  for (let ix = 0; ix <= nx; ix++) { const x = (ix / nx - 0.5) * w, k = 0.82 + 0.18 * Math.sin(x * 0.5) + 0.08 * Math.sin(x * 1.7 + 1), dz = 0.5 * Math.sin(x * 0.35) + 0.2 * Math.sin(x * 1.3);
    prof.forEach(([z, y], ip) => { pos.push(x, y * k, z + dz); c.set(y > 0.92 ? '#dcecff' : ip >= 5 ? '#7fa9cf' : y > 0.5 ? '#1f4f7f' : '#0c2746'); col.push(c.r, c.g, c.b); }); }
  for (let ix = 0; ix < nx; ix++) for (let ip = 0; ip < np - 1; ip++) { const a = ix * np + ip, b = a + np; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const waveM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.1, side: THREE.DoubleSide, emissive: '#12283f', emissiveIntensity: 0.35 });
const mkWaves = (cx) => [0, 1, 2].map(() => { const m = mesh(A, waveGeo(38), waveM, cx, 0, 0, false); m.visible = false; m.frustumCulled = false; return m; });
const WRM = mkWaves(19.3), WLM = mkWaves(-19.3);
const att = (z) => (z > 14 ? 1 : Math.max(0.02, Math.pow(Math.max(0, (z - 0.4) / 13.6), 1.25)));   // rừng làm sóng yếu dần
const lao = makeChar(A, LAO, LAOVAR, 2.85), chu = makeChar(A, CHU, CHUVAR, 3.05), vs = VS.map((f, i) => makeChar(A, f, VVAR, 2.7 + (i % 3) * 0.08)), hm = [101, 103].map((seed) => makeChar(A, { ...HMB, seed }, HMVAR, 2.8));

// =====================================================================
// BẢNG MẶT CẮT — sóng đi qua từng hàng rễ
// =====================================================================
const C = SETS.cut;
const cutBg = plane(C, 70, 60, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 1024, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h / 2, 720); r.addColorStop(0, '#2b6c8f'); r.addColorStop(0.55, '#123d5c'); r.addColorStop(1, '#061726'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,230,255,.1)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }), fog: false }), 0, 6, -7);
box(C, 34, 0.8, 4, paint('#6a5848', { roughness: 0.9 }), 0, -0.4, 0); box(C, 34, 0.12, 4.2, paint('#4d3f33', { roughness: 1 }), 0, -0.86, 0);
const cutWater = mesh(C, new THREE.BoxGeometry(34, 0.75, 3.6), new THREE.MeshStandardMaterial({ color: '#3f9be0', transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), 0, 0.375, 0, false); cutWater.renderOrder = 2;
const CTX = [7.2, 4.8, 2.4, 0, -2.4, -4.8]; CTX.forEach((x) => { const t = mangrove(C, x, 0, 1); t.g.scale.setScalar(0.62); });
const cwave = mesh(C, waveGeo(3.2, 10), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, side: THREE.DoubleSide, emissive: '#1c4f86', emissiveIntensity: 0.9 }), 0, 0.72, 0.2, false); cwave.rotation.y = Math.PI / 2; cwave.renderOrder = 3;
const ARW = CTX.map((x, i) => { const g = group(C, x + 1.2, 4.3, 0.4), m = lit('#ffb21e', 1.25), L = 2.6 * Math.pow(0.7, i); const s = cyl(g, 0.11, 0.11, L, m, 0, L / 2 + 0.42, 0, 10); s.castShadow = false; const hd = mesh(g, new THREE.ConeGeometry(0.3, 0.5, 14), m, 0, 0.2, 0, false); hd.rotation.x = Math.PI; g.rotation.z = -Math.PI / 2; return g; });
const lbl = (text, w, x, y, z, col = '#ffffff') => { const m = plane(C, w, w * 0.2, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 205, (g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.fillStyle = 'rgba(8,20,36,.88)'; g.beginPath(); g.roundRect(8, 8, W2 - 16, H2 - 16, 46); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.stroke(); g.fillStyle = col; g.font = '900 112px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W2 / 2, H2 / 2 + 6); }), transparent: true, depthWrite: false }), x, y, z); m.renderOrder = 9; return m; };
const lblRoot = lbl('RỄ ĐƯỚC', 2.3, 2.4, 0.45, 2.3), lblPow = lbl('SỨC SÓNG', 2.6, 1.2, 5.6, 0.6, '#ffcf5a'), lblEnd = lbl('CHỈ CÒN LĂN TĂN', 3.4, -4.4, 5.3, 2.6, '#7fd0ff');

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
let SEED = 0, HERO = -1, PULL = 0, REPL = 0, GROW = 0, RSEED = 0, FLOOD = 0, WRECK = 0, FLASH = 0, HML = 0, RIP = 0, WR = [], WL = [], CWX = 12, CL = [0, 0, 0];
const setWaves = (F) => { WR = [F, F + 11, F + 22].map((z) => [z, 6.2]); WL = [F, F + 11, F + 22].map((z) => [z, 4.6 * att(z)]); };
const grey = (a) => ({ hair: { color: mixHex('#6a645e', '#f1f1f4', a) }, face: { mustache: mixHex('#cfcfd4', '#ffffff', a) } });
const OLD = grey(1), MUD = { outfit: { color: '#7d6853', trim: '#6a5644', badge: '#6a5644' } };
const row = (hop) => [[-2.7, -3.5], [-1.2, -3.3], [0.4, -3.4], [1.9, -3.6]].forEach(([x, z], i) => vs[i].show(x, z, i % 2 ? 'point' : 'laugh', { hop: hop * (0.7 + (i % 3) * 0.25), hopF: 12 + i * 1.3 }));
const HOPS = [[-3.7, 5.8], [-2.2, 7.4], [-5.0, 8.6], [-1.6, 4.6], [-6.2, 6.4], [-3.2, 9.8], [-8.4, 4.2], [-10, 7.5]];
const T7 = Wt(7) - 0.15, T11 = Wt(11) - 0.1, CH = [-5.4, -3.3], LH = [-6.6, -3.9];

const SHOTS = [
  // --- câu 0: ông lão cắm cây con ---
  { t: 0, set: 'bai', mood: 'day', fov: [54, 46], kf: [[[-1.5, 0.5, 9.0], [-3.4, 1.0, 6.0]], [[-1.1, 0.75, 9.4], [-3.4, 1.25, 6.0]]],
    on(lt) { SEED = 0.45; HERO = lt < 0.75 ? 0 : easeBack((lt - 0.75) / 0.3); lao.show(-3.8, 5.7, 'plant', { face: S0, bow: lerp(0.5, 0.85, smooth(lt / 0.7)) - 0.3 * smooth((lt - 1.1) / 0.6), over: { prop: lt < 0.75 ? seedProp : null } }); } },
  { t: Wt(0, 8), set: 'bai', mood: 'day', fov: [58, 50], ease: 'lin', kf: [[[7, 7.5, 21], [-3, 0.4, 6]], [[4, 5.2, 17.5], [-3.5, 0.8, 5.5]]],
    on(lt) { SEED = 0.45 + 0.1 * ramp(lt, 0, 2); const k = smooth((lt - 1.2) / 0.4); lao.show(lerp(-3.8, -5.6, smooth(lt / 1.2)), 5.9, 'plant', { turn: lerp(-1.4, -1.0, k), walk: lt < 1.2 ? lt * 8 : undefined, bow: 0.1 + 0.65 * k, over: { prop: seedProp } }); } },
  { t: Wt(0, 15), set: 'bai', mood: 'day', fov: [62, 54], kf: [[[-4.9, 0.45, 8.6], [-5.5, 2.2, 5.9]], [[-5.2, 0.6, 8.9], [-5.5, 2.5, 5.9]]],
    on(lt) { SEED = 0.55; const [e, o] = sw(lt, 0.55, 'plant', 'wipe', 0.35); lao.show(-5.6, 5.9, e, { ...o, bow: 0.7 * (1 - smooth((lt - 0.3) / 0.5)) }); } },
  // --- câu 1: cả làng cười ---
  { t: Wt(1), set: 'bai', mood: 'day', fov: [80, 72], shake: 0.012, kf: [[[-2.6, 0.45, 2.4], [-1.4, 3.3, -3.4]], [[1.8, 0.6, 2.2], [0.8, 3.4, -3.4]]], on() { SEED = 0.55; row(0.16); }, focus: [-5.6, 5.9] },
  // --- câu 2: ông đáp ---
  { t: Wt(2), set: 'bai', mood: 'day', fov: [40, 34], kf: [[[-4.2, 2.1, 9.3], [-5.6, 2.45, 5.9]], [[-4.6, 2.2, 9.0], [-5.6, 2.5, 5.9]]],
    on(lt) { SEED = 0.55; const [e, o] = sw(lt, 0.2, 'calm', 'say', 0.3), k = smooth((lt - 0.9) / 0.6); lao.show(-5.6, 5.9, e, { ...o, turn: lerp(-0.4, 0.4, k), hturn: lerp(-0.7, 1.0, k) }); } },
  { t: Wt(2, 10), set: 'bai', mood: 'day', fov: [66, 58], kf: [[[-6.6, 0.35, 3.4], [-4.8, 1.6, 9]], [[-7.0, 0.5, 2.8], [-4.6, 2.0, 10]]],
    on(lt) { SEED = 0.55; lao.show(-5.6, 5.9, 'watch', { turn: Math.PI + 0.2, hturn: Math.PI + 0.2 + 0.35 * Math.sin(lt * 0.9) }); } },
  // --- câu 3: chủ đầm tôm ---
  { t: Wt(3), set: 'bai', mood: 'day', fov: [74, 64], roll: [-0.07, -0.11], kf: [[[5.4, LY + 0.3, 0.2], [6.3, LY + 2.6, -3.6]], [[5.9, LY + 0.45, 0.5], [6.3, LY + 2.7, -3.6]]],
    on() { chu.show(6.3, -3.6, 'laugh', { hop: 0.18, hopF: 11 }); vs[1].show(4.6, -4.4, 'laugh', { hop: 0.1 }); vs[3].show(8.1, -4.5, 'point', { hop: 0.1 }); }, focus: [5.6, 4] },
  { t: Wt(3, 8), set: 'bai', mood: 'day', fov: [60, 52], ease: 'lin', kf: [[[17, 7.5, -8.5], [6, 0.8, -3]], [[13.5, 6, -8], [3, 0.4, 0.5]]],
    on(lt) { const [e, o] = sw(lt, 0.3, 'idle', 'point', 0.3); chu.show(6.3, -3.6, e, { ...o, turn: Math.PI - 0.5 }); SEED = 0.55; lao.show(-5.6, 5.9, 'plant', { bow: 0.7, turn: -1.2 }); } },
  // --- câu 4: đêm nhổ cây ---
  { t: Wt(4) - 0.3, set: 'bai', mood: 'night', fov: [66, 58], shake: 0.008, kf: [[[-3.6, 0.32, 8.8], [-1.4, 1.3, 6.3]], [[-2.8, 0.45, 9.4], [-1.2, 1.5, 6.3]]],
    on(lt) { SEED = 0.55; PULL = 0.62 * ramp(lt, 0.4, 2.6); HML = 1; hm.forEach((c, i) => { const up = 0.5 + 0.5 * Math.sin(lt * 5 + i * 1.6); c.show([-1.7, 0.2][i], [6.0, 7.1][i], 'pull', { from: 'yank', k: 1 - up * 0.999, bow: 0.2 + 0.6 * (1 - up), turn: [0.95, -0.85][i] }); }); } },
  // --- câu 5: sáng ra, trồng lại ---
  { t: Wt(5) - 0.4, set: 'bai', mood: 'morning', fov: [60, 52], kf: [[[-7.8, 2.6, -0.4], [-3.5, 0.3, 7]], [[-7.2, 2.9, 0.4], [-3, 0.3, 8]]],
    on(lt) { SEED = 0.55; PULL = 1; lao.show(-6.3, 3.4, 'sad', { turn: Math.PI - 0.25, hturn: Math.PI - 0.25 + 0.5 * Math.sin(lt * 1.2), nod: 0.2 }); } },
  { t: Wt(5, 7), set: 'bai', mood: 'morning', fov: [54, 46], kf: [[[-1.2, 0.5, 9.2], [-3.4, 1.0, 6.0]], [[-1.7, 0.75, 9.5], [-3.4, 1.25, 6.0]]],
    on(lt) { SEED = 0.55; PULL = 1; HERO = lt < 0.7 ? 0 : easeBack((lt - 0.7) / 0.3); lao.show(-3.8, 5.7, 'plant', { face: S0, bow: 0.2 + 0.65 * smooth(lt / 0.6) - 0.25 * smooth((lt - 1.1) / 0.5), over: { prop: lt < 0.7 ? seedProp : null } }); } },
  // --- câu 6: hai mươi năm ---
  { t: Wt(6) - 0.2, set: 'bai', mood: 'day', fov: [56, 62], ease: 'lin', kf: [[[-1, 2.6, 19], [-5, 1.2, 5]], [[-2, 5.5, 25], [-6, 2.6, 3]]],
    on(lt, t) { const t1 = Wt(6, 5), fl = Math.floor(lt / 0.26), age = smooth(ramp(t, t1, T7 - 0.1)); SEED = 0.55 + 0.45 * ramp(t, this.t, t1); if (t < t1) { PULL = fl % 2 === 0 ? 1 : 0; } GROW = age;
      if (age < 0.72) { const hp = HOPS[fl % 8]; lao.show(hp[0], hp[1], 'plant', { bow: 0.7, turn: fl % 2 ? 1.1 : -1.1, over: grey(age) }); } } },
  // --- câu 7: hai nửa bờ ---
  { t: T7, set: 'bai', mood: 'day', grown: true, fov: [50, 46], ease: 'lin', kf: [[[-10, 24, 19], [-10, 0, 5]], [[0, 26, 17], [0, 0, 1]], [[10, 23, 14], [9, 0, -5]]], on() { chu.show(6.3, -3.6, 'idle', { turn: 0.2 }); } },
  // --- câu 8-11: đêm bão ---
  { t: Wt(8) - 0.6, set: 'bai', mood: 'storm', grown: true, fov: [70, 62], shake: 0.02, kf: [[[2.2, 2.0, -0.5], [3, 3.2, 30]], [[1.9, 2.4, -1.6], [3, 4.2, 30]]],
    on(lt, t) { setWaves(34 - lt * 6); FLASH = flashAt(t, [this.t + 0.5, this.t + 1.6]); } },
  { t: Wt(8, 6), set: 'bai', mood: 'storm', grown: true, fov: [76, 70], shake: 0.03, roll: [0.05, 0.09], kf: [[[17.5, LY + 0.5, -21], [11, 4.4, -2]], [[17.0, LY + 0.7, -21.8], [11, 5.2, -2]]],
    on(lt, t) { setWaves(9 - lt * 5); FLASH = flashAt(t, [this.t + 0.35]); chu.show(14.6, -11.4, 'scared', { turn: Math.PI - 0.3, hturn: Math.PI + 0.2, hop: 0.06, hopF: 15 }); } },
  { t: Wt(9) - 0.15, set: 'bai', mood: 'storm', grown: true, fov: [64, 58], shake: 0.035, kf: [[[23, 8, -2], [10, 1.2, -9]], [[21, 6.5, -5], [9, 1.2, -11]]],
    on(lt, t) { setWaves(1 - lt * 9); FLOOD = smooth(ramp(lt, 0.5, 2.2)); const k = ramp(lt, 0.2, 2.4); chu.show(lerp(14.6, 4, k), lerp(-11.4, -21, k), 'run', { walk: lt * 16, hop: 0.14, hopF: 16, turn: Math.PI - 0.5, bow: 0.2 }); FLASH = flashAt(t, [this.t + 0.9, this.t + 1.9]); } },
  { t: Wt(10) - 0.2, set: 'bai', mood: 'storm', grown: true, fov: [72, 66], ease: 'lin', shake: 0.02, kf: [[[-8, 3.2, 24], [-8, 1.6, 12]], [[-8, 2.3, 12.5], [-8, 1.3, 2]], [[-7.7, 1.9, 3.5], [-7.4, 1.6, -5]]],
    on(lt, t) { const cz = lerp(24, 3.5, clamp01(lt / (T11 - this.t))); WL = [[cz - 11.5, 4.6 * att(cz - 11.5)]]; WR = []; FLASH = flashAt(t, [this.t + 0.6]); } },
  { t: T11, set: 'bai', mood: 'storm', grown: true, fov: [60, 54], kf: [[[-3.5, LY + 0.2, -0.8], [-6.6, LY + 1.55, -4.3]], [[-3.9, LY + 0.3, -0.5], [-6.6, LY + 1.8, -4.3]]],
    on(lt) { RIP = 1; lao.show(-6.4, -3.9, 'watch', { over: OLD, turn: 0.3, hturn: 0.5 }); } },
  // --- câu 12-14: nguyên lý ---
  { t: Wt(12) - 0.4, set: 'cut', mood: 'cut', fov: [46, 40], kf: [[[5.5, 2.6, 15], [3, 1.6, 0]], [[2.5, 2.4, 12.5], [1.4, 1.5, 0]]], on(lt) { CWX = 12; CL = [ramp(lt, 0.5, 0.8), 0, 0]; } },
  { t: Wt(13), set: 'cut', mood: 'cut', fov: [50, 46], kf: [[[4, 3, 14.5], [3.4, 2.2, 0]], [[-0.5, 3, 14.5], [-1.4, 2.2, 0]]], on(lt) { CWX = lerp(10.5, -1.2, clamp01(lt / (Wt(14) - this.t))); CL = [1, ramp(lt, 0.1, 0.4), 0]; } },
  { t: Wt(14), set: 'cut', mood: 'cut', fov: [46, 40], kf: [[[-1.5, 2.8, 13.5], [-2.6, 1.9, 0]], [[-3.6, 2.6, 12.6], [-4.4, 2.0, 0]]], on(lt) { CWX = lerp(-1.2, -8.5, clamp01(lt / 1.7)); CL = [1, 1, ramp(lt, 1.0, 1.3)]; }, whip: -1 },
  // --- câu 15-17: sáng hôm sau ---
  { t: Wt(15) - 0.5, set: 'bai', mood: 'dawn', grown: true, wreck: true, fov: [62, 54], ease: 'lin', kf: [[[21, 6, 0], [11, 0.8, -10]], [[17, 4.5, -2], [9.5, 0.8, -12]]], on() {} },
  { t: Wt(15, 3), set: 'bai', mood: 'dawn', grown: true, wreck: true, fov: [52, 46], kf: [[[-8.2, LY + 0.5, 0.6], [-6.0, LY + 1.7, -3.6]], [[-7.9, LY + 0.7, 0.2], [-6.0, LY + 1.9, -3.6]]],
    on(lt) { chu.show(CH[0], CH[1], 'sorry', { over: MUD, face: LH, nod: 0.35, bow: 0.14 }); lao.show(LH[0], LH[1], 'calm', { over: OLD, face: CH }); } },
  { t: Wt(16), set: 'bai', mood: 'dawn', grown: true, wreck: true, fov: [36, 30], kf: [[[-8.5, LY + 1.9, 2.0], [-6.7, LY + 2.2, -3.9]], [[-8.2, LY + 2.0, 1.6], [-6.7, LY + 2.25, -3.9]]],
    on(lt) { lao.show(LH[0], LH[1], 'calm', { over: OLD, face: CH }); chu.show(CH[0], CH[1], 'sorry', { over: MUD, face: LH, nod: 0.3 }); } },
  { t: Wt(16, 5), set: 'bai', mood: 'dawn', grown: true, wreck: true, fov: [44, 38], kf: [[[-8.4, LY + 1.5, 1.0], [-6.0, LY + 1.7, -3.6]], [[-8.1, LY + 1.6, 0.6], [-6.0, LY + 1.8, -3.6]]],
    on(lt) { { const [e, o] = sw(lt, 0.25, 'calm', 'give', 0.35); lao.show(LH[0], LH[1], e, { ...o, over: { ...OLD, prop: seedProp }, face: CH }); } { const [e, o] = sw(lt, 0.9, 'sorry', 'take', 0.35); chu.show(CH[0], CH[1], e, { ...o, over: MUD, face: LH, nod: 0.3 * (1 - smooth((lt - 0.9) / 0.4)) }); } } },
  { t: Wt(17) - 0.3, set: 'bai', mood: 'sunrise', grown: true, wreck: true, fov: [58, 66], kf: [[[6.6, 1.5, 1.0], [3.3, 1.3, 6.6]], [[8.2, 4.5, -0.6], [3.2, 1, 7]], [[10, 10, -6], [2.2, 0.5, 9]]],
    on(lt) { RSEED = ramp(lt, 0.3, 3.6); lao.show(2.4, 6.2, 'plant', { over: { ...OLD, prop: seedProp }, bow: 0.55 + 0.2 * Math.sin(lt * 2.2), turn: 0.9 }); chu.show(4.3, 6.9, 'plant', { over: MUD, bow: 0.55 + 0.2 * Math.sin(lt * 2.2 + 1.5), turn: -0.9 }); } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
const DUM = new THREE.Object3D();
