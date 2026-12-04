// ====== tập 11 "Cái mũi cứu London" (1858): bờ sông -> phòng họp -> phố -> công trường -> phố/bờ sông; cảnh <= ~3 s ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const bell = (x) => Math.max(0, 1 - Math.abs(x));
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], fan: [[90, 20, 60], [40, -150, 120]], dig: [[90, 140, 80], [60, 290, 160]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const SNIFF = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown', extra: noseHanky }, WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const SCARE = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true, extra: noseHanky };
const pop = (s, x, y, z, k, sc = 0.7) => { s.position.set(x, y + 0.04 * Math.sin(k * 9), z); s.scale.setScalar(sc * easeBack(clamp01(k / 0.25))); s.material.opacity = clamp01(k / 0.12); };
const VAR = (b, i, col) => ({ ...b, seed: 1300 + i * 11, outfit: { ...b.outfit, color: col || b.outfit.color } });
// --- nhân vật theo bối cảnh (GY: bờ sông cao 2.05) ---
const nS = makeChar(SO, NGHI, {}, 3.5), runS = [VAR(NGHI2[0], 1), VAR(NGHI2[1], 2), VAR(NGHI, 3, '#5a3a6e')].map((f) => makeChar(SO, f, {}, 3.4)), bS = makeChar(SO, BOY, {}, 2.8), dS = makeChar(SO, DAN, {}, 3.3), cB = makeChar(SO, CN[1], {}, 3.3, 0.9);
const MPS = [NGHI, NGHI2[0], NGHI2[1], VAR(NGHI, 4, '#283a6b'), VAR(NGHI2[0], 5, '#3f5a46'), VAR(NGHI2[1], 6, '#6b4630'), VAR(NGHI, 7, '#5a3a6e'), VAR(NGHI2[0], 8, '#2e3442')];
const h0 = MPS.map((f, i) => makeChar(HO, { ...f, seed: 1400 + i }, {}, 3.4, 1.45)), h1 = MPS.slice(0, 6).map((f, i) => makeChar(HO, { ...f, seed: 1500 + i }, {}, 3.4, 2.35));
const dP = makeChar(PS, DAN, {}, 3.3), bP = makeChar(PS, BOY, {}, 2.8), nP = makeChar(PS, NGHI2[0], {}, 3.4), wP = [VAR(CN[0], 9), VAR(DAN, 10, '#2e5a8a'), VAR(CN[1], 11), VAR(DAN, 12, '#7a3a2a'), VAR(BOY, 13, '#3f5a46')].map((f, i) => makeChar(PS, f, {}, i === 4 ? 2.8 : 3.3));
const zC = makeChar(CG, BAZ, {}, 3.4), cC = Array.from({ length: 9 }, (_, i) => makeChar(CG, VAR(CN[i % 2], 20 + i, ['#efe6d4', '#cfdbe3', '#e8d6a8', '#d8c8b0'][i % 4]), {}, 3.3));
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, face: o.face, prop: o.prop }, ...(o.walk ? { walk: o.walk, hop: 0.03, hopF: 12 } : {}) });
const sit = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look ?? [0, z], over: { pose: { armL: armOf(o.armL || 'chin'), armR: armOf(o.armR || 'down'), sitLegs: (c.seated ? 1.45 : 1) / c.Hc * 1400, tilt: o.tilt || 0 }, face: o.face } });
const ROW0 = [[-4.2, -12], [-4.2, -6], [-4.2, 0], [-4.2, 6], [4.2, -10], [4.2, -4], [4.2, 2], [4.2, 8]], ROW1 = [[-6.2, -9], [-6.2, -2], [-6.2, 5], [6.2, -7], [6.2, 0], [6.2, 7]];
function chamber(t, face, o = {}) { h0.forEach((c, i) => { const [x, z] = ROW0[i]; sit(c, x, z, { look: [0, z], face: typeof face === 'function' ? face(i) : face, armL: o.armL ? o.armL(i) : 'chin', armR: o.armR ? o.armR(i) : 'down' }); }); h1.forEach((c, i) => { const [x, z] = ROW1[i]; sit(c, x, z, { look: [0, z], face: typeof face === 'function' ? face(i + 8) : face, armL: o.armL ? o.armL(i + 8) : 'chin', armR: o.armR ? o.armR(i + 8) : 'down' }); }); }
// mốc đổi bối cảnh
const T_PHO = Wq(1) - 0.1, T_SO2 = Wq(2) - 0.1, T_HOP = Wq(5) - 0.1, T_SO3 = Wq(8) - 0.1, T_PHO2 = Wq(10) - 0.1, T_HOP2 = Wq(11) - 0.1, T_CG = Wq(14) - 0.1, T_SO4 = Wq(17) - 0.1, T_PHO3 = Wq(18) - 0.1, T_HOP3 = Wq(21) - 0.1, T_SO5 = Wq(22) - 0.1, T_PHO4 = Wq(23) - 0.1, T_SO6 = Wq(24) - 0.1;
const inR = (a, b, t) => t >= a && t < b;

