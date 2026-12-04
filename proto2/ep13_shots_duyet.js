// Cảnh thử để chụp ảnh duyệt bối cảnh tập 13 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const C13 = {}; const mk = (k, p, spec, h = 3.4) => (C13[k] = makeChar(p, spec, {}, h));
mk('ches', PH, CHES); mk('chu', LIFT, CHU); mk('co', LIFT, CO, 3.2); mk('bun', PH, BUN); mk('p0', PH, PHO[0]); mk('p1', PH, PHO[1], 3.2); mk('p2', PH, PHO[2], 2.9); mk('l0', LIFT, PHO[0]); mk('l1', LIFT, PHO[1], 3.2);
mk('t0', JK, TK[0]); mk('t1', JK, TK[1]); const jx = [0, 1, 2, 3, 4].map((i) => makeChar(JK, { ...TK[i % 2], seed: 1400 + i, outfit: { ...TK[i % 2].outfit, color: ['#4f8a9a', '#d8a83a', '#8a5fb0', '#c0563a', '#e8dcc0'][i] } }, {}, 3.3));
mk('kht', TRE, KHT); mk('tp2', TRE, PHO[1], 3.2); mk('chesB', BI, CHES); mk('chuX', XA, CHU); mk('p0x', XA, PHO[0]); mk('mis', MI, MIS); mk('m2', MI, PHO[2], 3.0); mk('tp', TO, TP); mk('misT', TO, MIS); mk('tw', PH, TK[1]);
const N0 = (c, x, z, look, armL = 'down', armR = 'down', face = null, o = {}) => c.show(x, z, 'idle', { face: look, y: o.y, over: { pose: { armL, armR, bow: o.bow || 0 }, ...(face ? { face } : {}), ...(o.prop !== undefined ? { prop: o.prop } : {}) } });
const W_ = { eyes: 'wide', brows: true, browUp: 8, mouth: 'o' };
const S = (t, mood, set, pos, look, fov, st, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { GY = () => 0; ST = { ...st }; on(lt, t2); } });
const SHOTS = [
  S(0, 'pho', 'pho', [-9, 2.6, 23], [0.4, 6.6, -8], 52, { lift: 2.4, dust: 1 }, () => { N0(C13.chu, 2.4, -11.4, [0, -6], 'hip', 'down', null, { y: 0.3 }); N0(C13.co, -1.2, -10.6, [0, -4], 'down', 'hold', null, { y: 0.3 }); N0(C13.p0, -7.6, 6.4, [0, -8], 'chin', 'down', W_); N0(C13.p1, 2.4, 8.4, [0, -8], 'down', 'down', W_); N0(C13.p2, 4.6, 6.4, [0, -8], CHEER, CHEER, W_); }),
  S(3, 'bun', 'pho', [-5.4, 3.8, 18.5], [-1.9, 2.6, 2], 46, { wagon: 1, pump: 0 }, () => { N0(C13.p0, 4.6, 4.2, [0, 4], 'chin', 'down', W_); }, { dof: 5 }),
  S(6, 'bun', 'pho', [-12.6, 3.0, 13], [-13.9, 1.5, 4], 42, { horse: 1 }, () => { N0(C13.bun, -14, 3.4, [-13, 12], 'down', 'down', null, { y: -1.5 }); N0(C13.p1, -11.6, -2.2, [-15, 4], 'chin', 'down', W_); }, { dof: 7 }),
  S(9, 'pho', 'pho', [-27, 5.2, 17], [-13, 2.8, 1], 50, { pipe: 1 }, () => { N0(C13.ches, -19.8, 7.4, [-12, 4], 'point', 'hold'); N0(C13.tw, -14.6, 7.6, [-18, 4], 'hold', 'hold', W_, { prop: kit13({ pipe: 'L' }) }); }),
  S(12, 'pho', 'pho', [7.5, 6.0, -1.2], [-3, 2.0, -5.6], 58, { road: 1 }, () => { N0(C13.chu, 0.8, -5.2, [2, -1], 'chin', 'down', W_, { y: 0.12 }); N0(C13.p0, -4, 2.0, [0, -6], 'point', 'down', null, { y: 2.62 }); }),
  S(15, 'jk', 'jk', [-4.6, 2.6, 10.2], [1, 3.0, -8], 58, { jl: 0.8, dust: 0.9 }, () => { N0(C13.t0, 0.9, 1.6, [-1, -2], 'hold', 'hold'); N0(C13.t1, -4.0, 0.4, [-5, 0], 'hold', 'hold'); jx.forEach((c, i) => N0(c, [5.6, 8.6, -7.6, 4.2, -1.4][i], [0.2, 2.6, 0.4, -3.6, -3.8][i], [0, -6], 'hold', 'hold')); }),
  S(18, 'pho', 'tre', [-5.5, 3.2, 20], [0.8, 8.2, -3], 56, { tl: 2.2 }, () => { N0(C13.kht, 1.4, 6.0, [0, 0], 'chin', 'down', { ...KHT.face, eyes: 'wide', browUp: 8 }); N0(C13.tp2, -4.4, 7.4, [2, 4], 'down', 'down'); }),
  S(21, 'cat', 'cat', [6.6, 4.5, 42], [6.6, 1.4, 0], 60, { pa: 1 }, () => {}),
  S(24, 'cat', 'cat', [6.6, 5.5, 42], [6.6, 2.6, 0], 60, { pb: 1, cf: 1, ct: 3.6 }, () => {}),
  S(27, 'bi', 'bi', [-1.2, 7.2, 12.0], [0.1, 3.7, 0], 50, { ba: 0.2, bx: -3.0 }, () => { N0(C13.chesB, 0.6, -3.2, [0, 2], 'point', 'hold', null, { y: 1.4 }); }, { dof: 4 }),
  S(30, 'song', 'song', [52, 52, 70], [66, 0, 0], 54, { plume: 1, lbl: 1 }, () => {}),
  S(33, 'song', 'song', [20, 44, 84], [-24, 0, 18], 54, { plume: 0, canal: 1, flow: -1 }, () => {}),
  S(36, 'xa', 'xa', [-3.6, 7.0, 18], [0.8, 1.4, -12], 52, {}, () => { N0(C13.chuX, 0.9, 4.6, [2, -8], 'chin', 'hold', W_, { prop: kit13({ glass: 'R' }) }); N0(C13.p0x, -3.9, 3.4, [0, -14], 'down', 'down'); }),
  S(39, 'mis', 'mis', [2.6, 6.6, 18.5], [0.6, 4.0, -10], 56, {}, () => { N0(C13.mis, 0.6, 3.0, [-4, -12], 'point', 'hold', { eyes: 'wide', brows: true, brow: -10, mouth: 'frown' }); N0(C13.m2, -2.4, 1.0, [0, -10], 'down', 'down', W_); }),
  S(42, 'toa', 'toa', [-1.6, 5.2, 12.6], [3.2, 4.4, -6], 56, {}, () => { N0(C13.tp, 0, -9.6, [4, 0], 'point', 'hold', { ...TP.face, eyes: 'wide', browUp: 4 }, { y: 3.2 }); N0(C13.misT, 2.4, 3.6, [0, -8], 'point', 'hold', { eyes: 'wide', brows: true, brow: -10, mouth: 'laugh' }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
