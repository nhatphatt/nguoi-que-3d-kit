// Cảnh thử để chụp ảnh duyệt bối cảnh tập 15 (không phải phim).
let FLASH = 0, ST = {};
const C15 = {}; const mk = (k, p, spec, h = 3.4) => (C15[k] = makeChar(p, spec, {}, h));
mk('thor', NY, THORB, 3.5); mk('gai', NY, GAIP, 3.2); mk('echN', NY, ECHTHOR, 1.5); mk('thor2', NY, THOR, 3.5);
mk('quan', BP, QUAN, 10.2); mk('echB', BP, ECHTHOR, 3.4);
mk('echC', CV, ECHTHOR, 3.6); mk('vua', CV, ECHVUA, 3.8); mk('pud', CV, ECHPUD, 3.5); mk('loi', CV, ECHLOI, 3.5); mk('l0', CV, ECHLINH[0], 3.4); mk('l1', CV, ECHLINH[1], 3.4); mk('c0', CV, CHUOT[0], 4.6); mk('c1', CV, CHUOT[1], 4.4); mk('c2', CV, CHUOT[2], 4.8); mk('thr', CV, THROG, 3.8);
mk('sao', CG, SAO, 8.2); mk('echG', CG, ECHTHOR, 2.6); mk('s0', CG, SAU[0], 9); mk('s1', CG, SAU[1], 8.4); mk('cg0', CG, CHUOT[0], 3.4);
mk('echH', HM, ECHTHOR, 3.2); mk('ets', HM, ECHTSH, 11.4);
mk('lokiA', AG, LOKI, 3.5); mk('etsA', AG, ECHTS, 4.2); mk('vol', AG, VOL, 3.6); mk('a0', AG, ASG[0]); mk('a1', AG, ASG[1], 3.3); mk('a2', AG, ASG[2]); mk('d0', AG, DE[0], 4.2); mk('d1', AG, DE[1], 4.2); mk('thA', AG, THOR, 3.5);
mk('lokiM', MY, { ...LOKI, prop: phep({ hands: 'R' }) }, 3.5); mk('volM', MY, VOL, 3.6);
const cw = (c, x, z, o = {}, y) => c.show(x, z, 'idle', { y, turn: 0, over: { cow: { ...(c.specs.idle.cow || {}), ...o } } });
const N0 = (c, x, z, look, armL, armR, face = null, o = {}) => c.show(x, z, 'idle', { face: look, y: o.y, over: { pose: { ...(c.specs.idle.pose || {}), ...(armL ? { armL } : {}), ...(armR ? { armR } : {}), ...(o.pose || {}) }, ...(face ? { face } : {}) } });
const W_ = { eyes: 'wide', brows: true, browUp: 8, mouth: 'o' }, UPP = [[150, -50, 20], [210, -240, 30]];
const S = (t, mood, set, pos, look, fov, st, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { GY = () => 0; ST = { ...st }; on(lt, t2); } });
const hC = (x, z) => CVX.h(x, z);
const cC = (c, x, z, o) => cw(c, x, z, o, hC(x, z));
const SHOTS = [
  S(0, 'ny', 'ny', [-0.6, 2.2, 13.0], [-0.1, 4.6, -10], 54, {}, () => { N0(C15.thor, 0.9, 5.2, [-2, 13]); }),
  S(2, 'ny', 'ny', [1.6, 2.2, 13.5], [0.2, 4.0, -6], 52, { beam: 1, beamX: -1.5, beamZ: 4 }, () => { N0(C15.thor2, 1.5, 5.4, [-3, 6], 'down', 'shrug', W_); N0(C15.gai, -1.2, 4.6, [3, 5]); }),
  S(4, 'ny', 'ny', [0.3, 0.75, 12.4], [0.3, 1.1, 7.6], 50, { ham: [1.0, 0, 7.4] }, () => { cw(C15.echN, -0.1, 8.0, { view: 'front', eyes: 'wide', mouth: 'open' }); }, { dof: 10 }),
  S(6, 'bep', 'bep', [0.2, 10.4, 17.5], [-0.8, 7.6, -4], 52, {}, () => { cw(C15.echB, -1.6, 5.4, { view: 'front', eyes: 'wide', mouth: 'smile' }, 5.8); }),
  S(8, 'bep', 'bep', [-2.6, 8.6, 20], [0.4, 8.8, -6], 56, {}, () => { cw(C15.echB, -2.2, 6.4, { view: 'back' }, 5.8); N0(C15.quan, 3.6, -5.2, [-2, 6], null, null, { eyes: 'wide', brows: true, brow: -10, mouth: 'frown' }); }),
  S(10, 'cv', 'cv', [0.4, 2.4, 15.0], [0, 3.2, -8], 56, {}, () => { cC(C15.echC, 0.1, 6.6, { view: 'back' }); cC(C15.l0, -3.6, 1.6, {}); cC(C15.l1, -2.0, 2.8, {}); cC(C15.c0, 3.4, 1.8, { dir: -1 }); cC(C15.c2, 5.0, 0.6, { view: 'up', spear: 1, dir: -1 }); cC(C15.loi, -4.6, 0.4, {}); }),
  S(12, 'cvc', 'cv', [-0.2, 2.2, 13.2], [-2.9, 2.3, 0], 52, {}, () => { cC(C15.vua, -4.3, 3.2, { view: 'front', eyes: 'closed', mouth: 'frown' }); cC(C15.echC, -0.9, 4.6, { dir: -1 }); cC(C15.pud, -6.0, 4.6, {}); }, { dof: 5 }),
  S(14, 'cv', 'cv', [1.2, 2.2, 12.0], [2.0, 2.8, -6], 54, { poison: 1 }, () => { cC(C15.c1, 4.6, 3.0, { bag: 1, dir: -1 }); cC(C15.c0, 0.2, 2.6, { view: 'up', bag: 1 }); }),
  S(16, 'cong', 'cong', [1.6, 2.4, 15.0], [0, 4.2, -14], 56, {}, () => { N0(C15.sao, 0.0, -14.0, [0, 9], null, null, null, { y: 1.5 }); cw(C15.s0, -2.6, -2.5, { view: 'front', jaw: 0.3 }, -1.0); cw(C15.s1, 3.2, -6.4, { view: 'front' }, -1.2); cw(C15.echG, 5.9, 6.4, { dir: -1 }, 0); }),
  S(18, 'cong', 'cong', [-4.4, 2.2, 15], [0.2, 3.0, -6], 56, {}, () => { cw(C15.s0, 0.4, 1.4, { view: 'front', jaw: 1 }, -0.9); cw(C15.cg0, -6.1, 5.6, {}, 0); cw(C15.s1, 2.6, -5.4, { view: 'front', jaw: 0.6 }, -1.0); }),
  S(20, 'hem', 'hem', [-3.4, 1.5, 13.8], [0.8, 4.6, -8], 54, { glow: 0.55 }, () => { cw(C15.echH, -3.2, 4.2, { view: 'back' }, 0); }),
  S(22, 'hem', 'hem', [-1.4, 2.4, 25.0], [0.5, 8.6, -6], 56, { glow: 1, bolt: 1, arc: 1, hamOn: 0 }, () => { N0(C15.ets, 0.6, -1.4, [0, 9]); }),
  S(24, 'may', 'may', [-0.6, 2.0, 11.6], [0.3, 5.4, -6], 56, { fire: 0.6 }, () => { N0(C15.lokiM, -0.8, 1.4, [2, 9], 'hip', [[110, 60, 40], [170, -40, 60]], { eyes: 'bored', brows: true, brow: -8, mouth: 'smirk' }); }),
  S(26, 'as', 'as', [-2.4, 2.0, 14.5], [0.4, 6.4, -18], 56, {}, () => { N0(C15.lokiA, 1.0, -6.6, [-1, 6], 'down', 'shrug', { eyes: 'wide', mouth: 'grin' }); N0(C15.etsA, -1.6, 4.4, [3, -6]); N0(C15.a0, 3.6, 0.6, [0, 0]); }),
  S(28, 'as', 'as', [9.4, 2.4, 17.5], [11.0, 4.2, -6], 54, { ham: [9.6, 0, 8.4] }, () => { cw(C15.d0, 12.4, 7.4, {}, 0); cw(C15.d1, 13.0, 3.4, { view: 'front' }, 0); N0(C15.thA, 7.9, 6.4, [9, 13], 'shrug', 'down', W_, {}); N0(C15.vol, 6.9, 3.6, [9, 12]); }),
  S(30, 'cvd', 'cv', [0.2, 1.9, 10.4], [0, 3.0, -6], 52, { shard: 1 }, () => { cC(C15.pud, -1.3, 3.4, { view: 'front', eyes: 'wide', mouth: 'open' }); }, { dof: 4 }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
document.getElementById('cap').style.display = 'none';
