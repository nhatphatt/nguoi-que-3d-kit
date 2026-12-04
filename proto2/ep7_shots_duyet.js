// Cảnh thử để chụp ảnh duyệt bối cảnh tập 7 (không phải phim).
let FLASH = 0, ST = {};
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL, armR, ...x }, face });
const bep = makeChar(S1, BEP, {}, 2.85), trg = makeChar(S1, TRG, {}, 3.05), thuy = THUY.map((f, i) => makeChar(S1, f, {}, 2.8)), cuop = CUOP.map((f, i) => makeChar(S2, f, {}, 2.9 + (i % 2) * 0.1)), frank = makeChar(A, FRANK, {}, 3.0);
const ships = (t, o = {}) => { floatShip(S1, 0, 0, 0, t, o.s1); floatShip(S2, o.x2 ?? -30, o.z2 ?? 9, o.yaw2 ?? 0.12, t, o.s2); };
const SHOTS = [
  { t: 0, set: 'bien', mood: 'calm', fov: [46, 46], kf: [[[-56, 9, 30], [-4, 5, 2]], [[-56, 9, 30], [-4, 5, 2]]], on(lt, t) { AMP = 0.6; ships(t); } },
  { t: 3, set: 'bien', mood: 'calm', fov: [44, 44], kf: [[[3.2, 5.6, 9.6], [-0.3, 2.6, 1.6]], [[3.2, 5.6, 9.6], [-0.3, 2.6, 1.6]]],
    on(lt, t) { AMP = 0.35; ships(t); onShip(S1, bep, 0.4, 2.15, { look: 'cam', over: { ...P1('hip', 'out', {}), prop: kit({ jar: 'R', pour: 1 }) } }); onShip(S1, trg, -1.35, 1.7, { look: 'cam', over: P1('hip', 'reach', {}) }); OIL = { x: 2, z: 8, r: 9, k: 0.8 }; } },
  { t: 6, set: 'bien', mood: 'calm', fov: [42, 42], kf: [[[-22.5, 4.2, 15.5], [-29.5, 3.6, 9.5]], [[-22.5, 4.2, 15.5], [-29.5, 3.6, 9.5]]],
    on(lt, t) { AMP = 0.35; ships(t); cuop.forEach((c, i) => onShip(S2, c, 1.5 + i * 1.5 - 1.5, 1.2 + (i % 2) * 0.6, { look: 'cam', over: P1('hip', 'up', { eyes: 'happy', mouth: 'laugh', stubble: true }), hop: 0.05, hopF: 8 + i })); } },
  { t: 9, set: 'bien', mood: 'gale', fov: [50, 50], kf: [[[-20, 5, 30], [-4, 4, 3]], [[-20, 5, 30], [-4, 4, 3]]],
    on(lt, t) { AMP = 2.6; STORMK = 1; ST.clouds = 0; OIL = { x: 0, z: 0, r: 15, k: 1 }; ships(t, { x2: -22, z2: 12 }); onShip(S1, bep, 0.4, 2.15, { look: 'cam', over: { ...P1('hip', 'out', {}), prop: kit({ jar: 'R', pour: 1 }) } }); thuy.forEach((c, i) => onShip(S1, c, 3.0 + i * 1.6, -1.2 + i * 0.8, { look: 'cam', over: P1('hold', 'hold', { eyes: 'closed', mouth: 'frown', sweat: true }) })); } },
  { t: 12, set: 'bien', mood: 'gale', fov: [56, 56], kf: [[[-34, 6, 26], [16, 12, 0]], [[-34, 6, 26], [16, 12, 0]]],
    on(lt, t) { AMP = 2.4; STORMK = 1; ST.clouds = 0; OIL = { x: 0, z: 0, r: 15, k: 1 }; GW = { x: 26, h: 20, w: 15, curl: 0.3, foam: 0.75 }; ships(t, { x2: -20, z2: 11 }); } },
  { t: 15, set: 'bien', mood: 'calm', fov: [34, 34], kf: [[[2.3, 3.5, 2.4], [1.6, 2.1, 1.3]], [[2.3, 3.5, 2.4], [1.6, 2.1, 1.3]]], on(lt, t) { AMP = 0.3; ST.blow = 1; ships(t); } },
  { t: 18, set: 'bien', mood: 'pond', fov: [44, 44], kf: [[[ISX + 1.5, ISY + 2.6, ISZ - 13.5], [ISX + 2.4, ISY + 1.5, ISZ]], [[ISX + 1.5, ISY + 2.6, ISZ - 13.5], [ISX + 2.4, ISY + 1.5, ISZ]]],
    on(lt, t) { AMP = 0.3; ST.clouds = 0; ST.calm = 0.8; ships(t); frank.show(ISX + 4.6, ISZ - 2.6, 'idle', { face: [ISX + 1.2, ISZ + 0.6], over: P1('back', 'out', { eyes: 'dot', mouth: 'o', glasses: true, browUp: 6 }) }); } },
];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));
