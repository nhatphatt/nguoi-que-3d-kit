// ====== tập 12 "Cưa chân cao của tháp Pisa": quảng trường (nhiều thời kỳ) + quán cà phê + mặt cắt lòng đất ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const rmp = (t, a, b) => clamp01((t - a) / Math.max(0.01, b - a));
const ARM = { ...ARMSET, dig: [[90, 140, 80], [60, 290, 160]], cheer: CHEER, selfie: [[112, -30, -30], [206, -160, -60]], push: [[116, 0, -30], [250, -40, -60]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SHOCK = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const HMM = { eyes: 'bored', brows: true, brow: 8, mouth: 'o' }, SAD = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown' };
const KSF = { eyes: 'bored', brows: true, brow: -4, mouth: 'dash', glasses: true };
const VAR = (b, i, col) => ({ ...b, seed: 1300 + i * 13, outfit: { ...b.outfit, color: col || b.outfit.color } });
// --- nhân vật ---
const ks = makeChar(PZ, KS, {}, 3.4), dk = makeChar(PZ, DK, {}, 3.4), dk2 = makeChar(PZ, DK2, {}, 3.2), kt = makeChar(PZ, KTS, {}, 3.4), cq = makeChar(PZ, CHUQ, {}, 3.4);
const th = [THO, VAR(THO, 1, '#6b5a3a'), VAR(THO, 2, '#7a4a3a')].map((f) => makeChar(PZ, f, {}, 3.3)), cn = [CN34, VAR(CN34, 3, '#d8c8b0'), VAR(CN34, 4, '#cfdbe3')].map((f) => makeChar(PZ, f, {}, 3.4));
const xs = [DK, DK2, DK, DK2, DK, DK2].map((f, i) => makeChar(PZ, { ...VAR(f, 10 + i, ['#7fb2e6', '#f2c230', '#e8d6a8', '#9cc6ea', '#c0392b', '#3f7a55'][i]), prop: null }, {}, i % 2 ? 3.2 : 3.4));
const ksC = makeChar(CT, KS, {}, 3.4);
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, y: o.y, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, face: o.face, prop: o.prop }, ...(o.walk != null ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const TWR = [0, -22];   // tâm chân tháp
const crowd = (t, face = HAPPY, arms = (i) => (i % 2 ? 'cheer' : 'down')) => xs.forEach((c, i) => stand(c, [-14, -6, 9, 15, -10, 12][i], [5.4, 1.4, 6.2, 2.0, 7.4, 7.6][i], { look: TWR, face: typeof face === 'function' ? face(i) : face, armL: arms(i), armR: i % 3 === 0 ? 'selfie' : 'down' }));
// mốc
const T1 = Wq(1) - 0.1, T2 = Wq(2) - 0.1, T3 = Wq(3) - 0.1, T5 = Wq(5) - 0.1, T7 = Wq(7) - 0.1, T12 = Wq(12) - 0.1, T14 = Wq(14) - 0.1, T15 = Wq(15) - 0.1, T16 = Wq(16) - 0.1, T17 = Wq(17) - 0.1, T18 = Wq(18) - 0.1, T19 = Wq(19) - 0.1;
const TILT90 = 0.096, TILTNOW = 0.069;

function direct(t) {
  ST = { era: 'modern' }; FLASH = 0; GY = () => 0;
  // ---- câu 0: kỹ sư đào đất ở phía bắc (phía tháp KHÔNG nghiêng), du khách ngơ ngác ----
  if (t < T1) { ST.era = t < Wq(0, 6) ? 'modern' : 'modern y1999'; ST.lead = 1; ST.tilt = TILT90; crowd(t, (i) => (t > Wq(0, 10) ? WIDE : HAPPY));
    const dig = Math.sin(t * 7); stand(ks, -12, -8, { look: [-14, -12], face: KSF, armL: dig > 0 ? 'dig' : 'hold', armR: dig > 0 ? 'dig' : 'hold', bow: 0.1 + 0.08 * dig, prop: kit12({ shovel: 'R' }) });
    stand(dk, -8.6, -4.0, { look: [-12, -8], face: t > Wq(0, 11) ? SHOCK : HMM, armL: 'chin' }); return; }
  // ---- câu 1: năm 1173, tháp mới 3 tầng đã lún ----
  if (t < T2) { ST.era = 'med'; ST.stories = t < Wq(1, 7) ? 2 : 3; ST.tilt = 0.035 * rmp(t, Wq(1, 12), Wq(1, 13) + 0.6);
    th.forEach((c, i) => stand(c, [4, -5, 9][i], [6, 3.6, 2.4][i], { look: TWR, face: t > Wq(1, 12) ? SHOCK : BRD, armL: i === 1 ? 'hold' : 'down', armR: 'hold', prop: i === 0 ? kit12({ trowel: 'R' }) : null })); return; }
  // ---- câu 2: suốt tám trăm năm, ai cũng muốn cứu nó (đoàn người qua các thời kỳ đi ngang) ----
  if (t < T3) { ST.era = 'modern'; ST.tilt = 0.06; [th[0], kt, cn[0], ks].forEach((c, i) => { const x = -9 + (t - T2) * 3.0 + i * 3.4; stand(c, x, 3.2, { look: [x + 4, 3.2], face: BRD, walk: t * 11 + i, prop: c === ks ? kit12({ clip: 'R' }) : c === cn[0] ? kit12({ shovel: 'R' }) : c === th[0] ? kit12({ trowel: 'R' }) : null }); }); return; }
  // ---- câu 3–4: năm 1838, kiến trúc sư cho đào quanh chân tháp; nước ngầm tràn vào ----
  if (t < T5) { ST.era = 'y1838'; ST.water = rmp(t, Wq(4) - 0.1, Wq(4, 3)) * 0.85; ST.tilt = 0.06 + 0.012 * rmp(t, Wq(4, 4), Wq(4, 6) + 0.4);
    stand(kt, 10.5, 2.6, { look: TWR, face: t > Wq(4, 4) ? SHOCK : { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smirk' }, armL: 'hip', armR: t < Wq(4) ? 'point' : 'chin' });
    cn.forEach((c, i) => { const a = 0.5 + i * 0.45, x = Math.cos(a) * 12.6, z = -22 + Math.sin(a) * 12.6, dg = Math.sin(t * 6 + i); if (t > Wq(4)) stand(c, x, z, { look: TWR, face: SHOCK, armL: 'cheer', armR: 'cheer' }); else stand(c, x, z, { look: TWR, face: BRD, armL: dg > 0 ? 'dig' : 'hold', armR: dg > 0 ? 'dig' : 'hold', bow: 0.12, prop: kit12({ shovel: 'R' }) }); });
    stand(kt, 10.5, 2.6, { look: TWR, face: t > Wq(4, 4) ? SHOCK : { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smirk' }, armL: 'hip', armR: t < Wq(4) ? 'point' : 'chin' }); return; }
  // ---- câu 5–6: năm 1934 bơm bê tông; tháp lại nghiêng thêm ----
  if (t < T7) { ST.era = 'y1934'; ST.tilt = 0.072 + 0.012 * rmp(t, Wq(6, 2), Wq(6, 3) + 0.4);
    cn.forEach((c, i) => stand(c, [13.4, 9.2, 16.2][i], [2.0, -3.4, -1.2][i], { look: t > Wq(6) ? TWR : [12, -8], face: t > Wq(6, 2) ? SHOCK : i === 0 ? LAUGH : BRD, armL: t > Wq(6, 2) ? 'up' : 'hold', armR: 'hold', prop: i === 1 ? kit12({ shovel: 'R' }) : null })); return; }
  // ---- câu 7–10: năm 1990: đỉnh lệch hơn 4 m; đóng cửa; chất chì; chỉ nhúc nhích ----
  if (t < T12) { ST.era = 'y1990'; ST.tilt = TILT90 - (t > Wq(10, 2) ? 0.001 : 0); ST.plumb = t < Wq(8) - 0.1 ? rmp(t, Wq(7, 8), Wq(7, 11)) : 0; ST.lead = t > Wq(9) - 0.1 ? 1 : 0; ST.leadK = rmp(t, Wq(9, 1), Wq(9, 7));
    if (t < Wq(8) - 0.1) { crowd(t, (i) => (t > Wq(7, 11) ? WIDE : HAPPY)); return; }
    if (t < Wq(9) - 0.1) { stand(dk2, -3.2, 0.8, { look: [-6, -22], face: t > Wq(8, 4) ? SAD : HMM, armL: 'down', armR: 'down', prop: null }); stand(dk, -6.4, 2.2, { look: [-6, -22], face: SAD, armL: 'chin' }); return; }
    stand(ks, -3, 0.6, { look: [-10, -20], face: t > Wq(10) ? { ...KSF, eyes: 'closed', brow: 6, mouth: 'frown' } : KSF, armL: t < Wq(10) ? 'point' : 'down', armR: 'hold', prop: kit12({ clip: 'R' }) }); return; }
  // ---- câu 11: khoan, sao lại đào phía không nghiêng? ----
  if (t < T12) return;
  if (t < Wq(12) - 0.1) return;
  // ---- câu 12–13: cái bàn khập khiễng — cưa bớt chân cao ----
  if (t < T14) { ST.era = 'modern'; const cut = rmp(t, Wq(13, 6), Wq(13, 10) + 0.4); ST.cut = cut; ST.cafeTilt = (1 - cut) * 0.09 * Math.sign(Math.sin(t * 5)) * (t > Wq(12, 3) ? 1 : 0.4);
    stand(cq, 28.6, 8.0, { look: [27.2, 6], face: t < Wq(13, 5) ? { eyes: 'bored', brows: true, brow: 6, mouth: 'frown' } : cut < 1 ? BRD : LAUGH, armL: t > Wq(13, 5) ? 'hold' : 'hip', armR: t > Wq(13, 5) ? 'hold' : 'down', bow: t > Wq(13, 5) && cut < 1 ? 0.18 : 0, prop: t > Wq(13, 5) ? kit12({ saw: 'R' }) : null }); return; }
  // ---- câu 14: khoan chéo xuống dưới phía bắc (mặt cắt) ----
  if (t < T15) { ST.drill = rmp(t, Wq(14, 3), Wq(14, 10)); ST.lead = 1; ST.tilt = TILT90; stand(ksC, -24, -3, { look: [0, 0], face: KSF, armL: 'point', armR: 'hold', prop: kit12({ clip: 'R' }) }); return; }
  // ---- câu 15: mỗi lần chỉ vài xô đất ----
  if (t < T16) { ST.era = 'y1990 y1999'; ST.lead = 1; ST.tilt = TILT90; stand(ks, -12.6, -10.5, { look: [-6, -2], face: { ...KSF, eyes: 'closed', brow: 4 }, armL: 'hold', armR: 'down', bow: 0.06, prop: kit12({ pail: 'L' }) }); return; }
  // ---- câu 16: đất phía bắc lún xuống, kéo tháp thẳng dần ----
  if (t < T17) { ST.drill = 1; ST.lead = 1; ST.cav = rmp(t, T16, Wq(16, 12)); ST.tilt = TILT90 - (TILT90 - TILTNOW) * rmp(t, Wq(16, 3), Wq(16, 12)); stand(ksC, -24, -3, { look: [0, 0], face: t > Wq(16, 7) ? WIDE : KSF, armL: 'down', armR: 'hold', prop: kit12({ clip: 'R' }) }); return; }
  // ---- câu 17: chưa tới 40 khối đất ----
  if (t < T18) { ST.era = 'y1990 y1999'; ST.lead = 1; ST.tilt = TILTNOW; ST.moundL = rmp(t, Wq(17, 4), Wq(17, 7)); stand(ks, -17.4, 0.4, { look: [-21, -1.5], face: KSF, armL: 'point', armR: 'hold', prop: kit12({ clip: 'R' }) }); return; }
  // ---- câu 18: tháp lùi lại hơn 40 phân ----
  if (t < T19) { ST.era = 'y1990'; ST.lead = 1; ST.tilt = TILTNOW; return; }
  // ---- câu 19: 2001 mở cửa lại, du khách ùa vào ----
  if (t < Wq(20) - 0.1) { ST.tilt = TILTNOW; crowd(t, LAUGH, () => 'cheer'); stand(dk, -2, 4, { look: TWR, face: LAUGH, armL: 'cheer', armR: 'cheer' }); stand(dk2, 3, 5, { look: TWR, face: LAUGH, armL: 'down', armR: 'selfie', prop: kit12({ phone: 'R' }) }); return; }
  // ---- câu 20: sao không kéo thẳng luôn? ----
  if (t < Wq(21) - 0.1) { ST.tilt = TILTNOW; stand(dk2, 3, 5, { look: [6, 12], face: HMM, armL: 'chin', armR: 'down', prop: null }); return; }
  // ---- câu 21: tháp thẳng = chỉ là một cái tháp (quảng trường vắng tanh) ----
  if (t < Wq(22) - 0.1) { ST.tilt = 0; stand(dk, -2, 4, { look: [-12, 10], face: BRD, armL: 'down', walk: t * 10 }); return; }
  // ---- câu 22: chính kỹ sư nói: mất độ nghiêng là hoàn toàn sai ----
  if (t < Wq(23) - 0.1) { ST.tilt = TILTNOW; stand(ks, -3, 0.6, { look: [4, 12], face: t > Wq(22, 12) ? { ...KSF, brow: 10, mouth: 'frown' } : KSF, armL: t > Wq(22, 6) ? 'point' : 'down', armR: 'hold', tilt: 0.05 * Math.sin(t * 10) * (t > Wq(22, 12) ? 1 : 0), prop: kit12({ clip: 'R' }) }); return; }
  // ---- câu 23: tám trăm năm cố cứu nó (cả dàn qua các thời kỳ) ----
  if (t < Wq(24) - 0.1) { ST.tilt = TILTNOW; [th[0], kt, cn[0], ks].forEach((c, i) => stand(c, -5.4 + i * 3.6, 4.2 + (i % 2) * 0.6, { look: TWR, face: BRD, armL: 'down', prop: c === ks ? kit12({ clip: 'R' }) : null })); return; }
  // ---- câu 24: phần khó nhất là giữ cho nó vẫn nghiêng (du khách "đỡ" tháp) ----
  ST.tilt = TILTNOW; crowd(t, LAUGH, (i) => 'push'); stand(dk2, 6.4, 6.6, { look: [-2, -22], face: LAUGH, armL: 'push', armR: 'down', prop: null }); stand(dk, 9.6, 8.6, { look: [6, 6], face: LAUGH, armL: 'down', armR: 'down' });
}
// câu 11 (khoan, sao lại…) và câu 18 cần nhân vật: xử lý trong direct() qua các nhánh riêng dưới đây
const direct0 = direct;
function directAll(t) {
  if (t >= Wq(11) - 0.1 && t < T12) { ST = { era: 'modern y1999', lead: 1, tilt: TILT90 }; FLASH = 0; GY = () => 0; const dig = Math.sin(t * 7); stand(ks, -12, -8, { look: [-14, -12], face: KSF, armL: dig > 0 ? 'dig' : 'hold', armR: dig > 0 ? 'dig' : 'hold', bow: 0.1 + 0.08 * dig, prop: kit12({ shovel: 'R' }) }); stand(dk, -8.6, -4.0, { look: [-12, -8], face: HMM, armL: 'chin' }); stand(dk2, -6.2, -2.2, { look: [-12, -8], face: HMM, armL: 'down', armR: 'down', prop: null }); return; }
  direct0(t);
  if (t >= T18 && t < T19) { ST.plumb = rmp(t, T18, Wq(18, 3)); ST.plumbNoLbl = 1; }
  if (t >= Wq(7) - 0.1 && t < Wq(8) - 0.1) {}
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// câu 0
cut(0, 'pz', 'pz', [-16, 6, 46], [-14, 20, -30], [-15, 5.4, 41], [-13, 19, -30], 56, 54, 0.003);
cut(Wq(0, 6) - 0.1, 'pz', 'pz', [-5.4, 3.6, 2.6], [-11, 2.8, -7], [-5.8, 3.6, 1.8], [-11, 2.9, -7], 42, 40, 0.006);
// câu 1 (1173)
cut(T1, 'xua', 'pz', [12, 6, 24], [0, 11, -22], [10.5, 5.6, 21], [0, 10, -22], 50, 48, 0.003);
cut(Wq(1, 10) - 0.1, 'xua', 'pz', [6.4, 4.4, 13.0], [4, 3.6, 6], [6.0, 4.4, 12.2], [4, 3.7, 6], 38, 36, 0.008, { shake: 0.004 });
// câu 2 (đoàn người qua các thời kỳ)
cut(T2, 'pz', 'pz', [4, 4.2, 16], [0, 5.6, -4], [6, 4.2, 15], [2, 5.6, -4], 48, 48, 0.003);
// câu 3–4 (1838)
cut(T3, 'xua', 'pz', [16, 7, 12], [2, 2.5, -16], [14.5, 6.6, 10.5], [2, 2.5, -16], 50, 48, 0.003);
cut(Wq(3, 13) - 0.1, 'xua', 'pz', [8, 16, 4], [0, 0, -20], [6, 15, 2], [0, 0, -20], 50, 48, 0.003);
cut(Wq(4) - 0.1, 'xua', 'pz', [14.5, 3.4, -4], [6, 1.2, -16], [13.8, 3.4, -5], [6, 1.2, -16], 44, 42, 0.004);
cut(Wq(4, 4) - 0.1, 'xua', 'pz', [0, 6, 32], [0, 20, -22], [0, 6, 30], [0, 20, -22], 56, 56, 0.003, { shake: 0.006 });
// câu 5–6 (1934)
cut(T5, 'xua', 'pz', [15, 4.0, 11], [9, 2.4, -8], [14.4, 4.0, 10], [9, 2.4, -8], 46, 44, 0.004);
cut(Wq(5, 10) - 0.1, 'xua', 'pz', [10, 2.4, -6.5], [3.6, 1.0, -16], [9.6, 2.4, -7.2], [3.6, 1.0, -16], 42, 40, 0.006, { dof: 0 });
cut(Wq(6) - 0.1, 'xua', 'pz', [22, 5, 14], [4, 16, -22], [21, 5, 13], [4, 16, -22], 54, 54, 0.003, { shake: 0.006 });
// câu 7–10 (1990)
cut(T7, 'pz', 'pz', [2, 9, 40], [3, 22, -22], [2, 8, 37], [3, 22, -22], 56, 56, 0.003);
cut(Wq(8) - 0.1, 'pz', 'pz', [4.4, 3.4, 0.2], [4, 2.9, -7], [4.4, 3.3, -0.6], [4, 2.9, -7], 40, 38, 0.006, { dof: 0 });
cut(Wq(8, 4) - 0.1, 'pz', 'pz', [-2.4, 3.8, 9.0], [-4, 3.2, 0.8], [-2.6, 3.8, 8.2], [-4, 3.3, 0.8], 40, 38, 0.006);
cut(Wq(9) - 0.1, 'pz', 'pz', [-1, 5, 14], [-10, 4, -20], [-1.6, 4.8, 12.5], [-10, 4, -20], 50, 48, 0.003);
cut(Wq(10) - 0.1, 'pz', 'pz', [-1.8, 3.6, 7.0], [-3, 3.0, 0.6], [-2.0, 3.6, 6.2], [-3, 3.1, 0.6], 38, 36, 0.008);
// câu 11
cut(Wq(11) - 0.1, 'pz', 'pz', [-3.0, 4.0, 5.0], [-10, 3.0, -7], [-3.6, 4.0, 4.0], [-10, 3.0, -7], 44, 42, 0.004);
// câu 12–13 (quán cà phê)
cut(T12, 'pz', 'pz', [25.6, 3.4, -0.6], [27.6, 1.9, 6], [25.9, 3.3, 0.4], [27.6, 1.9, 6], 40, 38, 0.006);
cut(Wq(13, 5) - 0.1, 'pz', 'pz', [26.2, 2.4, 1.6], [27.8, 1.5, 6.4], [26.4, 2.3, 2.4], [27.8, 1.5, 6.4], 40, 38, 0.006, { dof: 0 });
// câu 14 (mặt cắt: khoan)
cut(T14, 'cat', 'cat', [-4, -3, 54], [-4, -7, 0], [-6, -4, 44], [-6, -7, 0], 58, 56, 0.003);
// câu 15 (xô đất)
cut(T15, 'pz', 'pz', [-8.4, 3.6, -3.4], [-13.6, 2.6, -12], [-8.8, 3.6, -4.2], [-13.6, 2.7, -12], 44, 42, 0.004);
// câu 16 (đất lún, tháp thẳng dần)
cut(T16, 'cat', 'cat', [4, 2, 66], [3, 10, 0], [4, 2, 62], [3, 10, 0], 58, 58, 0.002);
// câu 17 (đống đất)
cut(T17, 'pz', 'pz', [-14.6, 4.0, 7.6], [-19.6, 2.0, -1.4], [-15.0, 4.0, 6.8], [-19.6, 2.0, -1.4], 44, 42, 0.004);
// câu 18 (lùi 40 phân)
cut(T18, 'pz', 'pz', [2, 9, 40], [3, 22, -22], [2, 8, 37], [3, 22, -22], 56, 56, 0.003);
// câu 19 (mở cửa lại)
cut(T19, 'pz', 'pz', [0, 3, 24], [0, 10, -22], [0, 12, 32], [0, 12, -22], 50, 54, 0.003);
// câu 20 (sao không kéo thẳng?)
cut(Wq(20) - 0.1, 'pz', 'pz', [4.6, 4.2, 11.4], [3, 3.6, 5], [4.5, 4.2, 10.6], [3, 3.7, 5], 38, 36, 0.008);
// câu 21 (tháp thẳng, quảng trường vắng)
cut(Wq(21) - 0.1, 'pz', 'pz', [0, 6, 36], [0, 20, -22], [0, 6, 33], [0, 20, -22], 56, 56, 0.003);
// câu 22 (kỹ sư: hoàn toàn sai)
cut(Wq(22) - 0.1, 'pz', 'pz', [-1.8, 3.6, 7.0], [-3, 3.0, 0.6], [-2.0, 3.6, 6.2], [-3, 3.1, 0.6], 38, 36, 0.008);
// câu 23 (cả dàn)
cut(Wq(23) - 0.1, 'pz', 'pz', [0, 4.4, 17], [0, 6.4, -2], [0, 4.6, 15.5], [0, 6.4, -2], 50, 50, 0.003);
// câu 24 (đỡ tháp — lùi xa)
cut(Wq(24) - 0.1, 'pz', 'pz', [8.6, 4.2, 13.4], [4, 10, -22], [10, 7, 36], [2, 18, -22], 50, 56, 0.003);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 6000));
