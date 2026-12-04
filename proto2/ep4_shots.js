// ====== cảnh quay tập 4 "Ngọn đèn thứ bốn mươi mốt" ======
MOOD.khuya2 = { ...MOOD.khuya, fog: 0.0035 }; MOOD.khuya3 = { ...MOOD.khuya, fog: 0.026 };
let FLASH = 0, RICE = 1, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
let LIT = 40, OFF = -1, G41 = null, ML = null, MOONAZ = 1.35, LS = 1;
const mo = makeChar(A, MO, MOVAR, 2.9), dan = DAN.map((f, i) => makeChar(A, f, DANVAR, 2.75 + (i % 3) * 0.07));
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const FAR = [0, 1.75, 38], TOP = [[[0, 118, -14], [0, 0, 21]], [[0, 106, -12], [0, 0, 21]]];
const OTS = [[[-1.2, 2.3, -4.6], [0.2, 1.7, 30]], [[-1.05, 2.25, -3.9], [0.2, 1.7, 30]]];   // qua vai ông mõ nhìn ra đồng
const lamp = (s = 1) => { ML = { c: mo, s }; };
const DX4 = [-1.75, -0.6, 0.65, 1.8], DZ4 = [-2.5, -2.9, -2.6, -3.0], DXW = [-2.9, -1.7, 1.7, 2.9];

