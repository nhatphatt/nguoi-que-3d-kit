// =====================================================================
// TẬP 11 "Cái mũi cứu London" (1858): bờ sông Thames + toà quốc hội (SETS.song), phòng họp (SETS.hop),
// phố London (SETS.pho), công trường cống (SETS.cong). Chất liệu PBR CC0 Poly Haven (có bản đồ gồ ghề) + mô hình CC0 Kenney.
// Tỉ lệ: nhân vật cao ~3.4 đơn vị (~1.7 m) => 1 đơn vị ~ 0.5 m.
// =====================================================================
const SO = SETS.song, HO = SETS.hop, PS = SETS.pho, CG = SETS.cong;
const P = (name, rep, o = {}) => Wd.pbr(name, rep, o);
const STONE = (rep, c = '#e8d6a8') => P('castle_brick_02_white', rep, { color: c });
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
  [-1, 1].forEach((side) => { const x = side * 14.9; box(HO, 0.3, 6, 40, P('dark_wooden_planks', [10, 2], { color: '#8a5a34' }), x, 3, 2); box(HO, 0.3, 12, 40, STONE([10, 3]), x, 12, 2); for (let z = -12; z <= 16; z += 7) { const w = plane(HO, 3.2, 7.5, new THREE.MeshStandardMaterial({ map: GWINL, emissive: '#ffe8b0', emissiveIntensity: 0.6 }), x - side * 0.2, 11.5, z); w.rotation.y = -side * Math.PI / 2; } });
  box(HO, 30, 18, 0.3, STONE([8, 4]), 0, 9, -18); box(HO, 30, 0.4, 40, P('dark_wooden_planks', [6, 8], { color: '#5a3a22' }), 0, 18, 2);
  for (let x = -12; x <= 12; x += 3) box(HO, 0.4, 0.6, 40, OAK, x, 17.6, 2);
  // rèm cửa sổ (sẽ đổi màu thành vải tẩm vôi ở câu 7) — tấm vải gợn sóng
  globalThis.CURT = []; [-1, 1].forEach((side) => { for (let z = -12; z <= 16; z += 7) { const geo = new THREE.PlaneGeometry(4.0, 8.4, 20, 1); const pz = geo.attributes.position; for (let k = 0; k < pz.count; k++) pz.setZ(k, 0.18 * Math.sin(pz.getX(k) * 5)); geo.computeVertexNormals(); const c = mesh(HO, geo, new THREE.MeshStandardMaterial({ color: '#7a1f2a', roughness: 0.9, side: THREE.DoubleSide }), side * 14.5, 11.4, z); c.rotation.y = -side * Math.PI / 2; CURT.push(c); } });
  // ban công trên (lan can gỗ) hai bên
  [-1, 1].forEach((side) => { box(HO, 3, 0.3, 40, OAK, side * 13.4, 7.2, 2); for (let z = -17; z <= 21; z += 0.8) box(HO, 0.12, 1.1, 0.12, OAK, side * 12, 7.9, z); box(HO, 0.2, 0.15, 40, OAK, side * 12, 8.5, 2); });
  // ghế chủ toạ có mái che Gothic + bàn giữa có chuỳ vàng + hộp văn kiện
  const SP = group(HO, 0, 0, -16); box(SP, 3.2, 1.2, 2.4, OAK, 0, 0.6, 0); box(SP, 3.2, 5.5, 0.4, OAK, 0, 3.2, -1.0); box(SP, 4.2, 0.4, 3.2, OAK, 0, 6.2, -0.2); for (let k = -1; k <= 1; k++) { const s = mesh(SP, new THREE.ConeGeometry(0.35, 3.2, 4), OAK, k * 1.6, 8.0, 0.6); s.rotation.y = Math.PI / 4; } box(SP, 2.2, 0.8, 1.6, LEATHER, 0, 1.6, 0.2);
  const TB = group(HO, 0, 0, -6); box(TB, 3.4, 1.6, 9, OAK, 0, 0.8, 0); box(TB, 3.6, 0.12, 9.2, paint('#2f6b45'), 0, 1.66, 0); cyl(TB, 0.12, 0.12, 2.4, BRASS, 0.4, 1.86, 0.5, 10).rotation.x = Math.PI / 2; sph(TB, 0.28, BRASS, 0.4, 1.86, 1.8); [[-1, -2.6], [-1, 2.6]].forEach(([dx, dz]) => { box(TB, 0.9, 0.5, 1.2, paint('#8a5a34'), dx, 1.97, dz); box(TB, 0.9, 0.06, 1.2, BRASS, dx, 2.24, dz); });
  for (let k = 0; k < 6; k++) { const pp = box(TB, 0.8, 0.02, 1.0, paint('#f4efe0'), -0.6 + (k % 3) * 0.5, 1.73 + k * 0.004, -3 + Math.floor(k / 3) * 1.3); pp.rotation.y = R11() - 0.5; }
  // đèn chùm khí đốt
  [-8, 4, 14].forEach((z) => { const g = group(HO, 0, 15.5, z); cyl(g, 0.04, 0.04, 2.4, IRON, 0, 1.2, 0, 6); torus(g, 1.4, 0.08, BRASS, 0, 0, 0).rotation.x = Math.PI / 2; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; sph(g, 0.16, new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: 1.2 }), Math.cos(a) * 1.4, 0.25, Math.sin(a) * 1.4); } const L = new THREE.PointLight('#ffd9a0', 6, 16, 1.6); L.position.y = -0.5; g.add(L); });
}

