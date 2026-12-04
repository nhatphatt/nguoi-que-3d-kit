// ====== tập 9 "Căn phòng đuổi việc": phố Tokyo sáng + văn phòng mở + phòng đuổi việc ======  (FILE SINH bởi asm_ep9_set.py: sửa ep9_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// ánh sáng theo số đo kênh mẫu: nắng ấm xiên, vùng tối xanh tím (ánh sáng môi trường màu oải hương), không đen
MOOD.pho = { ...MOOD.day, sky: 'day', sun: ['#fff1d8', 3.0, [-9, 12]], hemi: 0.75, hemiC: '#9fb0ff', hemiG: '#6a5a8a', fog: 0.004, env: 0.6, tint: '#ffffff', lamp: 0, rain: 0, glare: 0 }; SUN_EL.pho = 0.75;
MOOD.vp = { ...MOOD.pho, sun: ['#fff4e2', 2.4, [-6, 14]], hemi: 0.95, hemiC: '#b4b0ff', hemiG: '#7a6a8a', fog: 0, env: 0.5 }; SUN_EL.vp = 0.95;
MOOD.phong = { ...MOOD.vp, sun: ['#f6f1ff', 2.0, [-8, 14]], hemi: 0.85, hemiC: '#a3b4e8', hemiG: '#6a6a80', tint: '#f4f6ff' }; SUN_EL.phong = 0.9;
MOOD.phong2 = { ...MOOD.phong, sun: ['#d9e2ff', 1.2, [-8, 14]], hemi: 0.7, hemiC: '#8f9cd8', tint: '#dfe6ff' }; SUN_EL.phong2 = 0.9;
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
// TẬP 9 — phần chung (lấy từ tập 8)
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

