// ====== tập 7 "Dầu bão": một cú máy liền; biển lặng -> giông -> bão -> (đảo có hồ, nắng) -> bão ======
let FLASH = 0, ST = {}, CAMH = 0;
const bep = makeChar(S1, BEP, {}, 2.85), trg = makeChar(S1, TRG, {}, 2.95), thuy = THUY.map((f) => makeChar(S1, f, {}, 2.8)), cuop = CUOP.map((f, i) => makeChar(S2, f, {}, 2.9 + (i ? 0 : 0.15))), frank = makeChar(A, FRANK, {}, 3.0);
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const pk = (t, T0, d = 0.25) => clamp01((t - T0) / d), bell = (x) => Math.max(0, 1 - Math.abs(x));
// ---------- diễn hoạt theo mốc ----------
const ARM = { ...ARMSET, pour: [[112, 70, 40], [214, 96, 90]], grab: [[120, 30, 80], [250, 10, 190]], fistU: [[104, -60, 40], [70, -230, 70]], jab: [[130, 40, 90], [280, 30, 210]], wheelL: [[70, 90, 70], [60, 60, 170]], wheelR: [[70, 90, 70], [60, 150, 170]], cling: [[60, 60, 70], [-30, 20, 150]], swing: [[100, -90, 30], [150, -260, 60]], show: [[96, 60, 60], [130, -110, 130]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const NUM = ['bow', 'tilt', 'nod', 'headX', 'headY', 'lean'];
function track(keys) { let cur = { armL: 'down', armR: 'down', bow: 0, tilt: 0, nod: 0, headX: 0, headY: 0, lean: 0, legs: 'stand', face: {}, d: 0.24 }; return keys.map((k) => { cur = { ...cur, ...k, face: { ...(k.faceReset ? {} : cur.face), ...(k.face || {}) }, d: k.d || 0.24 }; return cur; }); }
function anim(t, T) { let i = 0; for (let j = 0; j < T.length; j++) if (t >= T[j].t) i = j; const b = T[i], a = T[Math.max(0, i - 1)], k = i ? clamp01((t - b.t) / b.d) : 1, e = easeBack(k) * 0.55 + smooth(k) * 0.45;
  const pose = { armL: lerpPts(armOf(a.armL), armOf(b.armL), e), armR: lerpPts(armOf(a.armR), armOf(b.armR), e), legs: b.legs }; NUM.forEach((n) => { pose[n] = lerp(a[n], b[n], e); });
  let face = k < 0.45 ? a.face : b.face; if (k > 0.3 && k < 0.6 && (a.face.eyes || 'bored') !== (b.face.eyes || 'bored')) face = { ...face, eyes: 'closed' };
  return { pose, face: { ...face }, k, i }; }
const wob = (t, f, a) => a * Math.sin(t * f);
const SCARED = { eyes: 'wide', brows: true, brow: 0, browUp: 10, mouth: 'o', sweat: true }, ANGRY = { eyes: 'wide', brows: true, brow: -18, mouth: 'shout' }, LAUGH = { eyes: 'happy', mouth: 'laugh' };
// ---------- thuyền cướp: vị trí theo giây ----------
const S2K = [[0, -42, 10], [Wq(1), -32, 9.2], [Wq(3), -25.5, 8.9], [Wq(10), -22, 8.6], [Wq(14), -23, 11.5], [Wq(18) - 0.3, -19, 9.6], [Wq(19) + 0.5, -17.5, 9.4], [Wq(27), -22, 9.6], [Wq(30), -26, 9.2], [DURATION, -27, 9.2]];
const s2p = (t) => [pchip(S2K.map((k) => k[0]), S2K.map((k) => k[1]), t), pchip(S2K.map((k) => k[0]), S2K.map((k) => k[2]), t)];
const Q = (T, lx, y, lz) => { const [x, z] = s2p(T); return [x + lx, y, z + lz]; };
// mốc đổi ánh sáng
const TA = Wq(10) + 0.25, TB = Wq(14) - 0.35, TC = Wq(22) - 0.3, TD = Wq(27) - 0.3;
// đạo cụ thêm: móc sắt + dây, bàn đặt bát canh trên đảo, luồng gió thổi
const HOOKG = group(A); { const IR = paint('#aab3bd', { metalness: 0.7, roughness: 0.35 }); const sh0 = cyl(HOOKG, 0.035, 0.035, 0.7, IR, 0, 0, 0, 8); sh0.rotation.z = Math.PI / 2; [0, 2.09, 4.19].forEach((a) => { const pr = torus(HOOKG, 0.2, 0.03, IR, 0.36, Math.cos(a) * 0.16, Math.sin(a) * 0.16); pr.rotation.x = a; pr.scale.set(1, 1, 0.5); }); }
const ROPE = cyl(A, 0.03, 0.03, 1, paint('#c9a66b', { roughness: 1 }), 0, 0, 0, 6);
const setRope = (a, b2) => { const d = b2.clone().sub(a), L = d.length(); ROPE.position.copy(a).addScaledVector(d, 0.5); ROPE.scale.set(1, L, 1); ROPE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const TBL = [ISX - 7.2, ISZ - 4.2]; { const g = group(ISLE, -7.2, ISY, -4.2); box(g, 1.7, 0.1, 1.2, WOOD.a, 0, 0.95, 0); [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]].forEach(([x, z]) => cyl(g, 0.05, 0.06, 0.95, WOOD.dark, x, 0.47, z, 7)); const cl = plane(g, 1.0, 0.8, paint('#d8262c', { roughness: 0.9, side: THREE.DoubleSide }), 0, 1.005, 0); cl.rotation.x = -Math.PI / 2; ISLE.add(BOWL); BOWL.position.set(-7.2, ISY + 1.01, -4.2); }
[S1, S2].forEach((S) => S.children.forEach((m) => { if (m.userData.noInk && m.position.z > 0) m.visible = false; }));
S2.userData.bowsprit.visible = false;   // thanh gỗ mũi thuyền cướp cắt ngang mặt tên đầu sỏ ở cảnh cận
const OILM = new THREE.MeshBasicMaterial({ color: '#f2c230', fog: false }), OILSEG = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 7), OILM); m.visible = false; A.add(m); return m; });   // dòng dầu chảy từ miệng thùng xuống biển
const WIND = Array.from({ length: 10 }, () => spr(A, '#ffffff', 0));
const RAILP = new THREE.Vector3(-6.4, S1.userData.DY + 0.9, 2.45);   // chỗ móc sắt bám vào lan can thuyền mình (toạ độ trong S1)