function direct(t) {
  ST = {}; FLASH = 0;
  if (t < T_PHO || inR(T_SO2, T_HOP, t) || inR(T_SO3, T_PHO2, t) || inR(T_SO4, T_PHO3, t) || inR(T_SO5, T_PHO4, t) || t >= T_SO6) GY = () => 2.05; else GY = () => 0;
  // ================= BỜ SÔNG =================
  if (t < T_PHO) {                                   // câu 0: nghị sĩ bịt mũi; ba nghị sĩ ôm mũ chạy khỏi toà nhà
    ST.stink = 0.7; stand(nS, -3.4, 3.6, { look: [0, -60], face: SNIFF, armL: 'chin' });
    if (t > Wq(0, 8) - 0.2) runS.forEach((c, i) => { const k = (t - Wq(0, 8) + 0.2) * 1.0, x = 8 - k * 3.2 - i * 1.6; stand(c, x, 4.6 + i * 1.1, { look: [x - 4, 4.6], face: i === 1 ? SCARE : SNIFF, armL: 'chin', armR: i === 2 ? 'up' : 'back', walk: t * 14 + i }); });
    if (t > Wq(0, 22)) pop(STINKICON, -3.0, 6.6, 3.8, t - Wq(0, 22), 0.75);
    return;
  }
  if (t < T_SO2) {                                   // câu 1: Luân Đôn nóng như thiêu (phố)
    stand(dP, -1.6, 6.6, { look: [10, 4], face: { eyes: 'closed', brows: true, brow: 8, mouth: 'o', sweat: true }, armL: 'fan', tilt: 0.04 * Math.sin(t * 9) });
    stand(bP, 1.4, 5.4, { look: [10, 4], face: { eyes: 'bored', brows: true, brow: 8, mouth: 'o', sweat: true }, armL: 'fan' }); stand(nP, 2.6, 9.4, { look: [10, 4], face: { ...BRD, sweat: true }, armL: 'fan' });
    pop(SUNICON, -1.6, 4.9, 6.6, t - T_PHO, 0.7);
    return;
  }
  if (t < T_HOP) {                                   // câu 2-4: ống xả đổ ra sông, khí hôi bốc, cậu bé bán báo, toà quốc hội bên bờ
    ST.stink = t > Wq(3) - 0.1 ? 1.0 : 0.6;
    if (t > Wq(3) - 0.1) stand(bS, 3.2, 3.8, { look: [6, 10], face: { eyes: 'wide', brows: true, browUp: 8, mouth: t % 0.3 > 0.15 ? 'o' : 'laugh' }, armL: 'wave', armR: 'hold', prop: kit11({ paper: 'R' }) });
    if (t > Wq(4) - 0.1) { stand(nS, -2.6, 4.2, { look: [0, -60], face: SNIFF, armL: 'chin' }); stand(dS, 1.2, 5.6, { look: [0, -60], face: SNIFF, armL: 'chin', armR: 'hold', prop: kit11({ basket: 'R' }) }); }
    return;
  }
  // ================= PHÒNG HỌP =================
  if (t < T_SO3) {                                   // câu 5-7: họp bịt mũi; rèm tẩm vôi; không ăn thua
    ST.limeCurt = t > Wq(6, 3) ? 1 : 0;
    chamber(t, (i) => (t > Wq(7) - 0.1 ? { eyes: 'closed', brows: true, brow: 12, mouth: 'frown', extra: noseHanky, sweat: i % 3 === 0 } : SNIFF));
    return;
  }
  if (t < T_PHO2) {                                  // câu 8-9: đổ hàng trăm tấn vôi xuống sông; vẫn không ăn thua
    ST.boat = 1; ST.lime = t < Wq(9) - 0.1 ? 1 : 0; ST.stink = t > Wq(9) - 0.1 ? 1.2 : 0.8; GY = () => 2.05;
    cB.show(-6.4, -8.4, 'idle', { y: -1.3, face: [-6, -6], over: { pose: { armL: armOf('dig'), armR: armOf('dig'), sitLegs: 0.001, bow: 0.15 }, face: { eyes: 'closed', brows: true, brow: 8, mouth: 'frown', extra: noseHanky } } });
    if (t > Wq(9) - 0.1) stand(nS, -2.4, 3.4, { look: [0, -60], face: { eyes: 'closed', brows: true, brow: 14, mouth: 'frown', extra: noseHanky, sweat: true }, armL: 'chin', tilt: 0.05 * Math.sin(t * 12) });
    return;
  }
  if (t < T_HOP2) {                                  // câu 10: ai cũng tin bệnh lây qua mùi hôi (khí độc xanh trôi trên phố)
    ST.mias = 1; stand(dP, -6, 6.6, { look: [-14, 6], face: SCARE, armL: 'chin' }); stand(bP, -1, 5.4, { look: [-14, 6], face: SCARE, armL: 'chin' }); wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [-30, 4], face: SNIFF, armL: 'chin', walk: t * 11 + i }));
    return;
  }
  if (t < T_CG) {                                    // câu 11-13: sợ chết; quốc hội làm việc nhanh (giơ tay biểu quyết); luật thông qua
    const vote = t > Wq(12, 10) - 0.1; ST.act = t > Wq(13) - 0.12 ? t - Wq(13) + 0.13 : 0;
    chamber(t, (i) => (vote ? { eyes: 'wide', brows: true, browUp: 6, mouth: i % 2 ? 'o' : 'laugh' } : SCARE), { armL: (i) => (vote ? 'up' : 'chin'), armR: (i) => (vote && i % 2 ? 'up' : 'down') });
    return;
  }
  // ================= CÔNG TRƯỜNG =================
  if (t < T_SO4) {                                   // câu 14-16: kỹ sư Ba-dôn-giét; đào cống dọc bờ sông; hàng nghìn công nhân, hàng triệu viên gạch
    stand(zC, -4, 8.6, { look: t > Wq(15) ? [0, -2] : [6, 14], face: { eyes: 'bored', brows: true, brow: -8, mouth: 'dash' }, armL: t > Wq(14, 4) ? 'point' : 'down', armR: 'hold', prop: kit11({ plans: 'R' }) });
    cC.forEach((c, i) => { const inPit = i < 5, x = -22 + i * 5.2, z = inPit ? -2 + (i % 2 ? 2.4 : -2.2) : 6.0 + (i % 2) * 2.4, dig = Math.sin(t * 5 + i * 1.3);
      c.show(x, inPit ? -2 + (i % 2 ? 5.4 : -5.4) : z, 'idle', { y: 0, face: [x + 3, z - 3], over: { pose: { armL: armOf(dig > 0 ? 'dig' : 'hold'), armR: armOf(dig > 0 ? 'dig' : 'hold'), bow: 0.12 + 0.1 * dig }, face: i % 3 ? BRD : { eyes: 'bored', brows: true, brow: -6, mouth: 'dash', sweat: true }, prop: kit11({ shovel: 'R' }) } }); });
    if (globalThis.CRANEHOOK) CRANEHOOK.rotation.y = 0.3 * Math.sin(t * 0.5);
    return;
  }
  if (t < T_PHO3) {                                  // câu 17: mùi hôi biến mất (bờ sông sạch)
    ST.stink = 0; stand(nS, -2.4, 3.6, { look: [0, -60], face: { eyes: 'happy', brows: false, mouth: 'smile' }, armL: 'up', armR: 'down', tilt: -0.06 });
    return;
  }
  if (t < T_HOP3) {                                  // câu 18-20: dịch tả chấm dứt; bạn thấy đấy (vòi bơm); nước nhiễm bẩn (vi trùng)
    ST.germs = t > Wq(20) - 0.1 ? t - Wq(20) + 0.1 : 0;
    if (t < Wq(19) - 0.1) { wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [10, 4], face: i % 2 ? LAUGH : HAPPY, armL: i % 2 ? 'wave' : 'down', walk: t * 11 + i })); stand(dP, -8, 6.6, { look: [10, 4], face: LAUGH, armL: 'wave', armR: 'hold', prop: kit11({ basket: 'R' }) }); stand(bP, 0, 5.2, { look: [10, 4], face: LAUGH, armL: 'up', armR: 'hold', prop: kit11({ paper: 'R' }) }); }
    else stand(bP, 2.4, 4.2, { look: [4, 6.4], face: t > Wq(20) ? WIDE : { eyes: 'bored', brows: true, mouth: 'dash' }, armL: t > Wq(20) ? 'chin' : 'hold' });
    return;
  }
  if (t < T_SO5) {                                   // câu 21: làm đúng việc vì lý do sai (nghị sĩ tự mãn)
    chamber(t, (i) => (i === 0 ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -3 } : { eyes: 'bored', brows: false, mouth: 'smile' }), { armL: () => 'back', armR: () => 'back' });
    return;
  }
  if (t < T_PHO4) {                                  // câu 22: chỉ muốn thoát khỏi cái mùi (hít một hơi bên bờ sông)
    ST.stink = 0; stand(nS, -2.4, 3.6, { look: [0, -60], face: { eyes: 'closed', brows: false, mouth: 'smile' }, armL: 'up', armR: 'up', tilt: -0.08 });
    return;
  }
  if (t < T_SO6) {                                   // câu 23: cứu hàng chục nghìn người (phố đông vui)
    wP.forEach((c, i) => stand(c, -14 + i * 5.6, [1.0, 7.8, 2.4, 8.4, 0.6][i], { look: [10, 4], face: i % 2 ? LAUGH : HAPPY, armL: 'wave', walk: t * 11 + i })); stand(dP, -8, 6.6, { look: [10, 4], face: LAUGH, armL: 'wave' }); stand(bP, 0, 5.2, { look: [10, 4], face: LAUGH, armL: 'up', armR: 'up' }); stand(nP, 6, 2.4, { look: [10, 4], face: HAPPY, armL: 'wave' });
    return;
  }
  // câu 24: cú lật — nghị sĩ ngẩng mũi đầy tự hào trước toà quốc hội
  ST.stink = 0; stand(nS, -1.6, 4.0, { look: [0, -60], face: t > Wq(24, 10) ? { eyes: 'bored', brows: false, mouth: 'smirk', lidSlant: -4 } : { eyes: 'closed', brows: false, mouth: 'smile' }, armL: 'hip', armR: 'hip', tilt: -0.1 });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
