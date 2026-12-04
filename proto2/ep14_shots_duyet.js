// Cảnh thử để chụp ảnh duyệt bối cảnh + sức mạnh tập 14 (không phải phim).
let FLASH = 0, ST = {};
const both14 = (...fs) => (g, A) => fs.forEach((f) => f && f(g, A)); const C14 = {}; const mk = (k, p, spec, h = 3.4) => (C14[k] = makeChar(p, spec, {}, h));
mk('qu0', TT, QUAI[0]); mk('qu1', TT, QUAI[1], 3.3); mk('qu2', TT, QUAI[2], 2.9); mk('qu3', TT, QUAI[3]); mk('d0', TT, DAN[0]); mk('d1', TT, DAN[1], 3.2); mk('d2', TT, DAN[2], 2.8);
mk('reedL', LB, REED); mk('cowL', LB, xray(BO[0]), 5.4); mk('sk0', NT, SKR[0]); mk('mo', NT, morph(SKR[1], DAN[0])); mk('sk2', NT, SKR[2]); mk('reedN', NT, REED); mk('c0', NT, BO[0], 4.0); mk('c1', NT, BO[1], 4.0); mk('c2', NT, BO[2], 4.0); mk('mcow', NT, morph(SKR[0], BO[0], true), 4.0);
mk('ben', GK, { ...BEN, prop: both14(BEN.prop, gadget('fist', 'R')) }); mk('wk', GK, LINH); mk('jonQ', QT, { ...JONF, prop: gadget('flame', 'R') }); mk('pq0', QT, DAN[1], 3.2); mk('pq1', QT, DAN[3]); mk('sueJ', QT, { ...SUE, prop: kit14({ gem: 'R' }) }, 3.3);
mk('r', TU, REED); mk('s', TU, ghost(SUE), 3.3); mk('j', TU, JONF); mk('b', TU, BEN); mk('l', TU, LINH);
mk('reedT', TM, { ...REED, prop: kit14({ mask: 'R' }) }); mk('chi', TM, CHI, 3.7); mk('st0', TM, SKR[0]); mk('st1', TM, SKR[1]); mk('st2', TM, SKR[2]); mk('tg', CC, TUONG); mk('l1', CC, LINH); mk('l2', CC, { ...LINH, seed: 1489, prop: kit14({ cup: 'R' }) });
const N0 = (c, x, z, look, armL = 'down', armR = 'down', face = null, o = {}) => c.show(x, z, 'idle', { face: look, y: o.y, over: { pose: { armL, armR, bow: o.bow || 0, ...(o.pose || {}) }, ...(face ? { face } : {}), ...(o.ov || {}) } });
const W_ = { eyes: 'wide', brows: true, browUp: 8, mouth: 'o' };
const S = (t, mood, set, pos, look, fov, st, on, o = {}) => ({ t, set, mood, fov: [fov, fov], kf: [[pos, look], [pos, look]], ...o, on(lt, t2) { GY = () => 0; ST = { ...st }; on(lt, t2); } });
const SHOTS = [
  S(0, 'tt', 'tt', [-2.4, 3.2, 13.5], [-5.2, 4.6, -6], 54, {}, () => { N0(C14.qu0, -6.6, 1.2, [-4, 8], 'down', 'hold'); N0(C14.qu1, -4.6, -0.6, [-3, 8], 'down', 'hold'); N0(C14.qu2, -2.4, 1.8, [0, 9], [[110, 60, 40], [170, 130, 60]], 'down'); N0(C14.qu3, -8.0, -0.8, [-4, 8], 'down', 'facepalm'); }),
  S(2, 'lab', 'lab', [-2.8, 4.2, 12], [-1.4, 5.6, -6], 56, { arm: [[-2.45, 1.86, 2.0], [-1.2, 2.2, 2.3], [0.8, 6.0, -2], [-0.6, 8.0, -7], [0.2, 8.6, -10.6]] }, () => { N0(C14.reedL, -2.7, 2.0, [2, -8], 'down', 'none', { ...REED.face, mouth: 'smirk' }); }),
  S(4, 'nt', 'nt', [-4.4, 3.2, 14.5], [-7.4, 3.6, -2], 54, { ufo: 1 }, () => { N0(C14.sk0, -7.2, 5.0, [2, 8], 'down', 'point'); N0(C14.sk2, -8.8, 3.0, [0, 8]); N0(C14.mo, -5.2, 3.8, [-2, 9], 'down', 'down', null, { ov: { mk: 0.5 } }); }),
  S(6, 'gk', 'gk', [-3.2, 2.6, 12.0], [0.4, 5.6, -5], 56, { hit: 0.4, hitP: [1.0, 2.2, -0.6] }, () => { N0(C14.ben, -0.9, 2.6, [2, -2], 'down', 'reach', { ...BEN.face, eyes: 'wide', mouth: 'grin' }); N0(C14.wk, -2.6, 0.4, [1, 0], 'up', 'up', W_, { ov: { prop: null } }); }),
  S(8, 'qt', 'qt', [-3.2, 3.0, 12.5], [0.2, 5.8, -5], 56, { melt: 0.55 }, () => { N0(C14.jonQ, -2.0, 3.0, [2, -5], 'down', 'reach', { eyes: 'wide', brows: true, brow: -8, mouth: 'grin' }); N0(C14.pq0, 1.8, 4.0, [0, -4], 'chin', 'down', W_, { ov: { prop: null } }); }),
  S(10, 'jw', 'qt', [119.4, 4.2, 9.4], [120.2, 4.4, -5], 54, { bell: 1 }, () => { N0(C14.sueJ, 120.4, 0.8, [118, 8], 'down', 'hold', { eyes: 'bored', brow: -8, mouth: 'smirk', brows: true }); }),
  S(12, 'tu', 'tu', [-12.6, 3.4, 8.2], [-12.9, 3.5, -4], 52, { alarm: 1, arm: [[-13.5, 1.86, -0.5], [-12.6, 1.7, 0.2], [-11.8, 2.2, 0.9], [-12.0, 3.2, 1.4], [-11.4, 3.9, 1.6]] }, () => { N0(C14.r, -13.8, -0.5, [-11, 3], 'down', 'none', { ...REED.face, mouth: 'smirk' }); N0(C14.l, -11.2, -3.4 + 5.6, [-13, 0], 'up', 'up', W_, { ov: { prop: null } }); }),
  S(14, 'tu', 'tu', [-4.2, 4.0, 9.6], [-4.2, 4.0, -4], 54, { alarm: 1, open: 1 }, () => { N0(C14.s, -5.2, -2.0, [-4, 6], 'down', 'down', null, { ov: { gk: 0.5 } }); N0(C14.l, -2.9, 1.4, [-5, -3], 'chin', 'down', W_, { ov: { prop: null } }); }),
  S(16, 'tu', 'tu', [4.5, 3.8, 10.6], [4.5, 4.0, -4], 54, { alarm: 1, meltC: 1, torch: [4.5, 1.6, 0.2, 1, 0, -1] }, () => { N0(C14.j, 4.5, 0.4, [5, 8], 'down', 'reach', { eyes: 'happy', mouth: 'grin' }); }),
  S(18, 'tu', 'tu', [12.2, 3.8, 6.4], [13.3, 3.6, -6], 58, { alarm: 1, open: 3, hole: 0.3 }, () => { N0(C14.b, 11.6, -2.8, [14, -6], 'down', 'reach', { ...BEN.face, eyes: 'wide', mouth: 'shout' }); }),
  S(20, 'kg', 'kg', [-6, 4, 28], [1.5, 5, -20], 54, { rk: [-2.4, 1, 6], rkR: [-0.9, -0.35] }, () => {}),
  S(22, 'tm', 'tm', [-0.8, 4.4, 10.6], [0, 5.2, -8], 56, {}, () => { N0(C14.chi, 0, -6.6, [1, 2], 'down', 'down', { ...CHI.face, eyes: 'wide', mouth: 'o' }, { y: 1.4 }); N0(C14.reedT, 0.4, 2.6, [0, -6], 'down', [[130, 60, 40], [250, -20, 60]], { ...REED.face, mouth: 'smirk' }); N0(C14.st0, -2.6, -1.4, [1, 0]); N0(C14.st1, 3.8, -2.6, [1, 0]); }),
  S(24, 'nt', 'nt', [0.2, 3.4, 12.4], [0.2, 2.9, 0], 50, { hyp: 1, hypA: [-1.3, 2.0, 3.0], hypB: [1.4, 2.6, 2.0] }, () => { N0(C14.reedN, -2.0, 3.0, [3, 2], 'down', 'point', null, { ov: { prop: kit14({ watch: 'R' }) } }); N0(C14.mcow, 1.6, 1.8, [0, 8], 'down', 'down', null, { ov: { mk: 0.55, cow: { view: 'front', eyes: 'spiral' } } }); }),
  S(26, 'nt', 'nt', [-0.4, 3.2, 13], [2.4, 4.0, -8], 54, {}, () => { N0(C14.c0, 0.4, 4.6, null, 'down', 'down', null, { ov: { cow: { ...BO[0].cow, graze: 1, eyes: 'closed' } } }); N0(C14.c1, 3.6, -0.6, null, 'down', 'down', null, { ov: { cow: { ...BO[1].cow, dir: -1 } } }); N0(C14.c2, -1.2, -1.6, null, 'down', 'down', null, { ov: { cow: { ...BO[2].cow, view: 'front' } } }); }),
  S(28, 'lab', 'lab', [2.6, 4.2, 8.4], [2.6, 4.0, -5], 50, { scan: 1, think: 1 }, () => { N0(C14.cowL, 2.5, -2.4, null, 'down', 'down', null, { y: 0.7, ov: { xr: 1, cow: BO[0].cow } }); }),
  S(30, 'tt', 'tt', [5.4, 3.2, 14], [-0.6, 3.8, -5], 54, { truck: -2.4, drive: 1 }, () => { N0(C14.d0, 3.6, 4.2, [-2, 4], 'up', 'down', null, { ov: { prop: null } }); N0(C14.d2, 5.0, 3.2, [-2, 4], 'down', 'down', W_, { ov: { prop: null } }); }),
  S(32, 'cc', 'cc', [-0.6, 3.8, 12.6], [2.2, 4.8, -8], 56, { truck: -9, bar: 1 }, () => { N0(C14.tg, 2.0, 2.6, [0, 9], 'down', 'hold'); N0(C14.l1, -1.0, -0.4, [0, 4], 'down', 'hold'); N0(C14.l2, 3.6, 0.6, [2, 8], 'down', 'hold', { eyes: 'happy', brows: false, mouth: 'smile' }); }),
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
document.getElementById('cap').style.display = 'none';
