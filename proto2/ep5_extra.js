// ====== phần thêm của tập 5 "Bỏng thì hai mươi phút" (ghép sau ep3_body.js: cùng ngôi làng, ban ngày) ======
[birdI, wingIL, wingIR, locI, heroB, heroL, HEROSET, FEASTG].forEach((m) => { m.visible = false; });
A.children.forEach((m) => { if (m.material === JARM && m.position.x < 0) m.visible = false; });   // dẹp chum trước cửa nhà bà để lấy chỗ diễn
// ---------- nhà bà cháu = nhà tranh số 0; toạ độ sân tính theo trục của nhà (lx: sang phải cửa, lz: ra trước cửa) ----------
const HOME = { x: -13, z: -5.2, ry: 0.55, w: 4.4, d: 3.4 }, HC = Math.cos(HOME.ry), HS = Math.sin(HOME.ry);
const HP = (lx, lz) => [HOME.x + lx * HC + lz * HS, HOME.z - lx * HS + lz * HC];
const HV = (lx, y, lz) => { const [x, z] = HP(lx, lz); return [x, land(x, z) + y, z]; };
const hgroup = (lx, lz, ry = 0) => { const [x, z] = HP(lx, lz), g = group(A, x, land(x, z), z); g.rotation.y = HOME.ry + ry; return g; };
const METAL = paint('#9aa3ad', { roughness: 0.35, metalness: 0.8 }), BRASS = paint('#c9a23c', { roughness: 0.3, metalness: 0.85 }), CEMENT = paint('#a7a59c', { roughness: 0.95 }), ALU = paint('#cfd4da', { roughness: 0.28, metalness: 0.85 });
const WATERM = new THREE.MeshStandardMaterial({ color: '#3f86b4', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 });
// ---------- bể nước + vòi ----------
const TANK = hgroup(4.9, 2.4, -0.25);
box(TANK, 2.1, 1.05, 1.3, CEMENT, 0, 0.52, 0); box(TANK, 2.24, 0.1, 1.44, STONE, 0, 1.08, 0); { const w = plane(TANK, 1.86, 1.06, WATERM, 0, 1.135, 0); w.rotation.x = -Math.PI / 2; w.castShadow = false; }
for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) box(TANK, 0.33, 0.012, 0.012, paint('#8d8a80'), -0.86 + k * 0.345 + (i % 2) * 0.16, 0.26 + i * 0.26, 0.656);
box(TANK, 1.5, 0.08, 1.2, CEMENT, -1.95, 0.04, 0.5);                                                    // sân rửa
const TAPL = [-1.95, 1.55, 0.55];                                                                       // miệng vòi (toạ độ trong TANK)
cyl(TANK, 0.035, 0.035, 1.62, METAL, -1.95, 0.81, 0.1, 10); { const p = cyl(TANK, 0.035, 0.035, 0.5, METAL, -1.95, 1.62, 0.33, 10); p.rotation.x = Math.PI / 2; } { const p = cyl(TANK, 0.03, 0.03, 0.9, METAL, -1.5, 0.9, 0.1, 8); p.rotation.z = Math.PI / 2; }
box(TANK, 0.09, 0.12, 0.12, BRASS, -1.95, 1.62, 0.55); cyl(TANK, 0.03, 0.036, 0.1, BRASS, ...TAPL, 10); { const h = box(TANK, 0.2, 0.025, 0.05, BRASS, -1.95, 1.72, 0.55); cyl(TANK, 0.012, 0.012, 0.08, BRASS, -1.95, 1.68, 0.55, 6); h.rotation.y = 0.5; }
{ const b = mesh(TANK, new THREE.LatheGeometry([[0.0, 0.0], [0.3, 0.0], [0.42, 0.24], [0.45, 0.26]].map(([r, y]) => new THREE.Vector2(r, y)), 22), new THREE.MeshStandardMaterial({ color: '#b9c0c8', roughness: 0.62, metalness: 0.5, side: THREE.DoubleSide }), TAPL[0], 0.09, TAPL[2]); const w = mesh(TANK, new THREE.CircleGeometry(0.39, 22), new THREE.MeshStandardMaterial({ color: '#4f93bd', roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.9 }), TAPL[0], 0.3, TAPL[2], false); w.rotation.x = -Math.PI / 2; }
TANK.updateMatrixWorld(true); const TAPW = new THREE.Vector3(...TAPL).applyMatrix4(TANK.matrixWorld);   // miệng vòi trong toạ độ thế giới
// gáo dừa + xô
{ const [x, y, z] = [0.55, 1.14, 0.2]; cyl(TANK, 0.14, 0.1, 0.13, WOOD.a, x, y + 0.07, z, 12); const s = cyl(TANK, 0.015, 0.015, 0.5, WOOD.dark, x + 0.3, y + 0.12, z, 6); s.rotation.z = Math.PI / 2 - 0.2; }
// ---------- bếp lò + ấm nước ----------
const BEP = hgroup(-2.7, 3.3, 0.3);
cyl(BEP, 0.3, 0.26, 0.36, paint('#9a5a3a', { roughness: 0.95 }), 0, 0.18, 0, 16); cyl(BEP, 0.22, 0.22, 0.02, lit('#ff6a1a', 1.6), 0, 0.365, 0, 16); [0, 2.1, 4.2].forEach((a) => box(BEP, 0.07, 0.07, 0.07, paint('#7a4428'), Math.cos(a) * 0.24, 0.4, Math.sin(a) * 0.24));
box(BEP, 0.9, 0.3, 0.26, WOOD.b, 0.95, 0.15, -0.3); for (let i = 0; i < 4; i++) { const l = cyl(BEP, 0.04, 0.045, 0.75, WOOD.dark, 0.75 + i * 0.13, 0.36 + (i % 2) * 0.07, -0.3, 6); l.rotation.x = Math.PI / 2; l.rotation.z = 0.2 * (i - 1.5); }
function kettle(p) { const g = group(p); const M = paint('#4b5059', { roughness: 0.4, metalness: 0.7 });
  mesh(g, new THREE.LatheGeometry([[0.0, 0.0], [0.2, 0.0], [0.25, 0.1], [0.23, 0.24], [0.14, 0.31], [0.0, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), 18), M); sph(g, 0.035, DARK, 0, 0.34, 0);
  const sp = cyl(g, 0.025, 0.045, 0.3, M, 0.3, 0.2, 0, 8); sp.rotation.z = -0.9; const h = torus(g, 0.17, 0.014, DARK, 0, 0.33, 0); h.scale.set(1, 1.1, 1); return g; }
const KET_ON = kettle(BEP); KET_ON.position.set(0, 0.42, 0);                                             // ấm trên bếp
const KET_DN = kettle(A); { const [x, y, z] = HV(-1.6, 0.2, 3.9); KET_DN.position.set(x, y, z); KET_DN.rotation.set(0, 0.7, 1.45); }   // ấm đổ nghiêng dưới sân
const PUD = mesh(A, new THREE.CircleGeometry(0.62, 26), new THREE.MeshStandardMaterial({ color: '#6a5a44', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.75 }), ...HV(-1.05, 0.045, 4.15), false); PUD.rotation.x = -Math.PI / 2; PUD.scale.set(1.3, 1, 1);
const steamTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.3)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const STEAM = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 })); A.add(s); return s; });
const STEAM_AT = [HV(-1.05, 0.1, 4.15), [BEP.position.x, BEP.position.y + 0.8, BEP.position.z]];
// chõng tre trước hiên + rổ rau
{ const g = hgroup(0.9, 3.0, 0.1); box(g, 1.9, 0.07, 0.95, WOOD.plank, 0, 0.5, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(g, 0.04, 0.045, 0.5, BAMB, a * 0.86, 0.25, b * 0.4, 6)); for (let i = 0; i < 9; i++) box(g, 0.012, 0.012, 0.95, WOOD.dark, -0.84 + i * 0.21, 0.54, 0); }
// ---------- trạm y tế xã (bên rìa tây cánh đồng) ----------
const TRAM = { x: -39.5, z: 12.5 }; { const g = group(A, TRAM.x, land(TRAM.x, TRAM.z) - 0.05, TRAM.z); g.rotation.y = Math.PI / 2; const WH = paint('#f2efe6', { roughness: 0.9 });
  box(g, 8.4, 0.3, 6.4, STONE, 0, 0.15, 0.3); box(g, 7.6, 3.3, 4.6, WH, 0, 1.95, 0); box(g, 7.64, 0.7, 4.64, paint('#7fb6a4', { roughness: 0.9 }), 0, 0.65, 0);
  plane(g, 1.2, 2.3, paint('#5a8f80', { roughness: 0.7 }), 0, 1.45, 2.306); [-2.4, 2.4].forEach((x) => { plane(g, 1.3, 1.1, new THREE.MeshBasicMaterial({ color: '#33414f' }), x, 2.1, 2.306); box(g, 1.42, 0.07, 0.06, WH, x, 1.52, 2.32); box(g, 0.05, 1.1, 0.03, WH, x, 2.1, 2.315); });
  [-3.9, -1.3, 1.3, 3.9].forEach((x) => box(g, 0.2, 3.1, 0.2, WH, x, 1.85, 3.2)); box(g, 8.2, 0.24, 0.3, WH, 0, 3.5, 3.2);
  const t = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f7a5c'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = '#e5262b'; c.fillRect(70, 98, 150, 60); c.fillRect(115, 53, 60, 150); c.fillStyle = '#1f7a5c'; c.font = '900 120px "Segoe UI"'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('TRẠM Y TẾ', 290, h / 2 + 6); });
  box(g, 4.6, 1.15, 0.1, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 4.78, 3.7); [-1.9, 1.9].forEach((x) => box(g, 0.1, 1.0, 0.1, WH, x, 3.9, 3.7));
  const r = hipRoof(g, 9.6, 8.2, 2.0, 4.6, TILE, { sag: 1.2, ru: 9, rv: 5 }); r.position.set(0, 3.6, 0.5);
  [0, 1].forEach((i) => box(g, 2.2 - i * 0.2, 0.15, 0.4, STONE, 0, 0.08 + i * 0.15, 3.75 - i * 0.3)); }
A.children.forEach((m) => { if (m.material === BAMB && m.position.x < 0) m.visible = false; });         // bỏ đoạn rào tre trước sân nhà bà (che chân nhân vật)
// giọt nước rơi từ vòi xuống chậu (TAPON = 1)
const DROPS = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: '#cfeaff', transparent: true, depthWrite: false, opacity: 0 })); A.add(s); return s; });
// bỏ cây cột hiên bên phải nhà bà (đứng chắn giữa máy quay và vòi nước ở các cảnh cận)
{ const HG = A.children.find((g) => g.isGroup && Math.abs(g.position.x - HOME.x) < 0.01 && Math.abs(g.position.z - HOME.z) < 0.01); if (!HG) throw new Error('khong thay nha ba'); let n = 0; HG.children.forEach((m) => { if (m.geometry && m.geometry.type === 'CylinderGeometry' && m.position.x > 1.5) { m.visible = false; n++; } }); if (n !== 1) throw new Error('cot hien = ' + n); }
