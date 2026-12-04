// ====== tập 9 "Căn phòng đuổi việc": phố -> văn phòng -> phòng đuổi việc; cảnh <= ~3 s, cận mặt ít, trung/toàn thân nhiều (skill nguoi-que-3d-short) ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const Wf = (s, w) => { const i = SW[s].findIndex((x) => x.w.toLowerCase().startsWith(w)); return Wt(s, Math.max(0, i)); };
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], shrug2: [[120, 20, 30], [190, -80, 60]], cross: [[90, 120, 70], [-60, 150, 110]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const SL = { eyes: 'closed', brows: false, mouth: 'dash', mouthY: 22 }, BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, GRIN = { eyes: 'happy', brows: true, brow: 4, mouth: 'grin', glasses: true };
const CHUF = { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smile', mouthY: 20, mustache: '#d8d3ca' };
const talk = (t, a, b, m = 'dash') => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : m) : null);
const sitDrop = (c) => QSEAT / c.Hc * 1400;
// --- nhân vật theo từng bối cảnh ---
const banP = makeChar(PH, BAN, {}, 3.4), pedP = [DN[0], DN[2], DN[1]].map((f) => makeChar(PH, f, {}, 3.3));
const banV = makeChar(VP9, BAN, {}, 3.4), sepV = makeChar(VP9, SEP, {}, 3.5), dnS = DN.map((f) => makeChar(VP9, f, {}, 3.3, QSEAT)), dnW = DN.map((f) => makeChar(VP9, f, {}, 3.3));
const banQ = makeChar(Q9, BAN, {}, 3.4), banQS = makeChar(Q9, BAN, {}, 3.4, QSEAT), chuQS = makeChar(Q9, CHU, {}, 3.3, QSEAT), sepQ = makeChar(Q9, SEP, {}, 3.5), moiQ = makeChar(Q9, MOI, {}, 3.4);
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, headY: o.headY || 0, nod: o.nod || 0, bow: o.bow || 0, sitLegs: o.feet ? 0.001 : sitDrop(c) }, face: o.face, prop: o.prop } });
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
// mốc thời gian
const TV = Wq(2) - 0.1, TQ = Wq(3, 7) - 0.15, TB = Wq(11) - 0.1, TQ2 = Wq(13) - 0.1, TV2 = Wq(14) - 0.1, TQ3 = Wq(15) - 0.1, TV3 = Wq(24) - 0.1, TQ4 = Wq(26) - 0.1, TV4 = Wq(27) - 0.1, TQ5 = Wq(28) - 0.1, TMON = Wq(21) - 0.1;
const SEP_IN = Wq(15) + 0.2, STAMP_T = Wf(25, 'vô');

