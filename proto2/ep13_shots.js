// ====== tập 13 "Thành phố tự nhấc mình lên": diễn xuất theo câu + bảng cảnh quay (mỗi cảnh <= ~3 s) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const S0 = (s) => Wq(s) - 0.1;
const rmp = (t, a, b) => clamp01((t - a) / Math.max(0.01, b - a));
const ARM = { ...ARMSET, dig: [[90, 140, 80], [60, 290, 160]], cheer: CHEER, up: [[70, -120, -30], [96, -280, -40]], push: [[116, 0, -30], [250, -40, -60]], sip: [[104, 60, 0], [70, -70, -90]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SHOCK = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const HMM = { eyes: 'bored', brows: true, brow: 8, mouth: 'o' }, SAD = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown' }, MAD = { eyes: 'wide', brows: true, brow: -12, mouth: 'frown' };
const F = (b, f) => ({ ...b.face, ...f });
const VAR = (b, i, col, over = {}) => ({ ...b, seed: 1400 + i * 13, outfit: { ...b.outfit, color: col || b.outfit.color }, ...over });
// --- nhân vật theo bối cảnh ---
const ches = makeChar(PH, CHES, {}, 3.4), tw = makeChar(PH, TK[1], {}, 3.4), bun = makeChar(PH, BUN, {}, 3.4), p0 = makeChar(PH, PHO[0], {}, 3.4), p1 = makeChar(PH, PHO[1], {}, 3.2), p2 = makeChar(PH, PHO[2], {}, 2.8), p3 = makeChar(PH, VAR(PHO[0], 3, '#5a7f9a', { hat: null, hair: { style: 'side', color: '#b5622b' } }), {}, 3.4);
const chu = makeChar(LIFT, CHU, {}, 3.4), co = makeChar(LIFT, CO, {}, 3.2), l0 = makeChar(LIFT, VAR(PHO[1], 5, '#c06a4a'), {}, 3.2);
const jw = [TK[0], TK[1], VAR(TK[0], 1, '#4f8a9a'), VAR(TK[1], 2, '#d8a83a'), VAR(TK[0], 3, '#8a5fb0'), VAR(TK[1], 4, '#c0563a')].map((f) => makeChar(JK, f, {}, 3.3));
const kht = makeChar(TRE, KHT, {}, 3.4), th1 = makeChar(TRE, PHO[1], {}, 3.2), th2 = makeChar(TRE, PHO[2], {}, 2.8);
const chesC = makeChar(CA, CHES, {}, 3.4), chesB = makeChar(BI, CHES, {}, 3.4);
const chuX = makeChar(XA, CHU, {}, 3.4), pX = makeChar(XA, PHO[0], {}, 3.4);
const mis = makeChar(MI, MIS, {}, 3.4), m2 = makeChar(MI, PHO[2], {}, 2.8), m3 = makeChar(MI, VAR(PHO[1], 7, '#b8456a'), {}, 3.2);
const tp = makeChar(TO, TP, {}, 3.4), misT = makeChar(TO, MIS, {}, 3.4), aud = [PHO[0], PHO[1], VAR(PHO[0], 8, '#4a6a5a')].map((f) => makeChar(TO, f, {}, 3.3));
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, y: o.y, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, ...(o.face ? { face: o.face } : {}), ...(o.prop !== undefined ? { prop: o.prop } : {}) }, ...(o.walk != null ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const TURN = (t, i = 0) => 0.5 + 0.5 * Math.sin(t * 5.2 + i * 0.9);   // nhịp quay kích
const worker = (c, i, t, x, z, look, face) => { const k = TURN(t, i * 0.2); stand(c, x, z, { look, armL: k > 0.5 ? 'push' : 'hold', armR: 'hold', bow: 0.05 + 0.1 * k, tilt: 0.04 * (k - 0.5), face, prop: kit13({ lever: 'R' }) }); };
const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7));
const HI = 2.62;   // cao độ mặt đường mới

