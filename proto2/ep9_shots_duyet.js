// Cảnh thử để chụp ảnh duyệt bối cảnh + nhân vật tập 9 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const sitDrop = (c) => QSEAT / c.Hc * 1400;
const ban = makeChar(PH, BAN, {}, 3.4), sep = makeChar(PH, SEP, {}, 3.5), banV = makeChar(VP9, BAN, {}, 3.4), sepV = makeChar(VP9, SEP, {}, 3.5), dn = DN.map((f) => makeChar(VP9, f, {}, 3.3, QSEAT)), dnS = makeChar(VP9, DN[1], {}, 3.4);
const banQ = makeChar(Q9, BAN, {}, 3.4, QSEAT), chuQ = makeChar(Q9, CHU, {}, 3.3, QSEAT), sepQ = makeChar(Q9, SEP, {}, 3.5), moiQ = makeChar(Q9, MOI, {}, 3.4);
const S = (t, mood, set, pos, look, fov, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { on(lt, t2); } });
const sitQ = (c, x, z, o = {}) => c.show(x, z, 'idle', { over: { pose: { ...(o.pose || {}), sitLegs: (o.pose || {}).sitLegs === 1 ? 0.001 : sitDrop(c) }, face: o.face, prop: o.prop } });
const SHOTS = [
  S(0, 'pho', 'pho', [3.5, 3.6, 17.0], [1.0, 4.2, -3.0], 50, () => { ban.show(-0.6, 1.2, 'idle', { face: [1.6, -3], over: P1('down', 'hold', BORED) }); }),
  S(3, 'pho', 'pho', [-1.4, 2.4, 9.0], [-1.0, 2.4, 0.5], 40, () => { ban.show(-1.2, 1.0, 'idle', { face: [3, 0], over: P1('down', 'down', BORED) }); }, { dof: 13 }),
  S(6, 'vp', 'vp', [0.5, 4.6, 13.0], [0.5, 2.0, -3.0], 50, () => { dn.forEach((c, i) => sitQ(c, [-6, 6, -6][i] + 0.2, [-5.8, -5.8, -0.8][i], { face: BORED })); sepV.show(1.8, 3.2, 'idle', { face: [0, 0], over: P1('point', 'down', { eyes: 'happy', glasses: true, mouth: 'grin' }) }); banV.show(0.0, 3.6, 'idle', { face: [1.8, 3.2], over: P1('down', 'down', { eyes: 'wide', brows: true, mouth: 'o' }) }); }),
  S(9, 'vp', 'vp', [-3.6, 3.0, 9.4], [0.0, 2.0, 1.4], 40, () => { dn.forEach((c, i) => sitQ(c, [-6, 6, -6][i] + 0.2, [-5.8, -5.8, -0.8][i], { face: BORED })); dnS.show(-0.4, 2.2, 'idle', { face: [0, 0.5], over: P1('down', 'down', BORED) }); }, { dof: 13, fg: ['plant', -1] }),
  S(12, 'phong', 'phong', [0.0, 3.6, 12.0], [-0.6, 2.4, -1.0], 46, () => { ST.feetChu = 1; sitQ(chuQ, -3.0, -1.6, { pose: { armL: 'back', armR: 'back', tilt: -0.1, sitLegs: 1 }, face: { eyes: 'bored', brows: false, mouth: 'smile', mustache: '#d8d3ca' } }); sepQ.show(3.6, 2.2, 'idle', { face: [1.2, 0], over: P1('point', 'down', { eyes: 'happy', glasses: true, mouth: 'grin' }) }); ban.on = false; banQ.show(1.6, 2.6, 'idle', { face: [-3, 0], over: P1('down', 'down', { eyes: 'wide', brows: true, mouth: 'o' }) }); }),
  S(15, 'phong', 'phong', [-0.9, 3.2, 8.6], [-0.9, 2.3, -1.5], 44, () => { ST.feetChu = 1; ST.feetBan = 1; sitQ(chuQ, -3.0, -1.6, { pose: { armL: 'hold', armR: 'down', sitLegs: 1 }, face: { eyes: 'bored', brows: false, mouth: 'smile', mustache: '#d8d3ca' }, prop: kit9({ phone: 'L' }) }); sitQ(banQ, 1.2, -1.6, { pose: { armL: 'hold', armR: 'hold', sitLegs: 1 }, face: { eyes: 'happy', brows: false, mouth: 'smile' }, prop: kit9({ comic: 'R' }) }); }, { dof: 13, fg: ['cup', 1] }),
  S(18, 'phong2', 'phong', [2.0, 3.0, 9.0], [-1.6, 2.0, -1.0], 44, () => { ST.chuGone = 1; banQ.show(1.8, 2.4, 'idle', { face: [-3, 0], over: P1('down', 'down', { eyes: 'wide', brows: true, browUp: 6, mouth: 'dash', sweat: true }) }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));
