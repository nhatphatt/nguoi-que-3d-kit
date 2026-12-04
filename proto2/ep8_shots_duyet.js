// Cảnh thử để chụp ảnh duyệt bối cảnh tập 8 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]] };
const armOf = (n) => ARM[n];
const SL = { eyes: 'closed', brows: false, mouth: 'dash', mouthY: 22 };
const ongS = makeChar(X, ONG, {}, 3.5, SEATH), ong = makeChar(X, ONG, {}, 3.5), phu = makeChar(X, PHU, {}, 3.3), kh = makeChar(L, KH, {}, 3.5), thu = THU.map((f) => makeChar(L, f, {}, 3.4, RSEAT));
const sitOng = (o = {}) => { SITLEG.visible = true; ongS.show(CHX, CHZ + 0.4, 'idle', { over: { pose: { armL: ARM.hang, armR: ARM.hang, ...(o.pose || {}) }, face: o.face || SL, prop: kit({ rec: 1 }) } }); ST.balls = { c: ongS, drop: o.drop }; ST.head = [CHX, 2.55, CHZ]; };
const S = (t, mood, set, pos, look, fov, on) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], on(lt, t2) { SITLEG.visible = false; on(lt, t2); } });
const SHOTS = [
  S(0, 'xuong', 'xuong', [0.6, 3.3, 11.0], [0.1, 2.5, -1.5], 46, () => { sitOng(); ST.zzz = 1; phu.show(-2.3, 1.9, 'idle', { face: [CHX, CHZ], over: P1('chin', 'hip', { eyes: 'wide', brow: -6, mouth: 'frown' }) }); }),
  S(3, 'xuong', 'xuong', [2.9, 2.0, 5.6], [0.2, 1.35, 0.9], 38, () => { sitOng(); ST.zzz = 1; }),
  S(6, 'xuong', 'xuong', [-0.6, 2.7, 2.6], [-4.3, 1.9, -4.2], 46, () => { phu.show(-2.2, -1.6, 'idle', { face: [-4, -4], over: P1('hip', 'point', {}) }); }),
  S(9, 'xuong', 'xuong', [3.0, 2.6, 4.6], [5.2, 2.2, -4.0], 46, () => {}),
  S(12, 'mo', 'xuong', [0.2, 3.2, 9.4], [0.2, 3.2, 0.9], 42, () => { sitOng(); ST.dream = 1; ST.link = 1; ST.lampK = 0.5; }),
  S(15, 'xuong', 'xuong', [1.6, 2.4, 6.6], [0.3, 1.8, 0.9], 40, (lt) => { ST.balls = null; sitOng({ drop: { L: 0.33, R: 0.33 }, face: { eyes: 'wide', brows: true, browUp: 12, mouth: 'o' } }); ST.clang = 0.35; }),
  S(18, 'xuong', 'xuong', [-1.6, 2.6, 6.4], [0.6, 2.0, 0.8], 40, () => { ong.show(1.1, 1.3, 'idle', { face: [2.0, 0.3], over: { ...P1('hold', 'reach', { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }), prop: kit({ note: 'L', pen: 'R' }) } }); ST.idea = 1; ST.ideaAt = [1.1, 2.6, 1.3]; phu.show(-1.6, 1.6, 'idle', { face: [1.1, 1.3], over: P1('up', 'up', { eyes: 'wide', brows: true, browUp: 10, mouth: 'o', sweat: true }) }); }),
  S(21, 'lab', 'lab', [-1.2, 3.5, 12.0], [-1.2, 2.2, -1.5], 46, () => { thu.forEach((c, i) => c.show(RECX[i], RECZ + 0.15, 'idle', { over: { ...P1('down', 'hold', i === 1 ? {} : SL), prop: kit({ bottle: 'R' }) } })); kh.show(4.3, 2.2, 'idle', { face: [0, 1], over: P1('down', 'hold', {}) }); ST.eeg = [1, 0, 2]; ST.timer = '12:47'; }),
  S(24, 'lab', 'lab', [-0.4, 2.3, 5.6], [-1.6, 1.7, 0.4], 40, () => { thu.forEach((c, i) => c.show(RECX[i], RECZ + 0.15, 'idle', { over: { ...P1('down', 'hold', i === 1 ? {} : SL), prop: kit({ bottle: 'R' }) } })); ST.eeg = [1, 0, 2]; }),
  S(27, 'lab', 'lab', [4.7, 3.0, 11.4], [4.7, 2.3, 1.6], 46, () => { ST.bar = [1, 1, 1]; kh.show(2.2, 3.2, 'idle', { face: [5.0, 1.6], over: P1('down', 'point', { eyes: 'wide', glasses: true, mouth: 'smile', browUp: 6 }) }); }),
  S(30, 'lab', 'lab', [6.2, 2.8, 2.6], [6.7, 3.0, -5], 46, () => { ST.hi = 1; kh.show(4.9, -2.6, 'idle', { face: [6.7, -5], over: P1('point', 'hold', {}) }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));
