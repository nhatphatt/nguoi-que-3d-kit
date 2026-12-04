// ====== phần thêm của tập 4 "Ngọn đèn thứ bốn mươi mốt" (ghép sau ep3_body.js: cùng ngôi làng, ban đêm) ======
MOOD.khuya = { ...MOOD.night, skyK: [0.2, 0.3, 0.62], sun: ['#86a6f0', 0.55, [16, -20]], hemi: 0.13, fog: 0.011, env: 0.36, tint: '#96a2d6' };
[birdI, wingIL, wingIR, locI, heroB, heroL, HEROSET, FEASTG].forEach((m) => { m.visible = false; });
// ---------- đủ 40 nóc nhà: 10 nhà cũ + 30 nhà quanh cánh đồng ----------
const ALLH = [[-13, -5.2, 0.55], [-21, -11, 0.4], [-14, -22, 0.12], [20, -14, -0.45], [12.5, -22, -0.15], [25, -3.6, -0.8], [-27, -22, 0.3], [1.5, -29, 0], [27, -25, -0.3], [-30, -3, 0.9]].map(([x, z, ry], i) => [x, z, ry, 4.4 + (i % 3) * 0.6, 3.4 + (i % 2) * 0.4]);
{ const add = (x, z, ry) => { const i = ALLH.length, w = 4.4 + (i % 3) * 0.6, d = 3.4 + (i % 2) * 0.4; house(x, z, ry, w, d); ALLH.push([x, z, ry, w, d]); };
  [7, 15, 23, 31, 39, 46].forEach((z, k) => { add(-39.5 - (k % 2) * 7, z + (k % 2) * 2, Math.PI / 2 - 0.15 + (k % 3) * 0.15); add(39.5 + ((k + 1) % 2) * 7, z + 1.5, -Math.PI / 2 + 0.2 - (k % 3) * 0.15); });
  [11, 27, 43].forEach((z) => { add(-53, z, Math.PI / 2); add(53, z + 3, -Math.PI / 2); });
  [-26, -14, -3, 9, 21, 30].forEach((x, k) => add(x, 53 + (k % 2) * 5, Math.PI + (k % 3 - 1) * 0.2));
  [[-40, -13, 0.9], [40, -24, -0.7], [-39, -29, 0.5], [14, -34, -0.1], [-12, -36, 0.1], [41, -9, -1.0]].forEach(([x, z, ry]) => add(x, z, ry)); }
if (ALLH.length !== 40) throw new Error('so nha = ' + ALLH.length);
// ---------- mỗi nhà một ngọn đèn treo hiên: lõi sáng + quầng sáng ----------
const glowTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.55)'); r.addColorStop(0.5, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glow = (p, col, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.scale.setScalar(size); p.add(s); return s; };
const LAMPS = ALLH.map(([x, z, ry, w, d], i) => { const lz = d / 2 + 1.0, lx = -w * 0.18, c = Math.cos(ry), s = Math.sin(ry), g = group(A, x + lx * c + lz * s, land(x, z) + 1.95, z - lx * s + lz * c);
  cyl(g, 0.012, 0.012, 0.3, DARK, 0, 0.26, 0, 4); const core = mesh(g, new THREE.SphereGeometry(0.13, 12, 8), lit('#ffb24a', 2.4), 0, 0, 0, false); core.scale.y = 1.25; const spr = glow(g, '#ff9a3a', 3.4);
  let pl = null; if (i < 10) { pl = new THREE.PointLight('#ffa64a', 7, 10, 1.6); g.add(pl); } return { g, core, spr, pl }; });
// ---------- ngọn đèn thứ 41: ánh xanh tái, lơ lửng, sau nó là một cái bóng cao gầy ----------
const GH = group(A); const ghCore = mesh(GH, new THREE.SphereGeometry(0.1, 14, 10), lit('#dff5ea', 3.2), 0, 0, 0, false), ghSpr = glow(GH, '#a8e6cf', 3.4), ghL = new THREE.PointLight('#a8e6cf', 0, 16, 1.5); GH.add(ghL);
const ghTex = canvasTex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(4,6,12,.96)'); r.addColorStop(0.7, 'rgba(4,6,12,.8)'); r.addColorStop(1, 'rgba(4,6,12,0)'); g.fillStyle = r;
  g.beginPath(); g.ellipse(64, 50, 26, 34, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 78); g.quadraticCurveTo(14, 110, 22, 300); g.lineTo(30, 512); g.lineTo(98, 512); g.lineTo(106, 300); g.quadraticCurveTo(114, 110, 84, 78); g.closePath(); g.fill(); });
const ghSh = plane(A, 0.95, 3.8, new THREE.MeshBasicMaterial({ map: ghTex, transparent: true, depthWrite: false, opacity: 0 }), 0, 0, 0); ghSh.castShadow = false;
// ---------- đèn lồng của ông mõ (ánh sáng thật đi theo người) ----------
const ML_G = group(A); const mlL = new THREE.PointLight('#ffb45a', 0, 13, 1.5); ML_G.add(mlL); const mlSpr = glow(ML_G, '#ffa040', 1.5);
// ---------- trăng ----------
const moonM = mesh(scene, new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.4), fog: false }), 0, 0, 0, false); const moonGlow = glow(scene, '#8fa8e8', 150);
