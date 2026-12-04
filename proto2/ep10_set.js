// ====== tập 10 "Tiệm bi không ai đánh bạc": phố đêm neon + trong tiệm + quầy đổi thưởng + con hẻm ======  (FILE SINH bởi asm_ep10_set.py: sửa ep10_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// đêm theo số đo kênh mẫu: nền xanh tím đậm, đèn neon tạo vũng màu, vật tối vẫn có màu
MOOD.pho = { ...MOOD.night, sky: 'night', sun: ['#8f9cff', 0.9, [-6, 12]], hemi: 0.55, hemiC: '#7f7ae8', hemiG: '#3a2f5e', fog: 0.006, env: 0.35, tint: '#e8e2ff', lamp: 1, rain: 0, glare: 0 }; SUN_EL.pho = 0.8;
MOOD.tiem = { ...MOOD.pho, sun: ['#ffe8d0', 1.4, [-6, 14]], hemi: 0.75, hemiC: '#c09cff', hemiG: '#5a3a6e', fog: 0, env: 0.5, tint: '#fff2ff' }; SUN_EL.tiem = 0.95;
MOOD.quay = { ...MOOD.tiem, sun: ['#fff2dc', 1.8, [-6, 14]], hemi: 0.8, hemiC: '#d8b4ff' }; SUN_EL.quay = 0.95;
MOOD.hem = { ...MOOD.pho, sun: ['#7f8cff', 0.6, [6, 10]], hemi: 0.45, hemiC: '#6f6ae0', hemiG: '#2a2348', fog: 0.01 }; SUN_EL.hem = 0.9;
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
// TẬP 10 — phần chung (lấy từ tập 8, 9)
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
// ------------------------------ PHỐ ĐÊM + MẶT TIỀN TIỆM BI ------------------------------
const PD = SETS.pho, TI = SETS.tiem, QY = SETS.quay, HE = SETS.hem;
const neonMat = (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const nLight = (p, c, I, x, y, z, d = 12) => { const L = new THREE.PointLight(c, I, d, 1.6); L.position.set(x, y, z); p.add(L); return L; };
{ const road = flatTex(1024, 1024, '#2c3150', (g, w, h) => { for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${['255,90,180', '80,220,255', '255,210,90'][i % 3]},.10)`; g.beginPath(); g.ellipse(R9() * w, R9() * h, 40 + R9() * 90, 8 + R9() * 16, 0, 0, 7); g.fill(); } seam(g, 0, 40, w, 40, '#c9a94a', 10); }, [1, 1]);
  box(PD, 40, 0.2, 10, pm(road, { roughness: 0.35, metalness: 0.2 }), 0, -0.1, 8);
  const walk = flatTex(512, 512, '#545a78', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ['#575d7c', '#4f5573', '#5b6181'][(r * 3 + c) % 3]; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#3e4360', 4); seam(g, 0, i * 128, w, i * 128, '#3e4360', 4); } }, [16, 3]);
  box(PD, 40, 0.3, 6, pm(walk, { roughness: 0.6 }), 0, 0.05, 0); box(PD, 40, 0.32, 0.25, paint('#6b7090'), 0, 0.06, 3.0); }
// tiệm bi: mặt tiền rộng, biển chữ lớn phát sáng, viền đèn chạy, cửa kính sáng rực bên trong
{ const F = group(PD, 0, 0, -3.4); box(F, 13, 12, 0.4, paint('#3b2a5e', { roughness: 0.8 }), 0, 6, -0.3);
  const sg = label('パチンコ  777', 1024, 200, { bg: '#241726', color: '#ffe14a', font: '900 130px "Yu Gothic", "Meiryo", sans-serif' }); const S = plane(F, 11.4, 2.2, new THREE.MeshBasicMaterial({ map: sg }), 0, 9.6, 0.02); S.material.color.multiplyScalar(1.6);
  const sub = label('NEW MACHINES  新台入替', 1024, 140, { bg: '#d8262c', color: '#ffffff', font: '900 84px "Yu Gothic", "Segoe UI", sans-serif' }); const S2 = plane(F, 9.0, 1.2, new THREE.MeshBasicMaterial({ map: sub }), 0, 7.7, 0.02); S2.material.color.multiplyScalar(1.3);
  globalThis.LEDS = []; for (let i = 0; i < 40; i++) { const u = i / 40, x = -6.2 + (u < 0.5 ? u * 2 * 12.4 : (1 - u) * 2 * 12.4), y = u < 0.5 ? 11.4 : 0.5 + 0 * u; } // (đèn viền tạo bên dưới)
  for (let k = 0; k < 26; k++) { const x = -6.2 + k * 0.496; [11.6, 6.9].forEach((y) => { const s = sph(F, 0.09, neonMat(['#ff4fa0', '#ffe14a', '#4fd8ff'][k % 3], 1.8), x, y, 0.05); s.castShadow = false; LEDS.push(s); }); }
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b0').multiplyScalar(1.15) }); plane(F, 8.6, 4.8, glow, 0, 2.4, 0.01);
  const inside = ctex(512, 256, (g, w, h) => { g.fillStyle = '#ffe9b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = ['#ff4fa0', '#4fd8ff', '#ffe14a', '#7cff7a'][i % 4]; g.fillRect(20 + i * 54, 70, 40, 120); g.fillStyle = '#3b2a5e'; g.fillRect(16 + i * 54, 60, 48, 8); } });
  plane(F, 8.4, 4.6, new THREE.MeshBasicMaterial({ map: inside }), 0, 2.4, 0.03); [-4.3, -1.43, 1.43, 4.3].forEach((x) => box(F, 0.16, 4.9, 0.2, paint('#c9ced9', { metalness: 0.5, roughness: 0.3 }), x, 2.45, 0.08)); box(F, 8.9, 0.2, 0.22, paint('#c9ced9'), 0, 4.9, 0.08);
  nLight(PD, '#ff6ab4', 26, -3, 7, 0.5); nLight(PD, '#5fd8ff', 26, 3, 7, 0.5); nLight(PD, '#ffe2a0', 30, 0, 2.5, 0.8, 9); }
// hai bên: quán nhậu, cửa hàng tiện lợi, biển dọc neon; cửa sổ sáng vàng
const nightFacade = (col, cols, rows) => flatTex(512, 1024, col, (g, w, h) => { const cw = w / cols, rh = h / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const lit = R9() < 0.55; g.fillStyle = lit ? ['#ffd98a', '#ffe9b0', '#9fd4ff'][Math.floor(R9() * 3)] : '#262c51'; g.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.22, cw * 0.64, rh * 0.5); } for (let r = 1; r < rows; r++) seam(g, 0, r * rh, w, r * rh, 'rgba(20,10,40,.35)', 4); });
[[-11, 6.4, 15, '#433a6e', 'やきとり', '#d8262c'], [-17.4, 6, 19, '#2f3f6e', 'カラオケ', '#ff4fa0'], [11.2, 6.6, 17, '#4a3352', '居酒屋', '#ff8a1f'], [17.6, 6, 22, '#2e3a5c', '', '']].forEach(([x, w, h, col, sg, sc]) => { box(PD, w - 0.3, h, 5, pm(nightFacade(col, 3, Math.round(h / 2.4)), { roughness: 0.9 }), x, h / 2, -6);
  if (sg) { const s = plane(PD, 1.1, 4.4, new THREE.MeshBasicMaterial({ map: vsign(sg, sc, '#ffffff') }), x + w / 2 - 1.0, 6.4, -3.3); s.material.color.multiplyScalar(1.5); nLight(PD, sc, 10, x + w / 2 - 1.0, 6.4, -2.4, 7); }
  const aw = box(PD, w - 0.6, 0.18, 1.4, paint(['#d8262c', '#2f7de0', '#2e9d57'][Math.abs(Math.round(x)) % 3]), x, 4.3, -3.0); aw.rotation.x = 0.28; plane(PD, w - 1.2, 3.4, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(0.9) }), x, 1.9, -3.48); });
// đèn lồng đỏ, máy bán nước sáng, cột điện + dây, khe hẻm tối giữa hai nhà (x ≈ -7.7)
{ [[-9.2, 3.6], [-12.8, 3.6]].forEach(([x, y]) => { const l = sph(PD, 0.45, neonMat('#ff5a3a', 1.5), x, y, -2.6); l.scale.y = 1.3; l.castShadow = false; }); nLight(PD, '#ff5a3a', 8, -11, 3.4, -2.0, 6);
  const vm = group(PD, 7.2, 0, -2.4); rbox(vm, 1.9, 3.7, 1.4, paint('#f4f6fa', { roughness: 0.5 }), 0, 1.85, 0, 0.08); const t = flatTex(256, 256, '#e9f6ff', (q) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { q.fillStyle = ['#d8262c', '#2f7de0', '#f2a007', '#2e9d57', '#7d6bb8', '#e2668e'][(r * 2 + k) % 6]; q.fillRect(14 + k * 40, 20 + r * 78, 26, 52); } }); const vp = plane(vm, 1.6, 1.9, new THREE.MeshBasicMaterial({ map: t }), 0, 2.55, 0.72); vp.material.color.multiplyScalar(1.4); nLight(PD, '#cfe9ff', 8, 7.2, 2.4, -1.2, 5);
  [-14.5, 14.5].forEach((x) => { cyl(PD, 0.16, 0.2, 15, paint('#5d6273', { roughness: 0.9 }), x, 7.5, 2.2, 12); box(PD, 2.4, 0.14, 0.14, paint('#41465e'), x, 13.6, 2.2); });
  [13.6, 12.9].forEach((y, i) => { const pts = []; for (let k = 0; k <= 40; k++) { const x = -30 + k * 1.5; pts.push(new THREE.Vector3(x, y - 0.9 * Math.sin((((x + 14.5) % 29 + 29) % 29) / 29 * Math.PI), 2.2 + i * 0.3)); } PD.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#1b1630' }))); });
  box(PD, 1.6, 14, 4, paint('#141228', { roughness: 1 }), -7.75, 7, -6.2); }
const NIGHTCLOUD = [[-20, 22, -40, 18], [14, 26, -46, 22]].map(([x, y, z, s]) => { const c = spr(PD, '#8f86c8', 0.6, false, CLOUDTEX); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); return c; });

// ------------------------------ TRONG TIỆM: hai dãy máy pachinko ------------------------------
const MACH = [];
{ const carpet = flatTex(512, 512, '#5a2f6e', (g, w, h) => { for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffd24a', '#ff4fa0', '#4fd8ff'][i % 3]; const x = (i * 97) % w, y = (i * 53) % h; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,210,74,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); } }, [6, 10]);
  box(TI, 20, 0.2, 30, pm(carpet, { roughness: 1 }), 0, -0.1, 4); noSh(box(TI, 20, 0.2, 30, paint('#2a2342', { roughness: 1, emissive: '#2a2342', emissiveIntensity: 0.4 }), 0, 7.1, 4));
  NOINK(noSh(box(TI, 20, 7.2, 0.3, paint('#3b2a5e'), 0, 3.6, -8.2)));
  // trần: dải đèn
  for (let z = -6; z <= 12; z += 3) { const l = box(TI, 14, 0.08, 0.4, neonMat('#fff2d6', 1.4), 0, 6.95, z); l.castShadow = false; }
  const face = (k) => ctex(256, 512, (g, w, h) => { g.fillStyle = ['#d8262c', '#2f7de0', '#e0a92a', '#7d3bbf'][k % 4]; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(w / 2, 210, 110, 0, 7); g.fill(); g.fillStyle = '#1b1630'; g.fillRect(70, 150, 116, 90); g.fillStyle = ['#ffe14a', '#7cff7a', '#ff4fa0', '#4fd8ff'][k % 4]; g.font = '900 64px "Segoe UI"'; g.textAlign = 'center'; g.fillText('777', w / 2, 215); g.fillStyle = '#b9c0cc'; for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 40 + (i % 7) * 10; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, 210 + Math.sin(a) * r, 3, 0, 7); g.fill(); } g.fillStyle = '#c9ced9'; g.fillRect(30, 380, w - 60, 70); g.fillStyle = '#e8edf6'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(50 + i * 20, 400, 9, 0, 7); g.fill(); } g.fillStyle = '#ffe14a'; g.fillRect(0, 0, w, 26); });
  [-1, 1].forEach((side) => { for (let i = 0; i < 7; i++) { const z = -6 + i * 2.1, x = side * 3.4; const g = group(TI, x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    box(g, 1.9, 1.0, 0.9, paint('#2a2342'), 0, 0.5, 0); const cab = box(g, 1.8, 3.4, 0.7, paint('#c9ced9', { metalness: 0.4, roughness: 0.35 }), 0, 2.7, -0.05);
    const m = plane(g, 1.6, 3.1, new THREE.MeshBasicMaterial({ map: face(i + (side > 0 ? 2 : 0)) }), 0, 2.72, 0.31); m.material.color.multiplyScalar(1.25); MACH.push(m);
    const top = sph(g, 0.16, neonMat(['#ff4fa0', '#ffe14a', '#4fd8ff'][i % 3], 2.0), 0, 4.55, 0); top.castShadow = false;
    const st = group(g, 0, 0, 1.3); cyl(st, 0.36, 0.36, 0.14, paint('#d8262c', { roughness: 0.5 }), 0, 1.0, 0, 20); cyl(st, 0.05, 0.08, 1.0, paint('#c9ced9', { metalness: 0.5 }), 0, 0.5, 0, 8);
    if (i % 2 === 0) { const b = group(g, 0.7, 1.0, 0.6); cyl(b, 0.28, 0.22, 0.46, paint('#e8473c'), 0, 0.23, 0, 16); for (let k = 0; k < 7; k++) sph(b, 0.07, metal('#c9ced9', { roughness: 0.2 }), Math.cos(k) * 0.14, 0.5, Math.sin(k) * 0.14); } } });
  nLight(TI, '#ff6ab4', 18, -2.5, 4.5, 0); nLight(TI, '#5fd8ff', 18, 2.5, 4.5, 4); nLight(TI, '#ffe2a0', 22, 0, 5.5, 8, 14); }

// ------------------------------ QUẦY ĐỔI THƯỞNG ------------------------------
{ const fl = flatTex(512, 512, '#e7d6b8', (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? '#ead9bb' : '#ddcbab'; g.fillRect(c * 128, r * 128, 128, 128); } for (let i = 0; i <= 4; i++) { seam(g, i * 128, 0, i * 128, h, '#c4b08e', 3); seam(g, 0, i * 128, w, i * 128, '#c4b08e', 3); } }, [5, 5]);
  box(QY, 20, 0.2, 20, pm(fl, { roughness: 0.8 }), 0, -0.1, 3); NOINK(noSh(box(QY, 20, 7.2, 0.3, paint('#5a2f6e'), 0, 3.6, -4.2))); noSh(box(QY, 20, 0.2, 20, paint('#2a2342', { emissive: '#2a2342', emissiveIntensity: 0.4 }), 0, 7.1, 3));
  const sign = label('景品カウンター  PRIZE', 1024, 150, { bg: '#ffe14a', color: '#5a2f6e', font: '900 84px "Yu Gothic", "Segoe UI", sans-serif' }); const s = plane(QY, 8, 1.15, new THREE.MeshBasicMaterial({ map: sign }), 0, 5.9, -4.0); s.material.color.multiplyScalar(1.3);
  // quầy
  rbox(QY, 7.4, 1.3, 1.3, paint('#f4f1e8', { roughness: 0.5 }), 0, 0.65, 0.6, 0.06); box(QY, 7.6, 0.12, 1.5, paint('#d8262c'), 0, 1.36, 0.6);
  // kệ quà phía sau: hộp bánh, sô-cô-la, dầu gội; tủ kính miếng nhựa vàng
  const sh = group(QY, 0, 0, -3.4); [1.2, 2.5, 3.8].forEach((y) => box(sh, 7.4, 0.1, 1.0, paint('#c9ced9'), 0, y, 0)); [-3.7, 3.7].forEach((x) => box(sh, 0.1, 4.4, 1.0, paint('#c9ced9'), x, 2.2, 0));
  const boxC = ['#e2668e', '#2f7de0', '#f2a007', '#2e9d57', '#8a5a34', '#d8262c']; for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = -3.3 + k * 0.82, y = [1.25, 2.55, 3.85][r]; if (r === 1 && k % 3 === 1) { cyl(sh, 0.16, 0.18, 0.7, paint(['#7fd0ff', '#f6a5b8', '#b7d9a4'][k % 3], { roughness: 0.4 }), x, y + 0.35, 0, 14); cyl(sh, 0.07, 0.07, 0.16, paint('#ffffff'), x, y + 0.78, 0, 10); } else { const b = box(sh, 0.66, 0.5 + (k % 2) * 0.2, 0.6, paint(boxC[(r * 4 + k) % 6], { roughness: 0.7 }), x, y + 0.3 + (k % 2) * 0.1, 0); } }
  const cs = group(QY, 2.6, 1.42, 0.6); box(cs, 1.6, 0.6, 0.9, paint('#cfe6f0', { roughness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0.3, 0).userData.noInk = true; for (let k = 0; k < 12; k++) { const t = box(cs, 0.18, 0.05, 0.13, metal('#f2c230', { roughness: 0.25 }), -0.62 + (k % 6) * 0.25, 0.05, -0.2 + Math.floor(k / 6) * 0.38); t.rotation.y = (k % 3 - 1) * 0.15; }
  nLight(QY, '#ffe9c0', 30, 0, 5.5, 2.5, 14); nLight(QY, '#ff6ab4', 10, -5, 4, 1, 8); }

// ------------------------------ CON HẺM: ô cửa nhỏ không biển hiệu ------------------------------
let HAND10;
{ const wet = flatTex(512, 512, '#262c51', (g, w, h) => { for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(${['255,180,90', '120,200,255'][i % 2]},.12)`; g.beginPath(); g.ellipse((i * 113) % w, (i * 71) % h, 30 + (i % 5) * 14, 8, 0, 0, 7); g.fill(); } }, [3, 6]);
  box(HE, 8, 0.2, 24, pm(wet, { roughness: 0.25, metalness: 0.2 }), 0, -0.1, 4);
  const wall = (col) => flatTex(512, 512, col, (g, w, h) => { for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) { g.fillStyle = r % 2 ? shade9(col, 0.06) : shade9(col, -0.04); g.fillRect(c * 100 + (r % 2) * 50, r * 37, 96, 33); } for (let r = 0; r <= 14; r++) seam(g, 0, r * 37, w, r * 37, shade9(col, -0.25), 3); }, [3, 2]);
  box(HE, 0.4, 9, 24, pm(wall('#4a3f6e')), -3.2, 4.5, 4); box(HE, 0.4, 9, 24, pm(wall('#3d3552')), 3.2, 4.5, 4); NOINK(noSh(box(HE, 7, 9, 0.4, pm(wall('#3a3352')), 0, 4.5, -8)));
  // ống nước, cục nóng điều hoà, thùng rác, két bia
  cyl(HE, 0.12, 0.12, 9, metal('#8a93a6', { roughness: 0.5 }), -2.9, 4.5, -5, 10); cyl(HE, 0.1, 0.1, 9, metal('#8a93a6', { roughness: 0.5 }), 2.9, 4.5, 1.5, 10);
  [[-2.7, 3.6, -1.5], [2.7, 5.2, -3.6]].forEach(([x, y, z]) => { const a = group(HE, x, y, z); rbox(a, 0.8, 1.0, 1.4, paint('#c9ced9'), 0, 0, 0, 0.05); const f = cyl(a, 0.38, 0.38, 0.05, paint('#3a3352'), (x < 0 ? 0.41 : -0.41), 0, 0, 20); f.rotation.z = Math.PI / 2; });
  { const t = group(HE, 2.4, 0, 3.6); cyl(t, 0.42, 0.38, 1.1, paint('#2e5a8a'), 0, 0.55, 0, 16); cyl(t, 0.45, 0.45, 0.08, paint('#24456b'), 0, 1.12, 0, 16); }
  { const c = group(HE, -2.4, 0, 2.4); for (let k = 0; k < 3; k++) box(c, 0.9, 0.5, 0.7, paint(['#f2c230', '#2e9d57', '#d8262c'][k]), 0, 0.25 + k * 0.52, 0).rotation.y = k * 0.2; }
  // ô cửa nhỏ trên tường phải: khung, kính mờ sáng, khe đẩy tiền; một bóng đèn vàng phía trên
  const W = group(HE, 3.0, 0, -0.6); box(W, 0.3, 1.5, 1.5, paint('#2a2342'), 0, 3.1, 0); const gl = box(W, 0.05, 0.9, 1.1, neonMat('#ffe2a8', 1.1), -0.13, 3.25, 0); gl.castShadow = false; box(W, 0.4, 0.12, 1.2, paint('#c9ced9'), -0.1, 2.68, 0); box(W, 0.1, 0.1, 0.8, paint('#141228'), -0.16, 2.75, 0);
  const bulb = sph(HE, 0.14, neonMat('#ffd27a', 2.4), 2.6, 4.5, -0.6); bulb.castShadow = false; nLight(HE, '#ffc070', 14, 2.2, 4.2, -0.6, 7); nLight(HE, '#6f7aff', 6, 0, 7, 6, 14);
  // bàn tay bí ẩn: tay áo tối + chấm tay mực (giống tay nhân vật), cầm xấp tiền
  HAND10 = group(HE, 2.9, 2.82, -0.6); const arm = cyl(HAND10, 0.1, 0.1, 0.9, paint('#3d2530'), 0, 0, 0, 10); arm.rotation.z = Math.PI / 2; arm.position.x = -0.1; const hd = sph(HAND10, 0.15, paint('#241726'), -0.58, 0, 0); hd.castShadow = false;
  const bill = flatTex(256, 140, '#b7d9a4', (g, w, h) => { g.strokeStyle = '#5f8f50'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5f8f50'; g.beginPath(); g.arc(60, 70, 26, 0, 7); g.fill(); g.font = '900 44px "Segoe UI"'; g.fillText('¥', 160, 86); });
  [0, 1, 2].forEach((k) => { const b = plane(HAND10, 0.8, 0.45, new THREE.MeshStandardMaterial({ map: bill, side: THREE.DoubleSide, roughness: 0.9 }), -0.62 - k * 0.01, 0.02 + k * 0.012, 0.0); b.rotation.x = -0.6; b.rotation.z = k * 0.08; b.name = 'bill'; });
  HAND10.visible = false; }
// miếng nhựa (token) trong tay ông chú khi đẩy qua khe — dùng sprite 2D vàng
const TOKS = Array.from({ length: 3 }, () => { const m = box(HE, 0.16, 0.03, 0.12, metal('#f2c230', { roughness: 0.25 }), 0, -5, 0); m.castShadow = false; return m; });
// sprite kể chuyện
const QM10 = spr(QY, '#ffffff', 0, false, emo('❓')), YEN10 = spr(QY, '#ffffff', 0, false, emo('💴')), NOYEN = spr(QY, '#ffffff', 0, false, emo('🚫')), STAR10 = Array.from({ length: 5 }, () => spr(TI, '#ffffff', 0, false, emo('⭐'))), LAW10 = spr(PD, '#ffffff', 0, false, emo('🚔'));
[QM10, YEN10, NOYEN, LAW10, ...STAR10].forEach((s) => { s.renderOrder = 6; s.userData.noInk = true; });
// sơ đồ "ba cửa hàng" (câu 21-23): ba biển nổi trên phố, nối bằng mũi tên vòng
const TRI = group(PD, 0, 4.8, 1.4); { [['TIỆM BI', '#d8262c', -2.7], ['Ô CỬA', '#2e9d57', 0], ['CÔNG TY 3', '#2f7de0', 2.7]].forEach(([t9, c, x], i) => { const p = plane(TRI, 2.3, 0.85, new THREE.MeshBasicMaterial({ map: label(t9, 512, 180, { bg: c, color: '#ffffff', font: '900 92px "Segoe UI"', radius: 30 }), transparent: true, depthWrite: false }), x, 8.4, 0); p.userData.noInk = true; p.name = 'tri' + i; });
  [[-1.35, 9.0, 0], [1.35, 9.0, 0], [0, 7.6, Math.PI]].forEach(([x, y, r], i) => { const a = plane(TRI, 1.0, 0.5, new THREE.MeshBasicMaterial({ map: label('➜', 200, 100, { color: '#ffe14a', font: '900 90px "Segoe UI"' }), transparent: true, depthWrite: false }), x, y, 0.02); a.rotation.z = r; a.userData.noInk = true; a.name = 'arr' + i; }); TRI.visible = false; }

// ---------- vật tiền cảnh đặt theo máy quay + nhoè hậu cảnh theo cỡ cảnh (skill nguoi-que-3d-short) ----------
const FG = { bucket: group(TI, 0, -50, 0), shampoo: group(QY, 0, -50, 0), crate: group(HE, 0, -50, 0), cone: group(PD, 0, -50, 0) };
{ const b = FG.bucket; cyl(b, 0.42, 0.32, 0.7, paint('#e8473c'), 0, 0.35, 0, 18); for (let k = 0; k < 14; k++) sph(b, 0.09, metal('#c9ced9', { roughness: 0.2 }), Math.cos(k * 2.3) * 0.26 * ((k % 3) / 3 + 0.3), 0.74 + (k % 4) * 0.04, Math.sin(k * 2.3) * 0.26 * ((k % 3) / 3 + 0.3)); }
{ const b = FG.shampoo; cyl(b, 0.2, 0.22, 0.9, paint('#f6a5b8', { roughness: 0.4 }), 0, 0.45, 0, 16); cyl(b, 0.08, 0.1, 0.2, paint('#ffffff'), 0, 1.0, 0, 10); box(b, 0.22, 0.08, 0.06, paint('#ffffff'), 0.12, 1.1, 0); }
{ const c = FG.crate; for (let k = 0; k < 2; k++) box(c, 0.9, 0.5, 0.7, paint(['#f2c230', '#2e9d57'][k]), 0, 0.25 + k * 0.52, 0); }
{ const c = FG.cone; cyl(c, 0.05, 0.3, 0.9, paint('#ff8a1f'), 0, 0.45, 0, 14); cyl(c, 0.18, 0.22, 0.12, paint('#ffffff'), 0, 0.45, 0, 14); }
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


// ================== v2: mô hình CC0 của Kenney (mini-arcade, food-kit, furniture-kit, city-kit-commercial) cho map dày đồ hơn ==================
const GLTFL = new GLTFLoader(), KN = {};
await Promise.all([['mini-arcade', ['claw-machine', 'prize-wheel', 'prizes', 'cash-register', 'ticket-machine', 'gambling-machine', 'column', 'vending-machine', 'basketball-game']], ['food-kit', ['candy-bar', 'candy-bar-wrapper', 'chocolate', 'chocolate-wrapper', 'cookie', 'cookie-chocolate', 'soda-can', 'soda-bottle', 'can', 'carton', 'bag', 'soda-can-crushed', 'pizza-box', 'styrofoam']], ['furniture-kit', ['cardboardBoxClosed', 'cardboardBoxOpen', 'trashcan', 'lampWall', 'pottedPlant', 'plantSmall1']], ['city-kit-commercial', ['building-a', 'building-c', 'building-e', 'building-g', 'building-i', 'building-k', 'building-m', 'building-skyscraper-a', 'building-skyscraper-c', 'building-skyscraper-e']]]
  .flatMap(([kit, ns]) => ns.map(async (n) => { try { const g = await GLTFL.loadAsync(`./assets/kenney/${kit}/${n}.glb`); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); KN[n] = g.scene; } catch (e) { console.log('thieu mo hinh', kit, n); } })));
