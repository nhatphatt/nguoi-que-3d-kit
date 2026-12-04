// Cảnh thử để chụp ảnh duyệt bối cảnh tập 12 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const dk = makeChar(PZ, DK, {}, 3.4), dk2 = makeChar(PZ, DK2, {}, 3.2), ks = makeChar(PZ, KS, {}, 3.4), th = makeChar(PZ, THO, {}, 3.3), kt = makeChar(PZ, KTS, {}, 3.4), cn = makeChar(PZ, CN34, {}, 3.4), cq = makeChar(PZ, CHUQ, {}, 3.4), ksC = makeChar(CT, KS, {}, 3.4);
const xs = [DK, DK2, DK, DK2].map((f, i) => makeChar(PZ, { ...f, seed: 1290 + i, outfit: { ...f.outfit, color: ['#7fb2e6', '#f2c230', '#e8d6a8', '#9cc6ea'][i] } }, {}, 3.3));
const S = (t, mood, set, pos, look, fov, st, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { GY = () => 0; ST = { ...st }; on(lt, t2); } });
const crowd = () => xs.forEach((c, i) => c.show([-14, -6, 9, 15][i], [5.4, 1.4, 6.2, 2.0][i], 'idle', { face: [0, -22], over: P1(i % 2 ? CHEER : 'down', 'down', { eyes: 'happy', brows: false, mouth: 'smile' }) }));
const SHOTS = [
  S(0, 'pz', 'pz', [-16, 6, 46], [-14, 20, -30], 56, { era: 'modern' }, () => { crowd(); dk.show(-2, 4, 'idle', { face: [0, -22] }); dk2.show(3, 5, 'idle', { face: [0, -22], over: P1('down', [[112, -30, -30], [206, -160, -60]], { eyes: 'happy', brows: false, mouth: 'smile' }) }); }),
  S(3, 'pz', 'pz', [7, 3.4, 14], [1, 6, -12], 46, { era: 'modern' }, () => { dk2.show(5.4, 4.6, 'idle', { face: [2, 10], over: P1(CHEER, CHEER, { eyes: 'happy', brows: false, mouth: 'laugh' }) }); dk.show(8.8, 6.2, 'idle', { face: [4, 0], over: { ...P1('down', 'hold', { eyes: 'bored', brows: false, mouth: 'smile' }) } }); }, { dof: 8 }),
  S(6, 'pz', 'pz', [25.6, 3.4, -0.6], [27.6, 1.9, 6], 40, { era: 'modern', cafeTilt: 0.07 }, () => { cq.show(28.6, 8.0, 'idle', { face: [27, 6], over: { ...P1('hip', 'hold', { eyes: 'bored', brows: true, brow: 6, mouth: 'frown' }) } }); }, { dof: 13 }),
  S(9, 'xua', 'pz', [12, 6, 24], [0, 11, -22], 50, { era: 'med', stories: 3, tilt: 0.03 }, () => { th.show(4, 6, 'idle', { face: [0, -22], over: P1('down', 'hold', { eyes: 'bored', brows: true, brow: 2, mouth: 'dash' }) }); }),
  S(12, 'xua', 'pz', [16, 7, 12], [2, 2.5, -16], 50, { era: 'y1838', tilt: 0.08 }, () => { kt.show(10.5, 2.6, 'idle', { face: [0, -22], over: P1('hip', 'point', { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smirk' }) }); }),
  S(15, 'xua', 'pz', [15, 4.0, 11], [9, 2.4, -8], 46, { era: 'y1934', tilt: 0.09 }, () => { cn.show(13.4, 2.0, 'idle', { face: [12, -8], over: { ...P1('hold', 'hold') } }); }, { dof: 8 }),
  S(18, 'pz', 'pz', [-1, 5, 14], [-10, 4, -20], 50, { era: 'y1990', lead: 1 }, () => { ks.show(-3, 0.6, 'idle', { face: [-8, -22], over: P1('point', 'hold', { eyes: 'bored', brows: true, brow: -4, mouth: 'dash', glasses: true }) }); }),
  S(21, 'cat', 'cat', [-4, -3, 54], [-4, -7, 0], 58, { drill: 1, cav: 1, lead: 1 }, () => { ksC.show(-20, -3, 'idle', { face: [0, 0], over: P1('point', 'hold', { eyes: 'bored', brows: true, brow: -4, mouth: 'dash', glasses: true }) }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