// ------------------------------ PHỐ TOKYO BUỔI SÁNG ------------------------------
const PH = SETS.pho;
{ // đường nhựa + vạch qua đường, vỉa hè lát tấm
  const road = flatTex(1024, 1024, '#5d6273', (g, w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R9() < 0.5 ? '255,255,255' : '30,30,60'},.05)`; g.fillRect(R9() * w, R9() * h, 60 + R9() * 140, 30 + R9() * 70); } seam(g, 0, 40, w, 40, '#e8c64a', 10); }, [1, 1]);
  box(PH, 40, 0.2, 10, pm(road, { roughness: 0.9 }), 0, -0.1, 8);
  const walk = flatTex(512, 512, '#c9c2b4', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ['#cbc4b6', '#c3bcae', '#d0c9bb'][(r * 3 + c) % 3]; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#9d9586', 4); seam(g, 0, i * 128, w, i * 128, '#9d9586', 4); } }, [16, 3]);
  box(PH, 40, 0.3, 6, pm(walk, { roughness: 0.95 }), 0, 0.05, 0); box(PH, 40, 0.32, 0.25, paint('#b8b1a3'), 0, 0.06, 3.0);
}
// dãy nhà phía sau: mỗi nhà một màu, cửa sổ lưới kẻ mảnh, mái hiên, biển dọc chữ Nhật
const facade = (col, win, cols, rows, shop) => flatTex(512, 1024, col, (g, w, h) => { const cw = w / cols, rh = (h - 220) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.16, y = r * rh + rh * 0.2; g.fillStyle = win; g.fillRect(x, y, cw * 0.68, rh * 0.6); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, y + 4, cw * 0.12, rh * 0.52); seam(g, x, y, x + cw * 0.68, y, 'rgba(40,30,50,.45)', 4); seam(g, x + cw * 0.34, y, x + cw * 0.34, y + rh * 0.6, 'rgba(40,30,50,.35)', 3); g.fillStyle = 'rgba(40,30,50,.18)'; g.fillRect(x - 6, y + rh * 0.6, cw * 0.68 + 12, 8); }
  for (let r = 1; r < rows; r++) seam(g, 0, r * rh, w, r * rh, 'rgba(60,40,50,.22)', 4);
  g.fillStyle = shop; g.fillRect(0, h - 220, w, 220); g.fillStyle = '#9fc3e6'; g.fillRect(40, h - 180, w - 80, 170); seam(g, w / 2, h - 180, w / 2, h - 10, 'rgba(40,30,50,.5)', 5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(60, h - 170, 30, 150); });
const vsign = (txt9, bg, fg) => ctex(128, 512, (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 10); g.fill(); g.strokeStyle = 'rgba(40,20,30,.6)'; g.lineWidth = 6; g.stroke(); g.fillStyle = fg; g.font = '900 86px "Yu Gothic", "Meiryo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...txt9].forEach((ch, i) => g.fillText(ch, w / 2, 70 + i * 104)); });
const BLD = [[-17, 6, 14, '#e8d9bf', '#3f5f8f', 3, 5, '#7a4a3a', 'ラーメン', '#d8262c'], [-11, 6, 18, '#b9c7d9', '#2f4a73', 3, 7, '#4b5a73', '薬', '#2f7de0'], [-5, 6.4, 22, '#efe6d4', '#47648f', 4, 8, '#3a3f52', '', ''], [1.6, 7, 26, '#d8cbb6', '#355a8a', 4, 9, '#2d3b56', '', ''], [8.2, 6, 16, '#e3b9a3', '#3d5a85', 3, 6, '#6b3a34', 'カフェ', '#2e9d57'], [14.2, 6, 20, '#c4d2c4', '#36597f', 3, 7, '#41505f', '本', '#f2a007'], [20, 6, 13, '#e9dcc8', '#3f5f8f', 3, 5, '#7a4a3a', '', '']];
BLD.forEach(([x, w, h, col, win, cols, rows, shop, sg, sc]) => { const b = box(PH, w - 0.3, h, 5, pm(facade(col, win, cols, rows, shop), { roughness: 0.9 }), x, h / 2, -6);
  box(PH, w - 0.1, 0.35, 5.2, paint(shade9(col, -0.18)), x, h + 0.15, -6);                                   // gờ mái
  const aw = box(PH, w - 0.6, 0.18, 1.4, paint(['#2f7de0', '#d8262c', '#2e9d57', '#f2a007'][Math.floor(Math.abs(x)) % 4]), x, 4.3, -3.0); aw.rotation.x = 0.28;   // mái hiên
  if (sg) { const s = plane(PH, 1.0, 4.0, new THREE.MeshBasicMaterial({ map: vsign(sg, sc, '#ffffff') }), x + w / 2 - 0.9, 7.5, -3.3); s.material.color.multiplyScalar(0.92); box(PH, 0.08, 4.0, 0.08, paint('#3a3352'), x + w / 2 - 0.9, 7.5, -3.36); } });
// toà nhà công ty: cửa kính + bảng tên
{ const t = label('ミライ電子株式会社', 1024, 160, { bg: '#283049', color: '#f4f1e8', font: '900 92px "Yu Gothic", "Meiryo", sans-serif' }); plane(PH, 6.2, 0.95, new THREE.MeshBasicMaterial({ map: t }), 1.6, 5.4, -3.45);
  const dr = group(PH, 1.6, 0, -3.42); box(dr, 4.4, 4.2, 0.12, glassMat9(), 0, 2.1, 0); [-2.2, 0, 2.2].forEach((x) => box(dr, 0.16, 4.3, 0.18, paint('#3a3f52'), x, 2.15, 0.02)); box(dr, 4.6, 0.18, 0.2, paint('#3a3f52'), 0, 4.3, 0.02); }
function glassMat9() { return new THREE.MeshStandardMaterial({ color: '#8fb6d8', roughness: 0.15, metalness: 0.2 }); }
// máy bán nước tự động, cột điện + dây điện, đèn đường, cây, xe đạp, biển báo
{ const vm = (x, c) => { const g = group(PH, x, 0, -2.2); rbox(g, 1.9, 3.7, 1.4, paint(c, { roughness: 0.5 }), 0, 1.85, 0, 0.08); const t = flatTex(256, 256, '#f4f6fa', (q, w, h) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { q.fillStyle = ['#d8262c', '#2f7de0', '#f2a007', '#2e9d57', '#7d6bb8', '#e2668e'][(r * 2 + k) % 6]; q.fillRect(14 + k * 40, 20 + r * 78, 26, 52); q.fillStyle = '#ffffff'; q.fillRect(18 + k * 40, 30 + r * 78, 18, 14); } }); plane(g, 1.6, 1.9, new THREE.MeshBasicMaterial({ map: t }), 0, 2.55, 0.72); box(g, 1.2, 0.4, 0.1, paint('#2a2f3d'), 0, 0.75, 0.71); box(g, 0.3, 0.5, 0.06, paint('#c9ced9'), 0.6, 1.4, 0.72); }; vm(-8.2, '#d8262c'); vm(-6.1, '#f4f6fa');
  const pole = (x) => { cyl(PH, 0.16, 0.2, 15, paint('#a69f92', { roughness: 0.9 }), x, 7.5, 2.2, 12); box(PH, 2.4, 0.14, 0.14, paint('#7a7468'), x, 13.6, 2.2); box(PH, 1.8, 0.12, 0.12, paint('#7a7468'), x, 12.6, 2.2); cyl(PH, 0.22, 0.22, 0.6, paint('#5d6273'), x + 0.6, 11.6, 2.2, 12); };
  [-14, 4, 22].forEach(pole); [[13.6, 0], [12.6, 0.3], [13.6, 0.7]].forEach(([y, s], i) => { const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40, x = -30 + u * 60; pts.push(new THREE.Vector3(x, y - 0.9 * Math.sin(((x + 14) % 18 + 18) % 18 / 18 * Math.PI) + s * 0, 2.2 + (i - 1) * 0.25)); } const L = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2e2439' })); PH.add(L); });
  const tree = (x, z, s = 1) => { const g = group(PH, x, 0, z); g.scale.setScalar(s); cyl(g, 0.18, 0.26, 3.4, paint('#6b4630'), 0, 1.7, 0, 10); [[0, 4.2, 0, 1.5], [0.9, 3.7, 0.3, 1.1], [-0.9, 3.8, -0.2, 1.15], [0.2, 5.0, -0.2, 1.1]].forEach(([a, b, c, r], i) => { const l = sph(g, r, paint(i % 2 ? '#5aa84a' : '#4c9a45', { roughness: 0.9 }), a, b, c); l.scale.y = 0.85; }); box(g, 1.3, 0.12, 1.3, paint('#8a6a44'), 0, 0.06, 0); };
  tree(-9.6, 1.6, 0.9); tree(11.5, 1.6, 1); tree(-12.5, 1.6, 0.85);
  const lamp = (x) => { cyl(PH, 0.07, 0.09, 7, paint('#3a3352'), x, 3.5, 2.6, 10); const h = box(PH, 0.9, 0.18, 0.4, paint('#3a3352'), x + 0.35, 7, 2.6); sph(PH, 0.16, paint('#fff3d0', { emissive: '#fff3d0', emissiveIntensity: 0.3 }), x + 0.6, 6.85, 2.6); };
  lamp(-4.4); lamp(8.8);
  { const bk = group(PH, 5.6, 0, -1.6); [-0.6, 0.6].forEach((x) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 24), paint('#2e2439')); w.position.set(x, 0.56, 0); bk.add(w); }); box(bk, 1.3, 0.08, 0.08, paint('#2f7de0'), 0, 0.9, 0).rotation.z = 0.2; box(bk, 0.08, 0.8, 0.08, paint('#2f7de0'), -0.3, 0.8, 0).rotation.z = -0.3; box(bk, 0.4, 0.08, 0.2, paint('#2e2439'), -0.45, 1.25, 0); box(bk, 0.6, 0.3, 0.4, paint('#c9ced9'), 0.75, 1.15, 0); }
  { const st = group(PH, -12.6, 0, 2.6); cyl(st, 0.05, 0.05, 4.4, paint('#c9ced9'), 0, 2.2, 0, 8); const s = cyl(st, 0.55, 0.55, 0.06, paint('#2f7de0'), 0, 4.2, 0, 32); s.rotation.x = Math.PI / 2; const w = plane(st, 0.7, 0.7, new THREE.MeshBasicMaterial({ map: emo('🚶'), transparent: true }), 0, 4.2, 0.04); }
  // người đi đường (bóng dáng phẳng ở xa) để phố không trống: thêm ở shots bằng nhân vật thật
}
const SKYCLOUD = [[-24, 26, -40, 22], [6, 30, -50, 28], [30, 24, -44, 20]].map(([x, y, z, s]) => { const c = spr(PH, '#ffffff', 1, false, CLOUDTEX); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); return c; });

// ------------------------------ VĂN PHÒNG MỞ ------------------------------
const VP9 = SETS.vp;
const DESKS = [];
{ const carpet = flatTex(512, 512, '#6f7a96', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#6a7591' : '#75809b'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#5b6580', 3); seam(g, 0, i * 128, w, i * 128, '#5b6580', 3); } }, [10, 8]);
  box(VP9, 30, 0.2, 22, pm(carpet, { roughness: 1 }), 0, -0.1, 3);
  const wall = flatTex(512, 512, '#efe4cf', (g, w, h) => { g.fillStyle = '#e6d9c1'; g.fillRect(0, h * 0.78, w, h * 0.22); seam(g, 0, h * 0.78, w, h * 0.78, '#c9b99a', 5); }, [6, 1]);
  NOINK(noSh(box(VP9, 30, 6, 0.3, pm(wall), 0, 3, -8.15))); noSh(box(VP9, 0.3, 6, 22, pm(wall), -14.15, 3, 3)); noSh(box(VP9, 0.3, 6, 22, pm(wall), 14.15, 3, 3));
  noSh(box(VP9, 30, 0.2, 22, paint('#f4efe4', { roughness: 1, emissive: '#e9e2d2', emissiveIntensity: 0.55 }), 0, 6.1, 3));
  // cửa kính lớn ở tường sau nhìn ra phố
  const win = group(VP9, 4, 3.2, -7.98); plane(win, 16, 4.0, new THREE.MeshBasicMaterial({ map: cityDay(1024, 256, 3) }), 0, 0, 0); [-8, -4, 0, 4, 8].forEach((x) => box(win, 0.18, 4.2, 0.16, paint('#8a93a6'), x, 0, 0.08)); [-2.05, 2.05].forEach((y) => box(win, 16.4, 0.18, 0.16, paint('#8a93a6'), 0, y, 0.08));
  // đèn trần dạng tấm (phát sáng) — chỉ nguồn sáng thật mới loá
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const l = box(VP9, 2.4, 0.08, 0.9, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fffaf0').multiplyScalar(1.25) }), -9 + c * 6, 5.98, -5 + r * 5); l.castShadow = false; }
  // dãy bàn: mặt trắng, vách ngăn xanh, màn hình, bàn phím, cốc, giấy
  const top = paint('#f2f0ea', { roughness: 0.6 }), leg = paint('#8a93a6'), part = paint('#5f7fa8', { roughness: 0.95 });
  [[-6, -4.5], [0, -4.5], [6, -4.5], [-6, 0.5], [0, 0.5], [6, 0.5]].forEach(([x, z], i) => { const d = group(VP9, x, 0, z); DESKS.push(d);
    box(d, 4.6, 0.12, 2.0, top, 0, 1.5, 0); [[-2.1, -0.8], [2.1, -0.8], [-2.1, 0.8], [2.1, 0.8]].forEach(([a, b]) => box(d, 0.12, 1.45, 0.12, leg, a, 0.73, b)); box(d, 4.6, 0.7, 0.08, part, 0, 1.05, 0.95);
    const mon = group(d, 0, 1.56, 0.3); mon.rotation.y = Math.PI; K.monitor(mon, K.uiTex(['code', 'chart', 'mail', 'sheet'][i % 4]), 1.2, 0.74, 0, 0.62, 0); mon.scale.setScalar(1.1);
    const kb = group(d, 0, 1.56, -0.3); kb.scale.setScalar(2); K.keyboard(kb, 0, 0, 0); const mg = group(d, 1.4, 1.56, 0.1); mg.scale.setScalar(2.2); K.mug(mg, 0, 0, 0, ['#e8473c', '#2f7de0', '#f2a007'][i % 3]); const pp = group(d, -1.4, 1.56, 0.2); pp.scale.setScalar(2); K.papers(pp, 0, 0, 0, 0.3);
    const ch = group(VP9, x + 0.2, 0, z - 1.5); ch.scale.setScalar(1.35); K.chair(ch, 0, 0, 0, '#2f4f8a'); });
  // khung ảnh gia đình trên bàn cũ của "bạn" (bàn số 4)
  const fam = flatTex(256, 200, '#fbf6e6', (g, w, h) => { g.fillStyle = '#9fc3e6'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#7cbb48'; g.fillRect(14, h * 0.62, w - 28, h * 0.38 - 14); [[70, '#e2668e'], [128, '#2f7de0'], [186, '#f2a007']].forEach(([x, c], k) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, 82 - (k === 1 ? 10 : 0), 22, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 4; g.stroke(); g.fillStyle = c; g.fillRect(x - 18, 106 - (k === 1 ? 10 : 0), 36, 40); }); });
  const FAM = group(DESKS[4], -0.9, 1.56, -0.2); box(FAM, 0.62, 0.5, 0.05, paint('#8a5a34'), 0, 0.27, 0).rotation.x = -0.2; const fp = plane(FAM, 0.52, 0.4, new THREE.MeshBasicMaterial({ map: fam }), 0, 0.28, 0.04); fp.rotation.x = -0.2;
  // cây xanh, bảng trắng, đồng hồ, máy photo, tủ hồ sơ
  [[-13, 6], [13, -6.5], [-13, -6.5]].forEach(([x, z]) => { const g = group(VP9, x, 0, z); g.scale.setScalar(2.6); K.plant(g, 0, 0, 0, 1); });
  { const wb = flatTex(512, 300, '#fbfbf6', (g, w, h) => { g.strokeStyle = '#2f7de0'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 230); g.lineTo(150, 170); g.lineTo(250, 190); g.lineTo(380, 80); g.lineTo(470, 60); g.stroke(); g.fillStyle = '#d8262c'; g.font = '900 44px "Yu Gothic", sans-serif'; g.fillText('売上目標!', 40, 70); }); const b = group(VP9, -9, 3.4, -7.95); box(b, 5.2, 3.1, 0.1, paint('#c9ced9'), 0, 0, 0); plane(b, 4.9, 2.8, new THREE.MeshBasicMaterial({ map: wb }), 0, 0, 0.06); }
  { const fc = group(VP9, 12.2, 0, -6.5); [0, 1, 2].forEach((k) => { box(fc, 1.6, 1.1, 1.4, paint('#9aa6bb'), 0, 0.55 + k * 1.12, 0); box(fc, 0.5, 0.1, 0.06, paint('#3a3352'), 0, 0.8 + k * 1.12, 0.71); }); }
}

// ------------------------------ PHÒNG ĐUỔI VIỆC ------------------------------
const Q9 = SETS.phong;
let CLK9H, CLK9M, CLOUD9 = [], WIN9;
const QW = 7.2, QD = 6.5;  // rộng, sâu
{ const lino = flatTex(512, 512, '#d6c3a0', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#dcc9a6' : '#cfbb97'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#9f9b8a', 3); seam(g, 0, i * 128, w, i * 128, '#9f9b8a', 3); } g.fillStyle = 'rgba(90,80,60,.12)'; g.beginPath(); g.ellipse(300, 260, 90, 50, 0.4, 0, 7); g.fill(); }, [4, 4]);
  box(Q9, QW * 2 + 4, 0.2, QD + 10, pm(lino, { roughness: 0.95 }), 0, -0.1, 2);
  const wl = flatTex(512, 512, '#a9cfc0', (g, w, h) => { g.fillStyle = '#86b3a3'; g.fillRect(0, h * 0.72, w, h * 0.28); seam(g, 0, h * 0.72, w, h * 0.72, '#5f8f80', 5); g.fillStyle = 'rgba(120,110,80,.12)'; g.beginPath(); g.ellipse(380, 160, 40, 70, 0, 0, 7); g.fill(); }, [3, 1]);
  NOINK(noSh(box(Q9, QW * 2, 6, 0.3, pm(wl), 0, 3, -QD / 2 - 0.15))); noSh(box(Q9, 0.3, 6, QD + 6, pm(wl), -QW - 0.15, 3, 1.5)); noSh(box(Q9, 0.3, 6, QD + 6, pm(wl), QW + 0.15, 3, 1.5));
  noSh(box(Q9, QW * 2, 0.2, QD + 6, paint('#e9e6dc', { roughness: 1, emissive: '#dfe2dc', emissiveIntensity: 0.5 }), 0, 6.1, 1.5));
  // cửa sổ: trời xanh + mây trôi (mây là sprite thật sau kính, trôi theo thời gian)
  WIN9 = group(Q9, -2.6, 3.4, -QD / 2 + 0.02); const sky = ctex(512, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f8cdb'); gr.addColorStop(1, '#b8d0ec'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c4cbdc'; for (let x = 0; x < w; x += 70) { const bh = 40 + ((x * 7) % 60); g.fillRect(x, h - bh, 60, bh); } });
  plane(WIN9, 3.6, 2.7, new THREE.MeshBasicMaterial({ map: sky }), 0, 0, -0.02);
  CLOUD9 = [0, 1, 2].map((i) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: CLOUDTEX, transparent: true, depthWrite: false })); c.position.set(-1.2 + i * 1.3, 0.6 - i * 0.35, 0.0); c.userData.noInk = true; WIN9.add(c); return c; });
  [[0, 1.42, 3.9, 0.16], [0, -1.42, 3.9, 0.16], [0, 0, 0.12, 2.8]].forEach(([x, y, w, h]) => box(WIN9, w, h, 0.14, paint('#e9e6dc'), x, y, 0.06)); [-1.88, 1.88].forEach((x) => box(WIN9, 0.16, 3.0, 0.14, paint('#e9e6dc'), x, 0, 0.06)); box(WIN9, 4.1, 0.12, 0.5, paint('#e9e6dc'), 0, -1.52, 0.2);
  // đồng hồ treo tường
  const ck = group(Q9, 3.2, 4.6, -QD / 2 + 0.05); cyl(ck, 0.62, 0.62, 0.12, paint('#3a3352'), 0, 0, 0.04, 40).rotation.x = Math.PI / 2; const face = ctex(256, 256, (g) => { g.fillStyle = '#fbf8f1'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = '#241726'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } }); const cf = plane(ck, 1.08, 1.08, new THREE.MeshBasicMaterial({ map: face, transparent: true }), 0, 0, 0.11);
  CLK9H = group(ck, 0, 0, 0.13); box(CLK9H, 0.07, 0.32, 0.02, paint('#241726'), 0, 0.14, 0); CLK9M = group(ck, 0, 0, 0.14); box(CLK9M, 0.05, 0.46, 0.02, paint('#241726'), 0, 0.21, 0);
  // đèn tuýp trần
  { const l = box(Q9, 3.2, 0.1, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color('#f4fbff').multiplyScalar(1.2) }), 0, 5.95, -0.5); l.castShadow = false; }
  // cửa ra vào kính mờ bên phải
  { const d = group(Q9, QW - 0.02, 0, 1.2); box(d, 0.1, 4.3, 2.0, paint('#8a93a6'), 0, 2.15, 0); box(d, 0.12, 1.8, 1.4, paint('#cfdbe3', { roughness: 0.3 }), -0.02, 2.9, 0); sph(d, 0.08, paint('#c9a04a'), -0.1, 2.0, 0.7); }
  // lịch tường, chậu cây héo
  { const cal = flatTex(200, 260, '#fbf8f1', (g, w, h) => { g.fillStyle = '#d8262c'; g.fillRect(0, 0, w, 60); g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI"'; g.fillText('11月', 50, 44); g.strokeStyle = '#9a9a9a'; g.lineWidth = 2; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(10 + c * 26, 76 + r * 34, 26, 34); }); plane(Q9, 0.9, 1.2, new THREE.MeshBasicMaterial({ map: cal }), 5.6, 3.8, -QD / 2 + 0.03); }
  { const g = group(Q9, -6.3, 0, -2.4); cyl(g, 0.34, 0.26, 0.6, paint('#c4643c'), 0, 0.3, 0, 16); [[0.1, 1.2, 0.3], [-0.2, 1.0, -0.6], [0.3, 0.9, 1.0]].forEach(([x, y, a]) => { const s = cyl(g, 0.03, 0.03, 1.0, paint('#7a8a4a'), x, y, 0, 6); s.rotation.z = a; }); [[0.45, 1.4], [-0.6, 1.2], [0.7, 1.0]].forEach(([x, y]) => { const l = sph(g, 0.14, paint('#b8a24a'), x, y, 0); l.scale.set(1, 0.4, 0.7); }); }
}
// hai bàn trống + ghế: bàn ông chú (trái, sát góc) và bàn "bạn" (phải)
const QDESK = [[-3.0, -0.4], [1.2, -0.4]].map(([x, z]) => { const d = group(Q9, x, 0, z); box(d, 3.4, 0.12, 1.8, paint('#d9d2c2', { roughness: 0.7 }), 0, 1.5, 0); [[-1.55, -0.75], [1.55, -0.75], [-1.55, 0.75], [1.55, 0.75]].forEach(([a, b]) => box(d, 0.1, 1.45, 0.1, paint('#8a93a6'), a, 0.73, b)); box(d, 3.4, 0.9, 0.06, paint('#c9c2b2'), 0, 0.9, 0.85); return d; });
const QCHAIR = [[-3.0, -1.9], [1.2, -1.9]].map(([x, z]) => { const g = group(Q9, x, 0, z); g.scale.setScalar(1.35); K.chair(g, 0, 0, 0, '#5d6273'); return g; });
// đồ của ông chú trên bàn: cốc trà, tờ báo gấp; biến mất khi ông ấy "đi"
const CHUSTUFF = group(QDESK[0], 0, 1.56, 0); { const m = group(CHUSTUFF, 0.9, 0, 0.2); m.scale.setScalar(2.2); K.mug(m, 0, 0, 0, '#2e9d57'); const p = group(CHUSTUFF, -0.6, 0, 0.1); p.scale.setScalar(2); K.papers(p, 0, 0, 0, -0.4); }
const QSEAT = 0.9;   // cao mặt ghế

// ---------- vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh (skill nguoi-que-3d-short) ----------
const FG = { plant: group(VP9, 0, -50, 0), files: group(VP9, 0, -50, 0), dry: group(Q9, 0, -50, 0), cup: group(Q9, 0, -50, 0) };
{ const g = group(FG.plant, 0, 0, 0); g.scale.setScalar(3.2); K.plant(g, 0, 0, 0, 1); }
{ const c = ['#2f7de0', '#d8262c', '#f2a007', '#2e9d57']; c.forEach((col, i) => { const b = box(FG.files, 0.16, 1.0, 0.8, paint(col, { roughness: 0.8 }), -0.36 + i * 0.2, 0.5, 0); b.rotation.z = i === 3 ? -0.25 : 0; }); box(FG.files, 1.1, 0.06, 0.9, paint('#9aa6bb'), -0.1, 0.0, 0); }
{ const g = FG.dry; cyl(g, 0.3, 0.22, 0.5, paint('#c4643c'), 0, 0.25, 0, 16); [[0.08, 0.9, 0.3], [-0.16, 0.8, -0.5]].forEach(([x, y, a]) => { const s = cyl(g, 0.025, 0.025, 0.9, paint('#7a8a4a'), x, y, 0, 6); s.rotation.z = a; }); }
{ const g = group(FG.cup, 0, 0, 0); g.scale.setScalar(4); K.mug(g, 0, 0, 0, '#e8473c'); }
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

// đôi chân 3D gác lên bàn (thẻ 2D không vẽ được chân duỗi về phía máy): ống quần + giày, đặt theo ghế/bàn
// đôi chân 3D gác lên bàn — khớp nét vẽ thẻ 2D (skill: chân dày ~0.055 bề rộng đầu, bàn chân dài ~0.2): que mảnh màu mực pha màu áo + bàn chân nhỏ
const feetUp = (parent, x, col) => { const g = group(parent, x, 0, 0); const leg = paint(col, { roughness: 0.9 }), shoe = paint('#241726', { roughness: 0.7 });
  [-0.11, 0.11].forEach((dx) => { const a = new THREE.Vector3(dx, 1.7, -1.5), b = new THREE.Vector3(dx * 1.6, 1.66, 0.2), m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 8), leg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m);
    const sh = rbox(g, 0.12, 0.13, 0.26, shoe, dx * 1.6, 1.68, 0.27, 0.05); sh.rotation.x = -0.5; });
  g.visible = false; return g; };
const FEET = { chu: feetUp(Q9, -3.0, '#4c3427'), ban: feetUp(Q9, 1.2, '#50475a') };

// ================== v2 (sau duyệt): phố đông hơn, phòng có vệt nắng + đồ cũ, đạo cụ kể chuyện ==================
// xe chạy trên đường (vị trí x cập nhật theo thời gian trong ep9_update.js)
const car9 = (col, z) => { const g = group(PH, 0, 0, z); rbox(g, 4.4, 1.0, 2.0, paint(col, { roughness: 0.45 }), 0, 0.95, 0, 0.25); rbox(g, 2.4, 0.9, 1.8, paint('#cfe0ee', { roughness: 0.2 }), -0.2, 1.8, 0, 0.2); rbox(g, 2.5, 0.12, 1.9, paint(col), -0.2, 2.28, 0, 0.05);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, s]) => { const w = cyl(g, 0.42, 0.42, 0.3, paint('#2e2439'), x, 0.42, s * 0.95, 18); w.rotation.x = Math.PI / 2; }); sph(g, 0.14, paint('#fff4c8', { emissive: '#fff4c8', emissiveIntensity: 0.6 }), 2.2, 1.05, 0.6); sph(g, 0.14, paint('#fff4c8', { emissive: '#fff4c8', emissiveIntensity: 0.6 }), 2.2, 1.05, -0.6); return g; };
const CARS = [car9('#d8262c', 6.4), car9('#f4f1e8', 10.2), car9('#2f7de0', 6.4)];
// biển hiệu đèn (sáng thật nên được loá nhẹ) ở tầng trệt
[[-17, '営業中', '#f2a007'], [8.2, 'OPEN', '#e2668e']].forEach(([x, t9, c]) => { const m = plane(PH, 2.2, 0.7, new THREE.MeshBasicMaterial({ map: label(t9, 512, 160, { bg: '#241726', color: c, font: '900 96px "Yu Gothic", "Segoe UI", sans-serif' }) }), x + 1.2, 3.6, -3.2); m.material.color.multiplyScalar(1.3); });
// phòng đuổi việc: vệt nắng từ cửa sổ đổ lên sàn (hình thang ấm, cộng sáng), thùng giấy, kệ trống, áp phích ố
const SUNPATCH = (() => { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(2.6, 3.4); sh.lineTo(-0.6, 3.4); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-2.6, 0.015, -QD / 2 + 0.2); m.userData.noInk = true; Q9.add(m); return m; })();
{ [[5.4, 0, -2.4, 0.2], [5.9, 0, -1.2, -0.15], [5.6, 1.15, -2.2, 0.35]].forEach(([x, y, z, r]) => { const g = group(Q9, x, y, z); g.rotation.y = r; box(g, 1.3, 1.1, 1.0, paint('#c8955a', { roughness: 0.9 }), 0, 0.55, 0); box(g, 1.32, 0.08, 0.3, paint('#e8d6a8'), 0, 1.06, 0); });
  const sh = group(Q9, -6.6, 0, 0.8); [0, 1, 2, 3].forEach((k) => box(sh, 0.9, 0.08, 2.2, paint('#9aa6bb'), 0, 0.4 + k * 1.1, 0)); [-1.05, 1.05].forEach((z) => box(sh, 0.9, 3.8, 0.08, paint('#8a93a6'), 0, 1.9, z));
  const po = flatTex(256, 360, '#e9dfc6', (g, w, h) => { g.fillStyle = '#d8b25a'; g.fillRect(16, 16, w - 32, 170); g.fillStyle = '#241726'; g.font = '900 54px "Yu Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('がんばろう!', w / 2, 240); g.fillStyle = 'rgba(140,110,60,.25)'; g.beginPath(); g.ellipse(190, 300, 50, 30, 0.3, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 100, 46, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 6; g.stroke(); });
  const pp = plane(Q9, 1.3, 1.8, new THREE.MeshBasicMaterial({ map: po }), 0.4, 3.9, -QD / 2 + 0.03); pp.rotation.z = 0.05; }
// tờ báo (câu 27): đặt trên bàn số 2 ở văn phòng, máy quay đặc tả
const NEWS = group(VP9, 1.4, 1.58, 0.9); { const t = flatTex(768, 1024, '#f1ead8', (g, w, h) => { g.fillStyle = '#241726'; g.font = '900 120px "Yu Gothic", sans-serif'; g.fillText('追い出し部屋', 40, 150); g.fillStyle = '#c0392b'; g.fillRect(40, 180, w - 80, 10); g.fillStyle = '#241726'; g.font = '900 70px "Segoe UI"'; g.fillText('"PHÒNG ĐUỔI VIỆC"', 40, 280); g.fillStyle = '#8f98a6'; g.fillRect(40, 330, 330, 260); g.fillStyle = '#d8d2c0'; g.fillRect(60, 350, 290, 220); for (let i = 0; i < 16; i++) g.fillRect(400, 340 + i * 26, 320 - (i % 3) * 30, 10); for (let i = 0; i < 12; i++) g.fillRect(40, 630 + i * 28, w - 80 - (i % 4) * 40, 10); }); const n = plane(NEWS, 1.6, 2.1, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0.01, 0); n.rotation.x = -Math.PI / 2; n.rotation.z = 0.12; NEWS.visible = false; }
// bảng luật (câu 25-26): giá vẽ đứng ở văn phòng
const LAWB = group(VP9, 9.5, 0, -4.0); { const t = flatTex(512, 640, '#fbfbf6', (g, w, h) => { g.fillStyle = '#283049'; g.fillRect(0, 0, w, 110); g.fillStyle = '#ffffff'; g.font = '900 44px "Segoe UI"'; g.textAlign = 'center'; g.fillText('LUẬT LAO ĐỘNG NHẬT', w / 2, 52); g.font = '800 34px "Segoe UI"'; g.fillText('Điều 16', w / 2, 94); g.fillStyle = '#241726'; g.font = '800 40px "Segoe UI"'; ['ĐUỔI VIỆC PHẢI CÓ', 'LÝ DO KHÁCH QUAN', '& HỢP LẼ THƯỜNG'].forEach((l, i) => g.fillText(l, w / 2, 190 + i * 56)); g.fillStyle = '#c0392b'; g.font = '900 64px "Segoe UI"'; g.fillText('KHÔNG THÌ', w / 2, 430); g.fillText('VÔ HIỆU', w / 2, 500); });
  [-0.9, 0.9].forEach((x) => { const l = box(LAWB, 0.1, 5.0, 0.1, paint('#8a5a34'), x, 2.4, 0); l.rotation.z = x > 0 ? -0.08 : 0.08; }); box(LAWB, 2.6, 3.3, 0.1, paint('#c9ced9'), 0, 3.4, 0.05); plane(LAWB, 2.4, 3.0, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 0.11); }
const STAMP = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.75), new THREE.MeshBasicMaterial({ map: label('VÔ HIỆU', 512, 220, { border: '#c0392b', bw: 18, color: '#c0392b', font: '900 120px "Segoe UI"' }), transparent: true, depthWrite: false })); m.position.set(0, 2.5, 0.2); m.rotation.z = -0.2; m.userData.noInk = true; LAWB.add(m); m.visible = false; return m; })();
// sprite kể chuyện
const QM9 = spr(Q9, '#ffffff', 0, false, emo('❓')), SPK9 = Array.from({ length: 5 }, () => spr(Q9, '#ffffff', 0, false, emo('✨'))), MAIL9 = spr(Q9, '#ffffff', 0, false, emo('📭')), CAL9 = spr(Q9, '#ffffff', 0, false, label('3 NĂM', 256, 120, { bg: '#c0392b', color: '#ffffff', font: '900 70px "Segoe UI"', radius: 20 })), ZT9 = label('Z', 128, 128, { color: '#ffffff', font: '900 100px "Segoe UI"' }), ZZ9 = Array.from({ length: 3 }, () => spr(Q9, '#e8eeff', 0, false, ZT9)), LAWI = spr(VP9, '#ffffff', 0, false, emo('⚖️'));
[QM9, MAIL9, CAL9, LAWI, ...SPK9, ...ZZ9].forEach((s) => { s.renderOrder = 6; s.userData.noInk = true; });