// đặt một mô hình: h = chiều cao (nhà, máy, cột) hoặc cạnh dài nhất (đồ vật nhỏ, dẹt), đáy chạm y
function kn(p, n, x, y, z, h, ry = 0) { const src = KN[n]; if (!src) return null; const b = new THREE.Box3().setFromObject(src), sz = b.getSize(new THREE.Vector3()), sc = h / Math.max(0.001, n.startsWith('building') || n === 'column' || n.endsWith('machine') || n === 'prize-wheel' || n === 'prizes' || n === 'trashcan' || n === 'basketball-game' ? sz.y : Math.max(sz.x, sz.y, sz.z)), m = src.clone(true); m.scale.setScalar(sc); m.position.set(x - (b.min.x + b.max.x) / 2 * sc * Math.cos(ry), y - b.min.y * sc, z + (b.min.x + b.max.x) / 2 * sc * Math.sin(ry)); m.rotation.y = ry; p.add(m); return m; }
// phố: dãy nhà cao phía xa (bóng nhà đêm) + nhà chọc trời mờ trong sương
[[-24, 'building-c', 18], [-16, 'building-g', 22], [-8, 'building-a', 16], [0, 'building-k', 26], [8, 'building-e', 20], [16, 'building-m', 24], [24, 'building-i', 18]].forEach(([x, n, h]) => kn(PD, n, x, 0, -15, h, 0));
[[-30, 'building-skyscraper-a', 48], [-6, 'building-skyscraper-c', 56], [20, 'building-skyscraper-e', 52], [38, 'building-skyscraper-a', 44]].forEach(([x, n, h]) => kn(PD, n, x, 0, -34, h, 0));
// cửa sổ sáng rải trên dãy nhà xa (đêm Tokyo): ô vuông phát sáng nhỏ
{ const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(1.1) }), 420); const M = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 420; i++) { const x = -30 + R9() * 60, y = 2 + R9() * 22, z = R9() < 0.6 ? -12.2 : -30.5; if (Math.abs(x) < 7 && z > -13) continue; M.makeTranslation(x, y, z); g.setMatrixAt(k++, M); } g.count = k; g.castShadow = false; g.userData.noInk = true; PD.add(g); }
// trong tiệm: cuối dãy có máy gắp thú, vòng quay giải thưởng, máy đổi vé, cột trang trí; thêm máy bóng rổ
kn(TI, 'claw-machine', -1.6, 0, -7.4, 4.4, 0); kn(TI, 'prize-wheel', 1.6, 0, -7.6, 4.8, 0); kn(TI, 'ticket-machine', 5.0, 0, -7.4, 3.2, 0); kn(TI, 'basketball-game', -5.4, 0, -7.0, 4.0, 0);
[-5.6, 5.6].forEach((x) => [-3, 3, 9].forEach((z) => kn(TI, 'column', x, 0, z, 7.0, 0)));
kn(TI, 'vending-machine', 5.6, 0, 12.0, 3.8, -Math.PI / 2);
// quầy đổi thưởng: kệ quà Kenney hai bên, máy tính tiền, đồ ăn vặt bày trước kệ và trên quầy
kn(QY, 'prizes', -5.4, 0, -2.6, 4.2, 0.3); kn(QY, 'prizes', 5.4, 0, -2.6, 4.2, -0.3); kn(QY, 'cash-register', -2.4, 1.42, 0.5, 0.75, 0.2); kn(QY, 'claw-machine', 6.6, 0, 1.6, 4.4, -0.6);
{ const items = ['candy-bar', 'chocolate', 'cookie', 'soda-can', 'soda-bottle', 'carton', 'cookie-chocolate', 'chocolate-wrapper', 'candy-bar-wrapper']; const sh = [1.25, 2.55, 3.85]; let i = 0;
  sh.forEach((y, r) => { for (let k = 0; k < 12; k++) { const n = items[(i++) % items.length]; kn(QY, n, -3.4 + k * 0.62, y + 0.05, -2.95, 0.34 + (n.startsWith('soda-bottle') ? 0.3 : 0), (k % 3 - 1) * 0.4); } });
  [[-1.2, 0.3], [-0.4, 0.7], [0.6, 0.4], [3.4, 0.5]].forEach(([x, z], k) => kn(QY, items[k * 2], x, 1.42, z, 0.3, k)); }