// bờ sông (mặt đi 2.05)
cut(0, 'song', 'song', [-12, 9.0, 22], [4, 14, -70], [-10, 7.6, 18], [4, 13, -70], 54, 52, 0.003);
cut(Wq(0, 8) - 0.2, 'song', 'song', [-6.0, 4.6, 14], [2.0, 4.0, 4.6], [-5.6, 4.6, 13], [0.0, 4.0, 4.6], 44, 44, 0.004);
cut(Wq(0, 20) - 0.1, 'song', 'song', [-1.2, 5.4, 12.4], [-3.4, 4.6, 3.6], [-1.4, 5.4, 11.6], [-3.4, 4.7, 3.6], 38, 36, 0.008, { fg: ['lamp', 1] });
cut(T_PHO, 'pho', 'pho', [0, 4.0, -3.0], [0, 3.2, 6.5], [0, 4.0, -2.2], [0, 3.3, 6.5], 48, 46, 0.004);
cut(T_SO2, 'song', 'song', [-13, 1.0, -10], [-18, 0.6, -1.4], [-13.6, 1.0, -9], [-18, 0.6, -1.4], 44, 42, 0.004);
cut(Wq(2, 9) - 0.1, 'song', 'song', [0, 9.0, 8.0], [0, -1.5, -14], [0, 8.4, 6.6], [0, -1.6, -14], 50, 48, 0.003);
cut(Wq(3) - 0.1, 'song', 'song', [7.0, 4.8, 11.5], [3.2, 4.2, 3.8], [6.6, 4.8, 10.8], [3.2, 4.3, 3.8], 40, 38, 0.006, { fg: ['lamp', -1] });
cut(Wq(4) - 0.1, 'song', 'song', [-1.0, 3.6, 14], [0, 16, -76], [-0.6, 3.8, 13], [0, 17, -76], 50, 50, 0.003);
// phòng họp
cut(T_HOP, 'hop', 'hop', [0, 6.6, 19.5], [0, 3.6, -8], [0, 6.2, 17.5], [0, 3.6, -8], 50, 48, 0.003);
cut(Wq(6) - 0.1, 'hop', 'hop', [-2.0, 6.0, 9.0], [-14.4, 10.5, 2.0], [-2.4, 6.0, 8.0], [-14.4, 10.5, 1.0], 46, 44, 0.004);
cut(Wq(7) - 0.1, 'hop', 'hop', [-0.6, 3.4, 2.4], [-4.2, 3.0, 0.0], [-0.8, 3.4, 2.0], [-4.2, 3.1, 0.0], 38, 36, 0.008);
// thuyền đổ vôi + vẫn không ăn thua
cut(T_SO3, 'song', 'song', [-1.6, 7.4, 1.4], [-6.4, -1.6, -8.6], [-2.2, 7.0, 0.6], [-6.4, -1.6, -8.6], 44, 42, 0.004);
cut(Wq(9) - 0.1, 'song', 'song', [-0.8, 5.2, 9.0], [-2.4, 4.6, 3.4], [-1.0, 5.2, 8.4], [-2.4, 4.7, 3.4], 36, 34, 0.008);
// phố: khí độc
cut(T_PHO2, 'pho', 'pho', [14, 4.4, 5.0], [-14, 3.4, 4.0], [12, 4.4, 4.6], [-14, 3.4, 4.0], 46, 46, 0.004);
// phòng họp: sợ chết, biểu quyết nhanh, luật
cut(T_HOP2, 'hop', 'hop', [3.0, 5.0, 12], [-4.2, 3.2, 0], [2.6, 5.0, 11], [-4.2, 3.2, 0], 42, 40, 0.005);
cut(Wq(12) - 0.1, 'hop', 'hop', [0, 8.0, 18], [0, 3.0, -6], [0, 7.0, 15], [0, 3.0, -6], 52, 50, 0.003);
cut(Wq(12, 10) - 0.1, 'hop', 'hop', [-3.0, 5.4, 10], [4.2, 3.4, 0], [-2.6, 5.4, 9.4], [4.2, 3.4, 0], 44, 42, 0.004, { shake: 0.004 });
cut(Wq(13) - 0.1, 'hop', 'hop', [0.9, 5.2, -8.6], [0.9, 1.7, -8.82], [0.9, 5.0, -8.61], [0.9, 1.7, -8.82], 40, 39, 0.002, { dof: 0, shake: 0 });
// công trường
cut(T_CG, 'cong', 'cong', [-1.4, 3.4, 15.0], [-4, 2.8, 8.6], [-1.8, 3.4, 14.4], [-4, 2.9, 8.6], 40, 38, 0.006, { fg: ['bricks', 1] });
cut(Wq(15) - 0.1, 'cong', 'cong', [-6, 10, 24], [0, -2.6, -2], [0, 9, 23], [2, -2.6, -2], 52, 50, 0.003);
cut(Wq(15, 8) - 0.1, 'cong', 'cong', [6, 14, 14], [-6, -3, -2], [4, 13.4, 13.6], [-8, -3, -2], 50, 50, 0.003, { dof: 0 });
cut(Wq(16) - 0.1, 'cong', 'cong', [16, 6.0, 22], [-6, 1.0, 2], [12, 6.4, 22], [-8, 1.0, 2], 50, 50, 0.003);
// sông sạch
cut(T_SO4, 'sach', 'song', [-1.0, 5.0, 10.2], [-2.4, 4.8, 3.6], [-1.2, 5.0, 9.6], [-2.4, 4.9, 3.6], 38, 36, 0.008);
// phố vui / vòi bơm / vi trùng
cut(T_PHO3, 'sach', 'pho', [26, 4.0, 5.0], [-6, 4.0, 4.0], [23, 4.4, 4.6], [-6, 4.2, 4.0], 48, 46, 0.004);
cut(Wq(19) - 0.1, 'sach', 'pho', [10.6, 3.4, 1.6], [4.4, 2.8, 6.4], [10.0, 3.4, 2.0], [4.4, 2.9, 6.4], 40, 38, 0.006, { fg: ['crate', 1] });
cut(Wq(20) - 0.1, 'sach', 'pho', [-3.0, 3.6, 2.0], [2.3, 3.0, 4.7], [-2.5, 3.6, 2.2], [2.3, 3.1, 4.7], 36, 34, 0.008);
// phòng họp tự mãn
cut(T_HOP3, 'hop', 'hop', [-1.0, 3.6, 4.0], [-4.2, 3.1, -12], [-1.2, 3.6, 3.0], [-4.2, 3.2, -12], 40, 38, 0.006);
// bờ sông hít thở
cut(T_SO5, 'sach', 'song', [1.6, 4.6, 10.0], [-2.4, 4.8, 3.6], [1.2, 4.6, 9.4], [-2.4, 4.9, 3.6], 40, 38, 0.006);
// phố đông vui (cẩu lên)
cut(T_PHO4, 'sach', 'pho', [24, 3.6, 4.0], [-6, 4.0, 4.0], [22, 9.0, 4.0], [-6, 3.0, 4.0], 48, 52, 0.003);
// cú lật: nghị sĩ trước toà quốc hội, lùi xa
cut(T_SO6, 'sach', 'song', [-0.4, 5.2, 9.0], [-1.6, 5.0, 4.0], [-0.4, 5.2, 8.2], [-1.6, 5.1, 4.0], 38, 36, 0.008);
cut(Wq(24, 10) - 0.1, 'sach', 'song', [-1.0, 5.0, 10.0], [-1.6, 6.0, -20], [-2.0, 9.0, 24.0], [0, 14, -70], 44, 54, 0.003);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 6000));
