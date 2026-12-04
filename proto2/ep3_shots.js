// ---------- đạo cụ thêm cho phim: lông vũ rơi, bàn tính rơi dưới đất ----------
const featTex = canvasTex(128, 48, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#b9895a'; g.beginPath(); g.moveTo(6, h / 2); g.quadraticCurveTo(w * 0.45, -6, w - 6, h / 2); g.quadraticCurveTo(w * 0.45, h + 6, 6, h / 2); g.fill(); g.fillStyle = '#f1e6d2'; g.beginPath(); g.moveTo(6, h / 2); g.quadraticCurveTo(w * 0.3, 8, w * 0.5, h / 2); g.quadraticCurveTo(w * 0.3, h - 8, 6, h / 2); g.fill(); g.strokeStyle = '#5a3d22'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 8, h / 2); g.stroke(); });
const FEATM = new THREE.MeshStandardMaterial({ map: featTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
const FEATH = Array.from({ length: 14 }, () => { const m = mesh(A, new THREE.PlaneGeometry(0.2, 0.075), FEATM, 0, 0, 0, false); m.visible = false; return m; });
const ABAC = group(A, 10.15, VY + 0.03, -2.2); { const t = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#e9d8b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a4a21'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 9; g.beginPath(); g.moveTo(12, 54); g.lineTo(w - 12, 54); g.stroke(); for (let i = 0; i < 6; i++) { const x = 40 + i * 35; g.strokeStyle = '#3b2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 16); g.lineTo(x, h - 16); g.stroke(); [34, h - 30, h - 52, h - 80].forEach((y, j) => { g.fillStyle = j ? '#b3202c' : '#2a2622'; g.beginPath(); g.ellipse(x, y, 14, 9, 0, 0, 7); g.fill(); }); } });
  const b = box(ABAC, 0.62, 0.05, 0.39, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 0, 0); ABAC.rotation.y = 0.7; ABAC.rotation.z = 0.05; }

// =====================================================================
// DÒNG THỜI GIAN
// =====================================================================
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
let FLASH = 0, RICE = 0, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
const bang = (lt, f = 17, ph = 0) => ({ from: 'cheer', k: 0.5 + 0.5 * Math.sin(lt * f + ph) });
const T5 = Wt(5), D5 = (Wt(6) - 0.1 - T5) / 3;
const solo = (c, x, z, lt, ph) => c.show(x, z, 'bang', { ...bang(lt, 19, ph), hop: 0.16, hopF: 15 });
const KD = [KX - 0.58 * 4.4, KZ + 0.81 * 4.4];   // điểm đứng trước cửa kho
const BOY = [0, 3.2], SHO = [0.31, 0.24 + 0.99, 3.3];   // cậu bé ở cảnh kết + vị trí vai

const SHOTS = [
  // --- câu 0: ngôi làng và cánh đồng lúa chín ---
  { t: 0, set: 'lang', mood: 'gold', birds: 'roof', fov: [56, 52], ease: 'lin', kf: [[[17, 15, 47], [0, 2, -2]], [[13, 8.5, 37], [0, 2, -4]]],
    on() { truong.show(-1.2, -1.4, 'proud'); vs[0].show(-4.2, -2.2, 'idle', { turn: 0.5 }); vs[1].show(3, -3, 'idle', { turn: -0.4 }); be.show(1.2, 0.2, 'happy'); } },
  // --- câu 1: kẻ thù là chim sẻ ---
  { t: Wt(1) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [36, 30], kf: [[[3.0, 1.38, 9.66], [2.6, 1.31, 9]], [[2.92, 1.37, 9.58], [2.6, 1.31, 9]]],
    on(lt) { HB = { p: [HSPOT[0], HSPOT[1] + 1.078, HSPOT[2]], ry: 0.9 + 0.3 * smooth((lt - 0.9) / 0.3), peck: Math.max(0, Math.sin(lt * 9)) * (lt < 0.9 ? 1 : 0), s: 1 }; } },
  // --- câu 2: trưởng làng tính ---
  { t: Wt(2) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [58, 50], roll: [-0.05, -0.08], kf: [[[KD[0] - 2.4, 1.0, KD[1] + 2.6], [KD[0], 2.7, KD[1]]], [[KD[0] - 2.1, 1.15, KD[1] + 2.9], [KD[0], 2.8, KD[1]]]],
    on(lt) { truong.show(KD[0], KD[1], 'calc', { bow: 0.12 + 0.05 * Math.sin(lt * 9), nod: 0.2 }); } },
  { t: Wt(2, 4), set: 'lang', mood: 'gold', birds: 'field', fov: [48, 42], kf: [[[6.4, 3.0, 14.6], [2.2, 0.5, 6.4]], [[5.8, 2.7, 13.8], [2.2, 0.5, 6.4]]], on() {} },
  // --- câu 3: cả vạn con ---
  { t: Wt(3) - 0.1, set: 'lang', mood: 'gold', birds: 'roof', fov: [54, 48], ease: 'lin', kf: [[[-1.6, 1.9, -0.6], [-0.5, 3.0, -14]], [[-1.2, 2.5, -1.6], [-0.5, 6.4, -14]]],
    on(lt) { truong.show(2.6, -6.2, 'order', { turn: -0.6, hturn: -0.9 }); vs[3].show(-3.4, -6.4, 'idle', { turn: 0.5 }); } },
  // --- câu 4: cả làng ra đồng ---
  { t: Wt(4) - 0.15, set: 'lang', mood: 'gold', birds: 'roof', fov: [70, 62], shake: 0.01, kf: [[[0.5, 1.0, 8.4], [0, 1.9, 1]], [[0.3, 1.1, 9.4], [0, 1.9, 2]]],
    on(lt) { const d = lt * 2.6; be.show(0.1, 1.6 + d, 'bang', { ...bang(lt, 16), walk: lt * 15, hop: 0.06 }); [[-0.42, 0.2], [0.45, -0.9], [-0.4, -2.0], [0.42, -3.1]].forEach(([x, z], i) => vs[i].show(x, z + d, 'bang', { ...bang(lt, 15, i), walk: lt * 14 + i, hop: 0.05 })); truong.show(2.4, -1.6, 'order', { turn: 0.5 }); } },
  // --- câu 5: gõ nồi, gõ chảo, gõ trống (3 nhát cắt nhanh) ---
  { t: T5 - 0.05, set: 'lang', mood: 'gold', birds: 'air', fov: [74, 70], shake: 0.03, roll: [0.07, 0.1], kf: [[[-1.3, 0.55, 7.5], [-0.42, 2.25, 5.6]], [[-1.2, 0.6, 7.4], [-0.42, 2.3, 5.6]]], on(lt) { solo(vs[0], -0.42, 5.6, lt, 0); } },
  { t: T5 + D5, set: 'lang', mood: 'gold', birds: 'air', fov: [74, 70], shake: 0.03, roll: [-0.08, -0.11], kf: [[[1.4, 0.55, 6.4], [0.45, 2.25, 4.5]], [[1.3, 0.6, 6.3], [0.45, 2.3, 4.5]]], on(lt) { solo(vs[1], 0.45, 4.5, lt, 1); } },
  { t: T5 + D5 * 2, set: 'lang', mood: 'gold', birds: 'air', fov: [78, 72], shake: 0.035, roll: [0.05, 0.08], kf: [[[0.3, 0.5, 9.6], [-0.1, 2.1, 7.2]], [[0.25, 0.55, 9.5], [-0.1, 2.15, 7.2]]], on(lt) { solo(vs[2], -0.55, 7.0, lt, 2); solo(be, 0.5, 7.5, lt, 3); } },
  // --- câu 6: chim bay mãi ---
  { t: Wt(6) - 0.1, set: 'lang', mood: 'gold', birds: 'air', fov: [80, 76], shake: 0.012, kf: [[[-3.4, 0.6, 8.2], [1.5, 6.0, 1]], [[-3.0, 0.7, 7.6], [1.5, 7.5, 1]]],
    on(lt) { [[-1.6, 4.4], [1.5, 3.4], [-0.4, 2.2], [0.6, 5.8]].forEach(([x, z], i) => vs[i].show(x, z, 'bang', { ...bang(lt, 16, i), hop: 0.12, hopF: 11 + i, turn: [0.5, -0.5, 0.3, -0.3][i] })); be.show(0.2, 6.8, 'bang', { ...bang(lt, 18), hop: 0.16, hopF: 14 }); } },
  // --- câu 7: kiệt sức rơi xuống (chỉ thấy lông vũ rơi) ---
  { t: Wt(7) - 0.1, set: 'lang', mood: 'gold', birds: 'air', fov: [50, 44], ease: 'lin', kf: [[[-5.4, 0.75, 8.6], [-5, 1.9, 6.4]], [[-5.3, 0.7, 8.5], [-5, 1.1, 6.4]]],
    on(lt) { BK = 0.35 + 0.65 * smooth(lt / 1.6); FE = { c: [-5, 0.9, 6.9], lt }; } },
  // --- câu 8: không mất một hạt thóc ---
  { t: Wt(8) - 0.3, set: 'lang', mood: 'gold', grain: 1, fov: [60, 52], roll: [0.04, 0.06], kf: [[[KD[0] - 2.2, 0.9, KD[1] + 2.8], [KD[0] + 0.6, 2.7, KD[1] - 1]], [[KD[0] - 1.9, 1.05, KD[1] + 3.1], [KD[0] + 0.6, 2.8, KD[1] - 1]]],
    on(lt) { const [e, o] = sw(lt, 0.7, 'proud', 'laugh', 0.3); truong.show(KD[0], KD[1], e, { ...o, hop: lt > 0.8 ? 0.05 : 0 }); } },
  // --- câu 9: tiệc ăn mừng ---
  { t: Wt(9) - 0.15, set: 'lang', mood: 'feast', grain: 1, feast: 1, fov: [62, 54], kf: [[[1.6, 1.5, 5.2], [0, 2.5, -9]], [[1.0, 1.7, 3.8], [0, 2.6, -9]]],
    on(lt) { truong.show(0, -3.4, 'laugh', { hop: 0.09, hopF: 9 }); vs.forEach((c, i) => c.show([-3.8, 3.5, -2.3, 2.1][i], [-4.2, -4.4, -7.4, -7.6][i], i % 2 ? 'cheer' : 'laugh', { hop: 0.12, hopF: 10 + i * 1.3, turn: [0.5, -0.5, 0.3, -0.3][i] })); be.show(1.7, -2.4, 'cheer', { hop: 0.16, hopF: 13 }); } },
  // --- câu 10: mùa sau, im lặng ---
  { t: Wt(10) - 0.4, set: 'lang', mood: 'green', rice: 1, fov: [58, 54], ease: 'lin', kf: [[[13, 7.5, 33], [0, 1, 2]], [[11, 6.4, 29], [0, 1, 2]]], on(lt) { be.show(0, 12, 'look', { hturn: 0.8 * Math.sin(lt * 1.6) }); } },
  { t: Wt(10, 4), set: 'lang', mood: 'green', rice: 1, fov: [44, 38], kf: [[[1.3, 1.25, 15.2], [0, 1.72, 12]], [[1.0, 1.3, 14.7], [0, 1.74, 12]]], on(lt) { be.show(0, 12, 'look', { turn: 0.25 * Math.sin(lt * 2.2), hturn: 1.0 * Math.sin(lt * 2.2) }); } },
  // --- câu 11: tiếng rào rào từ chân trời ---
  { t: Wt(11) - 0.1, set: 'lang', mood: 'green', rice: 1, loc: 'cloud', fov: [40, 36], kf: [[[-1.0, 1.3, 8.9], [0, 1.74, 12]], [[-0.8, 1.35, 9.2], [0, 1.74, 12]]],
    on(lt) { LK = 0.1; const k = smooth((lt - 0.35) / 0.4); be.show(0, 12, 'listen', { turn: Math.PI - 0.5 - 0.6 * (1 - k), hturn: Math.PI - 1.5 * (1 - k) - 0.25 }); } },
  { t: Wt(11, 5), set: 'lang', mood: 'green', rice: 1, loc: 'cloud', fov: [64, 70], shake: 0.012, kf: [[[-1.6, 1.5, 7.2], [0.5, 4.0, 40]], [[-1.2, 1.7, 6.4], [0.5, 6.0, 40]]],
    on(lt, t) { LK = lerp(0.45, 0.8, ramp(t, this.t, Wt(12) - 0.15)); be.show(0, 12, 'scared', { turn: Math.PI, hturn: Math.PI + 0.2 * Math.sin(lt * 3) }); } },
  // --- câu 12: châu chấu ---
  { t: Wt(12) - 0.15, set: 'lang', mood: 'green', rice: 1, loc: 'field', fov: [34, 30], shake: 0.006, kf: [[[2.62, 0.9, 8.97], [2.884, 0.812, 8.618]], [[2.64, 0.9, 8.95], [2.884, 0.812, 8.618]]],
    on(lt) { LK = 1; const d = 1 - easeOut(lt / 0.22); HL = { p: [2.874 + d * 0.1, 0.8125 + d * 0.16, 8.612 + d * 0.05], ry: -2.12, rx: -0.5 * d }; } },
  // --- câu 13: không còn con chim nào ---
  { t: Wt(13) - 0.1, set: 'lang', mood: 'green', rice: 1, loc: 'field', fov: [64, 58], shake: 0.012, kf: [[[4.8, 2.3, 3.2], [7.6, 1.3, 12]], [[5.3, 2.0, 4.2], [7.8, 1.2, 13]]], on(lt) { LK = 1; EAT = 0.5 * ramp(lt, 0.2, 2.2); } },
  // --- câu 14: chỉ còn gốc rạ ---
  { t: Wt(14) - 0.15, set: 'lang', mood: 'grey', rice: 1, eat: 1, grain: 0, fov: [52, 56], ease: 'lin', kf: [[[13, 8.5, 37], [0, 2, -4]], [[17, 15, 47], [0, 2, -2]]],
    on() { truong.show(-1.2, 0.2, 'shock'); vs[0].show(-4.0, 0.3, 'sad', { nod: 0.3 }); vs[1].show(2.6, 0.3, 'shock'); be.show(1.0, 0.4, 'look'); } },
  // --- câu 15: mở kho đếm lại ---
  { t: Wt(15) - 0.1, set: 'lang', mood: 'grey', rice: 1, eat: 1, grain: 0, fov: [56, 50], kf: [[[KD[0] - 2.6, 1.5, KD[1] + 3.2], [KD[0] + 1.2, 2.2, KD[1] - 1.6]], [[KD[0] - 2.2, 1.6, KD[1] + 3.0], [KD[0] + 1.2, 2.2, KD[1] - 1.6]]],
    on(lt) { AB = 1; const [e, o] = sw(lt, 0.5, 'shock', 'sad', 0.4); truong.show(KD[0] - 0.4, KD[1] + 0.2, e, { ...o, nod: 0.4 * smooth((lt - 0.6) / 0.5), bow: 0.12 * smooth((lt - 0.6) / 0.5) }); } },
  // --- câu 16: mua chim sẻ về thả ---
  { t: Wt(16) - 0.2, set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'release', grain: 0, fov: [70, 78], kf: [[[-3.6, 0.9, 5.6], [0.4, 2.3, 2]], [[-3.2, 0.9, 4.8], [0.6, 5.6, 1]]],
    on(lt) { BK = ramp(lt, 0.25, 2.4); truong.show(-1.5, 1.4, 'free', { turn: 0.5, hturn: 0.3 }); vs[0].show(1.7, 1.0, 'free', { turn: -0.5 }); vs[1].show(3.2, 1.8, 'cheer', { hop: 0.06 }); vs[2].show(-3.0, 2.4, 'cheer', { hop: 0.06, turn: 0.6 }); } },
  // --- câu 17: thứ lấy của bạn một nắm thóc... ---
  { t: Wt(17) - 0.3, set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'air', grain: 0, fov: [40, 34], kf: [[[1.25, 1.5, 6.3], [0.12, 1.62, 3.2]], [[0.95, 1.52, 5.7], [0.12, 1.64, 3.2]]],
    on(lt) { BK = 0.2; const k = easeOut(lt / 0.9), fl = lt < 0.9; HB = { p: [lerp(2.6, SHO[0], k), lerp(3.4, SHO[1], k) + Math.sin(k * Math.PI) * 0.3, lerp(4.0, SHO[2], k)], ry: lerp(-1.2, -0.5, k), peck: 0, s: 1.5, flap: fl ? Math.sin(lt * 30) * 0.9 : 0 };
      const [e, o] = sw(lt, 1.0, 'look', 'happy', 0.35); be.show(BOY[0], BOY[1], e, { ...o, turn: 0.15, hturn: lerp(0.9, 0.45, smooth((lt - 0.9) / 0.6)) }); } },
  { t: Wt(17, 8), set: 'lang', mood: 'sunrise', rice: 1, eat: 1, birds: 'air', grain: 0, fov: [56, 62], ease: 'lin', kf: [[[3.5, 2.2, 10], [0, 2.2, 0]], [[6, 6.5, 17], [0, 3, -4]], [[9, 12, 26], [0, 4, -8]]],
    on(lt) { BK = 0.2; HB = { p: SHO, ry: -0.5, peck: 0, s: 1.5 }; be.show(BOY[0], BOY[1], 'happy', { turn: 0.15, hturn: 0.45 }); truong.show(-2.2, 0.3, 'free', { turn: 0.4 }); vs[0].show(2.4, 0.4, 'cheer'); vs[1].show(4.0, 0.2, 'laugh'); } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));   // chờ ảnh chất liệu tải xong trước khung đầu tiên