// hẻm: thùng các-tông, thùng rác, túi rác, hộp pizza, lon bẹp, đèn tường; dây điện chằng chịt; áp phích bong tróc
kn(HE, 'cardboardBoxClosed', -2.5, 0, -3.4, 0.9, 0.3); kn(HE, 'cardboardBoxOpen', -2.4, 0.9, -3.3, 0.7, -0.4); kn(HE, 'cardboardBoxClosed', 2.4, 0, -5.4, 1.0, 0.1); kn(HE, 'trashcan', -2.6, 0, 6.0, 1.4, 0.4); kn(HE, 'bag', -2.0, 0, 5.4, 0.7, 0.8); kn(HE, 'pizza-box', 1.8, 0, 6.6, 0.18, 0.5); kn(HE, 'soda-can-crushed', 0.6, 0, 4.2, 0.12, 1.2); kn(HE, 'styrofoam', -0.8, 0, 7.2, 0.2, 0.3);
kn(HE, 'lampWall', -3.0, 5.2, 2.0, 0.6, Math.PI / 2);
for (let i = 0; i < 7; i++) { const a = [-3.0, 3.4 + i * 0.4, -6 + i * 2.4], b = [3.0, 3.8 + (i % 3) * 0.5, -5 + i * 2.2], pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.5 * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u)); } HE.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#141228' }))); }
{ const poster = (bg, fg, t9) => flatTex(256, 360, bg, (g, w, h) => { g.fillStyle = fg; g.font = '900 60px "Yu Gothic", "Segoe UI", sans-serif'; g.textAlign = 'center'; [...t9].forEach((ch, i) => g.fillText(ch, w / 2, 90 + i * 70)); g.fillStyle = 'rgba(30,20,40,.25)'; g.beginPath(); g.moveTo(w, h); g.lineTo(w - 60, h); g.lineTo(w, h - 90); g.fill(); });
  [[-2.98, 2.6, -2.0, '#f2c230', '#d8262c', '出玉'], [-2.98, 2.9, 0.6, '#2f7de0', '#ffffff', 'ライブ'], [2.98, 2.4, 3.2, '#e2668e', '#ffffff', '激安'], [-2.98, 2.5, 3.8, '#ffffff', '#241726', '求人']].forEach(([x, y, z, bg, fg, t9]) => { const p = plane(HE, 0.9, 1.25, new THREE.MeshStandardMaterial({ map: poster(bg, fg, t9), roughness: 0.9 }), x, y, z); p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; p.rotation.z = (R9() - 0.5) * 0.15; }); }

const SIGN10 = spr(HE, '#ffffff', 0, false, label('CỬA HÀNG RIÊNG', 512, 130, { bg: '#2e9d57', color: '#ffffff', font: '900 64px "Segoe UI"', radius: 24 })); SIGN10.renderOrder = 6; SIGN10.userData.noInk = true;
const GIFT10 = spr(QY, '#ffffff', 0, false, emo('🎁')); GIFT10.renderOrder = 6; GIFT10.userData.noInk = true;
