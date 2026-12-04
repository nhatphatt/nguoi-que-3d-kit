// ====== đoạn thử tập 6 "Tuyến tàu lạch cạch": MỘT cú máy liền 17 giây, nhân vật diễn theo mốc thời gian ======
let FLASH = 0, ANG = null, SAWK = 0;
const ks = makeChar(A, KS, {}, 2.9), chum = makeChar(A, CHUM, {}, 3.1);
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
// ---------- diễn hoạt theo mốc: mỗi mốc là một tư thế; giữa hai mốc chuyển mượt có đà (vọt nhẹ quá rồi về) ----------
const ARM = { ...ARMSET, sawA: [[96, 150, 60], [150, 318, 120]], sawB: [[130, 140, 80], [262, 300, 150]], fistU: [[104, -60, 40], [70, -230, 70]], jab: [[130, 40, 90], [280, 30, 210]], jab2: [[110, 70, 60], [210, 90, 120]], brace: [[80, 150, 70], [70, 300, 130]], specs: [[96, 60, 60], [40, -150, 118]], fold: [[92, 130, 60], [-60, 96, 110]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const NUM = ['bow', 'tilt', 'nod', 'headX', 'headY', 'lean'];
function track(keys) { let cur = { armL: 'down', armR: 'down', bow: 0, tilt: 0, nod: 0, headX: 0, headY: 0, lean: 0, face: {}, d: 0.24 }; return keys.map((k) => { cur = { ...cur, ...k, face: { ...cur.face, ...(k.face || {}) }, d: k.d || 0.24 }; return cur; }); }
function anim(t, T) { let i = 0; for (let j = 0; j < T.length; j++) if (t >= T[j].t) i = j; const b = T[i], a = T[Math.max(0, i - 1)], k = i ? clamp01((t - b.t) / b.d) : 1, e = easeBack(k) * 0.55 + smooth(k) * 0.45;
  const pose = { armL: lerpPts(armOf(a.armL), armOf(b.armL), e), armR: lerpPts(armOf(a.armR), armOf(b.armR), e) }; NUM.forEach((n) => { pose[n] = lerp(a[n], b[n], e); }); if (b.legs) pose.legs = b.legs;
  let face = k < 0.45 ? a.face : b.face; if (k > 0.3 && k < 0.6 && a.face.eyes !== b.face.eyes) face = { ...face, eyes: 'closed' };
  return { pose, face: { ...face }, k, i }; }
const osc = (P, n, a, b, w) => { P.pose[n] = lerpPts(armOf(a), armOf(b), 0.5 + 0.5 * Math.sin(w)); };
const mixHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString();

// ---------- kỹ sư trẻ ----------
const KSX = 1.72, KSZ = 0.25, T4 = Wt(4), T5 = Wt(5), T6 = Wt(6);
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
  if (t > T5 && t < T6 - 0.3) { P.pose.tilt += 0.012 * Math.sin(t * 31); }
  if (t > T6 + 0.3 && t < T6 + 1.1) P.pose.headX = 16 * Math.sin((t - T6 - 0.3) * 13);                                      // lắc đầu "không"
  const look = t < Wt(0, 9) ? [GAUGE, 0] : t < Wt(1) ? [0.5, -30] : t < T4 - 0.3 ? camP : t < T6 - 0.25 ? [0.1, -1.3] : t < T6 + 1.1 ? camP : [GAUGE, 0];
  ks.show(KSX, KSZ, 'idle', { face: look, over: P }); }
// ---------- ông chủ ----------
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
  if (t > TRED && t < T5) P.pose.tilt += 0.014 * Math.sin(t * 40) * red;                                                     // run lên vì tức
  if (t > T6 - 0.3 && t < T6 + 1.0) P.pose.tilt += 0.01 * Math.sin(t * 36);
  const look = t < TRED ? [GAUGE, 0] : t < T6 - 0.3 ? [lerp(KSX, camP[0], 0.55), lerp(KSZ, camP[1], 0.55)] : [KSX, KSZ];
  chum.show(CHX, z, 'idle', { face: look, over: { ...P, skin: mixHex('#ffffff', '#f0553f', red * 0.92) }, ...(walking ? { walk: (t - TIN) * 11, hop: 0.035, hopF: 11 } : {}) });
  if (t > TRED + 0.25) ANG = { x: CHX, y: TY + 3.1 * 0.93, z, k: red * (t < T6 + 1.0 ? 1 : 0.5) }; }

