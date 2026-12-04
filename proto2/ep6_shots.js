// ====== tập 6 "Tuyến tàu lạch cạch": MỘT cú máy liền 71 giây (3 đoạn ánh sáng: xuân -> hè -> chiều), nhân vật diễn theo mốc thời gian ======
let FLASH = 0, ANG = null, SAWK = 0, GAPW = GAP, BUCK = 0, HEAT = 0, DEM = null, RTZ = -400, OTZ = -400, RTV = 0, OTV = 0, ST = {}, LASTG = -1, LASTB = -1, LASTD = false;
const noHat = (v) => ({ ...v, hat: undefined });
const ks = makeChar(A, KS, {}, 2.9), chum = makeChar(A, CHUM, {}, 3.1), crew = [makeChar(A, VS[0], {}, 2.8), makeChar(A, noHat(VS[2]), {}, 2.9)], reader = makeChar(A, { ...VS[1], prop: NEWS }, {}, 2.75);
const crowd = [VS[3], noHat(VS[1]), VS[0], { ...noHat(VS[2]), seed: 91, outfit: { type: 'baba', color: '#b5651d', sash: '#f5f0e1' } }, { ...noHat(VS[3]), seed: 97, hair: { style: 'bob', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#3d5a80', sash: '#f2c230' } }].map((f, i) => makeChar(A, f, {}, 2.7 + (i % 3) * 0.08));
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const pk = (t, T0, d = 0.25) => clamp01((t - T0) / d), bell = (x) => Math.max(0, 1 - Math.abs(x));
// ---------- diễn hoạt theo mốc: mỗi mốc là một tư thế; giữa hai mốc chuyển mượt có đà ----------
const ARM = { ...ARMSET, sawA: [[96, 150, 60], [150, 318, 120]], sawB: [[130, 140, 80], [262, 300, 150]], fistU: [[104, -60, 40], [70, -230, 70]], jab: [[130, 40, 90], [280, 30, 210]], jab2: [[110, 70, 60], [210, 90, 120]], brace: [[80, 150, 70], [70, 300, 130]], specs: [[96, 60, 60], [40, -150, 118]], fold: [[92, 130, 60], [-60, 96, 110]], thumb: [[100, 20, 60], [150, -110, 120]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const NUM = ['bow', 'tilt', 'nod', 'headX', 'headY', 'lean'];
function track(keys) { let cur = { armL: 'down', armR: 'down', bow: 0, tilt: 0, nod: 0, headX: 0, headY: 0, lean: 0, legs: 'stand', face: {}, d: 0.24 }; return keys.map((k) => { cur = { ...cur, ...k, face: { ...cur.face, ...(k.face || {}) }, d: k.d || 0.24 }; return cur; }); }
function anim(t, T) { let i = 0; for (let j = 0; j < T.length; j++) if (t >= T[j].t) i = j; const b = T[i], a = T[Math.max(0, i - 1)], k = i ? clamp01((t - b.t) / b.d) : 1, e = easeBack(k) * 0.55 + smooth(k) * 0.45;
  const pose = { armL: lerpPts(armOf(a.armL), armOf(b.armL), e), armR: lerpPts(armOf(a.armR), armOf(b.armR), e), legs: b.legs }; NUM.forEach((n) => { pose[n] = lerp(a[n], b[n], e); });
  let face = k < 0.45 ? a.face : b.face; if (k > 0.3 && k < 0.6 && a.face.eyes !== b.face.eyes) face = { ...face, eyes: 'closed' };
  return { pose, face: { ...face }, k, i }; }
const osc = (P, n, a, b, w) => { P.pose[n] = lerpPts(armOf(a), armOf(b), 0.5 + 0.5 * Math.sin(w)); };
const mixHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString();

// ================= CẢNH MỞ ĐẦU (câu 0-6): kỹ sư cưa khe, ông chủ nổi giận =================
const KSX = 1.72, KSZ = 0.25, T4 = Wt(4), T5 = Wt(5), T6 = Wt(6), T7 = Wt(7);
const KST = track([
  { t: 0, armL: 'sawA', armR: 'brace', bow: 0.5, legs: 'kneebend', face: { eyes: 'lid', mouth: 'flat', brow: -5 } },
  { t: Wt(0, 9) - 0.1, armL: 'low', armR: 'specs', bow: 0.12, legs: 'stand', face: { eyes: 'dot', mouth: 'smile', brow: 0 }, d: 0.3 },
  { t: Wt(0, 11), armL: 'low', armR: 'jab', bow: 0.05, tilt: -0.04, face: { eyes: 'happy', mouth: 'grin' } },
  { t: Wt(1) - 0.1, armL: 'down', armR: 'hip', tilt: 0, face: { eyes: 'dot', mouth: 'smile' }, d: 0.35 },
  { t: Wt(3) - 0.25, armL: 'hip', armR: 'specs', tilt: -0.05, bow: -0.03, face: { eyes: 'happy', mouth: 'grin' }, d: 0.28 },
  { t: Wt(3, 4), armL: 'hip', armR: 'wave', tilt: 0.05, headY: -8, face: { eyes: 'happy', mouth: 'laugh' }, d: 0.2 },
  { t: T4 - 0.3, armL: 'down', armR: 'down', tilt: 0, headY: 0, face: { eyes: 'dot', mouth: 'o', browUp: 5 }, d: 0.25 },
  { t: T4 + 0.9, armL: 'brace', armR: 'chin', tilt: 0.03, face: { eyes: 'wide', mouth: 'flat', browUp: 8 } },
  { t: T5 - 0.05, armL: 'shrug', armR: 'shrug', tilt: 0.09, bow: -0.08, headX: 14, face: { eyes: 'wide', mouth: 'frown', browUp: 10, sweat: true }, d: 0.16 },
  { t: T6 - 0.25, armL: 'hip', armR: 'specs', tilt: 0, bow: 0, headX: 0, face: { eyes: 'lid', mouth: 'smirk', browUp: 0, brow: -2, sweat: false }, d: 0.3 },
  { t: T6 + 0.35, armL: 'hip', armR: 'hip', face: { eyes: 'closed', mouth: 'smirk' }, d: 0.22 },
  { t: T6 + 1.15, armL: 'sawA', armR: 'brace', bow: 0.5, legs: 'kneebend', face: { eyes: 'lid', mouth: 'smile', brow: -3 }, d: 0.4 },
]);
function actKS(t, camP) { const P = anim(t, KST), sawing = t < Wt(0, 9) - 0.15 || t > T6 + 1.4;
  if (sawing) { const w = t * 15; osc(P, 'armL', 'sawA', 'sawB', w); P.pose.bow += 0.03 * Math.sin(w); P.pose.headY = 4 * Math.sin(w + 1); SAWK = 1; }
  if (t > T5 && t < T6 - 0.3) P.pose.tilt += 0.012 * Math.sin(t * 31);
  if (t > T6 + 0.3 && t < T6 + 1.1) P.pose.headX = 16 * Math.sin((t - T6 - 0.3) * 13);
  const look = t < Wt(0, 9) ? [GAUGE, 0] : t < Wt(1) ? [0.5, -30] : t < T4 - 0.3 ? camP : t < T6 - 0.25 ? [0.1, -1.3] : t < T6 + 1.1 ? camP : [GAUGE, 0];
  ks.show(KSX, KSZ, 'idle', { face: look, over: P }); }
const CHX = 0.1, CHZ = -1.3, TIN = T4 - 0.75, TST = T4 + 0.55, TRED = Wt(4, 5) - 0.1;
const CHT = track([
  { t: 0, armL: 'hip', armR: 'down', face: { eyes: 'lid', mouth: 'flat', brow: -4 } },
  { t: TST, armL: 'hip', armR: 'chin', bow: 0.42, nod: 0.2, face: { eyes: 'lid', mouth: 'flat', brow: -8 }, d: 0.3 },
  { t: TST + 0.45, armL: 'hip', armR: 'jab2', bow: 0.5, face: { eyes: 'wide', mouth: 'o', browUp: 8, brow: 0 }, d: 0.16 },
  { t: TRED, armL: 'fold', armR: 'hip', bow: 0.08, nod: 0, tilt: 0.02, face: { eyes: 'lid', mouth: 'frown', brow: -16, browUp: 0, anger: true }, d: 0.3 },
  { t: T5 - 0.12, armL: 'fistU', armR: 'jab', bow: 0.3, tilt: -0.05, headY: -6, face: { eyes: 'wide', mouth: 'shout', brow: -18, anger: true }, d: 0.14 },
  { t: Wt(5, 3) - 0.05, armL: 'fistU', armR: 'jab2', bow: 0.36, tilt: 0.05, face: { eyes: 'lid', mouth: 'shout', brow: -18, anger: true }, d: 0.16 },
  { t: Wt(5, 5) - 0.05, armL: 'fistU', armR: 'fistU', bow: 0.2, tilt: 0, headY: -12, face: { eyes: 'closed', mouth: 'shout', brow: -18, anger: true }, d: 0.14 },
  { t: T6 - 0.3, armL: 'fold', armR: 'hip', bow: 0.05, headY: 0, face: { eyes: 'lid', mouth: 'frown', brow: -14, anger: true }, d: 0.3 },
  { t: T6 + 1.0, armL: 'fold', armR: 'facepalm', bow: 0.12, nod: 0.25, face: { eyes: 'closed', mouth: 'frown', brow: -8, anger: false }, d: 0.35 },
]);
function actCH(t, camP) { if (t < TIN) return; const P = anim(t, CHT), walking = t < TST, k = smooth((t - TIN) / (TST - TIN)), z = lerp(-8.2, CHZ, k), red = smooth((t - TRED) / 0.55);
  if (t > T5 - 0.1 && t < T6 - 0.3) { const w = t * 26; P.pose.tilt += 0.03 * Math.sin(w); osc(P, 'armL', 'fistU', 'wave', w * 0.9); if (t < Wt(5, 5)) P.pose.armR = lerpPts(P.pose.armR, armOf('reach'), 0.5 + 0.5 * Math.sin(w * 0.7)); P.pose.headY += 5 * Math.sin(w * 1.3); }
  if (t > TRED && t < T5) P.pose.tilt += 0.014 * Math.sin(t * 40) * red;
  if (t > T6 - 0.3 && t < T6 + 1.0) P.pose.tilt += 0.01 * Math.sin(t * 36);
  const look = t < TRED ? [GAUGE, 0] : t < T6 - 0.3 ? [lerp(KSX, camP[0], 0.55), lerp(KSZ, camP[1], 0.55)] : [KSX, KSZ];
  chum.show(CHX, z, 'idle', { face: look, over: { ...P, skin: mixHex('#ffffff', '#f0553f', red * 0.92) }, ...(walking ? { walk: (t - TIN) * 11, hop: 0.035, hopF: 11 } : {}) });
  if (t > TRED + 0.25) ANG = { x: CHX, y: TY + 3.1 * 0.93, z, k: red * (t < T6 + 1.0 ? 1 : 0.5) }; }

// ================= CÁC CẢNH SAU =================
const F = (o) => ({ eyes: 'dot', mouth: 'smile', ...o });
const P1 = (armL, armR, face, x = {}) => ({ pose: { armL: armOf(armL), armR: armOf(armR), ...x }, face });
const wob = (t, f, a) => a * Math.sin(t * f);
// tàu bên kia (mũi quay về -z) và tàu bên mình (mũi quay về +z): toạ độ z của mũi theo giây
const RTK1 = [[18.6, 60], [Wq(9) + 0.05, -5], [Wq(9, 6) + 0.3, -45], [22.4, -70.5], [36.2, -70.5]], RTK2 = [[Wq(21) - 0.7, 78], [Wq(21) + 0.1, 42], [Wq(21, 4) + 0.35, 12.5], [Wq(22) - 0.2, 12.5]];
const rtz = (t) => (t < 16.6 ? 12 - 9 * t : t >= RTK1[0][0] && t <= 36.2 ? pchip(RTK1.map((k) => k[0]), RTK1.map((k) => k[1]), t) : t >= RTK2[0][0] && t <= RTK2[3][0] ? pchip(RTK2.map((k) => k[0]), RTK2.map((k) => k[1]), t) : -400);
const otz = (t) => (t > Wq(10) - 0.8 && t < Wq(11) + 1.6 ? -8 + 20 * (t - Wq(10)) : t > Wq(27) - 0.5 && t < Wq(28) + 0.6 ? -6 + 30 * (t - Wq(27) - 0.05) : t > Wq(30) - 0.4 ? -44 + 24 * (t - Wq(30) - 0.4) : -400);
const TS1 = Wq(13) + 0.55, TS2 = Wq(30) - 0.28;       // mốc đổi ánh sáng: sang hè, sang chiều
function direct(t, camP) {
  RTZ = rtz(t); RTV = (rtz(t + 0.02) - rtz(t - 0.02)) / 0.04; if (Math.abs(RTV) > 400) RTV = 0; OTZ = otz(t); OTV = OTZ > -399 ? (otz(t + 0.02) - otz(t - 0.02)) / 0.04 : 0; if (Math.abs(OTV) > 400) OTV = 0;
  FLASH = 0.95 * bell((t - TS1) / 0.4) + 0.5 * bell((t - TS2) / 0.3);
  // --- câu 0-6 ---
  if (t < T7 - 0.35) { actKS(t, camP); actCH(t, camP); }
  // --- câu 7-9: thợ bên kia đặt ray khít, xong trước, tàu lướt êm ---
  if (t > T7 - 0.4 && t < Wq(10) - 0.1) { const done = t > Wq(8), tr = t > Wq(9) - 0.1, lk = tr ? [RX, RTZ + 3] : done ? camP : [RX + 1, -22];
    crew.forEach((c, i) => { const w = t * 10 + i * 2, P = done ? P1(i ? 'up' : 'wave', 'up', F({ eyes: 'happy', mouth: 'laugh' }), { tilt: wob(t + i, 9, 0.05) }) : P1('hip', i ? 'thumb' : 'hip', F({ eyes: 'happy', mouth: 'grin' }), { tilt: -0.03 }); if (done) P.pose.armR = lerpPts(armOf('up'), armOf('wave'), 0.5 + 0.5 * Math.sin(w));
      c.show(RX + 2.6 + i * 1.25, -16.9 - i * 0.7, 'idle', { face: lk, over: P, ...(done ? { hop: 0.06, hopF: 9 + i } : {}) }); }); }
  // --- câu 11-12: người đọc báo ở ga mình, rồi bỏ đi; khách chen nhau ở ga bên kia ---
  if (t > Wq(11) - 0.7 && t < Wq(12) + 1.5) { const T0 = Wq(12) + 0.1, TW = Wq(12) + 0.55, lowered = t > T0;
    if (!lowered) reader.show(4.4, -34, 'idle', { face: camP, over: P1('hold', 'hold', { eyes: 'lid', mouth: 'flat', brow: -3 }, { nod: 0.1 + 0.03 * Math.sin(t * 5), headX: 10 * Math.sin(t * 2.2) }) });
    else if (t < TW) reader.show(4.4, -34, 'idle', { face: camP, over: { ...P1('shrug', 'shrug', { eyes: 'lid', mouth: 'frown' }), prop: null } });
    else reader.show(4.4 + 0.25 * (t - TW), -34 - (t - TW) * 2.6, 'idle', { turn: 2.9, over: { ...P1('down', 'down', { eyes: 'lid', mouth: 'flat' }), prop: null }, walk: (t - TW) * 10, hop: 0.03, hopF: 10 }); }
  if (t > Wq(12) - 0.3 && t < Wq(13) + 0.6) crowd.forEach((c, i) => { const w = t * (8 + i) + i * 1.9, P = P1(i % 2 ? 'wave' : 'up', i % 3 ? 'up' : 'wave', F({ eyes: 'happy', mouth: i % 2 ? 'laugh' : 'grin' }), { tilt: wob(t + i, 7, 0.05) }); P.pose.armL = lerpPts(armOf('up'), armOf('wave'), 0.5 + 0.5 * Math.sin(w));
    c.show(RX + 4.5 + (i % 2) * 0.6, -59 + i * 2.0, 'idle', { turn: 0.25 * Math.sin(i * 2.1), over: P, hop: 0.08, hopF: 8 + i * 0.7 }); });
  // --- câu 13-19: mùa hè, khe hẹp dần; đồng xu, tờ giấy; ông chủ cười ---
  const TG = Wq(14), TC = Wq(15, 3) - 0.05, TC2 = Wq(16) - 0.4, TP = Wq(16, 2), TK = Wq(19, 4);
  if (t > TS1 && t < Wq(22) - 0.45) { GAPW = lerp(lerp(lerp(GAP, 0.05, smooth((t - TG) / 1.1)), 0.016, smooth((t - TC2 - 0.1) / 0.6)), 0, smooth((t - TK) / 0.9));
    if (t > TC && t < TC2 + 0.5) { const d = t - TC, fly = t - TC2; ST.coin = fly > 0 ? 0.04 + fly * 2.6 - fly * fly * 1.5 : 0.04 + 0.6 * Math.max(0, 1 - d / 0.22) + (d > 0.22 ? 0.05 * Math.exp(-9 * (d - 0.22)) * Math.abs(Math.cos(24 * (d - 0.22))) : 0); ST.coinX = fly > 0 ? fly * 1.6 : 0; ST.coinR = fly > 0 ? fly * 9 : 0; }
    if (t > TP) ST.paper = lerp(0.42, 0.05, smooth((t - TP) / 0.5)); }
  if (t > TS1 - 0.2 && t < Wq(18) - 0.3) { const up = t > Wq(17) - 0.2, P = anim(t, KS2); ks.show(-0.75, -1.35, 'idle', { face: up && t > Wq(17, 3) ? [0.95, -2.0] : [GAUGE, 0], over: P }); }
  if (t > Wq(17) - 0.3 && t < Wq(18) - 0.3) { const w = t * 13, P = P1('hip', 'jab2', { eyes: 'happy', mouth: 'laugh', brow: 0, mustache: '#3a3836' }, { bow: 0.12 + 0.06 * Math.sin(w), tilt: wob(t, 13, 0.04), headY: 6 * Math.sin(w) }); P.pose.armR = lerpPts(armOf('jab2'), armOf('low'), 0.3 + 0.3 * Math.sin(w * 0.5));
    chum.show(0.95, -2.0, 'idle', { face: t < Wq(17, 2) ? camP : [GAUGE, 0], over: P, hop: 0.05, hopF: 6.5 }); }
  // --- câu 18, 20, 21: ray bên kia nóng lên, oằn như rắn, tàu phanh gấp ---
  if (t > Wq(18) - 0.5 && t < Wq(22) - 0.4) { HEAT = t < Wq(19) ? 0.75 * smooth((t - Wq(18) + 0.3) / 1.4) : 1; BUCK = smooth((t - Wq(20, 6) + 0.1) / 1.1) * (1 + 0.03 * Math.sin(t * 30) * bell((t - Wq(20, 6) - 0.5) / 0.9)); }
  if (t > Wq(20) - 0.4 && t < Wq(22) - 0.3) { const hit = t > Wq(20, 6) + 0.2, st = t > Wq(21) - 0.2;
    crew.forEach((c, i) => { const w = t * 12 + i, P = hit ? P1('up', 'up', { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true }, { tilt: wob(t + i, 17, 0.03), bow: -0.06 }) : P1('hip', 'chin', { eyes: 'dot', mouth: 'o', browUp: 5 }); if (st) { P.pose.armL = lerpPts(armOf('up'), armOf('wave'), 0.5 + 0.5 * Math.sin(w)); P.pose.armR = lerpPts(armOf('wave'), armOf('up'), 0.5 + 0.5 * Math.sin(w)); P.face.mouth = 'shout'; }
      c.show(RX + 3.3 + i * 1.0, -4.6 - i * 1.6, 'idle', { face: st ? [RX, RTZ] : [RX, -12], over: P, ...(hit ? { hop: 0.05, hopF: 11 + i } : {}) }); });
    ST.brake = st ? clamp01(Math.abs(RTV) / 25) : 0; }
  // --- câu 22-25: vì sao? thép nóng thì dài ra; 12 m, +40 độ, +6 mm; bị chặn thì cong ---
  if (t > Wq(22) - 0.35 && t < Wq(23) - 0.05) ks.show(KSX, KSZ, 'idle', { face: camP, over: anim(t, KS3) });
  const T23 = Wq(23), T25 = Wq(25);
  if (t > T23 - 0.4 && t < Wq(26) - 0.1) { const blocked = t > T25 - 0.4; DEM = blocked ? { len: 1, bow: 0.34 * smooth((t - Wq(25, 6) - 0.1) / 0.9), hot: 1, blocked: true } : { len: 1 + 0.115 * smooth((t - Wq(23, 1) - 0.1) / 0.9), bow: 0, hot: smooth((t - T23 + 0.2) / 0.6), blocked: false };
    if (t < Wq(24) - 0.05 || t > T25 - 0.3) { const P = anim(t, KS4); if (t > Wq(25, 6) && t < Wq(26)) P.pose.tilt += wob(t, 30, 0.012); ks.show(5.5, 7.15, 'idle', { face: t > Wq(23, 4) && t < Wq(24) ? [4.4, 9.9] : blocked && t > Wq(25, 6) ? [4.4, 8.2] : camP, over: P }); }
    if (blocked) { ST.arrOut = pk(t, Wq(25, 6) - 0.1) * (1 - pk(t, Wq(26) - 0.35, 0.2)); ST.arrX = DEMO.position.x; ST.arrY = 1.32; ST.arrZ = DEMO.position.z - 0.12; ST.arrS = 0.8; } }
  if (t > Wq(24) - 0.2 && t < T25 - 0.1) { const out = 1 - pk(t, T25 - 0.4, 0.2); ST.b12 = pk(t, Wq(24, 2)) * out * (1 - pk(t, Wq(24, 6) - 0.1, 0.2)); ST.therm = pk(t, Wq(24, 6) - 0.35) * out; ST.merc = smooth((t - Wq(24, 7)) / 0.9); ST.b40 = pk(t, Wq(24, 8) + 0.1) * out; ST.b6 = pk(t, Wq(24, 13)) * out; GAPW = lerp(GAP, 0.045, smooth((t - Wq(24, 11)) / 0.8)); }
  // --- câu 26-29: khe là chỗ cho thép nở; bánh tàu lăn qua khe; ray hàn liền; kéo căng trước khi hàn ---
  if (t > Wq(26) - 0.2 && t < Wq(27) - 0.15) { ST.arrIn = pk(t, Wq(26) + 0.1) * (1 - pk(t, Wq(27) - 0.4, 0.2)); ST.arrS = 0.42; GAPW = 0.1 - 0.07 * (0.5 - 0.5 * Math.cos((t - Wq(26)) * 5.2)); }
  if (t > Wq(28) - 0.3 && t < Wq(30) - 0.3) { const TWd = Wq(28, 4) - 0.05; ST.bead = pk(t, TWd, 0.15); ST.weld = smooth((t - TWd) / 0.15) * (1 - smooth((t - TWd - 1.0) / 0.5)); GAPW = lerp(GAP, 0.03, smooth((t - TWd) / 0.6));
    if (t > Wq(29) - 0.3) { ST.tens = pk(t, Wq(29) - 0.2) * (1 - pk(t, Wq(29, 10) + 0.2, 0.2)); ST.tensK = smooth((t - Wq(29, 4)) / 1.1); ST.arrOut = pk(t, Wq(29, 4)) * (1 - pk(t, Wq(29, 10), 0.2)); ST.arrX = GAUGE; ST.arrY = RY + 0.78; ST.arrZ = -SEG; ST.arrS = 0.8;
      if (t < Wq(29, 10) + 0.3) { const P = P1('reach', 'hip', { eyes: 'lid', mouth: 'flat', brow: -4, glasses: true }, { bow: 0.25 + 0.04 * Math.sin(t * 8) }); ks.show(2.3, -13.0, 'idle', { face: [GAUGE, -SEG], over: P }); } } }
  // --- câu 30: kết ---
  if (t > TS2 - 0.1) { const Pk = anim(t, KS5), Pc = anim(t, CH5), near = OTZ > -30; ks.show(2.3, -0.2, 'idle', { face: t > Wq(30, 7) && t < Wq(30, 10) + 0.4 ? [GAUGE, 0.6] : camP, over: Pk }); chum.show(3.35, -1.0, 'idle', { face: t > Wq(30, 3) && t < Wq(30, 7) ? [2.3, -0.2] : camP, over: Pc }); }
}
const KS2 = track([{ t: 0, armL: 'brace', armR: 'chin', bow: 0.34, legs: 'kneebend', face: { eyes: 'dot', mouth: 'flat', glasses: true } }, { t: Wq(15, 3), face: { eyes: 'wide', mouth: 'o', browUp: 6 }, bow: 0.4 }, { t: Wq(16) - 0.3, face: { eyes: 'dot', mouth: 'smile', browUp: 0 }, bow: 0.34 }, { t: Wq(17) - 0.15, armL: 'hip', armR: 'hip', bow: 0, legs: 'stand', face: { eyes: 'lid', mouth: 'flat' }, d: 0.3 }, { t: Wq(17, 6), armL: 'hip', armR: 'specs', face: { eyes: 'lid', mouth: 'smirk' } }]);
const KS3 = track([{ t: 0, armL: 'hip', armR: 'chin', face: { eyes: 'dot', mouth: 'o', browUp: 6, glasses: true } }, { t: Wq(22) + 0.05, armL: 'hip', armR: 'specs', tilt: -0.04, face: { eyes: 'happy', mouth: 'smirk', browUp: 0 }, d: 0.22 }, { t: Wq(22, 2) + 0.25, armL: 'hip', armR: 'thumb', tilt: 0.03, face: { eyes: 'dot', mouth: 'grin' }, d: 0.2 }]);
const KS4 = track([{ t: 0, armL: 'hip', armR: 'point', face: { eyes: 'dot', mouth: 'smile', glasses: true } }, { t: Wq(23, 4), armL: 'hip', armR: 'reach', tilt: 0.04, face: { eyes: 'happy', mouth: 'grin' }, d: 0.25 }, { t: Wq(25) - 0.2, armL: 'shrug', armR: 'shrug', tilt: 0, face: { eyes: 'dot', mouth: 'flat' }, d: 0.25 }, { t: Wq(25, 6) - 0.05, armL: 'chin', armR: 'point', bow: 0.1, face: { eyes: 'wide', mouth: 'o', browUp: 8 }, d: 0.2 }, { t: Wq(25, 11), armL: 'up', armR: 'up', bow: -0.05, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true }, d: 0.18 }]);
const KS5 = track([{ t: 0, armL: 'low', armR: 'hip', face: { eyes: 'dot', mouth: 'smile', glasses: true } }, { t: Wq(30) + 0.1, armL: 'low', armR: 'specs', tilt: -0.03, face: { eyes: 'happy', mouth: 'smirk' } }, { t: Wq(30, 7) - 0.05, armL: 'low', armR: 'jab2', bow: 0.08, tilt: 0.03, face: { eyes: 'dot', mouth: 'grin' }, d: 0.22 }, { t: Wq(30, 10) + 0.5, armL: 'low', armR: 'wave', bow: 0, tilt: -0.04, face: { eyes: 'happy', mouth: 'laugh' }, d: 0.25 }]);
const CH5 = track([{ t: 0, armL: 'fold', armR: 'hip', face: { eyes: 'lid', mouth: 'flat', brow: -3, mustache: '#3a3836' } }, { t: Wq(30, 3), armL: 'fold', armR: 'chin', nod: 0.1, face: { eyes: 'dot', mouth: 'flat', brow: 0 }, d: 0.3 }, { t: Wq(30, 7) + 0.2, armL: 'fold', armR: 'thumb', nod: 0, tilt: -0.04, face: { eyes: 'happy', mouth: 'smile' }, d: 0.25 }, { t: Wq(30, 10) + 0.7, armL: 'fold', armR: 'wave', tilt: 0.03, face: { eyes: 'happy', mouth: 'grin' }, d: 0.25 }]);

// ---------- máy quay: [giây, vị trí, điểm nhìn, fov, khẩu độ, cự ly nét] ----------
const R = (x, y, z) => [RX + x, RYB + y, z];
const KEYS = [
  [0.0, [0.0, 0.62, 3.7], [1.3, 1.3, 0], 56, 0.009, 3.9],
  [Wq(0, 8), [0.35, 0.6, 2.5], [1.3, 1.25, 0], 54, 0.009, 2.8],
  [Wq(0, 12) + 0.05, [-0.2, 1.5, 6.6], [1.1, 0.5, -28], 52, 0.003, 14],
  [Wq(1) - 0.2, [-1.3, 2.3, 8.4], [0.4, 0.6, -40], 50, 0.002, 20],
  [Wq(1, 3), [-5.6, 7.2, 6.4], [-128, -1.5, -22], 22, 0, 100],
  [Wq(1, 9), [-6.4, 7.8, 5.4], [-128, -1.5, -31], 15, 0, 100],
  [Wq(2) - 0.2, [-8.8, 4.8, 3.6], [-52, -88, -14], 60, 0, 100],
  [Wq(2, 3), [-3.6, 2.6, -0.3], [5.0, 3.4, -9.5], 52, 0.003, 12],
  [Wq(2, 8) + 0.2, [-2.9, 2.7, -1.2], [5.0, 3.4, -9.5], 47, 0.003, 11],
  [Wq(3) + 0.15, [-0.4, 1.0, 3.7], [1.7, 2.0, 0.25], 46, 0.008, 4.1],
  [Wq(3, 7) + 0.3, [0.0, 1.15, 3.1], [1.72, 2.08, 0.25], 43, 0.008, 3.5],
  [T4 + 0.25, [-0.2, 0.56, 1.7], [0.3, 1.65, -1.4], 60, 0.01, 3.3],
  [TRED + 0.2, [-0.15, 1.5, 1.9], [0.1, 2.2, -1.3], 50, 0.007, 3.3],
  [T5 + 0.1, [0.0, 1.95, 1.25], [0.1, 2.2, -1.3], 52, 0.006, 2.6],
  [T6 - 0.35, [-0.05, 1.9, 1.6], [0.1, 2.15, -1.3], 50, 0.006, 2.9],
  [T6 + 0.45, [-3.3, 1.6, 4.4], [0.9, 1.75, -0.45], 55, 0.006, 6.4],
  [T7 - 0.75, [-3.9, 2.0, 5.2], [0.9, 1.6, -0.7], 52, 0.005, 7.4],
  // câu 7-9: bay qua vực, sát ray bên kia, thợ reo, tàu lướt
  [T7 - 0.25, [-42, 13, 3], [RX, -3, -12], 50, 0, 100],
  [T7 + 0.45, R(0.3, 0.62, -6.5), R(0.95, 0.7, -30), 54, 0.006, 8],
  [Wq(7, 5) + 0.2, R(0.45, 0.85, -11.5), R(1.5, 1.3, -22), 50, 0.006, 6],
  [Wq(8) + 0.1, R(0.2, 1.6, -12.4), R(3.2, 2.0, -17.4), 50, 0.008, 5.6],
  [Wq(9) - 0.3, R(0.9, 1.7, -12.9), R(3.2, 2.05, -17.4), 46, 0.008, 5.2],
  [Wq(9) + 0.2, R(3.5, 0.8, -25.5), R(0, 2.2, -6), 56, 0.006, 14],
  [Wq(9, 3), R(3.6, 0.85, -26.2), R(0, 2.1, -24), 56, 0.006, 5],
  [Wq(10) - 0.5, R(3.8, 1.0, -27), R(0, 2.0, -46), 54, 0.004, 16],
  // câu 10: bay về, bánh tàu mình lăn qua khe
  [Wq(10) - 0.08, [-55, 11, -10], [0, 0.5, 0], 50, 0, 100],
  [Wq(10) + 0.5, [1.85, 0.52, 1.5], [0.95, 0.78, -0.35], 56, 0.008, 1.9],
  [Wq(10, 7), [2.0, 0.6, 1.9], [0.9, 0.85, -0.5], 54, 0.008, 2.3],
  [Wq(11) - 0.5, [2.4, 1.3, 2.8], [0.6, 1.5, -3], 50, 0.005, 5],
  // câu 11-12: tờ báo ở ga mình; khách chen ở ga bên kia (ống tele)
  [Wq(11) + 0.05, [2.3, 2.3, -27.5], [4.4, 2.3, -34], 42, 0.006, 7],
  [Wq(11, 5), [3.0, 2.45, -31.0], [4.42, 2.2, -34], 32, 0.006, 3.4],
  [Wq(12) - 0.1, [3.05, 2.45, -31.2], [4.42, 2.2, -34], 30, 0.006, 3.2],
  [Wq(12, 2) + 0.1, [2.4, 2.6, -30], [4.8, 2.1, -36], 44, 0.004, 6],
  [Wq(12, 5), [1.0, 3.4, -31], R(4.6, 2.9, -55), 5.2, 0, 100],
  [Wq(13) - 0.25, [0.9, 3.5, -31.2], R(4.6, 2.9, -55), 4.6, 0, 100],
  // câu 13: ngước lên mặt trời -> mùa hè
  [Wq(13) + 0.3, [0.5, 3.6, -27], [-45, 53, -102], 40, 0, 100],
  [Wq(13) + 0.85, [1.4, 2.6, -12], [-28, 82, -62], 40, 0, 100],
  // câu 14-16: cận khe hở, đồng xu, tờ giấy
  [Wq(14) + 0.15, [1.95, 1.08, 1.35], [0.95, 0.68, 0], 40, 0.005, 1.9],
  [Wq(15) - 0.2, [1.6, 0.97, 0.8], [0.95, 0.68, 0], 34, 0.005, 1.2],
  [Wq(16) - 0.3, [1.4, 1.02, 0.92], [0.95, 0.7, 0], 32, 0.005, 1.1],
  [Wq(17) - 0.6, [1.3, 1.0, 0.9], [0.95, 0.72, 0], 30, 0.005, 1.05],
  // câu 17: ông chủ cười
  [Wq(17) + 0.05, [1.7, 1.5, 3.0], [0.15, 2.0, -1.6], 56, 0.006, 5],
  [Wq(18) - 0.6, [1.35, 1.65, 2.5], [0.2, 2.05, -1.6], 52, 0.006, 4.5],
  // câu 18: ray bên kia rên dưới nắng
  [Wq(18) - 0.15, [-50, 14, -4], [RX, -3, -12], 50, 0, 100],
  [Wq(18) + 0.6, R(0.5, 0.78, -5.5), R(0.95, 0.72, -18), 52, 0.008, 5],
  [Wq(19) - 0.6, R(0.62, 0.82, -8.5), R(0.95, 0.72, -20), 48, 0.008, 4],
  // câu 19: khe của anh khép kín
  [Wq(19) - 0.15, [-55, 12, -4], [0, 0.5, 0], 50, 0, 100],
  [Wq(19) + 0.5, [1.55, 0.98, 0.8], [0.95, 0.7, 0], 32, 0.005, 1.15],
  [Wq(20) - 0.5, [1.4, 1.0, 0.85], [0.95, 0.71, 0], 28, 0.005, 1.05],
  // câu 20-21: ray bên kia oằn như rắn; tàu phanh
  [Wq(20) - 0.05, [-60, 24, -2], R(0, 0, -14), 50, 0, 100],
  [Wq(20, 3), R(7, 14, 9), R(0, 0, -14), 50, 0, 100],
  [Wq(20, 10), R(5.5, 9, 7), R(0, 0, -13), 46, 0, 100],
  [Wq(21) - 0.4, R(3.2, 3.2, 6), R(0.6, 0.8, -10), 48, 0.004, 14],
  [Wq(21) + 0.15, R(3.7, 1.4, 4.8), R(0, 2.2, 18), 56, 0.006, 12],
  [Wq(22) - 0.55, R(3.2, 1.25, 4.2), R(0.2, 2.3, 12), 52, 0.006, 8],
  // câu 22-25: vì sao; bàn thí nghiệm; 12 m, +40 độ, +6 mm; bị chặn thì cong
  [Wq(22) - 0.15, [-55, 12, 3], [1, 1.5, 0], 50, 0, 100],
  [Wq(22) + 0.3, [-0.3, 1.6, 3.6], [1.72, 2.05, 0.25], 42, 0.008, 4],
  [Wq(23) - 0.25, [-0.1, 1.65, 3.3], [1.72, 2.08, 0.25], 40, 0.008, 3.6],
  [Wq(23) + 0.15, [0.3, 1.6, 8.2], [4.4, 1.35, 7.95], 50, 0.006, 4.1],
  [Wq(24) - 0.25, [0.7, 1.55, 8.3], [4.4, 1.3, 8.15], 46, 0.006, 3.7],
  [Wq(24) + 0.25, [-0.7, 1.8, 1.6], [1.9, 1.1, -6], 52, 0.004, 7],
  [Wq(24, 5) + 0.1, [-0.4, 1.7, 1.0], [2.0, 1.15, -6], 46, 0.004, 7],
  [Wq(24, 7), [0.6, 1.5, 1.2], [2.22, 1.4, -1.2], 46, 0.006, 2.9],
  [Wq(24, 10) + 0.1, [0.7, 1.55, 1.05], [2.22, 1.45, -1.2], 43, 0.006, 2.8],
  [Wq(24, 12), [0.3, 1.15, 1.25], [1.35, 0.92, -0.12], 44, 0.006, 1.8],
  [Wq(25) - 0.3, [0.4, 1.12, 1.15], [1.35, 0.92, -0.12], 40, 0.006, 1.7],
  [Wq(25) + 0.2, [0.3, 1.6, 8.15], [4.4, 1.35, 7.95], 50, 0.006, 4.1],
  [Wq(26) - 0.3, [0.7, 1.55, 8.15], [4.4, 1.35, 8.0], 46, 0.006, 3.7],
  // câu 26-29
  [Wq(26) + 0.2, [1.9, 1.15, 1.15], [0.95, 0.78, 0], 40, 0.005, 1.5],
  [Wq(27) - 0.3, [1.75, 1.1, 1.05], [0.95, 0.78, 0], 37, 0.005, 1.4],
  [Wq(27) + 0.1, [1.85, 0.52, 1.5], [0.95, 0.78, -0.35], 56, 0.008, 1.9],
  [Wq(28) - 0.4, [2.0, 0.62, 1.9], [0.9, 0.85, -0.5], 54, 0.008, 2.3],
  [Wq(28) + 0.1, [1.7, 1.0, 0.95], [0.95, 0.72, 0], 34, 0.005, 1.2],
  [Wq(29) - 0.3, [1.55, 1.05, 0.9], [0.95, 0.72, 0], 31, 0.005, 1.15],
  [Wq(29) + 0.25, [2.5, 1.25, -10.0], [0.95, 0.75, -12], 44, 0.006, 2.6],
  [Wq(29, 7), [2.3, 1.2, -10.3], [0.95, 0.75, -12], 40, 0.006, 2.4],
  [Wq(29, 10) + 0.25, [-1.6, 3.2, -5], [0.3, 0.5, -40], 48, 0.002, 30],
  [Wq(30) - 0.55, [-1.9, 3.6, -3.5], [0.3, 0.6, -40], 46, 0.002, 30],
  // câu 30: kết
  [Wq(30) - 0.05, [3.9, 1.5, 5.2], [2.8, 1.9, -0.6], 50, 0.007, 5.5],
  [Wq(30, 6), [4.0, 1.6, 5.6], [2.8, 1.9, -0.6], 46, 0.007, 6],
  [Wq(30, 10) + 0.6, [5.0, 3.2, 9.5], [2.0, 1.4, -6], 52, 0.004, 12],
  [DURATION, [5.6, 6.0, 13.5], [1.0, 0.8, -14], 52, 0.003, 20],
];
KEYS.forEach((k, i) => { if (i && k[0] <= KEYS[i - 1][0] + 0.04) throw new Error('moc may quay ' + i + ' khong tang: ' + KEYS[i - 1][0].toFixed(2) + ' -> ' + k[0].toFixed(2)); });
const CAMK = { ease: 'lin', shake: 0.0022, kf: KEYS.map((k) => [k[1], k[2]]), kt: KEYS.map((k) => k[0]), kfov: KEYS.map((k) => k[3]), kap: KEYS.map((k) => k[4]), kfd: KEYS.map((k) => k[5]), on(lt, t) { direct(t, [camera.position.x, camera.position.z]); } };
const SHOTS = [{ t: 0, set: 'ray', mood: 'canyon', ...CAMK }, { t: TS1, set: 'ray', mood: 'summer', ...CAMK }, { t: TS2, set: 'ray', mood: 'even', ...CAMK }];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));   // chờ ảnh chất liệu tải xong trước khung đầu tiên
