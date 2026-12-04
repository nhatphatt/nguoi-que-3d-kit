// ====== tập 10 "Tiệm bi không ai đánh bạc": phố đêm -> trong tiệm -> quầy -> hẻm -> phố; cảnh <= ~3 s (skill nguoi-que-3d-short) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], turn: [[110, 60, 90], [120, 170, 190]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const talk = (t, a, b, m = 'dash') => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : m) : null);
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
const SEAT = 1.0;
// --- nhân vật ---
const COLS = ['#7d6bb8', '#f29b30', '#3f8f5a', '#e2668e', '#2f7de0', '#c0392b', '#8a5a34', '#2e9d8f'];
const kVar = (i) => ({ ...KHACH[i % 3], seed: 1100 + i * 7, outfit: { ...KHACH[i % 3].outfit, color: COLS[i % COLS.length] } });
const banP = makeChar(PD, BAN, {}, 3.4), csP = makeChar(PD, CS, {}, 3.5), chuP = makeChar(PD, CHU2, {}, 3.4), kP = [0, 1, 2].map((i) => makeChar(PD, kVar(i + 3), {}, 3.3));
const banT = makeChar(TI, BAN, {}, 3.4, SEAT), kT = Array.from({ length: 9 }, (_, i) => makeChar(TI, kVar(i), {}, 3.3, SEAT));
const nvQ = makeChar(QY, NV, {}, 3.3), banQ = makeChar(QY, BAN, {}, 3.4), chuQ = makeChar(QY, CHU2, {}, 3.4), kQ = makeChar(QY, kVar(5), {}, 3.3);
const chuH = makeChar(HE, CHU2, {}, 3.4), banH = makeChar(HE, BAN, {}, 3.4);
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'desk'), armR: armOf(o.armR || 'desk'), tilt: o.tilt || 0, bow: o.bow || 0, sitLegs: SEAT / c.Hc * 1400 }, face: o.face, prop: o.prop } });
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const MZ = (i) => -6 + i * 2.1;   // hàng máy theo trục z
// mốc
const T_TI = Wq(1) - 0.1, T_PO = Wq(2) - 0.1, T_TI2 = Wq(5) - 0.1, T_QY = Wq(6) - 0.1, T_PO2 = Wq(13) - 0.1, T_HE = Wq(14) - 0.1, T_QY2 = Wq(19) - 0.1, T_PO3 = Wq(20) - 0.1;