function directAll(t) {
  ST = {}; FLASH = 0; GY = () => 0;
  // 0: dãy phố đang được nhấc, khách bên trong vẫn mua hàng
  if (t < S0(1)) { const l = 0.5 + 1.9 * rmp(t, 0, Wq(0, 18)) + 0.02 * Math.sin(t * 10); ST = { lift: l, dust: 1, shk: 1 };
    stand(p0, -7.0, 5.6, { look: [0, -8], face: WIDE, armL: t > Wq(0, 9) ? 'chin' : 'down' }); stand(p1, 3.8, 6.4, { look: [0, -8], face: WIDE, armL: 'down' }); stand(p2, -2.6, 3.4, { look: [0, -8], face: t > Wq(0, 9) ? WIDE : HAPPY, armL: t > Wq(0, 9) ? 'cheer' : 'down', armR: t > Wq(0, 9) ? 'cheer' : 'down' });
    const a = rmp(t, Wq(0, 21), Wq(0, 24)); stand(co, -1.1, -10.6, { look: t > Wq(0, 24) ? [1, -2] : [-1.9, -13.4], y: 0.3, face: t > Wq(0, 24) ? HAPPY : BRD, armL: a > 0 && a < 1 ? 'up' : 'hip', armR: 'hold', tilt: 0.05 * Math.sin(t * 2.5) });
    stand(chu, 0.95, -11.0, { look: [-1, -9], y: 0.3, face: F(CHU, { mouth: 'smile' }), armL: t > Wq(0, 24) ? 'point' : 'down', armR: 'hip' }); return; }
  // 1: thành phố thấp gần bằng mặt hồ
  if (t < S0(2)) { if (t < Wq(1, 9) - 0.05) { ST = { plume: 0, flow: 0.4 }; return; } ST = { pump: 0 }; stand(p0, -9.4 + (t - Wq(1, 9)) * 1.6, 4.6, { look: [10, 5], face: F(PHO[0], { eyes: 'wide', mouth: 'frown' }), walk: t * 9, bow: 0.08, armL: 'up', armR: 'up' }); return; }
  // 2: xe lún, biển "không có đáy"
  if (t < S0(3)) { ST = { wagon: 1, pump: 0 }; stand(p0, 3.4, 5.0, { look: [0, 4], face: t > Wq(2, 14) ? WIDE : HMM, armL: 'chin' }); stand(p2, -6.8, 5.4, { look: [-3, 5.6], face: t > Wq(2, 14) ? WIDE : HMM, armL: 'down' }); return; }
  // 3–4: người lún bùn tới vai … vẫn đang ngồi trên lưng ngựa
  if (t < S0(5)) { const hy = -1.0 + 1.0 * pop(rmp(t, Wq(4, 6), Wq(4, 6) + 0.5)); ST = { horse: t > Wq(4, 5), hy, pump: 0 };
    stand(bun, -14, 3.2, { look: t < S0(4) ? [-11, -5] : [-13, 13], y: -1.5 + 0.05 * Math.sin(t * 2), face: F(BUN, t > Wq(4, 7) ? { eyes: 'happy', mouth: 'smile' } : {}), armL: t > Wq(3, 9) && t < Wq(4, 2) ? 'up' : 'down' });
    stand(p1, -11.4, -5.6, { look: [-14, 3], y: 0.12, face: t < Wq(3, 9) ? WIDE : t < S0(4) ? HMM : WIDE, armL: t > Wq(3, 9) ? 'point' : 'chin', bow: 0.08 }); return; }
  // 5: dịch tả
  if (t < S0(6)) { ST = { germs: rmp(t, Wq(5, 9), Wq(5, 11)), pump: 0 }; [[p0, -12.6, 2.4], [p1, -10.2, 3.2], [p3, -14.6, 3.4]].forEach(([c, x, z], i) => stand(c, x, z, { look: [x * 0.2 - 10, 12], face: SAD, bow: 0.16 + 0.04 * Math.sin(t * 1.4 + i), armL: 'hold', armR: 'hold' })); return; }
  // 6: cần cống
  if (t < S0(7)) { ST = { pump: 0 }; stand(ches, -17.4, 6.0, { look: [-15, 14], face: F(CHES, { brow: -9 }), armL: t > Wq(6, 2) ? 'point' : 'hip', armR: 'hold', tilt: 0.03 * Math.sin(t * 4) }); stand(p3, -20.4, 4.0, { look: [-17, 6], face: HMM, armL: 'chin' }); return; }
  // 7: chôn cống thì nước không chảy
  if (t < S0(8)) { ST = { pa: 1 }; stand(chesC, 10.2, -2.2, { look: [4, 10], face: t > Wq(7, 9) ? F(CHES, { eyes: 'closed', brow: 8, mouth: 'frown' }) : F(CHES, {}), armL: t > Wq(7, 9) ? 'chin' : 'point', armR: 'hold', tilt: t > Wq(7, 9) ? 0.05 * Math.sin(t * 9) : 0 }); return; }
  // 8: đặt cống ở đâu?
  if (t < S0(9)) { ST = { pump: 0 }; stand(tw, -14.6, 7.4, { look: [-13 + 3 * Math.sin(t * 3), 14], face: t > Wq(8, 1) ? SHOCK : HMM, armL: 'hold', armR: 'hold', prop: kit13({ pipe: 'L' }) }); return; }
  // 9: đặt luôn trên mặt đường
  if (t < S0(10)) { const u = rmp(t, Wq(9, 5), Wq(9, 5) + 0.35); ST = { pipe: t > Wq(9, 5) - 0.02, pipeY: 9 * (1 - u * u), pump: 0 }; stand(ches, -20.4, 7.0, { look: [-12, 4.5], face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: t > Wq(9, 4) ? 'point' : 'down', armR: 'hold' }); stand(tw, -15.4, 8.6, { look: [-12, 4], face: u > 0.9 ? SHOCK : HMM, armL: u > 0.9 ? 'cheer' : 'hold', armR: u > 0.9 ? 'cheer' : 'hold', prop: null }); return; }
  // 10: lấp đất, đường mới dâng lên
  if (t < S0(11)) { const r = smooth(rmp(t, S0(10) + 0.2, Wq(10, 9))); ST = { pipe: 1, road: Math.max(0.002, r), pump: 0 }; const y = Math.max(0, HI - 2.9 * (1 - r)); stand(ches, -5.6, 8.4, { look: [-2, 16], y, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(tw, -2.6, 9.2, { look: [-5, 9], y, face: WIDE, armL: 'cheer', armR: 'cheer', prop: null }); return; }
  // 11: cửa nhà tụt dưới mặt đường
  if (t < S0(12)) { const u = rmp(t, S0(11), Wq(11, 5)), z = -8.4 + 4.6 * u; ST = { road: 1, pump: 0 }; stand(chu, 0.7, u < 1 ? z : -3.9 - 0.5 * rmp(t, Wq(11, 5), Wq(11, 5) + 0.2), { look: [0.7, 2], y: 0.12, face: u < 1 ? F(CHU, { mouth: 'smile' }) : F(CHU, SHOCK), walk: u < 1 ? t * 11 : null, armL: u < 1 ? 'down' : 'chin', tilt: u < 1 ? 0 : 0.08 }); stand(p2, 7.4, -0.7, { look: [0.7, -5], y: HI, face: u < 1 ? HAPPY : LAUGH, armL: u < 1 ? 'down' : 'point' }); return; }
  // 12: nâng luôn cả nhà
  if (t < S0(13)) { ST = { road: 1, pump: 0 }; stand(ches, 0.6, 5.2, { look: [1.4, 14], y: HI, face: F(CHES, { eyes: 'wide', browUp: 6, mouth: 'smile' }), armL: t > Wq(12, 2) ? 'up' : 'hip', armR: t > Wq(12, 2) ? 'up' : 'hold', prop: t > Wq(12, 2) ? null : undefined }); stand(p3, -2.2, 3.4, { look: [0.6, 5], y: HI, face: t > Wq(12, 2) ? SHOCK : HMM, armL: 'chin' }); stand(p1, 3.4, 3.0, { look: [0.6, 5], y: HI, face: t > Wq(12, 2) ? SHOCK : HMM }); return; }
  // 13–14: rừng kích vít
  if (t < S0(15)) { const step = Math.floor((t - S0(14)) / 0.62), jl = t < S0(14) ? 0 : 0.09 * (step + smooth(clamp01(((t - S0(14)) % 0.62) / 0.3))); ST = { jl: Math.max(0, jl), spin: t < S0(14) ? 0 : t * 2.2, dust: t < S0(14) ? 0.3 : 0.9 };
    jw.forEach((c, i) => { const [x, z] = [[0.9, 1.4], [-3.9, 0.6], [5.2, 0.4], [-7.8, 1.2], [2.6, -3.6], [-1.4, -4.0]][i]; if (t < S0(14)) stand(c, x, z, { look: [x - 1.5, z - 3], face: F(i % 2 ? TK[1] : TK[0], {}), armL: 'hold', armR: 'hold', bow: 0.06 + 0.06 * Math.sin(t * 3 + i), prop: kit13({ lever: 'R' }) }); else worker(c, i, t, x, z, [x + 2.0, z + 1.0], F(i % 2 ? TK[1] : TK[0], { sweat: true, mouth: 'frown' })); }); return; }
  // 15: ba mươi nghìn tấn cao thêm gần mét rưỡi
  if (t < S0(16)) { const l = 2.8 * rmp(t, S0(15), Wq(15, 13)); ST = { road: 1, lift: l, dust: l < 2.79 ? 1 : 0, shk: l < 2.79 ? 1 : 0, pump: 0, ruler: rmp(t, Wq(15, 10), Wq(15, 14)), rulerY: 0.1 };
    stand(ches, -11.0, 4.0, { look: [-4, -6], y: HI, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(p0, -2.2, 4.2, { look: [0, -8], y: HI, face: WIDE, armL: 'chin' }); stand(p2, -4.8, 3.0, { look: [0, -8], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer' }); stand(co, -1.1, -10.6, { look: [1, -2], y: 0.3, face: HAPPY, armL: 'hip', armR: 'hold' }); stand(chu, 0.95, -11.0, { look: [-1, -2], y: 0.3 }); return; }
  // 16: khách sạn Tremont, bậc thềm mỗi ngày một dốc
  if (t < S0(17)) { const tl = t < Wq(16, 4) ? 0.4 : [0.3, 1.0, 1.75, 2.5].reduce((a, v, i) => (t >= [0, Wq(16, 11), Wq(16, 13), Wq(16, 15)][i] ? v : a), 0.3); const base = [0.3, 1.0, 1.75, 2.5].indexOf(tl); ST = { tl: t < Wq(16, 4) ? 0.4 + 0.1 * Math.sin(t) : tl };
    stand(kht, 0.8 + (base > 0 ? base * 0.12 : 0), 6.7, { look: base > 0 ? [-0.2, -4] : [-2, 1], face: base >= 2 ? F(KHT, { eyes: 'wide', browUp: 10, mouth: 'o' }) : base === 1 ? F(KHT, { brow: 9 }) : F(KHT, {}), armL: base >= 2 ? 'chin' : 'down', armR: 'down', tilt: base >= 3 ? -0.07 : 0 });
    if (t < Wq(16, 4) - 0.06) stand(th1, -4.6 + (t - S0(16)) * 0.5, 8.6, { look: [10, 8], face: HAPPY, walk: t * 8 }); return; }
  // 17–18: viên bi trên máng
  if (t < S0(19)) { const up = smooth(rmp(t, Wq(18, 5), Wq(18, 7) + 0.1)), roll = rmp(t, Wq(18, 7), Wq(18, 8) + 0.75); ST = { ba: 0.2 * up, bx: -5.0 + 5.15 * roll * roll + (t < Wq(18, 5) ? 0.12 * Math.sin(t * 5) * Math.exp(-((t - Wq(17, 8)) % 1.4)) : 0) };
    stand(chesB, t > Wq(18, 4) ? -1.4 : 0.4, -3.2, { look: t > Wq(18, 7) ? [2, 3] : [-2, 3], y: 1.4, face: roll >= 1 ? F(CHES, { eyes: 'happy', mouth: 'smile' }) : t > Wq(17, 10) && t < S0(18) ? F(CHES, { brow: 8 }) : F(CHES, {}), armL: up > 0 && up < 1 ? 'up' : t < Wq(17, 10) ? 'point' : 'chin', armR: 'hold' }); return; }
  // 19: cống đổ ra sông
  if (t < S0(20)) { ST = {}; stand(pX, -3.2, 4, { look: [0, -14] }); return; }
  // 20: sông chảy ra hồ – nước uống
  if (t < S0(21)) { if (t < Wq(20, 11) - 0.05) { ST = { plume: rmp(t, Wq(20, 3), Wq(20, 9)), lbl: rmp(t, Wq(20, 5), Wq(20, 7)), flow: 1.4 }; return; } ST = {}; const k = t > Wq(20, 13); stand(chuX, 0.9, 4.6, { look: [0.4, 12], face: k ? F(CHU, SHOCK) : F(CHU, { eyes: 'happy', mouth: 'smile' }), armL: k ? 'chin' : 'down', armR: k ? 'hold' : 'sip', prop: kit13({ glass: 'R' }), tilt: k ? 0.05 * Math.sin(t * 16) : 0 }); stand(pX, -2.6, 3.0, { look: [1, 4], face: k ? WIDE : BRD }); return; }
  // 21: đào kênh, bắt sông chảy ngược
  if (t < S0(22)) { const tr = Wq(21, 10), v0 = 0.07, v1 = -0.2; const fp = t < tr ? v0 * (t - S0(21)) : v0 * (tr - S0(21)) + (() => { const u = t - tr, k = Math.min(u, 0.5); return v0 * k + (v1 - v0) * k * k + Math.max(0, u - 0.5) * v1; })(); ST = { canal: smooth(rmp(t, Wq(21, 2), Wq(21, 7))), plume: 1 - rmp(t, tr, tr + 0.8), fp }; return; }
  // 22: nước thải trôi về Missouri, Missouri kiện
  if (t < S0(23)) { if (t < Wq(22, 8) - 0.05) { ST = { canal: 1, plume: 0, flow: -2.2, lbm: rmp(t, Wq(22, 5), Wq(22, 6)) }; return; }
    if (t < Wq(22, 16) - 0.05) { ST = { slick: 1 }; const k = t > Wq(22, 12); stand(mis, 0.4, 2.4, { look: k && t > Wq(22, 13) ? [1.6, 12] : [-2, -10], face: k ? MAD : F(MIS, {}), armL: t > Wq(22, 14) ? 'up' : k ? 'point' : 'down', armR: 'hold', prop: t > Wq(22, 13) ? undefined : null, tilt: t > Wq(22, 14) ? 0.04 * Math.sin(t * 13) : 0 }); stand(m2, -2.6, 0.8, { look: [-3, -10], face: k ? SHOCK : WIDE, armL: 'down' }); stand(m3, 2.6, 0.0, { look: [0, -10], face: WIDE, armL: 'chin' }); return; }
    ST = {}; stand(tp, 0, -9.6, { look: [2, 2], y: 3.2, face: F(TP, {}), armR: 'hold' }); stand(misT, 0.6, 3.2, { look: [0, -9], face: MAD, armL: 'point', armR: 'hold' }); aud.forEach((c, i) => stand(c, [-8, -10.4, 8.4][i], [9.6, 9.6, 9.6][i], { look: [0, -9], face: BRD })); return; }
  // 23: toà bác đơn
  if (t < S0(24)) { ST = { jet: 1 }; const bang = t > Wq(23, 1) - 0.12 && t < Wq(23, 1) + 0.1, k = t > Wq(23, 12); stand(tp, 0, -9.6, { look: t > Wq(23, 7) ? [6, 0] : [1.4, 2], y: 3.2, face: F(TP, t > Wq(23, 7) ? { eyes: 'wide', browUp: 4 } : { brow: -9 }), armL: t > Wq(23, 6) ? 'point' : 'down', armR: bang ? 'up' : 'hold', bow: t > Wq(23, 1) && t < Wq(23, 2) ? 0.08 : 0 }); stand(misT, 3.9, 3.6, { look: k ? [8, 2] : [0, -9], face: k ? SHOCK : t > Wq(23, 2) ? F(MIS, { eyes: 'wide', mouth: 'o' }) : MAD, armL: k ? 'chin' : 'down', armR: 'hold' }); aud.forEach((c, i) => stand(c, [-8, -10.4, 8.4][i], 9.6, { look: [4, 0], face: k ? LAUGH : BRD })); return; }
  // 24: nâng cả thành phố, đảo cả dòng sông
  if (t < S0(25)) { if (t < Wq(24, 6) - 0.05) { ST = { road: 1, lift: 2.8, pump: 0 }; stand(ches, -1.2, 5.2, { look: [-0.4, 16], y: HI, face: F(CHES, { eyes: 'happy', mouth: 'smile' }), armL: 'hip', armR: 'hold' }); stand(tw, 1.8, 4.6, { look: [2, 16], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer', prop: null }); stand(p0, -4.4, 4.0, { look: [-3, 16], y: HI, face: HAPPY, armL: 'up' }); stand(p2, 4.4, 4.2, { look: [4, 16], y: HI, face: LAUGH, armL: 'cheer', armR: 'cheer' }); stand(co, -1.1, -10.6, { look: [0, 0], y: 0.3, face: HAPPY, armL: 'up', armR: 'hold' }); return; } ST = { canal: 1, plume: 0, flow: -2.4 }; return; }
  // 25: nước thải vẫn phải trôi về nhà ai đó
  ST = { slick: 1 }; const k = t > Wq(25, 8); stand(mis, 0.4, 2.4, { look: k ? [0.9, 14] : [-2, -10], face: k ? F(MIS, { eyes: 'bored', brow: 6, mouth: 'dash' }) : WIDE, armL: 'down', armR: 'hold', prop: kit13({ glass: 'R', water: '#8a7a40' }) }); stand(m2, -2.6, 1.2, { look: k ? [0, 14] : [-3, -10], face: k ? BRD : WIDE }); stand(m3, 2.8, 0.6, { look: k ? [1, 14] : [0, -10], face: k ? BRD : WIDE, armL: 'chin' });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0c, l0c, p1c, l1c, f0, f1, o = {}) => { const fd = dist3(p0c, l0c), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 11 : fd < 9.8 && f0 <= 46 ? 7 : 0), ap = o.ap ?? (dof ? 0 : 0.003); SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0c, l0c], [p1c || p0c, l1c || l0c]], kap: [ap, ap], kfd: [fd, dist3(p1c || p0c, l1c || l0c)], shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// 0
cut(0, 'pho', 'pho', [-9, 2.6, 23], [0.2, 6.4, -8], [-7.4, 2.8, 20.5], [0.2, 6.6, -8], 52, 50, { shake: 0.004 });
cut(Wq(0, 12) - 0.05, 'pho', 'pho', [-13, 1.5, 4.6], [0, 1.9, -5], [-10.4, 1.5, 3.8], [1, 2.1, -5], 44, 42, { shake: 0.004, dof: 0 });
cut(Wq(0, 20) - 0.05, 'pho', 'pho', [-0.4, 5.3, 0.6], [-0.2, 4.7, -11], [-0.3, 5.3, -1.4], [-0.2, 4.8, -11], 34, 32, { dof: 0, shake: 0.003 });
// 1
cut(S0(1), 'song', 'song', [128, 9, 34], [40, 4, -4], [104, 10, 26], [36, 4, 0], 46, 46, { ap: 0 });
cut(Wq(1, 9) - 0.05, 'bun', 'pho', [-15.6, 1.7, 11], [-7, 1.9, 1], [-14.4, 1.7, 10.4], [-6, 2.0, 1], 46, 44, { dof: 0 });
// 2
cut(S0(2), 'bun', 'pho', [-15, 7.5, 21], [0, 1.4, 1], [-12.4, 6.4, 19], [0, 1.6, 1], 50, 48);
cut(Wq(2, 5) - 0.05, 'bun', 'pho', [8.4, 3.0, 14.4], [0.2, 1.5, 3], [7.0, 2.8, 13.6], [0, 1.5, 3], 46, 44, { dof: 0 });
cut(Wq(2, 12) - 0.05, 'bun', 'pho', [-5.2, 3.4, 17.8], [-3.3, 2.9, 5.6], [-4.9, 3.4, 16.2], [-3.3, 3.0, 5.6], 42, 42, { shake: 0.0005, dof: 5 });
// 3
cut(S0(3), 'bun', 'pho', [-9.6, 3.8, 14.2], [-13.4, 1.5, 2.6], [-10.2, 3.6, 13.0], [-13.5, 1.5, 2.6], 42, 40);
cut(Wq(3, 10) - 0.05, 'bun', 'pho', [-14.9, 2.4, 5.2], [-11.4, 2.5, -5.6], [-14.7, 2.4, 4.6], [-11.4, 2.6, -5.6], 42, 40, { dof: 0 });
// 4
cut(S0(4), 'bun', 'pho', [-13.5, 2.5, 12.0], [-14.0, 1.35, 4.0], [-13.6, 2.4, 10.6], [-14.0, 1.35, 4.0], 38, 37);
// 5
cut(S0(5), 'bun', 'pho', [-6.5, 4.6, 13.0], [-12.2, 2.6, 2.4], [-7.4, 4.2, 11.8], [-12.3, 2.5, 2.6], 46, 44);
cut(Wq(5, 11) - 0.05, 'bun', 'pho', [-13.4, 1.6, 12.4], [-12.0, 2.3, 3], [-13.2, 1.9, 11.0], [-12.0, 2.4, 3], 46, 44, { dof: 0 });
// 6
cut(S0(6), 'pho', 'pho', [-15.6, 3.6, 13.0], [-17.6, 2.9, 5.0], [-15.9, 3.5, 12.0], [-17.6, 2.95, 5.0], 40, 38);
// 7
cut(S0(7), 'cat', 'cat', [5.4, 4.5, 44], [5.8, 1.6, 0], [6.2, 2.5, 35], [6.2, -0.4, 0], 58, 54, { ap: 0 });
// 8
cut(S0(8), 'pho', 'pho', [-13.4, 3.4, 14.0], [-14.6, 2.75, 7.0], [-13.6, 3.3, 13.0], [-14.6, 2.8, 7.0], 40, 38);
// 9
cut(S0(9), 'pho', 'pho', [-27, 4.6, 16.4], [-15.6, 2.9, 3], [-25.8, 4.4, 15.2], [-15.6, 2.7, 3], 48, 46, { shake: 0.004 });
// 10
cut(S0(10), 'pho', 'pho', [-15, 7.0, 25], [-1, 3.0, 1], [-13, 7.4, 23], [-1, 3.6, 1], 50, 48, { shake: 0.003 });
// 11
cut(S0(11), 'pho', 'pho', [-7.0, 4.4, -5.4], [1.6, 2.6, -4.6], [-6.2, 4.2, -5.3], [1.4, 2.5, -4.6], 48, 46, { dof: 0 });
// 12
cut(S0(12), 'pho', 'pho', [1.6, 5.4, 13.6], [0.5, 5.7, 3], [1.4, 5.3, 12.4], [0.5, 5.8, 3], 44, 42, { dof: 5 });
// 13
cut(S0(13), 'jk', 'jk', [-9.6, 2.2, 9.6], [-2, 3.0, -8], [-3.4, 2.1, 8.8], [2.6, 3.0, -8], 54, 54);
// 14
cut(S0(14), 'jk', 'jk', [3.0, 2.9, 9.2], [0.9, 2.6, 0.6], [2.6, 2.9, 8.4], [0.9, 2.6, 0.6], 42, 40, { shake: 0.004 });
cut(Wq(14, 5) - 0.05, 'jk', 'jk', [-1.2, 3.2, 4.2], [0, 3.0, -2], [-0.9, 3.3, 3.6], [0, 3.1, -2], 42, 40, { dof: 5, shake: 0.004 });
// 15
cut(S0(15), 'pho', 'pho', [-13, 5.0, 24], [-0.6, 8.0, -8], [-11.4, 5.2, 21.6], [-0.4, 8.6, -8], 52, 52, { shake: 0.005 });
cut(Wq(15, 9) - 0.05, 'pho', 'pho', [-11.6, 1.7, -2.6], [-3.4, 1.9, -4.1], [-10.4, 1.7, -2.7], [-3.2, 1.9, -4.1], 48, 46, { dof: 0, shake: 0.005 });
// 16
cut(S0(16), 'pho', 'tre', [-7, 2.6, 24], [0.4, 12, -4], [-6, 3.2, 21], [0.4, 8, -4], 56, 54);
cut(Wq(16, 4) - 0.05, 'pho', 'tre', [-8.6, 3.0, 14.4], [0.6, 2.9, 4.6], [-8.0, 3.0, 13.6], [0.6, 3.1, 4.4], 44, 43, { dof: 0 });
// 17
cut(S0(17), 'bi', 'bi', [-1.4, 7.0, 13.2], [0, 3.8, 0], [-1.2, 6.6, 12.2], [-0.2, 3.7, 0], 48, 46, { dof: 0 });
cut(Wq(17, 8) - 0.05, 'bi', 'bi', [-3.4, 4.9, 6.6], [-1.6, 3.0, 0.2], [-3.1, 4.7, 6.0], [-1.6, 3.0, 0.2], 44, 42, { dof: 6 });
// 18
cut(S0(18), 'bi', 'bi', [1.4, 6.4, 13.0], [0, 3.6, 0], [1.6, 6.0, 12.0], [0.4, 3.5, 0], 48, 46, { dof: 0 });
// 19
cut(S0(19), 'xa', 'xa', [3.4, 1.6, -2.4], [0, -0.4, -17], [2.4, 0.9, -5.4], [0, -0.7, -17], 48, 46);
// 20
cut(S0(20), 'song', 'song', [62, 46, 62], [72, 0, -2], [78, 38, 48], [87, 1, -2], 52, 50, { ap: 0 });
cut(Wq(20, 11) - 0.05, 'xa', 'xa', [0.2, 3.5, 11.4], [0.7, 2.8, 4.0], [0.3, 3.4, 10.4], [0.75, 2.85, 4.0], 40, 38);
// 21
cut(S0(21), 'song', 'song', [14, 46, 80], [-30, 0, 18], [4, 42, 72], [-38, 0, 18], 52, 50, { ap: 0 });
cut(Wq(21, 7) - 0.05, 'song', 'song', [0, 27, 36], [-2, 0, 9], [-6, 24, 34], [-8, 0, 12], 46, 44, { ap: 0 });
// 22
cut(S0(22), 'song', 'song', [-60, 22, 46], [-86, 0, 12], [-92, 21, 44], [-118, 2, 8], 50, 50, { ap: 0 });
cut(Wq(22, 8) - 0.05, 'mis', 'mis', [3.4, 6.4, 17.6], [0.4, 3.8, -8], [2.8, 5.8, 15.8], [0.2, 3.6, -8], 52, 50);
cut(Wq(22, 13) - 0.05, 'mis', 'mis', [1.8, 3.6, 9.8], [0.4, 2.9, 2.0], [1.6, 3.6, 9.0], [0.4, 2.9, 2.0], 40, 38, { shake: 0.003 });
cut(Wq(22, 16) - 0.05, 'toa', 'toa', [-2.2, 5.8, 13.8], [1.5, 5.0, -8], [-1.8, 5.6, 12.2], [1.4, 4.9, -8], 52, 50);
// 23
cut(S0(23), 'toa', 'toa', [1.3, 6.5, -1.0], [0, 5.9, -9.4], [1.0, 6.4, -1.8], [0, 5.9, -9.4], 40, 38, { shake: 0.003, dof: 0 });
cut(Wq(23, 7) - 0.05, 'toa', 'toa', [1.8, 4.4, 13.0], [5.9, 2.9, -1], [2.2, 4.3, 12.0], [6.0, 2.9, -1], 48, 47, { dof: 0 });
// 24
cut(S0(24), 'pho', 'pho', [-1.8, 5.6, 17.5], [0, 7.6, -8], [-1.6, 6.8, 21], [0, 8.4, -8], 48, 50);
cut(Wq(24, 6) - 0.05, 'song', 'song', [26, 34, 50], [6, 0, 7], [14, 30, 46], [-6, 0, 12], 50, 48, { ap: 0 });
// 25
cut(S0(25), 'mis', 'mis', [-1.6, 4.4, 10.4], [0.2, 2.2, -5], [-1.0, 3.8, 10.8], [0.3, 2.6, 0], 46, 44, { dof: 0 });
cut(Wq(25, 8) - 0.05, 'mis', 'mis', [1.2, 3.5, 9.6], [0.4, 2.8, 2.2], [2.4, 8.2, 22], [1.0, 3.0, -4], 40, 50, { dof: 0, ease: 'io' });
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH; SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