// ---------- nhân vật: mốc diễn ----------
const BT = track([
  { t: 0, armL: 'hip', armR: 'pour' },
  { t: Wq(3, 2), armL: 'hip', armR: 'pour', tilt: -0.07, headX: -10, d: 0.15 },
  { t: Wq(5), armL: 'hip', armR: 'pour', tilt: 0, headX: 0, nod: 0.12 },
  { t: Wq(6) - 0.1, armL: 'hip', armR: 'jab', nod: 0, tilt: 0.03, d: 0.25 },
  { t: Wq(7) + 0.1, armL: 'hip', armR: 'jab', bow: 0.06 },
  { t: Wq(8), armL: 'hip', armR: 'pour', bow: 0, tilt: 0 },
  { t: Wq(9) - 0.1, armL: 'hip', armR: 'show', tilt: -0.04, d: 0.22 },
  { t: Wq(10) - 0.2, armL: 'hip', armR: 'pour', tilt: 0 },
  { t: Wq(20) + 0.1, armL: 'hip', armR: 'show', tilt: -0.03 },
  { t: Wq(22) - 0.5, armL: 'hip', armR: 'pour', tilt: 0 },
  { t: Wq(31) + 1.4, armL: 'hip', armR: 'show', tilt: -0.05, face: { mouth: 'smirk' }, d: 0.3 },
]);
const TT = track([
  { t: 0, armL: 'wheelL', armR: 'wheelR', face: {} },
  { t: Wq(3) - 0.5, armL: 'up', armR: 'up', face: ANGRY, d: 0.2 },
  { t: Wq(3, 2) - 0.05, armL: 'hip', armR: 'grab', bow: 0.2, face: ANGRY, d: 0.14 },
  { t: Wq(4), armL: 'fistU', armR: 'grab', bow: 0.26, tilt: -0.05, face: ANGRY },
  { t: Wq(5) - 0.1, armL: 'down', armR: 'down', bow: 0, tilt: 0, face: { eyes: 'wide', brows: true, brow: 0, browUp: 8, mouth: 'dash' }, d: 0.3 },
  { t: Wq(8) - 0.1, armL: 'up', armR: 'up', bow: -0.08, face: SCARED, d: 0.16 },
  { t: Wq(9), armL: 'chin', armR: 'hip', bow: 0, face: { eyes: 'wide', brows: true, brow: -6, mouth: 'frown' } },
  { t: Wq(10, 4), armL: 'up', armR: 'up', bow: -0.1, face: SCARED, d: 0.14 },
  { t: Wq(11) - 0.1, armL: 'wheelL', armR: 'wheelR', bow: 0.12, face: { eyes: 'closed', brows: true, brow: -8, mouth: 'frown', sweat: true }, d: 0.3 },
  { t: Wq(14), armL: 'wheelL', armR: 'wheelR', bow: 0.16, face: SCARED },
  { t: Wq(31) + 1.3, armL: 'up', armR: 'up', bow: -0.06, face: { eyes: 'wide', brows: true, browUp: 10, mouth: 'laugh' }, d: 0.25 },
]);

