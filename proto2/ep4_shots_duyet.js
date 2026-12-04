// Cảnh thử để chụp ảnh duyệt bối cảnh tập 4 (không phải phim).
let FLASH = 0, RICE = 1, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
let LIT = 40, OFF = -1, G41 = null, ML = null, MOONAZ = 1.9, LS = 1;
const mo = makeChar(A, MO, MOVAR, 2.9), dan = DAN.map((f, i) => makeChar(A, f, DANVAR, 2.75 + (i % 3) * 0.07));
const lampAt = (x, z, dx = 0.5, h = 1.15) => [x + dx, land(x, z) + h, z + 0.05];
const SHOTS = [
  { t: 0, set: 'lang', mood: 'khuya', fov: [46, 46], kf: [[[-1.2, 2.3, -4.6], [0.2, 1.7, 30]], [[-1.2, 2.3, -4.6], [0.2, 1.7, 30]]],
    on() { MOONAZ = 1.35; mo.show(-0.25, 0.3, 'count', { turn: 2.7 }); ML = lampAt(-0.25, 0.3, -0.6); G41 = { p: [0, 1.75, 34], s: 4.2 }; } },
  { t: 3, set: 'lang', mood: 'khuya', fov: [50, 50], kf: [[[3.5, 1.6, 8], [-0.5, 3, -12]], [[3.5, 1.6, 8], [-0.5, 3, -12]]],
    on() { MOONAZ = -1.9; mo.show(0.8, -0.5, 'walk', { turn: 0.5 }); ML = lampAt(0.8, -0.5, 0.6); } },
  { t: 6, set: 'lang', mood: 'khuya', fov: [62, 62], kf: [[[0, 27, -38], [0, 0, 24]], [[0, 27, -38], [0, 0, 24]]],
    on() { MOONAZ = 1.6; G41 = { p: [0, 1.75, 26], s: 6 }; } },
  { t: 9, set: 'lang', mood: 'khuya', fov: [40, 40], kf: [[[5.2, 1.6, -2.6], [0.4, 1.6, 4.4]], [[5.2, 1.6, -2.6], [0.4, 1.6, 4.4]]],
    on() { MOONAZ = 1.2; mo.show(1.3, 1.9, 'stare', { turn: 2.9 }); ML = lampAt(1.3, 1.9, 0.55); G41 = { p: [-0.2, 1.8, 7.6], sh: 0.85 }; } },
  { t: 12, set: 'lang', mood: 'khuya', fov: [46, 46], kf: [[[-20.6, 1.7, -3.9], [-19.9, 1.75, -8.6]], [[-20.6, 1.7, -3.9], [-19.9, 1.75, -8.6]]],
    on() { MOONAZ = 1.2; dan[1].show(-19.9, -8.5, 'hush', { turn: 0.3 }); dan[2].show(-19.0, -8.1, 'peek', { turn: 0.5 }); } },
  { t: 15, set: 'lang', mood: 'grey', fov: [44, 44], kf: [[[-7.6, 1.9, 4.2], [-13, 2.0, -5.2]], [[-7.6, 1.9, 4.2], [-13, 2.0, -5.2]]], on() {} },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));
