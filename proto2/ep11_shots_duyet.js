// Cảnh thử để chụp ảnh duyệt bối cảnh tập 11 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const nS = makeChar(SO, NGHI, {}, 3.5), dS = makeChar(SO, DAN, {}, 3.3), bS = makeChar(SO, BOY, {}, 2.8);
const nH = [NGHI, NGHI2[0], NGHI2[1], NGHI, NGHI2[1]].map((f, i) => makeChar(HO, { ...f, seed: 1200 + i }, {}, 3.4, 1.45));
const dP = makeChar(PS, DAN, {}, 3.3), bP = makeChar(PS, BOY, {}, 2.8), nP = makeChar(PS, NGHI2[0], {}, 3.4);
const zC = makeChar(CG, BAZ, {}, 3.4), cC = CN.map((f) => makeChar(CG, f, {}, 3.4));
const sitH = (c, x, z, face) => c.show(x, z, 'idle', { face: [0, z], over: { pose: { armL: 'chin', armR: 'down', sitLegs: 1.45 / c.Hc * 1400 }, face } });
const S = (t, mood, set, pos, look, fov, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { GY = set === 'song' ? () => 2.05 : () => 0; on(lt, t2); } });
const SHOTS = [
  S(0, 'song', 'song', [-10, 6.5, 16], [6, 12, -70], 52, () => { nS.show(-4, 4, 'idle', { face: [0, -60], over: P1('chin', 'down', { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }) }); dS.show(2, 6, 'idle', { face: [0, -60], over: P1('chin', 'down', { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }) }); }),
  S(3, 'song', 'song', [8, 5.4, 13], [5, 4.0, -4], 44, () => { bS.show(6, 4, 'idle', { face: [6, -10], over: { ...P1('wave', 'hold', { eyes: 'happy', mouth: 'laugh' }), prop: kit11({ paper: 'R' }) } }); }, { dof: 8 }),
  S(6, 'hop', 'hop', [0, 6.5, 19], [0, 4.0, -8], 50, () => { [[-4.2, -8], [-6.2, 0], [4.2, -2], [6.2, 6], [-4.2, 10]].forEach(([x, z], i) => sitH(nH[i], x, z, { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky })); }),
  S(9, 'hop', 'hop', [-1.5, 4.0, 8], [-6.2, 3.0, 0], 40, () => { [[-4.2, -8], [-6.2, 0], [4.2, -2], [6.2, 6], [-4.2, 10]].forEach(([x, z], i) => sitH(nH[i], x, z, { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky })); ST.limeCurt = 1; }, { dof: 13 }),
  S(12, 'pho', 'pho', [30, 4.5, 4.0], [-10, 5.0, 1.0], 50, () => { dP.show(-10, 4.4, 'idle', { face: [0, 10], over: { ...P1('chin', 'hold', { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }), prop: kit11({ basket: 'R' }) } }); bP.show(-3, 3.4, 'idle', { face: [0, 10], over: { ...P1('wave', 'hold', { eyes: 'happy', mouth: 'laugh' }), prop: kit11({ paper: 'R' }) } }); nP.show(5, 2.6, 'idle', { face: [0, 10], over: P1('chin', 'down', { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }) }); }),
  S(15, 'pho', 'pho', [11, 3.2, 1.0], [4, 2.6, 6.0], 40, () => { bP.show(5.6, 5.0, 'idle', { face: [4, 6.4], over: P1('hold', 'down', { eyes: 'wide', brows: true, mouth: 'o' }) }); }, { dof: 13, fg: ['crate', 1] }),
  S(18, 'cong', 'cong', [-6, 9, 24], [0, -2, -2], 50, () => { zC.show(-4, 7.4, 'idle', { face: [0, -2], over: P1('point', 'hold', { eyes: 'bored', brows: true, brow: -8, mouth: 'dash' }) }); cC[0].show(4, 6.2, 'idle', { face: [0, -2], over: { ...P1('hold', 'hold'), prop: kit11({ shovel: 'R' }) } }); cC[1].show(9, 7.6, 'idle', { face: [0, -2], over: { ...P1('hold', 'down'), prop: kit11({ shovel: 'L' }) } }); }),
  S(21, 'cong', 'cong', [12, 3.0, 9], [0, -2.6, -2], 44, () => { cC[0].show(-1, 6.2, 'idle', { face: [6, 0], over: { ...P1('hold', 'hold'), prop: kit11({ shovel: 'R' }) } }); }, { dof: 8, fg: ['bricks', -1] }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