function direct(t, camP) {
  // --- biển, trời, thuyền ---
  const gale = t >= TB && !(t >= TC && t < TD), pond = t >= TC && t < TD, sq = smooth((t - TA) / 3.5);
  AMP = pond ? 0.3 : gale ? 2.5 : lerp(0.5, 1.5, sq); STORMK = pond ? 0 : gale ? 1 : 0.55 * sq;
  ST.clouds = pond || gale ? 0 : 1; ST.cloudIn = smooth((t - Wq(7)) / (TB - Wq(7))); ST.wake = gale ? 0.5 : 1;
  FLASH = Math.max(0.6 * bell((t - Wq(31) - 0.75) / 0.3), 0.95 * bell((t - TC) / 0.3), 0.95 * bell((t - TD) / 0.3), 0.5 * bell((t - TB) / 0.25), gale ? 0.7 * Math.max(bell((t - Wq(15) - 0.4) / 0.12), bell((t - Wq(19, 10)) / 0.12), bell((t - Wq(30) - 0.2) / 0.1), bell((t - Wq(7, 2)) / 0.1)) : t > Wq(7) && t < TB ? 0.35 * Math.max(bell((t - Wq(7, 2)) / 0.1), bell((t - Wq(9) + 0.3) / 0.1), bell((t - Wq(12, 2)) / 0.1)) : 0);
  OIL = pond ? null : { x: -1, z: 1, r: lerp(5, 17, smooth(t / (TB + 2))), k: 0.6 + 0.4 * smooth(t / 6) };
  // con sóng lớn: hiện ở câu 19, tới gần chậm, nâng thuyền mình (câu 29), cuộn và đổ xuống thuyền cướp (câu 30-31)
  if (!pond && t > Wq(19) - 0.2) { const T29 = Wq(29) + 0.2, T30 = Wq(30), T31 = Wq(31);
    const gx = t < Wq(20) ? lerp(96, 70, smooth((t - Wq(19)) / (Wq(20) - Wq(19)))) : t < TC ? lerp(70, 60, (t - Wq(20)) / (TC - Wq(20))) : t < T29 ? lerp(60, 44, (t - TD) / (T29 - TD)) : t < T30 ? lerp(44, -7, smooth((t - T29) / (T30 - T29))) : t < T31 + 0.2 ? lerp(-7, -18.5, (t - T30) / (T31 + 0.2 - T30)) : lerp(-18.5, -30, smooth((t - T31 - 0.2) / 1.0));
    const hgt = 22 * smooth((t - Wq(19)) / 1.7) * (1 - 0.92 * smooth((t - T31 - 0.5) / 1.3)), curl = smooth((t - T30) / 1.3); if (hgt > 0.2) GW = { x: gx, h: hgt, w: 15, curl: curl * 0.95, foam: 0.3 + 0.7 * Math.max(curl, 0.35 * smooth((t - TD) / 1)) }; }
  const [x2, z2] = s2p(t), crash = smooth((t - Wq(31) - 0.25) / 0.9);
  floatShip(S1, 0, 0, 0, t); floatShip(S2, x2, z2, 0.1 - 0.05 * Math.sin(t * 0.3), t, { dy: -4.5 * crash, roll: 0.55 * crash + (crash > 0 ? 0.08 * Math.sin(t * 9) : 0), pitch: -0.25 * crash });
  S1.userData.wheel.rotation.x = t < Wq(11) ? 0.2 * Math.sin(t * 0.8) : (t - Wq(11)) * (t < Wq(12) ? 5 : 0.6) + 0.5 * Math.sin(t * 2.3);
  const deckK = (t < Wq(1) - 0.2 ? 1 : 0) + bell((t - (Wq(3) + Wq(10)) / 2) / ((Wq(10) - Wq(3)) / 2 + 0.2)) * 0; CAMH = (S1.position.y - 0.4) * camShip(t) + (S2.position.y - 0.4) * camShip2(t);
  // --- móc sắt + dây ---
  { const T0 = Wq(10, 2), T1 = Wq(10, 5), on = t > T0 && t < TB + 1.2; HOOKG.visible = ROPE.visible = on; if (on) { const a = new THREE.Vector3(8.6, S2.userData.DY + 1.1, 2.0); S2.localToWorld(a); const b = RAILP.clone(); S1.localToWorld(b); const k = clamp01((t - T0) / (T1 - T0)), p = a.clone().lerp(b, k); p.y += 3.2 * Math.sin(k * Math.PI); HOOKG.position.copy(p); HOOKG.lookAt(b.x + (b.x - a.x), p.y - (k < 1 ? Math.cos(k * Math.PI) * 3 : 2), b.z + (b.z - a.z)); HOOKG.rotateY(-Math.PI / 2); if (k < 1) HOOKG.rotateX(t * 22); setRope(a, p); } }
  ST.pour = 0;
  // --- thuyền mình: anh bếp, thuyền trưởng, thuỷ thủ ---
  if (!pond) { const P = anim(t, BT), pour = t < Wq(6) - 0.2 || (t > Wq(8) && t < Wq(9) - 0.2) || (t > Wq(10) - 0.2 && t < Wq(20)) || (t > TD && t < Wq(31) + 1.3) ? 1 : 0; ST.pour = pour; if (pour) P.pose.armR = lerpPts(armOf('pour'), armOf('out'), 0.5 + 0.5 * Math.sin(t * 2.2));
    onShip(S1, bep, 0.6, 2.0, { look: t > Wq(6) - 0.1 && t < Wq(8) ? [70, 0] : t > Wq(9) - 0.2 && t < Wq(10) - 0.3 ? 'cam' : t > Wq(31) + 1.3 ? 'cam' : [4, 9], over: { ...P, prop: kit({ jar: 'R', pour }) } });
    const PT = anim(t, TT), grab = t > Wq(3) - 0.5 && t < Wq(11) - 0.4, kIn = smooth((t - Wq(3) + 0.5) / 0.55), kOut = smooth((t - Wq(11) + 0.4) / 0.5), U = S1.userData;
    if (t > Wq(4) - 0.1 && t < Wq(5) - 0.2) { PT.pose.tilt += wob(t, 26, 0.03); PT.pose.armL = lerpPts(armOf('fistU'), armOf('wave'), 0.5 + 0.5 * Math.sin(t * 20)); } if (t > Wq(8) - 0.1 && t < Wq(9)) PT.pose.tilt += wob(t, 30, 0.025);
    if (t > Wq(11) || t < Wq(3) - 0.5) { PT.pose.armL = lerpPts(armOf('wheelL'), armOf('wheelR'), 0.5 + 0.5 * Math.sin(t * (t > Wq(11) && t < Wq(12) ? 9 : 2))); PT.pose.armR = lerpPts(armOf('wheelR'), armOf('wheelL'), 0.5 + 0.5 * Math.sin(t * (t > Wq(11) && t < Wq(12) ? 9 : 2))); }
    const atWheel = !grab || kOut > 0, wx = U.castleX - 0.12, tx = grab ? lerp(lerp(wx, -0.95, kIn), wx, kOut) : wx, ty = grab ? lerp(lerp(U.castleY, U.DY, smooth((kIn - 0.3) / 0.5)), U.castleY, smooth((kOut - 0.3) / 0.5)) : U.castleY, moving = grab && (kIn < 1 || (kOut > 0 && kOut < 1));
    onShip(S1, trg, tx, grab ? lerp(lerp(0, 1.75, kIn), 0, kOut) : 0, { y: ty, look: grab && kOut === 0 ? (t > Wq(8) - 0.2 && t < Wq(9) ? [70, 0] : [0.9, 2.6]) : [-40, 0], ...(grab && kOut === 0 && kIn >= 1 ? {} : !grab || kOut >= 1 ? { turn: 1.5708, hturn: t > Wq(12) && t < TB ? 1.5708 + 0.8 * Math.sin(t * 2) : 1.5708 } : {}), over: PT, ...(moving ? { walk: t * 13, hop: 0.04, hopF: 13 } : {}) });
    thuy.forEach((c, i) => { const cl = gale && t > Wq(15) - 0.6; onShip(S1, c, cl ? 1.45 + i * 0.5 : 3.4 + i * 1.5, cl ? -0.55 + i * 1.1 : -1.1 + i * 1.4, { look: cl ? 'cam' : t < Wq(3) ? [-30, 9] : gale ? [60, 0] : [-30, 9], over: cl ? { pose: { armL: armOf('cling'), armR: armOf('cling'), bow: 0.18, tilt: wob(t + i, 9, 0.05) }, face: { eyes: i ? 'closed' : 'wide', brows: true, browUp: 10, mouth: i ? 'frown' : 'o', sweat: true } } : { pose: { armL: armOf(t > Wq(1) && t < Wq(3) ? 'point' : 'hip'), armR: armOf('hip') }, face: t > Wq(1) - 0.2 ? { eyes: 'wide', brows: true, browUp: 8, mouth: 'o', sweat: t > Wq(10) } : {} } }); }); }
  // --- thuyền cướp ---
  if (!pond) { const jump = t > Wq(18) - 0.3 && t < Wq(19) + 0.6, fear = t > Wq(30) - 0.2, lk = [0, 2];
    cuop.forEach((c, i) => { const w = t * (9 + i) + i * 2.1, laugh = !fear && !jump; let P = { pose: { armL: armOf('hip'), armR: armOf(i === 0 ? 'swing' : 'up'), tilt: wob(t + i, 6 + i, 0.05), bow: laugh ? 0.08 + 0.06 * Math.sin(w) : 0 }, face: laugh ? { eyes: 'happy', mouth: 'laugh' } : {} };
      if (i === 0 && !fear) P.pose.armR = lerpPts(armOf('swing'), armOf('wave'), 0.5 + 0.5 * Math.sin(t * 13)); if (i === 0 && t > Wq(13) && t < Wq(14) - 0.2) { P.pose.armL = armOf('low'); P.face = { mouth: 'grin' }; }
      if (jump) P = { pose: { armL: armOf('brace' in ARM ? 'brace' : 'hold'), armR: armOf('up'), bow: 0.32, tilt: 0, legs: 'kneebend' }, face: { mouth: 'grin' } };
      if (fear) P = { pose: { armL: armOf('up'), armR: armOf('up'), bow: -0.1, tilt: wob(t + i, 22, 0.04) }, face: { eyes: 'wide', brows: true, browUp: 10, mouth: t > Wq(31) ? 'shout' : 'o', sweat: true, patch: i === 0 ? 1 : undefined } };
      onShip(S2, c, i === 0 ? 6.3 : 4.9 - (i - 1) * 1.5, i === 0 ? 0.5 : (i === 1 ? -1.0 : 1.2), { look: fear ? [GW ? GW.x : 0, 6] : lk, over: P, ...(laugh || fear ? { hop: fear ? 0.07 : 0.05, hopF: 8 + i } : {}) }); }); }
  // --- đảo: bát canh + Franklin ---
  if (pond) { ST.blow = smooth((t - Wq(22, 2)) / 0.5) * (0.75 + 0.25 * Math.sin(t * 7)); ST.calm = smooth((t - Wq(25, 9)) / 2.6);
    WIND.forEach((s, i) => { const u = (t * 1.6 + i / WIND.length) % 1; s.position.set(TBL[0] + 1.3 - u * 2.6, ISY + 1.5 + 0.15 * Math.sin(u * 8 + i), TBL[1] + (hash(i, 3) - 0.5) * 0.7); s.scale.set(0.5, 0.09, 1); s.material.opacity = 0.75 * ST.blow * Math.sin(u * Math.PI) * (t < Wq(25) ? 1 : 0); });
    const FT = t > Wq(25) - 0.6; if (FT) { const sp = t > Wq(25, 6) - 0.2, P = { pose: { armL: armOf('back'), armR: lerpPts(armOf('show'), armOf('pour'), smooth((t - Wq(25, 6) + 0.2) / 0.4)), bow: sp ? 0.14 : 0, tilt: 0 }, face: t > Wq(26, 3) ? { eyes: 'wide', brows: true, browUp: 8, mouth: 'o', glasses: true } : {} };
      frank.show(ISX + 4.5, ISZ - 2.7, 'idle', { face: sp ? [ISX + 1.2, ISZ + 0.8] : camP, over: P }); } }
  else WIND.forEach((s) => { s.material.opacity = 0; });
}
// máy quay bám theo nhịp dập dềnh của thuyền mình ở các cảnh trên boong (0..1)
const DECK = [[0, Wq(1) - 0.1], [Wq(3) - 0.3, Wq(12) - 0.3], [Wq(15) - 0.2, Wq(17) - 0.2], [Wq(20) - 0.2, TC - 0.3], [Wq(31) + 1.2, DURATION + 1]];
const DECK2 = [[Wq(2) + 0.2, Wq(3) - 0.25], [Wq(12) + 0.15, Wq(14) - 0.45], [Wq(18) + 0.15, Wq(19) - 0.25]], camShip2 = (t) => DECK2.reduce((m, [a, b2]) => Math.max(m, Math.min(smooth((t - a) / 0.3), 1 - smooth((t - b2) / 0.3))), 0);
const camShip = (t) => DECK.reduce((m, [a, b2]) => Math.max(m, Math.min(smooth((t - a) / 0.4), 1 - smooth((t - b2) / 0.4))), 0);