function crowdTI(t, jack = 0) {   // khách ngồi kín các máy
  const L = [[-1.95, 0], [-1.95, 1], [-1.95, 2], [-1.95, 5], [1.95, 0], [1.95, 2], [1.95, 3], [1.95, 5], [1.95, 6]];
  kT.forEach((c, i) => { const [x, r] = L[i], mood = (i + Math.floor(t * 0.7)) % 4; sit(c, x, MZ(r), { look: [x < 0 ? -3.4 : 3.4, MZ(r)], face: mood === 0 ? WIDE : mood === 1 ? LAUGH : BRD, armR: i % 2 ? 'turn' : 'desk', bow: 0.02 * Math.sin(t * 3 + i) }); });
}
function direct(t) {
  ST = {}; FLASH = 0;
  [QM10, YEN10, NOYEN, LAW10, SIGN10, GIFT10, ...STAR10].forEach((s) => { s.material.opacity = 0; });
  if (t < T_TI) {                       // câu 0: phố đêm, tiệm bi sáng rực
    stand(banP, -2.6, 1.4, { look: [0, -3.4], face: t > Wq(0, 9) ? WIDE : BRD });
    kP.forEach((c, i) => { const x = [-9, 6, 11][i] + t * [1.3, -1.1, -1.4][i]; stand(c, x, [2.4, 2.0, 2.8][i], { look: [x + [3, -3, -3][i], 2.2], face: BRD, walk: t * 11 + i }); });
    stand(csP, 6.2, 2.2, { look: [0, -3.4], face: BRD, armL: 'hip' });
    return;
  }
  if (t < T_PO) { crowdTI(t, 1); ST.jackpot = 1; sit(banT, -1.95, MZ(4), { look: [-3.4, MZ(4)], face: BRD });   // câu 1: trong tiệm
    if (t > Wq(1, 8) - 0.1) STAR10.forEach((s, i) => { const a = i * 1.26 + t * 2; pop(s, -3.2 + Math.cos(a) * 0.5, 3.6 + Math.sin(a) * 0.6, MZ(3) + i * 0.3, t - Wq(1, 8) - i * 0.06, 0.4); });
    return; }
  if (t < T_TI2) {                       // câu 2-4: người xách xô bi ra; cảnh sát đi ngang, liếc vào, đi tiếp
    kP.forEach((c, i) => { const k = clamp01((t - T_PO - i * 0.35) / 1.8), z = lerp(-3.0, 1.6 + i * 0.6, k), x = [-1.6, 0.4, 2.2][i] + (k >= 1 ? (t - T_PO - 1.8 - i * 0.35) * [-1.4, 1.2, 1.5][i] : 0); stand(c, x, z, { look: k < 1 ? [x, 6] : [x + [-3, 3, 3][i], z], face: i === 1 ? LAUGH : HAPPY, armR: 'hold', prop: kit10({ bucket: 'R' }), walk: t * 11 + i }); });
    if (t > Wq(3) - 0.3) { const x = lerp(-4.5, 4.5, clamp01((t - Wq(3) + 0.3) / 3.6)), glance = Math.abs(x) < 1.4; stand(csP, x, 2.4, { look: glance ? [0, -3.4] : [x + 4, 2.4], face: glance ? { ...BRD, lidSlant: 4 } : BRD, walk: glance ? t * 7 : t * 11, armL: 'back', armR: 'back' }); if (t > Wq(4)) pop(LAW10, x + 0.2, 4.3, 2.6, t - Wq(4), 0.55); }
    return;
  }
  if (t < T_QY) {                        // câu 5: "bạn" ngồi vặn tay cầm, bi đổ ào ào
    crowdTI(t); const jack = t > Wq(5, 10) - 0.1; ST.jackpot = jack ? 1 : 0;
    sit(banT, -1.95, MZ(4), { look: [-3.4, MZ(4)], face: jack ? LAUGH : { ...BRD, mouth: 'smirk' }, armR: 'turn', armL: jack ? 'up' : 'desk', prop: jack ? kit10({ bucket: 'L' }) : null });
    if (jack) STAR10.forEach((s, i) => { const a = i * 1.26 + t * 2; pop(s, -3.0 + Math.cos(a) * 0.4, 3.8 + Math.sin(a) * 0.5, MZ(4) + 0.4, t - Wq(5, 10) - i * 0.05, 0.45); });
    return;
  }
  if (t < T_PO2) {                       // câu 6-12: quầy đổi thưởng
    const shake = t > Wq(8, 3) - 0.1 && t < Wq(8, 5);
    stand(nvQ, -0.6, -0.6, { look: [1.6, 2.8], face: { eyes: t > Wq(8) && t < Wq(9) ? 'closed' : 'bored', brows: false, mouth: talk(t, Wq(9), Wq(9, 14), 'smile') || 'smile' }, armL: t > Wq(8, 5) - 0.1 && t < Wq(11) ? 'point' : 'down', tilt: shake ? 0.08 * Math.sin(t * 22) : 0 });
    if (t < Wq(12) - 0.1) { const k = clamp01((t - T_QY) / 1.6), x = lerp(6.5, 1.6, k);
      stand(banQ, x, 2.8, { look: k < 1 ? [x - 4, 2.8] : [-0.6, -0.6], face: t > Wq(10) - 0.1 ? { ...WIDE, mouth: 'dash', sweat: true } : t > Wq(7) - 0.1 && t < Wq(8) ? { ...HAPPY, mouth: talk(t, Wq(7), Wq(8) - 0.2, 'smile') || 'smile' } : HAPPY, armL: 'hold', armR: 'hold', prop: kit10({ bucket: 'R' }), walk: k < 1 ? t * 11 : 0 });
      if (t > Wq(7) - 0.1 && t < Wq(10) - 0.1) pop(YEN10, 2.2, 4.4, 3.0, t - Wq(7), 0.7);
      if (t > Wq(10) - 0.1 && t < Wq(11) - 0.1) pop(NOYEN, 2.0, 3.9, 3.0, t - Wq(10), 0.8);
      if (t > Wq(11) - 0.1) pop(QM10, 2.2, 4.4, 3.0, t - Wq(11), 0.75);
    } else { const k = clamp01((t - Wq(12, 9)) / 1.4), x = lerp(0.4, 7.5, k);   // câu 12: ông chú chọn miếng nhựa, đi thẳng ra cửa
      stand(chuQ, x, 1.9, { look: k > 0 ? [x + 4, 1.9] : [-0.6, -0.6], face: { eyes: 'bored', brows: false, mouth: 'smirk' }, armR: 'hold', prop: kit10({ tokens: 'R' }), walk: k > 0 && k < 1 ? t * 11 : 0 });
      stand(banQ, 3.0, 3.4, { look: [x, 1.9], face: { eyes: 'wide', brows: true, brow: -6, mouth: 'dash' }, armL: 'hold', prop: kit10({ bucket: 'L' }) }); }
    return;
  }
  if (t < T_HE) {                        // câu 13: đi theo, vòng qua góc phố
    const k = clamp01((t - T_PO2) / 2.0); const xc = lerp(0.5, -8.4, k), xb = lerp(3.0, -5.6, k);
    stand(chuP, xc, 1.0, { look: [xc - 4, 1.0], face: { eyes: 'bored', brows: false, mouth: 'smirk' }, walk: t * 11 }); stand(banP, xb, 1.8, { look: [xb - 4, 1.8], face: { eyes: 'bored', brows: true, brow: -8, mouth: 'dash' }, walk: t * 11 + 1, armL: 'hold', prop: kit10({ bucket: 'L' }) });
    return;
  }
  if (t < T_QY2) {                       // câu 14-18: con hẻm, ô cửa, bàn tay
    const push = clamp01((t - Wq(15, 2)) / 0.8), handOut = t > Wq(16) - 0.1 && t < Wq(17) + 0.6, grab = t > Wq(18, 9) - 0.1;
    const kw = clamp01((t - T_HE) / 2.0), cz = lerp(8, 0.6, kw);
    stand(chuH, 1.6, cz, { look: kw < 1 ? [1.6, -4] : [3.0, -0.6], face: handOut ? { eyes: 'bored', brows: false, mouth: 'smile' } : { eyes: 'bored', brows: false, mouth: 'smirk' }, armR: t > Wq(15) - 0.1 && t < Wq(16) ? 'reach' : 'hold', prop: t < Wq(16) ? kit10({ tokens: t > Wq(15, 4) ? null : 'R' }) : handOut || t > Wq(17) ? kit10({ cash: 'R' }) : null, walk: kw < 1 ? t * 10 : 0 });
    stand(banH, -1.0, Math.max(3.6, cz + 3.2), { look: [2.6, -0.6], face: t > Wq(17) - 0.1 ? { ...WIDE, mouth: 'dash' } : { eyes: 'wide', brows: true, mouth: 'dash' }, armL: 'hold', prop: kit10({ bucket: 'L' }), walk: kw < 1 ? t * 10 + 1 : 0 });
    if (t > Wq(15) - 0.1 && t < Wq(15, 7)) ST.toks = [lerp(2.2, 2.85, push), 2.78, -0.6];
    if (t > Wq(16) - 0.2) { ST.hand = handOut ? smooth((t - Wq(16) + 0.1) / 0.4) : grab ? 0.7 + 0.1 * Math.sin(t * 9) : 0.2; ST.handCash = handOut ? 1 : 0; }
    if (t > Wq(18, 6) - 0.1) pop(SIGN10, 2.2, 4.8, -0.2, t - Wq(18, 6), 1.6);
    if (grab) ST.toks = [2.55 + 0.25 * Math.sin(t * 6), 2.8, -0.6];
    return;
  }
  if (t < T_PO3) {                       // câu 19: tiệm chỉ phát quà
    stand(nvQ, -0.6, -0.6, { look: [2.4, 2.6], face: { eyes: 'happy', brows: false, mouth: 'smile' }, armL: 'out', armR: 'out' });
    stand(kQ, 2.4, 2.6, { look: [-0.6, -0.6], face: HAPPY, armL: 'hold', prop: kit10({ bucket: 'L' }) }); pop(GIFT10, 0.9, 3.0, 1.0, t - T_QY2, 0.9);
    return;
  }
  // câu 20-24: sơ đồ ba cửa hàng trên phố; cảnh sát làm ngơ; "bạn" cầm tiền nhìn lại tiệm
  ST.tri = clamp01((t - T_PO3) / 3.4) * 3.6;
  kP.forEach((c, i) => { const x = [-11, 9, 13][i] + (t - T_PO3) * [1.2, -1.0, -1.3][i]; stand(c, x, [2.6, 2.0, 2.9][i], { look: [x + [3, -3, -3][i], 2.4], face: i === 1 ? LAUGH : HAPPY, armR: 'hold', prop: kit10({ bucket: 'R' }), walk: t * 11 + i }); });
  if (t > Wq(22) - 0.4) { const x = lerp(7.5, -7.5, clamp01((t - Wq(22) + 0.4) / 4.2)), glance = t > Wq(22, 2) && t < Wq(22, 6); stand(csP, x, 2.3, { look: glance ? [0, 12] : [x - 4, 2.3], face: glance ? { eyes: 'bored', brows: false, mouth: 'dash', lidSlant: 6 } : BRD, walk: t * 9, armL: 'back', armR: 'back' }); }
  if (t > Wq(23) - 0.1) stand(banP, -1.4, 3.2, { look: [0, -3.4], face: t > Wq(24, 6) ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -3 } : { eyes: 'bored', brows: true, brow: 6, mouth: 'dash' }, armR: 'hold', prop: kit10({ cash: 'R' }) });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