// ---------- máy quay: [giây, vị trí, điểm nhìn, fov, khẩu độ, cự ly nét, kiểu vào đoạn] ----------
const KEYS = [
  [0.0, [0.0, 0.62, 3.7], [1.3, 1.3, 0], 56, 0.009, 3.9],
  [Wt(0, 8), [0.35, 0.6, 2.5], [1.3, 1.25, 0], 54, 0.009, 2.8],
  [Wt(0, 12) + 0.05, [-0.2, 1.5, 6.6], [1.1, 0.5, -28], 52, 0.003, 14, 'io'],
  [Wt(1) - 0.2, [-1.3, 2.3, 8.4], [0.4, 0.6, -40], 50, 0.002, 20],
  [Wt(1, 3), [-5.6, 7.2, 6.4], [-128, -1.5, -22], 22, 0, 100],
  [Wt(1, 9), [-6.4, 7.8, 5.4], [-128, -1.5, -31], 15, 0, 100],
  [Wt(2) - 0.2, [-8.8, 4.8, 3.6], [-52, -88, -14], 60, 0, 100, 'io'],
  [Wt(2, 3), [-3.6, 2.6, -0.3], [5.0, 3.4, -9.5], 52, 0.003, 12, 'io'],
  [Wt(2, 8) + 0.2, [-2.9, 2.7, -1.2], [5.0, 3.4, -9.5], 47, 0.003, 11],
  [Wt(3) + 0.15, [-0.4, 1.0, 3.7], [1.7, 2.0, 0.25], 46, 0.008, 4.1, 'io'],
  [Wt(3, 7) + 0.3, [0.0, 1.15, 3.1], [1.72, 2.08, 0.25], 43, 0.008, 3.5],
  [T4 + 0.25, [-0.2, 0.56, 1.7], [0.3, 1.65, -1.4], 60, 0.01, 3.3, 'io'],
  [TRED + 0.2, [-0.15, 1.5, 1.9], [0.1, 2.2, -1.3], 50, 0.007, 3.3],
  [T5 + 0.1, [0.0, 1.95, 1.25], [0.1, 2.2, -1.3], 52, 0.006, 2.6],
  [T6 - 0.35, [-0.05, 1.9, 1.6], [0.1, 2.15, -1.3], 50, 0.006, 2.9],
  [T6 + 0.45, [-3.3, 1.6, 4.4], [0.9, 1.75, -0.45], 55, 0.006, 6.4],
  [T6 + 1.6, [-3.9, 2.0, 5.2], [0.9, 1.6, -0.7], 52, 0.005, 7.4],
  [DURATION, [-4.3, 2.6, 6.8], [0.9, 1.2, -3], 50, 0.004, 9.0],
];
const SHOTS = [{ t: 0, set: 'ray', mood: 'canyon', ease: 'lin', shake: 0.0022, kf: KEYS.map((k) => [k[1], k[2]]), kt: KEYS.map((k) => k[0]), ke: KEYS.slice(1).map((k) => k[6]), kfov: KEYS.map((k) => k[3]), kap: KEYS.map((k) => k[4]), kfd: KEYS.map((k) => k[5]),
  on(lt, t) { const cp = [camera.position.x, camera.position.z]; actKS(t, cp); actCH(t, cp); } }];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3500));   // chờ ảnh chất liệu tải xong trước khung đầu tiên