// ---------- máy quay: [giây, vị trí, điểm nhìn, fov, khẩu độ, cự ly nét] ----------
const I = (x, y, z) => [ISX + x, ISY + y, ISZ + z];
const KEYS = [
  [0, [2.3, 1.3, 6.6], [1.5, 1.0, 3.2], 50, 0.006, 3.4],
  [Wq(0, 3), [3.3, 3.4, 8.6], [0.7, 3.2, 2.0], 44, 0.008, 7],
  [Wq(1) - 0.25, [4.4, 3.9, 8.2], [0.6, 3.3, 2.0], 42, 0.008, 7],
  [Wq(1) + 0.35, [7, 5.2, 7.5], Q(Wq(1) + 0.35, 4, 5, 0), 40, 0, 100],
  [Wq(2) - 0.2, [5, 5.6, 9], Q(Wq(2), 4, 5, 0), 30, 0, 100],
  [Wq(2) + 0.45, Q(Wq(2) + 0.45, 12.5, 4.6, 5.2), Q(Wq(2) + 0.45, 6.0, 4.3, 0.3), 42, 0.006, 8],
  [Wq(3) - 0.35, Q(Wq(3) - 0.35, 11.6, 4.4, 4.6), Q(Wq(3) - 0.35, 6.0, 4.3, 0.3), 36, 0.006, 7],
  [Wq(3) + 0.2, [3.0, 3.7, 8.0], [-0.1, 3.3, 1.9], 44, 0.008, 6.8],
  [Wq(4) + 0.1, [0.5, 3.6, 5.6], [-0.95, 3.6, 1.8], 38, 0.008, 4.1],
  [Wq(5) - 0.3, [0.2, 3.65, 5.2], [-0.95, 3.6, 1.8], 35, 0.008, 3.7],
  [Wq(5) + 0.2, [2.5, 3.95, 6.90], [0.6, 4.02, 2.0], 37, 0.008, 4.1],
  [Wq(6) - 0.3, [2.3, 3.95, 6.50], [0.6, 4.02, 2.0], 35, 0.008, 3.7],
  [Wq(6) + 0.35, [-5.5, 4.6, 9.5], [60, 11, -2], 50, 0.003, 30],
  [Wq(7) + 0.1, [1.0, 6.5, 10.5], [90, 18, -3], 42, 0, 100],
  [Wq(8) - 0.25, [7.0, 7.5, 11], [100, 20, -4], 36, 0, 100],
  [Wq(8) + 0.2, [-2.7, 3.7, 5.2], [-0.95, 3.6, 1.8], 38, 0.008, 3.8],
  [Wq(9) - 0.3, [-2.4, 3.7, 5.0], [-0.95, 3.6, 1.8], 36, 0.008, 3.6],
  [Wq(9) + 0.15, [2.6, 4.05, 7.30], [0.75, 4.12, 2.0], 38, 0.008, 4.4],
  [Wq(10) - 0.3, [2.4, 4.05, 6.90], [0.75, 4.12, 2.0], 36, 0.008, 4.0],
  [Wq(10) + 0.2, [-2.4, 3.4, 7.4], [-6.6, 2.4, 2.4], 46, 0.006, 6],
  [Wq(10, 6), [-3.4, 3.0, 6.2], [-6.5, 2.2, 2.4], 40, 0.006, 5],
  [Wq(11) + 0.3, [-3.9, 5.6, 5.0], [-6.1, 4.7, 0], 42, 0.008, 5.5],
  [Wq(12) - 0.3, [-4.3, 5.5, 4.6], [-6.1, 4.7, 0], 38, 0.008, 5.1],
  [Wq(12) + 0.35, Q(Wq(12) + 0.35, 12.0, 4.6, 5.4), Q(Wq(12) + 0.35, 5.4, 4.3, 0.2), 44, 0.006, 8.5],
  [Wq(13) + 0.2, Q(Wq(13) + 0.2, 12.6, 3.9, 1.8), Q(Wq(13) + 0.2, 6.0, 3.5, 0.3), 36, 0.008, 6.3],
  [Wq(14) - 0.5, Q(Wq(14) - 0.5, 11.8, 3.9, 1.5), Q(Wq(14) - 0.5, 6.0, 3.5, 0.3), 32, 0.008, 5.5],
  [Wq(14) + 0.3, [-12, 9, 36], [-4, 6, 2], 54, 0, 100],
  [Wq(15) - 0.4, [-4, 7.5, 30], [-2, 6, 2], 48, 0, 100],
  [Wq(15) + 0.25, [5.6, 3.5, 6.2], [1.8, 3.3, 0.0], 44, 0.008, 6.6],
  [Wq(16) - 0.3, [5.0, 3.5, 5.6], [1.8, 3.3, 0.0], 40, 0.008, 6],
  [Wq(16) + 0.25, [2.6, 3.95, 6.90], [0.65, 3.97, 2.0], 37, 0.008, 4.1],
  [Wq(17) - 0.35, [2.3, 3.95, 6.50], [0.65, 3.97, 2.0], 35, 0.008, 3.7],
  [Wq(17) + 0.35, [6, 27, 17], [-1, 0, 2], 50, 0, 100],
  [Wq(18) - 0.4, [3, 24, 15], [-3, 0, 2], 46, 0, 100],
  [Wq(18) + 0.3, Q(Wq(18) + 0.3, 13.5, 4.0, 2.4), Q(Wq(18) + 0.3, 5.4, 3.3, 0.2), 40, 0.006, 8.5],
  [Wq(19) - 0.35, Q(Wq(19) - 0.35, 12.4, 3.9, 2.0), Q(Wq(19) - 0.35, 5.4, 3.3, 0.2), 36, 0.006, 7.3],
  [Wq(19) + 0.35, [-27, 10, 31], [56, 15, -6], 54, 0, 100],
  [Wq(20) - 0.4, [-23, 11, 29], [56, 17, -6], 48, 0, 100],
  [Wq(20) + 0.3, [5.6, 3.3, 6.0], [1.2, 3.0, 1.6], 42, 0.008, 6],
  [Wq(21) - 0.2, [3.4, 3.5, 6.0], [0.9, 3.3, 2.0], 34, 0.008, 4.7],
  [Wq(21, 3), [3.0, 3.45, 5.5], [0.95, 3.25, 2.0], 29, 0.008, 4.1],
  [TC - 0.32, [2.9, 3.45, 5.3], [0.95, 3.25, 2.0], 27, 0.008, 3.9],
  // --- đảo: bát canh, hồ của Franklin ---
  [TC + 0.3, I(-5.4, 2.3, -2.4), I(-7.2, 1.25, -4.2), 40, 0.008, 2.8],
  [Wq(23) - 0.2, I(-5.9, 2.25, -2.9), I(-7.2, 1.25, -4.2), 34, 0.008, 2.3],
  [Wq(23) + 0.3, I(-6.9, 2.5, -3.6), I(-7.2, 1.3, -4.2), 36, 0.006, 1.4],
  [Wq(24) - 0.2, I(-7.0, 2.3, -3.5), I(-7.2, 1.3, -4.2), 32, 0.006, 1.25],
  [Wq(24) + 0.3, I(-6.4, 1.62, -3.5), I(-7.2, 1.32, -4.2), 30, 0.006, 1.1],
  [Wq(25) - 0.3, I(-6.5, 1.6, -3.6), I(-7.2, 1.32, -4.2), 27, 0.006, 1.0],
  [Wq(25) + 0.35, I(2.6, 2.7, -13.5), I(3.4, 1.5, 0), 44, 0.004, 13],
  [Wq(25, 8), I(3.2, 2.5, -10.5), I(3.4, 1.5, 0), 40, 0.004, 10],
  [Wq(26) + 0.2, I(6.5, 8.5, -9.5), I(1.2, 0, 0.6), 42, 0.002, 13],
  [TD - 0.32, I(5.5, 10, -8), I(1.2, 0, 0.8), 38, 0.002, 13],
  // --- về bão: sóng không nhỏ đi, chỉ không vỡ; nâng thuyền; cuộn và đổ xuống thuyền cướp ---
  [TD + 0.3, [-16, 6, 16], [40, 15, 0], 52, 0, 100],
  [Wq(28) - 0.3, [-12, 7, 15], [40, 17, 0], 46, 0, 100],
  [Wq(28) + 0.3, [14, 19, 24], [42, 20, -4], 44, 0, 100],
  [Wq(29) - 0.3, [16, 20, 22], [40, 20, -6], 40, 0, 100],
  [Wq(29) + 0.3, [4, 9, 34], [0, 9, 0], 52, 0, 100],
  [Wq(29, 6), [3, 16, 32], [0, 17, 0], 50, 0, 100],
  [Wq(30) - 0.2, [2, 9, 30], [-3, 6, 0], 50, 0, 100],
  [Wq(30) + 0.4, Q(Wq(30) + 0.4, -10, 9, 15), Q(Wq(30) + 0.4, 12, 15, -2), 58, 0, 100],
  [Wq(31) + 0.1, Q(Wq(31) + 0.1, -12, 11, 18), Q(Wq(31) + 0.1, 5, 10, -2), 56, 0, 100],
  [Wq(31) + 1.0, Q(Wq(31) + 1.0, -13, 14, 22), Q(Wq(31) + 1.0, 2, 3, 0), 52, 0, 100],
  [Wq(31) + 1.6, [3.0, 4.05, 7.50], [0.65, 3.97, 2.0], 40, 0.008, 4.6],
  [DURATION, [2.4, 4.00, 6.50], [0.65, 3.97, 2.0], 35, 0.008, 3.6],
];
KEYS.forEach((k, i) => { if (i && k[0] <= KEYS[i - 1][0] + 0.04) throw new Error('moc may quay ' + i + ' khong tang: ' + KEYS[i - 1][0].toFixed(2) + ' -> ' + k[0].toFixed(2)); });
const CAMK = { ease: 'lin', shake: 0.0022, kf: KEYS.map((k) => [k[1], k[2]]), kt: KEYS.map((k) => k[0]), kfov: KEYS.map((k) => k[3]), kap: KEYS.map((k) => k[4]), kfd: KEYS.map((k) => k[5]), on(lt, t) { direct(t, [camera.position.x, camera.position.z]); } };
const SHOTS = [{ t: 0, set: 'bien', mood: 'calm', ...CAMK }, { t: TA, set: 'bien', mood: 'squall', ...CAMK }, { t: TB, set: 'bien', mood: 'gale', shake: 0.006, ...CAMK, shake: 0.006 }, { t: TC, set: 'bien', mood: 'pond', ...CAMK }, { t: TD, set: 'bien', mood: 'gale', ...CAMK, shake: 0.006 }];
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 4000));