cut(0, 'pho', 'pho', [0.6, 3.2, 21], [0.0, 7.0, -3.4], [0.4, 3.6, 16.5], [0.0, 7.4, -3.4], 54, 50, 0.003);
cut(Wq(0, 9) - 0.1, 'pho', 'pho', [-4.6, 2.2, 7.6], [-1.4, 4.6, -1.0], [-4.2, 2.2, 7.0], [-1.2, 5.0, -1.0], 44, 42, 0.004);
cut(T_TI, 'tiem', 'tiem', [0.0, 3.6, 13.0], [0.0, 2.6, -3.0], [0.0, 3.2, 10.5], [0.0, 2.6, -3.0], 50, 48, 0.003);
cut(Wq(1, 8) - 0.1, 'tiem', 'tiem', [-0.6, 3.2, 1.2], [-3.4, 2.9, -1.8], [-0.8, 3.2, 0.6], [-3.4, 2.9, -2.0], 40, 36, 0.006, { shake: 0.006 });
cut(T_PO, 'pho', 'pho', [0.6, 1.6, 9.6], [0.2, 2.8, -2.0], [0.6, 1.8, 9.0], [0.2, 2.9, -2.0], 46, 44, 0.005, { fg: ['cone', 1] });
cut(Wq(3) - 0.1, 'pho', 'pho', [-0.6, 3.0, 13.4], [-0.6, 2.8, 1.0], [0.6, 3.0, 13.0], [0.6, 2.8, 1.0], 50, 50, 0.004);
cut(Wq(4) - 0.1, 'pho', 'pho', [6.4, 3.0, 10.4], [3.4, 2.6, 2.0], [6.6, 3.0, 10.0], [4.0, 2.6, 2.0], 44, 42, 0.006);
cut(T_TI2, 'tiem', 'tiem', [0.8, 3.0, 7.6], [-2.0, 2.6, 2.4], [0.6, 3.0, 7.0], [-2.0, 2.6, 2.4], 40, 38, 0.006, { fg: ['bucket', 1] });
cut(Wq(5, 10) - 0.1, 'tiem', 'tiem', [-0.4, 3.0, 4.6], [-3.2, 3.2, 2.4], [-0.6, 3.0, 4.2], [-3.2, 3.3, 2.4], 38, 34, 0.006, { shake: 0.008 });
cut(T_QY, 'quay', 'quay', [0.8, 3.6, 12.0], [1.0, 2.6, -1.0], [0.8, 3.4, 11.0], [1.4, 2.6, -1.0], 48, 46, 0.003);
cut(Wq(7) - 0.1, 'quay', 'quay', [3.6, 2.9, 7.4], [1.6, 2.7, 2.8], [3.4, 2.9, 6.9], [1.6, 2.7, 2.8], 38, 36, 0.008);
cut(Wq(8) - 0.1, 'quay', 'quay', [1.4, 3.0, 8.2], [0.0, 2.4, 0.4], [1.2, 3.0, 7.6], [0.0, 2.4, 0.4], 42, 40, 0.006);
cut(Wq(9) - 0.1, 'quay', 'quay', [-3.4, 2.8, 2.6], [-3.4, 2.6, -3.4], [1.2, 2.8, 2.6], [1.2, 2.6, -3.4], 40, 40, 0.004);
cut(Wq(9, 10) - 0.1, 'quay', 'quay', [2.4, 4.2, 4.2], [2.6, 1.6, 0.6], [2.4, 4.0, 3.8], [2.6, 1.6, 0.6], 36, 32, 0.006, { dof: 0 });
cut(Wq(10) - 0.1, 'quay', 'quay', [2.4, 3.0, 7.6], [1.8, 2.9, 2.8], [2.3, 3.0, 7.0], [1.8, 3.0, 2.8], 36, 34, 0.008);
cut(Wq(11) - 0.1, 'quay', 'quay', [-0.6, 3.2, 8.2], [1.4, 2.6, 2.0], [-0.4, 3.2, 7.6], [1.4, 2.7, 2.0], 40, 38, 0.006, { fg: ['shampoo', -1] });
cut(Wq(12) - 0.1, 'quay', 'quay', [3.4, 3.0, 8.6], [1.2, 2.4, 1.0], [3.2, 3.0, 8.0], [1.2, 2.4, 1.0], 42, 40, 0.006);
cut(Wq(12, 10) - 0.1, 'quay', 'quay', [0.4, 3.0, 9.8], [4.4, 2.4, 1.6], [0.6, 3.0, 9.4], [5.4, 2.4, 1.6], 44, 44, 0.004);
cut(T_PO2, 'pho', 'pho', [-1.0, 3.0, 11.0], [-2.0, 2.6, 1.2], [-5.0, 3.0, 10.0], [-6.4, 2.6, 1.2], 44, 44, 0.004);
cut(T_HE, 'hem', 'hem', [0.0, 3.0, 15.0], [0.6, 2.8, -1.0], [0.0, 3.0, 13.0], [0.8, 2.8, -1.0], 46, 44, 0.004);
cut(Wq(14, 5) - 0.1, 'hem', 'hem', [0.2, 3.2, 3.6], [3.0, 3.1, -0.6], [0.4, 3.2, 3.2], [3.0, 3.1, -0.6], 38, 34, 0.006);
cut(Wq(15) - 0.1, 'hem', 'hem', [-0.2, 3.0, 4.2], [2.2, 2.8, -0.4], [0.0, 3.0, 3.8], [2.4, 2.8, -0.4], 38, 36, 0.008);
cut(Wq(16) - 0.1, 'hem', 'hem', [0.2, 3.3, 2.6], [2.1, 2.85, -0.6], [0.3, 3.3, 2.3], [2.1, 2.85, -0.6], 36, 32, 0.006);
cut(Wq(17) - 0.1, 'hem', 'hem', [0.6, 3.0, 8.6], [-0.6, 2.8, 3.6], [0.4, 3.0, 8.1], [-0.6, 2.9, 3.6], 38, 36, 0.008);
cut(Wq(18) - 0.1, 'hem', 'hem', [-1.6, 3.6, 7.6], [2.4, 3.4, -0.6], [-1.4, 3.6, 7.0], [2.4, 3.4, -0.6], 44, 42, 0.005);
cut(Wq(18, 9) - 0.1, 'hem', 'hem', [0.4, 3.3, 2.6], [2.3, 2.85, -0.6], [0.5, 3.3, 2.3], [2.3, 2.85, -0.6], 36, 34, 0.006);
cut(T_QY2, 'quay', 'quay', [1.0, 3.2, 10.6], [0.9, 2.4, 1.0], [0.9, 3.2, 10.0], [0.9, 2.5, 1.0], 46, 44, 0.005);
cut(T_PO3, 'pho', 'pho', [0.0, 4.0, 20.0], [0.0, 12.0, 1.4], [0.0, 4.4, 18.5], [0.0, 12.2, 1.4], 50, 48, 0.003);
cut(Wq(21) - 0.1, 'pho', 'pho', [0.0, 2.4, 22.0], [0.0, 8.6, -2.0], [0.0, 2.6, 21.0], [0.0, 8.8, -2.0], 56, 54, 0.003);
cut(Wq(22) - 0.1, 'pho', 'pho', [0.0, 3.0, 13.0], [1.6, 3.2, 2.3], [0.0, 3.0, 12.4], [-1.6, 3.2, 2.3], 48, 46, 0.004);
cut(Wq(23) - 0.1, 'pho', 'pho', [-3.0, 2.8, 9.4], [-1.2, 2.6, 2.4], [-2.8, 2.8, 8.8], [-1.2, 2.7, 2.4], 40, 38, 0.006);
cut(Wq(24) - 0.1, 'pho', 'pho', [-1.4, 3.0, 9.0], [-0.6, 3.8, 0.0], [-0.6, 7.0, 22.0], [0.0, 6.0, -3.4], 42, 54, 0.003);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 4000));