// ============================== PHỐ LONDON 1858 ==============================
{ box(PS, 80, 0.2, 9, P('cobblestone_floor_01', [16, 2]), 0, -0.1, 2.5); [-1, 1].forEach((s) => { box(PS, 80, 0.32, 4, P('old_stone_wall', [20, 1], { color: '#bdb39e' }), 0, 0.06, 2.5 + s * 6.5); box(PS, 80, 0.36, 0.3, STONE([20, 1], '#a89a80'), 0, 0.08, 2.5 + s * 4.6); });
  const SHOPS = ['BAKER', 'APOTHECARY', 'BUTCHER', 'TAILOR', 'TEA ROOM', 'CHANDLER', 'GROCER'], winT = canvasTex(128, 192, (g) => { g.fillStyle = '#f1ead8'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#2b3550'; g.fillRect(14, 14, 100, 164); g.strokeStyle = '#f1ead8'; g.lineWidth = 7; [[64, 14, 64, 178], [14, 96, 114, 96], [14, 55, 114, 55], [14, 137, 114, 137]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); g.fillStyle = 'rgba(160,200,240,.3)'; g.fillRect(20, 20, 20, 150); });
  [-1, 1].forEach((side) => { for (let i = 0; i < 9; i++) { const x = -32 + i * 8, z = 2.5 - side * 11.0, H = 15 + (i % 3) * 2.4, hs = group(PS, x, 0, z); if (side > 0) hs.rotation.y = Math.PI;
    box(hs, 7.8, H, 6, P(i % 2 ? 'red_brick_03' : 'brick_4', [3, 4], { color: i % 3 ? '#ffffff' : '#e8d8c0' }), 0, H / 2, 0);
    box(hs, 8.0, 0.5, 6.4, STONE([3, 1]), 0, H - 0.2, 0); box(hs, 8.0, 0.35, 6.3, STONE([3, 1]), 0, 5.2, 0);
    const roof = mesh(hs, new THREE.CylinderGeometry(0.01, 4.5, 3.4, 4, 1), P('roof_slates_02', [3, 2], { color: '#5f6a76' }), 0, H + 1.7, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95);
    [[-2.2], [2.2]].forEach(([dx]) => { cyl(hs, 0.55, 0.6, 2.6, P('red_brick_03', [1, 1]), dx, H + 2.6, -1.2, 8); for (let k = 0; k < 3; k++) cyl(hs, 0.13, 0.16, 0.6, paint('#b0643c'), dx - 0.3 + k * 0.3, H + 4.2, -1.2, 8); });
    for (let f = 0; f < 2; f++) [-2.2, 0, 2.2].forEach((dx) => { const w = plane(hs, 1.5, 2.4, new THREE.MeshStandardMaterial({ map: winT, roughness: 0.5 }), dx, 7.6 + f * 3.8, 3.02); box(hs, 1.9, 0.18, 0.4, STONE([1, 1]), dx, 6.25 + f * 3.8, 3.1); });
    // mặt tiền cửa hàng tầng trệt: kính lớn, cửa, biển hiệu, mái hiên
    box(hs, 7.6, 4.6, 0.3, paint(['#2f4f3a', '#6b2a2a', '#283a6b', '#5a3a22'][i % 4], { roughness: 0.6 }), 0, 2.4, 3.05); plane(hs, 4.2, 2.6, new THREE.MeshStandardMaterial({ map: winT, roughness: 0.3, color: '#ffe8c0' }), -1.4, 2.4, 3.22); box(hs, 1.4, 3.4, 0.2, paint('#3a2a1e'), 2.4, 1.7, 3.2); sph(hs, 0.08, BRASS, 2.0, 1.8, 3.32);
    const sg = plane(hs, 6.4, 0.9, new THREE.MeshBasicMaterial({ map: label(SHOPS[(i + (side > 0 ? 3 : 0)) % SHOPS.length], 512, 72, { bg: '#1e1a14', color: '#e0b040', font: '700 50px Georgia' }) }), 0, 4.55, 3.22); sg.material.color.multiplyScalar(0.95);
    if (i % 2 === 0) { const aw = box(hs, 6.6, 0.12, 1.8, paint(['#c0392b', '#2e5a8a', '#e8d6a8'][i % 3], { roughness: 0.9 }), 0, 4.0, 3.9); aw.rotation.x = 0.35; }
    const smk = spr(PS, '#a8a49a', 0.4, false); smk.position.set(x + (side > 0 ? 2.2 : -2.2), H + 5, z); smk.scale.set(3, 3, 1); smk.userData.base = [smk.position.x, smk.position.y, R11() * 10]; SMOKES.push(smk); } });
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
{ box(CG, 80, 0.2, 40, P('brown_mud_02', [12, 6]), 0, -0.1, 0);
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
