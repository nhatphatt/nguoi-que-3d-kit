// Cảnh thử để chụp ảnh duyệt bối cảnh + nhân vật tập 10 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const banP = makeChar(PD, BAN, {}, 3.4), csP = makeChar(PD, CS, {}, 3.5), chuH = makeChar(HE, CHU2, {}, 3.4), banH = makeChar(HE, BAN, {}, 3.4), banT = makeChar(TI, BAN, {}, 3.4, 1.0), kT = KHACH.map((f) => makeChar(TI, f, {}, 3.3, 1.0)), nvQ = makeChar(QY, NV, {}, 3.3), banQ = makeChar(QY, BAN, {}, 3.4), chuQ = makeChar(QY, CHU2, {}, 3.4);
const sitT = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: o.armL || 'desk', armR: o.armR || 'desk', sitLegs: 1.0 / c.Hc * 1400 }, face: o.face, prop: o.prop } });
const S = (t, mood, set, pos, look, fov, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { on(lt, t2); } });
const SHOTS = [
  S(0, 'pho', 'pho', [1.0, 4.6, 19.0], [0.0, 6.0, -3.4], 52, () => { banP.show(-2.4, 1.2, 'idle', { face: [0, -3], over: P1('down', 'down', { eyes: 'wide', brows: true, browUp: 6, mouth: 'o' }) }); csP.show(3.2, 2.0, 'idle', { face: [0, -3.4], over: P1('hip', 'down', BORED) }); }),
  S(3, 'tiem', 'tiem', [0.0, 3.0, 12.0], [0.0, 2.6, -2.0], 46, () => { sitT(kT[0], -1.95, -1.8, { look: [-3.4, -1.8], face: { eyes: 'wide', brows: true, mouth: 'o' } }); sitT(kT[2], 1.95, 2.4, { look: [3.4, 2.4], face: { eyes: 'happy', mouth: 'laugh' } }); sitT(banT, -1.95, 4.5, { look: [-3.4, 4.5], face: { eyes: 'happy', mouth: 'smile' } }); }, { dof: 0 }),
  S(6, 'tiem', 'tiem', [0.6, 2.8, 8.4], [-2.0, 2.4, 4.5], 38, () => { sitT(banT, -1.95, 4.5, { look: [-3.4, 4.5], face: { eyes: 'happy', mouth: 'laugh' }, armL: 'desk', armR: 'hold' }); sitT(kT[1], -1.95, 2.4, { look: [-3.4, 2.4], face: BORED }); ST.jackpot = 1; }, { dof: 13, fg: ['bucket', 1] }),
  S(9, 'quay', 'quay', [0.6, 3.4, 10.0], [0.0, 2.6, -1.0], 46, () => { nvQ.show(-0.6, -0.6, 'idle', { face: [0.8, 3], over: P1('point', 'down', { eyes: 'bored', brows: false, mouth: 'smile' }) }); banQ.show(1.6, 2.8, 'idle', { face: [-0.6, -0.6], over: { ...P1('hold', 'hold', { eyes: 'wide', brows: true, mouth: 'o' }), prop: kit10({ bucket: 'R' }) } }); }),
  S(12, 'quay', 'quay', [-1.2, 3.2, 6.6], [-0.4, 2.8, -3.0], 40, () => { nvQ.show(-0.6, -0.6, 'idle', { face: [0.8, 3], over: P1('out', 'out', { eyes: 'closed', brows: false, mouth: 'smile' }) }); }, { dof: 13, fg: ['shampoo', 1] }),
  S(15, 'hem', 'hem', [-1.0, 3.0, 9.4], [0.8, 2.6, 0.6], 46, () => { chuH.show(1.4, 0.6, 'idle', { face: [3, -0.6], over: { ...P1('down', 'reach', { eyes: 'bored', mouth: 'smirk' }), prop: kit10({ tokens: 'R' }) } }); banH.show(-1.2, 4.0, 'idle', { face: [1.4, 0.6], over: P1('down', 'down', { eyes: 'wide', brows: true, mouth: 'dash' }) }); ST.hand = 1; ST.handCash = 1; }),
  S(18, 'hem', 'hem', [1.4, 3.0, 2.0], [3.0, 2.9, -0.6], 38, () => { ST.hand = 1; ST.handCash = 1; }, { dof: 13 }),
  S(21, 'pho', 'pho', [0.4, 5.2, 17.0], [0.0, 6.6, 0.0], 52, () => { ST.tri = 3; banP.show(0, 1.6, 'idle', { face: [0, 10], over: { ...P1('chin', 'hold', { eyes: 'bored', brows: false, mouth: 'smirk' }), prop: kit10({ cash: 'R' }) } }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));