function direct(t) {
  ST = {}; FLASH = 0;
  [QM9, MAIL9, CAL9, LAWI, ...SPK9, ...ZZ9].forEach((s) => { s.material.opacity = 0; });
  // ================= PHỐ =================
  if (t < TV) {
    const k = clamp01(t / (TV - 0.3)), x = lerp(-5.5, 1.0, k);
    stand(banP, x, 0.8, { look: [x + 3, 0.8], face: k < 0.55 ? BRD : { ...BRD, mouth: 'smile' }, armR: 'hold', walk: k < 1 ? t * 11 : 0 });
    pedP.forEach((c, i) => { const sp = [-1.6, 1.3, -1.1][i], x0 = [10, -12, 16][i], px = x0 + t * sp; stand(c, px, [2.3, 2.7, -1.4][i], { look: [px + sp * 3, [2.3, 2.7, -1.4][i]], face: BRD, walk: t * 11 + i }); });
    return;
  }
  // ================= VĂN PHÒNG (câu 2-3) =================
  if (t < TQ) {
    dnS[0].on = true; sit(dnS[0], -5.8, -5.7, { face: BRD, armL: 'desk', armR: 'desk' }); sit(dnS[2], -5.8, -0.8, { face: BRD, armL: 'desk', armR: 'desk' }); sit(dnS[1], 6.2, -5.7, { face: { ...BRD, glasses: true }, armL: 'desk', armR: 'desk' });
    if (t < Wq(3) - 0.1) { // sếp chặn trước bàn
      stand(sepV, -1.0, 2.0, { look: [0.6, 2.6], face: { ...GRIN, mouth: talk(t, Wq(2, 3), Wq(2, 9), 'grin') || 'grin' }, armL: 'out', armR: 'out' });
      stand(banV, 0.8, 2.6, { look: [-1.0, 2.0], face: t > Wq(2, 4) ? { eyes: 'wide', brows: true, browUp: 6, mouth: 'dash' } : BRD, armR: 'hold' });
    } else { const k = clamp01((t - Wq(3)) / 2.3), x = lerp(0.6, 12.5, k);
      stand(sepV, x + 1.5, 2.8, { look: [x + 6, 2.8], face: GRIN, armL: 'point', walk: t * 11 }); stand(banV, x, 2.9, { look: [x + 6, 2.9], face: { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, walk: t * 11 + 1.3 }); }
    return;
  }
  // ================= PHÒNG ĐUỔI VIỆC / VĂN PHÒNG xen kẽ =================
  const inVP = (t >= TB && t < TQ2) || (t >= TV2 && t < TQ3) || (t >= TV3 && t < TQ4) || (t >= TV4 && t < TQ5);
  if (inVP) {
    sit(dnS[0], -5.8, -5.7, { face: BRD, armL: 'desk', armR: 'desk' });
    if (t < Wq(12) - 0.1) { // câu 11: đồng nghiệp nhìn theo khi "bạn" đi ngang
      const k = clamp01((t - TB) / 2.4), x = lerp(-9, 4, k);
      stand(banV, x, 2.9, { look: [x + 6, 2.9], face: BRD, walk: t * 11, armR: 'hold', prop: kit9({ phone: null }) });
      sit(dnS[2], -5.8, -0.8, { look: [x, 2.9], face: { eyes: 'bored', brows: true, brow: -10, mouth: 'dash', lidSlant: 4 } }); sit(dnS[1], 0.2, -0.8, { look: [x, 2.9], face: { eyes: 'bored', brows: true, brow: -10, mouth: 'dash', glasses: true } }); sit(dnS[0], 6.2, -0.8, { look: [x, 2.9], face: { ...BRD, brows: true, brow: -8 } });
    } else if (t < TQ2) { // câu 12: rủ nhau đi ăn trưa, bỏ lại "bạn"
      const k = clamp01((t - Wq(12) + 0.1) / 3.2);
      dnW.forEach((c, i) => { const x = lerp(-0.2 + i * 1.3, 8 + i * 1.3, k); stand(c, x, 3.4 + (i % 2) * 0.5, { look: [x + 5, 3.4], face: { ...HAPPY, mouth: i === 1 ? talk(t, 0, 99, 'smile') || 'smile' : 'laugh' }, walk: t * 11 + i, armL: i === 0 ? 'wave' : 'down' }); });
      stand(banV, -1.8, 2.6, { look: [6, 3.4], face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armL: 'shrug', armR: 'down' });
    } else if (t < TQ3) { // câu 14: bàn cũ có ảnh gia đình người khác
      sit(dnS[1], 0.2, -0.8, { face: HAPPY, armL: 'desk', armR: 'desk', look: [-0.9, 0.3] }); sit(dnS[2], -5.8, -0.8, { face: BRD, armL: 'desk', armR: 'desk' });
    } else if (t < TQ4) { // câu 24: hỏi ông chú đi đâu, ai cũng quay đi
      stand(banV, 0.4, 2.8, { look: [-5.8, -0.8], face: { eyes: 'wide', brows: true, brow: 6, mouth: talk(t, Wq(24), Wq(24) + 1.0) || 'dash' }, armL: 'out' });
      sit(dnS[2], -5.8, -0.8, { look: [-14, -2], face: { ...BRD, lidSlant: 5 }, armL: 'desk', armR: 'desk' }); sit(dnS[1], 0.2, -0.8, { look: [6, -6], face: { ...BRD, glasses: true }, armL: 'desk', armR: 'desk' });
      if (t >= Wq(25) - 0.1) { // câu 25: bảng luật + con dấu VÔ HIỆU
        stand(sepV, 7.4, -3.0, { look: [9.5, -4.0], face: { ...GRIN, mouth: 'smirk' }, armL: 'point' }); pop(LAWI, 9.5, 6.0, -3.6, t - Wq(25), 0.8);
        if (t > STAMP_T) { ST.stamp = t - STAMP_T + 0.001; if (t - STAMP_T < 0.1) FLASH = 0.25; }
      }
    } else { ST.news = 1; } // câu 27: tờ báo
    return;
  }
  // --- trong phòng đuổi việc ---
  const mon = t >= TMON;   // từ sáng thứ hai: ông chú đã đi
  ST.chuGone = mon && t < Wq(30) - 0.1 ? 1 : 0; ST.chairIn = ST.chuGone;
  if (t < Wq(6) - 0.1) {      // câu 3 cuối - 5: vào phòng, đồng hồ, ông chú gác chân lướt điện thoại
    const k = clamp01((t - TQ) / 1.8), x = lerp(7.4, 3.6, k);
    stand(sepQ, x, 1.6, { look: [-3, -1], face: GRIN, armL: k > 0.9 ? 'point' : 'down', walk: k < 1 ? t * 11 : 0 }); stand(banQ, x + 1.6, 2.2, { look: [-3, -1], face: t > Wq(5) ? WIDE : { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, walk: k < 1 ? t * 11 + 1 : 0 });
    ST.feetChu = 1; sit(chuQS, -3.0, -1.6, { feet: 1, armL: 'hold', armR: 'back', tilt: -0.16, face: CHUF, prop: kit9({ phone: 'L' }) });
    ST.clock = 9 + (t - TQ) * 0.01;
    return;
  }
  ST.feetChu = mon ? 0 : 1;
  if (!mon) sit(chuQS, -3.0, -1.6, { feet: 1, armL: t > Wq(17) && t < Wq(19) ? 'back' : 'hold', armR: 'back', tilt: -0.08, face: t > Wq(17) && t < Wq(19) ? { ...CHUF, eyes: 'happy', mouth: 'laugh' } : CHUF, prop: t > Wq(17) && t < Wq(19) ? null : kit9({ phone: 'L' }) });
  if (t < Wq(9) - 0.1) {      // câu 6-8: sếp giao "việc mới", đồng hồ quay tới 6 giờ, "bạn" ngơ ngác
    stand(sepQ, 3.6, 1.6, { look: [2.0, 2.0], face: { ...GRIN, mouth: talk(t, Wq(6), Wq(8) - 0.3, 'grin') || 'grin' }, armL: t > Wq(7) - 0.1 && t < Wq(8) ? 'point' : 'down' });
    stand(banQ, 2.0, 2.0, { look: [3.6, 1.6], face: t > Wq(8) - 0.1 ? { ...WIDE, sweat: false } : { eyes: 'wide', brows: true, browUp: 4, mouth: 'dash' }, armL: t > Wq(8) ? 'chin' : 'down' });
    ST.clock = t > Wq(7, 3) ? Math.min(18, 9.2 + (t - Wq(7, 3)) * 9) : 9.2;
    if (t > Wq(8) - 0.1) pop(QM9, 2.0, 4.4, 2.2, t - Wq(8) + 0.1, 0.8);
    return;
  }
  ST.clock = 9.3 + (t - Wq(9)) * 0.03;
  if (t < TB) {              // câu 9-10: thiên đường: ngủ trưa, đọc truyện, ngắm mây
    const sleep = t > Wq(10) - 0.1 && t < Wq(10, 3) - 0.05, read = t >= Wq(10, 3) - 0.05 && t < Wq(10, 5) - 0.05, cloud = t >= Wq(10, 5) - 0.05;
    sit(banQS, 1.2, -1.6, { face: sleep ? SL : read ? { eyes: 'happy', brows: false, mouth: 'smile' } : cloud ? { ...HAPPY, eyes: 'bored', look: -30, lookY: -10 } : { eyes: 'happy', brows: false, mouth: 'laugh' }, armL: read ? 'hold' : 'back', armR: read ? 'hold' : 'back', tilt: sleep ? 0.12 : 0, headY: sleep ? 10 : 0, look: cloud ? [-2.6, -3.2] : undefined, prop: read ? kit9({ comic: 'R' }) : null });
    if (t < Wq(10) - 0.1) SPK9.forEach((s, i) => { const a = i * 1.26 + t * 1.5; pop(s, 1.2 + Math.cos(a) * 1.1, 3.1 + Math.sin(a * 1.3) * 0.5, -1.2, t - Wq(9) - i * 0.08, 0.35); });
    if (sleep) ZZ9.forEach((s, i) => { const u = (t * 0.6 + i / 3) % 1; s.position.set(1.7 + u * 0.6, 3.3 + u * 1.0, -1.2); s.scale.setScalar(0.2 + u * 0.3); s.material.opacity = Math.sin(u * Math.PI); });
    return;
  }
  if (t < TV2) {             // câu 13: hộp thư im bặt
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armL: 'hold', prop: kit9({ phone: 'L' }) }); pop(MAIL9, 1.9, 3.6, -0.4, t - Wq(13) - 0.2, 0.9);
    return;
  }
  if (t < Wq(19) - 0.1) {     // câu 15-18: thứ sáu sếp ló đầu vào cười; ông chú vui vẻ; ba năm
    const peek = t < Wq(17) - 0.1;
    sit(banQS, 1.2, -1.6, { face: peek ? { eyes: 'bored', brows: true, brow: 6, mouth: 'dash' } : BRD, look: peek ? [6.6, 1.2] : undefined });
    if (peek) { const k = smooth((t - SEP_IN) / 0.4); stand(sepQ, lerp(7.9, 6.5, k), 1.0, { look: [1.2, -1.6], face: { ...GRIN, mouth: talk(t, Wq(16), Wq(17) - 0.2, 'grin') || 'grin' }, armL: t > Wq(16) ? 'wave' : 'down', tilt: -0.15 * k }); }
    if (t > Wq(18) - 0.1) pop(CAL9, -3.0, 4.6, -1.0, t - Wq(18), 0.9);
    return;
  }
  if (t < TMON) {            // câu 19-20: "thôi được" -> gác chân lên bàn cạnh ông chú
    const up = t > Wq(20) - 0.1; ST.feetBan = up ? 1 : 0;
    sit(banQS, 1.2, -1.6, { feet: up, face: up ? { eyes: 'bored', brows: false, mouth: 'smile', lidSlant: -3 } : { eyes: 'bored', brows: true, brow: 6, mouth: t < Wq(19, 2) ? 'dash' : 'smirk' }, armL: up ? 'back' : 'shrug2', armR: up ? 'back' : 'shrug2', tilt: up ? -0.08 : 0 });
    return;
  }
  if (t < TV3) {             // câu 21-23: sáng thứ hai, ông chú không còn
    const k = clamp01((t - Wq(21)) / 1.5), x = lerp(7.2, 3.4, k);
    stand(banQ, x, 1.9, { look: k < 1 ? [x - 5, 1.9] : [-3.0, -1.6], face: t > Wq(22) - 0.1 ? { ...WIDE, mouth: 'dash', sweat: true } : BRD, walk: k < 1 ? t * 11 : 0 });
    return;
  }
  if (t < TV4) {             // câu 26: không luật nào cấm làm bạn chán
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: false, mouth: 'frown', lidSlant: 4 }, tilt: 0.1, headY: 12, armL: 'hang', armR: 'hang' }); ST.clock = 14 + (t - TQ4) * 0.02;
    return;
  }
  if (t < Wq(30) - 0.1) {     // câu 28-29: họ chỉ ngồi chờ
    sit(banQS, 1.2, -1.6, { face: { eyes: 'bored', brows: false, mouth: 'frown', lidSlant: 5 }, tilt: 0.12, headY: 16, armL: 'hang', armR: 'hang' });
    if (t < Wq(29) - 0.1) stand(sepQ, 6.5, 1.2, { look: [1.2, -1.6], face: { ...GRIN, mouth: 'smirk' }, armL: 'cross', armR: 'cross' });
    ST.clock = 16.5 + (t - TQ5) * 0.4;
    return;
  }
  // câu 30-31: nhân viên mới vào; "bạn" giờ ngồi đúng góc của ông chú, gác chân, lướt điện thoại
  ST.feetBan = 1; ST.feetBanX = -3.0; ST.chuGone = 1;
  sit(banQS, -3.0, -1.6, { feet: 1, armL: 'back', armR: 'back', tilt: -0.12, face: t > Wq(31, 6) ? { eyes: 'happy', brows: false, mouth: 'smile' } : { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smile' }, look: t > Wq(31, 4) ? [4, 1.8] : undefined });
  const k = clamp01((t - Wq(30)) / 1.6), x = lerp(7.6, 4.0, k);
  stand(sepQ, x, 1.4, { look: t > Wq(31) ? [-3.0, -1.6] : [x - 5, 1.4], face: { ...GRIN, mouth: talk(t, Wq(31, 6), Wq(31, 11), 'grin') || 'grin' }, armL: t > Wq(31) ? 'point' : 'down', walk: k < 1 ? t * 11 : 0 });
  stand(moiQ, x + 1.6, 2.0, { look: t > Wq(31) ? [-3.0, -1.6] : [x - 5, 2.0], face: t > Wq(31, 6) ? { ...WIDE, mouth: 'dash' } : { eyes: 'wide', brows: true, mouth: 'smile' }, armL: 'hold', armR: 'hold', prop: kit9({ box: 'R' }), walk: k < 1 ? t * 11 + 1 : 0 });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// nhoè hậu cảnh (px ở khung rộng 1080, đo từ kênh mẫu): cận/trung 13, toàn thân 8, rộng 0
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
// phố
cut(0, 'pho', 'pho', [1.5, 6.0, 22], [-2.0, 5.0, -3], [1.0, 5.0, 18.5], [-1.2, 4.8, -3], 52, 50, 0.003);
cut(Wq(0, 8) - 0.1, 'pho', 'pho', [1.4, 3.2, 10.5], [1.6, 5.0, -3.4], [1.5, 3.4, 9.2], [1.6, 5.2, -3.4], 44, 42, 0.004);
cut(Wq(1) - 0.1, 'pho', 'pho', [-2.0, 2.4, 5.4], [-1.3, 2.3, 0.8], [-0.8, 2.4, 5.4], [-0.1, 2.3, 0.8], 46, 46, 0.006);
cut(Wq(1, 5) - 0.1, 'pho', 'pho', [3.4, 1.7, 7.2], [0.0, 2.8, 0.2], [3.1, 1.8, 6.6], [0.3, 2.8, 0.2], 44, 42, 0.006);
// văn phòng
cut(TV, 'vp', 'vp', [1.0, 2.9, 9.4], [0.3, 2.0, 1.0], [0.9, 2.9, 8.8], [0.3, 2.0, 1.0], 40, 38, 0.006, { fg: ['plant', -1] });
cut(Wq(2, 3) - 0.15, 'vp', 'vp', [-2.4, 2.8, 8.4], [-0.6, 2.3, 2.0], [-2.2, 2.8, 7.9], [-0.6, 2.3, 2.0], 36, 34, 0.008);
cut(Wq(3) - 0.1, 'vp', 'vp', [-3.0, 4.4, 13.5], [2.5, 2.0, 1.5], [3.0, 4.2, 13.0], [9.0, 2.0, 1.5], 48, 46, 0.003);
// vào phòng đuổi việc
cut(TQ, 'phong', 'phong', [0.0, 3.1, 9.2], [4.6, 2.3, 0.8], [0.3, 3.0, 8.6], [4.2, 2.3, 0.8], 44, 42, 0.005);
cut(Wq(4) - 0.1, 'phong', 'phong', [1.0, 4.2, 14.0], [0.2, 2.6, -0.5], [0.9, 3.8, 12.8], [0.2, 2.6, -0.5], 52, 50, 0.003);
cut(Wq(4, 12) - 0.15, 'phong', 'phong', [3.0, 4.4, 1.6], [3.2, 4.6, -3.2], [3.1, 4.5, 0.8], [3.2, 4.6, -3.2], 32, 30, 0.004);
cut(Wq(5) - 0.1, 'phong', 'phong', [-5.4, 4.0, 5.6], [-3.0, 1.9, -0.6], [-5.0, 3.8, 5.0], [-3.0, 1.9, -0.6], 42, 40, 0.006);
cut(Wq(5, 8) - 0.15, 'phong', 'phong', [-1.6, 3.0, 5.2], [-3.0, 2.4, -1.2], [-1.8, 3.0, 4.6], [-3.0, 2.5, -1.2], 36, 34, 0.008);
cut(Wq(6) - 0.1, 'phong', 'phong', [0.4, 2.8, 7.4], [3.4, 2.2, 1.6], [0.6, 2.8, 6.9], [3.4, 2.3, 1.6], 38, 36, 0.008);
cut(Wq(7) - 0.1, 'phong', 'phong', [3.6, 3.4, 9.2], [1.8, 2.0, -0.6], [3.4, 3.3, 8.6], [1.8, 2.0, -0.6], 44, 42, 0.005);
cut(Wq(7, 3) - 0.1, 'phong', 'phong', [2.9, 4.3, 1.4], [3.2, 4.6, -3.2], [3.0, 4.4, 0.6], [3.2, 4.6, -3.2], 32, 28, 0.004);
cut(Wq(8) - 0.1, 'phong', 'phong', [1.6, 2.7, 7.0], [2.0, 2.3, 1.8], [1.6, 2.7, 6.4], [2.0, 2.4, 1.8], 38, 36, 0.008);
cut(Wq(9) - 0.1, 'phong', 'phong', [1.2, 3.2, 7.6], [1.2, 2.3, -1.4], [1.2, 3.0, 6.6], [1.2, 2.4, -1.4], 40, 38, 0.006, { fg: ['cup', 1] });
cut(Wq(10) - 0.1, 'phong', 'phong', [2.8, 2.9, 5.8], [1.2, 2.4, -1.4], [2.6, 2.9, 5.4], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(10, 3) - 0.1, 'phong', 'phong', [-0.4, 2.8, 5.6], [1.2, 2.4, -1.4], [-0.2, 2.8, 5.2], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(10, 5) - 0.1, 'phong', 'phong', [0.4, 3.4, 3.6], [-2.6, 3.5, -3.2], [0.2, 3.4, 3.0], [-2.6, 3.5, -3.2], 40, 38, 0.006);
// văn phòng: bị nhìn, bị bỏ rơi
cut(TB, 'vp', 'vp', [-8.4, 3.0, 10.0], [-6.0, 2.2, 1.5], [-1.6, 3.0, 10.0], [1.0, 2.2, 1.5], 42, 42, 0.004);
cut(Wq(12) - 0.1, 'vp', 'vp', [-3.6, 3.2, 11.0], [1.0, 2.2, 2.6], [-3.2, 3.2, 10.4], [2.0, 2.2, 2.6], 44, 44, 0.004, { fg: ['files', -1] });
cut(TQ2, 'phong', 'phong', [1.6, 2.9, 5.6], [1.2, 2.6, -1.4], [1.5, 2.9, 5.1], [1.2, 2.7, -1.4], 36, 34, 0.008);
cut(TV2, 'vp', 'vp', [-0.4, 2.4, 3.6], [-0.9, 1.75, 0.3], [-0.5, 2.3, 3.1], [-0.9, 1.75, 0.3], 34, 32, 0.008);
cut(Wq(14, 8) - 0.1, 'vp', 'vp', [2.8, 3.9, 6.2], [0.2, 2.6, -0.8], [2.6, 3.8, 5.7], [0.2, 2.6, -0.8], 40, 38, 0.006);
// thứ sáu: sếp ló đầu
cut(TQ3, 'phong', 'phong', [1.6, 3.1, 7.8], [5.4, 2.6, 0.8], [1.8, 3.1, 7.3], [5.6, 2.6, 0.8], 42, 40, 0.006);
cut(Wq(16) - 0.1, 'phong', 'phong', [3.6, 3.0, 5.2], [6.3, 2.9, 1.0], [3.8, 3.0, 4.8], [6.3, 2.9, 1.0], 34, 32, 0.008);
cut(Wq(17) - 0.1, 'phong', 'phong', [-2.2, 3.0, 5.2], [-3.0, 2.5, -1.4], [-2.4, 3.0, 4.7], [-3.0, 2.6, -1.4], 36, 34, 0.008, { fg: ['dry', -1] });
cut(Wq(18) - 0.1, 'phong', 'phong', [0.2, 3.6, 8.0], [-2.8, 2.8, -1.2], [0.0, 3.5, 7.4], [-2.8, 2.9, -1.2], 42, 40, 0.006);
cut(Wq(19) - 0.1, 'phong', 'phong', [2.6, 2.9, 5.8], [1.2, 2.4, -1.4], [2.4, 2.9, 5.2], [1.2, 2.4, -1.4], 36, 34, 0.008);
cut(Wq(20) - 0.1, 'phong', 'phong', [-0.9, 5.0, 9.4], [-0.9, 2.1, -0.8], [-0.9, 4.6, 8.4], [-0.9, 2.1, -0.8], 54, 52, 0.004);
// sáng thứ hai
cut(TMON, 'phong2', 'phong', [1.4, 3.4, 11.4], [3.0, 2.4, -0.2], [1.6, 3.3, 10.6], [3.0, 2.4, -0.2], 50, 48, 0.004);
cut(Wq(22) - 0.1, 'phong2', 'phong', [-1.0, 3.0, 6.2], [-3.0, 2.0, -1.0], [-1.6, 2.9, 4.8], [-3.0, 2.0, -1.0], 38, 34, 0.008);
cut(Wq(23) - 0.1, 'phong2', 'phong', [-1.8, 2.4, 3.0], [-3.0, 1.2, -1.2], [-1.9, 2.3, 2.5], [-3.0, 1.2, -1.2], 36, 34, 0.008);
cut(TV3, 'vp', 'vp', [2.8, 2.9, 9.0], [-0.8, 2.2, 0.5], [2.6, 2.9, 8.5], [-0.8, 2.2, 0.5], 42, 40, 0.005, { fg: ['files', 1] });
// "bạn thấy đấy": bảng luật + con dấu
cut(Wq(25) - 0.1, 'vp', 'vp', [6.4, 3.4, 5.2], [9.0, 3.2, -4.0], [6.6, 3.4, 4.6], [9.2, 3.3, -4.0], 44, 42, 0.005);
cut(Wq(25, 8) - 0.1, 'vp', 'vp', [8.4, 3.6, 2.2], [9.5, 3.6, -4.0], [8.6, 3.6, 1.6], [9.5, 3.6, -4.0], 38, 36, 0.006);
cut(STAMP_T - 0.25, 'vp', 'vp', [9.2, 3.2, 1.0], [9.5, 3.0, -4.0], [9.3, 3.2, 0.5], [9.5, 3.0, -4.0], 34, 32, 0.006, { shake: 0.01 });
cut(TQ4, 'phong2', 'phong', [1.2, 3.8, 7.0], [1.2, 2.2, -1.4], [1.2, 3.4, 5.8], [1.2, 2.3, -1.4], 40, 36, 0.006);
cut(TV4, 'vp', 'vp', [1.4, 5.4, 3.0], [1.4, 1.6, 0.9], [1.4, 4.8, 2.4], [1.4, 1.6, 0.9], 44, 42, 0.006);
cut(TQ5, 'phong2', 'phong', [2.8, 3.3, 10.4], [3.8, 2.4, -0.2], [2.9, 3.3, 9.8], [3.8, 2.4, -0.2], 48, 46, 0.006);
cut(Wq(29) - 0.1, 'phong2', 'phong', [2.6, 4.2, 2.0], [3.2, 4.5, -3.2], [2.8, 4.3, 1.2], [3.2, 4.6, -3.2], 34, 30, 0.004);
// nhân viên mới + cú lật
cut(Wq(30) - 0.1, 'phong', 'phong', [3.0, 3.6, 12.4], [3.4, 2.4, -0.2], [3.0, 3.5, 11.6], [3.2, 2.4, -0.2], 50, 48, 0.004);
cut(Wq(31) - 0.1, 'phong', 'phong', [5.6, 2.9, 7.0], [4.4, 2.5, 1.6], [5.4, 2.9, 6.5], [4.4, 2.5, 1.6], 38, 36, 0.008);
cut(Wq(31, 6) - 0.1, 'phong', 'phong', [-5.6, 4.0, 5.8], [-3.0, 2.0, -0.8], [-4.6, 3.6, 4.6], [-3.0, 2.1, -0.8], 42, 38, 0.006);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 4000));