const SHOTS = [
  // --- câu 0: làng này có đúng bốn mươi nóc nhà ---
  { t: 0, set: 'lang', mood: 'khuya2', fov: [70, 66], ease: 'lin', kf: TOP, on() { LS = 1.7; } },
  // --- câu 1: đêm nào ông mõ cũng đi một vòng, đếm đèn ---
  { t: Wt(1) - 0.1, set: 'lang', mood: 'khuya', fov: [44, 42], ease: 'lin', kf: [[[-1.5, 1.6, 5.6], [-3.4, 1.8, -1.5]], [[1.6, 1.6, 5.6], [-0.2, 1.8, -1.5]]],
    on(lt) { mo.show(-3.3 + lt * 1.5, -1.5, 'walk', { turn: 1.25, walk: lt * 9, hop: 0.03, hopF: 9 }); lamp(1); } },
  { t: Wt(1, 7) - 0.05, set: 'lang', mood: 'khuya', fov: [34, 32], kf: [[[2.3, 1.9, 2.6], [0.9, 2.05, -1.5]], [[2.1, 1.9, 2.4], [0.9, 2.05, -1.5]]],
    on(lt) { mo.show(1.0, -1.5, 'count', { turn: -0.5, nod: 0.06 * Math.sin(lt * 9) }); lamp(-1); } },
  // --- câu 2: bốn mươi ngọn. Đủ. Ông mới đi ngủ ---
  { t: Wt(2) - 0.1, set: 'lang', mood: 'khuya', fov: [30, 28], kf: [[[0.3, 2.0, 2.6], [1.0, 2.1, -1.5]], [[0.4, 2.0, 2.3], [1.0, 2.1, -1.5]]],
    on(lt) { const [e, o] = sw(lt, Wt(2, 3) - Wt(2) + 0.05, 'count', 'ok', 0.3); mo.show(1.0, -1.5, e, { ...o, turn: 0.25 }); lamp(-1); } },
  { t: Wt(2, 4) - 0.05, set: 'lang', mood: 'khuya', fov: [46, 44], kf: [[[-6.6, 1.8, 4.2], [-12.4, 1.9, -3.4]], [[-6.9, 1.8, 3.8], [-12.4, 1.9, -3.4]]],
    on(lt) { const k = lt * 0.55; mo.show(-9.2 - k * 0.75, -0.2 - k * 0.65, 'walk', { turn: 2.75, walk: lt * 8, hop: 0.03, hopF: 8 }); lamp(1); } },
  // --- câu 3: một đêm, ông đếm được bốn mươi mốt ---
  { t: Wt(3) - 0.45, set: 'lang', mood: 'khuya', fov: [46, 43], kf: OTS,
    on(lt) { mo.show(-0.25, 0.3, 'count', { turn: 2.7, nod: 0.05 * Math.sin(lt * 8) }); lamp(-1); G41 = { p: FAR, s: 4.2 }; } },
  { t: Wt(3, 5) - 0.05, set: 'lang', mood: 'khuya', fov: [32, 29], kf: [[[0.9, 1.95, 4.4], [-0.25, 2.1, 0.3]], [[0.8, 1.95, 4.0], [-0.25, 2.1, 0.3]]],
    on(lt) { const [e, o] = sw(lt, 0.2, 'count', 'shock', 0.22); mo.show(-0.25, 0.3, e, { ...o, turn: 0.2 }); lamp(-1); } },
  // --- câu 4: ông đếm lại. Vẫn bốn mươi mốt ---
  { t: Wt(4) - 0.1, set: 'lang', mood: 'khuya2', fov: [70, 52], kf: [TOP[0], [[0, 86, -6], [0, 0, 30]]], on() { LS = 1.7; G41 = { p: FAR, s: 9 }; } },
  { t: Wt(4, 3) - 0.05, set: 'lang', mood: 'khuya', fov: [30, 26], kf: [[[0.7, 1.95, 4.2], [-0.25, 2.1, 0.3]], [[0.6, 1.95, 3.9], [-0.25, 2.1, 0.3]]],
    on() { mo.show(-0.25, 0.3, 'puzzle', { turn: 0.15 }); lamp(-1); } },
  // --- câu 5: ông gõ cửa từng nhà. Không ai có khách ---
  { t: Wt(5) - 0.1, set: 'lang', mood: 'khuya', fov: [48, 46], kf: [[[-8.3, 1.8, 4.4], [-10.9, 1.95, -1.6]], [[-8.5, 1.8, 4.0], [-10.9, 1.95, -1.6]]],
    on(lt) { const t2 = Wt(5, 5) - Wt(5); mo.show(-9.9, -0.9, 'door', { turn: 2.6, from: 'walk', k: 0.5 + 0.5 * Math.sin(lt * 14) }); lamp(1);
      const [e, o] = sw(lt, t2, 'sleepy', 'no', 0.25); dan[2].show(-11.9, -1.8, e, { ...o, turn: 0.2, hturn: lt > t2 ? 0.2 + 0.4 * Math.sin((lt - t2) * 9) : 0.2 }); } },
  // --- câu 6: không nhà nào thắp thừa một ngọn ---
  { t: Wt(6) - 0.1, set: 'lang', mood: 'khuya', fov: [40, 38], kf: [[[23.6, 1.8, 3.0], [21.6, 1.95, -1.4]], [[23.4, 1.8, 2.7], [21.6, 1.95, -1.4]]],
    on(lt) { mo.show(21.85, 0.75, 'puzzle', { turn: 2.7 }); lamp(-1); dan[0].show(21.9, -1.7, 'no', { turn: -0.2, hturn: -0.2 + 0.45 * Math.sin(lt * 9) }); } },
  // --- câu 7: ngọn thứ bốn mươi mốt nằm ngoài đồng ---
  { t: Wt(7) - 0.25, set: 'lang', mood: 'khuya', fov: [44, 36], kf: OTS,
    on() { mo.show(-0.25, 0.3, 'stare', { turn: 2.85 }); lamp(1); G41 = { p: FAR, s: 4.2 }; } },
  // --- câu 8: chỗ đó không có nhà nào cả ---
  { t: Wt(8) - 0.15, set: 'lang', mood: 'khuya', fov: [24, 21], kf: [[[2.6, 9.4, 29.6], [0, 1.2, 38]], [[2.4, 8.8, 30.2], [0, 1.2, 38]]], on() { G41 = { p: FAR, s: 3.0 }; } },
  // --- câu 9: đêm sau, nó gần hơn một chút ---
  { t: Wt(9) - 0.4, set: 'lang', mood: 'khuya', fov: [44, 40], kf: OTS,
    on() { mo.show(-0.25, 0.3, 'stare', { turn: 2.85 }); lamp(1); G41 = { p: [0, 1.78, 21], s: 4.6, sh: 0.5 }; } },
  { t: Wt(9, 2) + 0.25, set: 'lang', mood: 'khuya', fov: [30, 27], kf: [[[0.8, 1.95, 4.2], [-0.25, 2.1, 0.3]], [[0.7, 1.95, 3.9], [-0.25, 2.1, 0.3]]],
    on() { mo.show(-0.25, 0.3, 'fear', { turn: 0.15 }); lamp(1); } },
  // --- câu 10: đêm sau nữa, nó đứng ngay bờ ruộng đầu làng ---
  { t: Wt(10) - 0.4, set: 'lang', mood: 'khuya', fov: [40, 33], kf: [[[2.6, 1.35, -3.6], [-0.2, 1.75, 7.6]], [[2.2, 1.35, -2.4], [-0.2, 1.75, 7.6]]],
    on() { G41 = { p: [-0.2, 1.8, 7.6], sh: 0.85 }; } },
  // --- câu 11: ông mõ cầm đèn đi ra xem ---
  { t: Wt(11) - 0.3, set: 'lang', mood: 'khuya', fov: [40, 38], kf: [[[5.2, 1.6, -2.6], [0.6, 1.6, 4.0]], [[5.0, 1.6, -2.2], [0.5, 1.6, 4.4]]],
    on(lt) { mo.show(1.25, 0.2 + lt * 0.75, 'stare', { turn: 2.9, walk: lt * 6, hop: 0.02, hopF: 6 }); lamp(1); G41 = { p: [-0.2, 1.8, 7.6], sh: 0.85 }; } },
  // --- câu 12: cả làng nhìn theo hai đốm sáng tiến lại gần nhau ---
  { t: Wt(12) - 0.2, set: 'lang', mood: 'khuya', fov: [42, 40], kf: [[[0.6, 1.75, 2.9], [0, 1.95, -2.6]], [[0.4, 1.75, 2.5], [0, 1.95, -2.6]]],
    on() { dan[0].show(DX4[0], DZ4[0], 'peek', { turn: 0.1 }); dan[1].show(DX4[1], DZ4[1], 'hush', { turn: -0.1 }); dan[2].show(DX4[2], DZ4[2], 'peek', { turn: 0.05 }); dan[3].show(DX4[3], DZ4[3], 'hush', { turn: -0.15 }); } },
  { t: Wt(12, 4) - 0.05, set: 'lang', mood: 'khuya', fov: [40, 37], ease: 'lin', kf: [[[0, 4.7, -8.6], [0, 1.0, 8]], [[0, 4.5, -7.8], [0, 1.0, 8]]],
    on(lt) { dan.forEach((d, i) => d.show(DXW[i], DZ4[i], 'peek', { turn: 3.14 })); mo.show(0.1, 3.0 + lt * 0.9, 'stare', { turn: 3.14, walk: lt * 6 }); lamp(1); G41 = { p: [-0.1, 1.8, 9.6 - lt * 0.9], sh: 0.7 }; } },
  // --- câu 13: rồi chỉ còn một đốm ---
  { t: Wt(13) - 0.25, set: 'lang', mood: 'khuya', fov: [37, 33], kf: [[[0, 4.5, -7.8], [0, 1.0, 8]], [[0, 4.3, -7.0], [0, 1.1, 8]]],
    on(lt) { dan.forEach((d, i) => d.show(DXW[i], DZ4[i], lt > 0.75 ? 'scared' : 'peek', { turn: 3.14, ...(lt > 0.75 ? { from: 'peek', k: (lt - 0.75) / 0.25 } : {}) }));
      if (lt < 0.45) { mo.show(0.1, 5.4, 'stare', { turn: 3.14 }); lamp(1); } G41 = { p: [-0.1, 1.8, 6.6], sh: 0.7 }; } },
  // --- câu 14: nó quay vào làng ---
  { t: Wt(14) - 0.3, set: 'lang', mood: 'khuya', fov: [40, 34], ease: 'lin', kf: [[[0.25, 1.15, -2.8], [0, 1.75, 5]], [[0.25, 1.15, -3.2], [0, 1.75, 5]]],
    on(lt) { G41 = { p: [0, 1.8, 6.4 - lt * 1.5], sh: 0.62 }; } },
  // --- câu 15: sáng ra, nhà ông mõ vẫn đóng cửa ---
  { t: Wt(15) - 0.55, set: 'lang', mood: 'grey', fov: [44, 38], kf: [[[-7.2, 1.9, 4.8], [-13, 2.0, -5.2]], [[-7.6, 1.9, 4.2], [-13, 2.0, -5.2]]],
    on() { dan[0].show(-11.9, -1.0, 'no', { turn: 2.5 }); dan[3].show(-9.3, -2.2, 'hush', { turn: -2.4 }); } },
  // --- câu 16: đêm đó, tiếng mõ vẫn vang lên đúng giờ ---
  { t: Wt(16) - 0.4, set: 'lang', mood: 'khuya', fov: [30, 27], kf: [[[19.9, 1.95, 1.9], [21.8, 2.1, -1.7]], [[20.0, 1.95, 1.6], [21.8, 2.1, -1.7]]],
    on(lt) { const [e, o] = sw(lt, 0.9, 'sleepy', 'hush', 0.25); dan[1].show(21.8, -1.7, e, { ...o, turn: 0.1, hturn: 0.1 - 0.7 * smooth((lt - 0.9) / 0.5) }); } },
  // --- câu 17: người ta đếm đèn. Bốn mươi ngọn. Đủ ---
  { t: Wt(17) - 0.25, set: 'lang', mood: 'khuya2', fov: [66, 70], ease: 'lin', kf: [TOP[1], TOP[0]], on() { LS = 1.7; } },
  // --- câu 18: chỉ là không ai dám nhìn xem, ai đang cầm cái mõ ---
  { t: Wt(18) - 0.35, set: 'lang', mood: 'khuya3', fov: [40, 27], ease: 'lin', shake: 0.002, kf: [[[0.3, 1.6, 3.4], [0, 1.9, -4]], [[0.2, 1.7, 1.2], [0, 2.0, -4]]],
    on(lt) { const T = DURATION - (Wt(18) - 0.35), stop = T - 2.3, z = -3.2 - Math.min(lt, stop) * 0.42, tu = smooth((lt - stop - 0.5) / 1.4);
      mo.show(0, z, 'knock', { turn: 3.14, hturn: 3.14 - 1.05 * tu, ...(lt < stop ? { walk: lt * 5, hop: 0.02, hopF: 5 } : {}) }); G41 = { p: [0.62, land(0, z) + 1.25, z + 0.05], s: 2.4 }; } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));   // chờ ảnh chất liệu tải xong trước khung đầu tiên
