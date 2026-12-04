// ====== tập 8 "Ngủ gật cầm bi": cắt cảnh ngắn (mỗi cảnh <= ~3 giây), xưởng đêm -> lơ mơ -> phòng nghiên cứu -> xưởng ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06, Wq = Wt;
const bell = (x) => Math.max(0, 1 - Math.abs(x)), wob = (t, f, a) => a * Math.sin(t * f);
const ARM = { ...ARMSET, hang: [[150, 70, 60], [236, 300, 150]], hang2: [[156, 84, 60], [250, 318, 150]], rest: [[110, 110, 60], [150, 250, 120]], show: [[96, 60, 60], [130, -110, 130]], write: [[120, 60, 80], [70, 150, 190]], scratch: [[150, -60, 40], [90, -250, 70]] };
const armOf = (n) => (Array.isArray(n) ? n : ARM[n] || ARM.down);
const SL = { eyes: 'closed', brows: false, mouth: 'dash', mouthY: 22 }, BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SCARED = { ...WIDE, sweat: true }, HAPPY = { eyes: 'happy', mouth: 'laugh' };
const HO = 3.5, HP2 = 3.3, HT = 3.4;
const ongS = makeChar(X, ONG, {}, HO, SEATH), ong = makeChar(X, ONG, {}, HO), phu = makeChar(X, PHU, {}, HP2), phuS = makeChar(X, PHU, {}, HP2, SEATH), kh = makeChar(L, KH, {}, HO), thu = THU.map((f) => makeChar(L, f, {}, HT, RSEAT));
const SITZ = CHZ + 0.56, sitDrop = (c) => SEATH / c.Hc * 1400;
// vị trí bàn tay (toạ độ thế giới) của nhân vật vừa vẽ có kit({ rec: 1 })
const handW = (c, sd) => { const HP = globalThis.HANDP; if (!HP || !HP[sd]) return null; c.m.updateWorldMatrix(true, false); return c.m.localToWorld(new THREE.Vector3((HP[sd][0] - 750) / 1400 * c.Hc, (840 - HP[sd][1]) / 1400 * c.Hc, 0.04)); };
function fall(y0, fy, tau, e = 0.42) { let y = y0, vy = 0, n = 0, tl = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; if (vy < -0.5) { vy = -vy * e; n++; tl = k * dt; } else vy = 0; } } return [y, n, tl]; }
// đạo cụ thêm
const QM = spr(X, '#ffffff', 0, false, emo('❓')), BELL = spr(X, '#ffffff', 0, false, emo('🔔')), HALO = Array.from({ length: 3 }, () => spr(X, '#ffcf8a', 0, true)); QM.renderOrder = BELL.renderOrder = 6; HALO.forEach((h) => { h.renderOrder = -1; });
const SPOON = group(X, 0, -5, 0); { const m = metal('#d5dae3', { roughness: 0.2 }); const h = cyl(SPOON, 0.012, 0.016, 0.3, m, 0, 0.12, 0, 8); const b = sph(SPOON, 0.06, m, 0, -0.07, 0); b.scale.set(0.8, 1.1, 0.35); SPOON.visible = false; }
const LIDEA = spr(L, '#ffffff', 0, false, emo('💡')), LIDG = spr(L, '#ffe080', 0, true), LZ = Array.from({ length: 4 }, () => spr(L, '#dfe8ff', 0, false, ZTEX)), LHALO = Array.from({ length: 4 }, () => spr(L, '#cfe0ff', 0, true)); LIDEA.renderOrder = 6;
const PAPER = Array.from({ length: 5 }, (_, i) => { const p = mesh(X, new THREE.IcosahedronGeometry(0.09, 0), paint('#f4ead0', { roughness: 1, flatShading: true }), -3.0 + i * 0.42 - (i % 2) * 0.2, 0.08, -2.6 + (i % 3) * 0.35); p.visible = false; return p; });

// mốc thời gian chính
const T10 = Wq(10), DROP1 = Wq(9) - 0.42, TM = Wq(14) - 0.2, T18 = Wq(18) - 0.15, T19 = Wq(19) - 0.15, T20 = Wq(20) - 0.15, DROP2 = Wq(20) + 0.2, T20B = DROP2 + 0.75, TLAB = Wq(21) - 0.2, TEND = Wq(28) - 0.2, T29 = Wq(29) - 0.15, DROP3 = Wq(30) + 0.35, TBOT = Wq(25) + 0.2;
const talk = (t, a, b) => (t > a && t < b ? (Math.sin(t * 15) > 0 ? 'o' : 'dash') : null);
const headY = (c, sit) => (sit ? SEATH + 1.37 * c.Hc / 3.5 : 2.49 * c.Hc / 3.5);

function sitOng(t, o = {}) { const br = 0.018 * Math.sin(t * (o.slow ? 1.3 : 2.1));
  ongS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf(o.armL || 'hang'), armR: armOf(o.armR || 'hang'), sitLegs: sitDrop(ongS), bow: br + (o.bow || 0), tilt: o.tilt || 0, headY: o.headY || 0, nod: o.nod || 0 }, face: o.face || SL, prop: kit({ rec: 1 }) } });
  ST.balls = { c: ongS, drop: o.drop }; ST.head = [CHX, headY(ongS, true), SITZ]; }

function direct(t) {
  ST = {}; FLASH = 0; QM.material.opacity = BELL.material.opacity = 0; SPOON.visible = false; HALO.forEach((h) => { h.material.opacity = 0; }); LHALO.forEach((h) => { h.material.opacity = 0; }); LIDEA.material.opacity = LIDG.material.opacity = 0; LZ.forEach((s) => { s.material.opacity = 0; }); PAPER.forEach((p) => { p.visible = false; });
  const halo = (i, x, y, z, k = 1) => { const h = HALO[i]; h.position.set(x, y, z - 0.2); h.scale.setScalar(2.7); h.material.opacity = 0.2 * k; };
  if (t < TLAB) {
    // ================= XƯỞNG: ông chủ ngủ gật cầm bi =================
    if (t < T10) {                                   // ngồi ngủ -> "cả hai" -> ngả đầu -> tay lỏng -> bi rơi -> choang
      const both = t > Wq(4) - 0.25 && t < Wq(5) - 0.15, back = smooth((t - Wq(5)) / 0.8), loose = smooth((t - Wq(7)) / 0.9), hit = t > Wq(9);
      const face = hit ? WIDE : both ? { eyes: ['bored', 'closed'], brows: false, mouth: talk(t, Wq(4), Wq(4) + 0.5) || 'smirk' } : SL;
      const d = t > DROP1 ? { R: t - DROP1, L: Math.max(0, t - DROP1 - 0.05) } : undefined;
      sitOng(t, { face, tilt: 0.07 * back * (hit ? 0 : 1), headY: -14 * back * (hit ? 0 : 1), nod: -0.12 * back * (hit ? 0 : 1), slow: t > Wq(6), armL: lerpPts(ARM.hang, ARM.hang2, loose), armR: lerpPts(ARM.hang, ARM.hang2, loose), drop: d, bow: hit ? -0.1 * bell((t - Wq(9) - 0.12) / 0.2) : 0 });
      ST.zzz = t < Wq(4) - 0.4 ? 1 : (t > Wq(6) && !hit ? smooth((t - Wq(6)) / 0.8) : 0); ST.lampK = 1 - 0.25 * smooth((t - Wq(6)) / 1.5) + (hit ? 0.25 : 0);
      ST.clang = (t - Wq(9) + 0.02) / 0.6; if (hit) FLASH = 0.5 * bell((t - Wq(9) - 0.05) / 0.12);
      halo(0, CHX, ST.head[1], SITZ);
    } else if (t < TM) {                             // bật dậy, chộp bút, viết lia lịa
      const k = smooth((t - T10) / 0.45), x = lerp(CHX, 1.3, k), z = lerp(SITZ, 1.15, k), wr = t > T10 + 0.55, pr = t > Wq(13) - 0.1;
      const P = pr ? { armL: armOf('show'), armR: armOf('hip'), tilt: wob(t, 2, 0.02) } : wr ? { armL: armOf('hold'), armR: lerpPts(armOf('write'), armOf('hold'), 0.5 + 0.5 * Math.sin(t * 26)), bow: 0.14, nod: 0.1 } : { armL: armOf('up'), armR: armOf('up') };
      ong.show(x, z, 'idle', { face: pr ? null : [2.0, 0.3], over: { pose: P, face: pr ? { eyes: 'bored', brows: false, mouth: 'smirk' } : wr ? { eyes: 'wide', brows: true, brow: -8, mouth: 'dash' } : WIDE, prop: wr ? kit({ note: 'L', pen: pr ? null : 'R', noteK: clamp01((t - T10 - 0.5) / 3) }) : null }, ...(k < 1 ? { hop: 0.5 * Math.sin(k * Math.PI), hopF: 0.001 } : {}) });
      ST.balls = { c: ongS, drop: { L: 9, R: 9 } }; ongS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf('hang'), armR: armOf('hang') }, prop: kit({ rec: 1 }) } }); ongS.on = false;
      ST.idea = clamp01((t - T10 - 0.1) / 0.3) * (1 - smooth((t - Wq(12)) / 0.4)); ST.ideaAt = [x, headY(ong, false) - 0.45, z]; halo(0, x, headY(ong, false), z);
    } else if (t < T18) {                            // quãng lơ mơ: ý tưởng trôi quanh đầu, nối nhau, rồi trôi tuột mất
      sitOng(t, { slow: true, tilt: 0.06, headY: -10, face: t > Wq(15) - 0.1 && t < Wq(16) - 0.1 ? { eyes: ['closed', 'bored'], brows: false, mouth: 'dash', mouthY: 22 } : SL });
      const out = smooth((t - Wq(17)) / 1.4); ST.dream = smooth((t - TM) / 1.3) * (1 - out); ST.link = smooth((t - Wq(16) - 0.2) / 1.8) * (1 - out); ST.lampK = 0.45; ST.zzz = out; ST.head[1] -= 1.1 * out * 0;
      halo(0, CHX, ST.head[1], SITZ, 0.7);
    } else if (t < T19) {                            // sáng dậy, quên sạch
      sitOng(t, { face: { eyes: 'bored', brows: true, brow: 8, mouth: 'frown' }, armR: 'scratch', tilt: wob(t, 5, 0.03), drop: { L: 9, R: 9 } });
      QM.position.set(CHX + 0.85, ST.head[1] + 0.75 + 0.05 * Math.sin(t * 5), SITZ + 0.2); QM.scale.setScalar(0.62 * easeBack(clamp01((t - T18 - 0.15) / 0.3))); QM.material.opacity = clamp01((t - T18 - 0.15) / 0.15);
    } else if (t < T20) {                            // viên bi = chuông báo thức
      sitOng(t, { slow: true });
      const hw = handW(ongS, 'L'); if (hw) { const k = clamp01((t - Wq(19, 3)) / 0.3); BELL.position.set(hw.x, hw.y + 0.42 + 0.02 * Math.sin(t * 20), hw.z + 0.1); BELL.scale.setScalar(0.3 * easeBack(k)); BELL.material.opacity = k; BELL.material.rotation = 0.35 * Math.sin(t * 22) * k; }
      ST.lampK = 0.8;
    } else {                                         // bi rơi đúng giữa lúc lơ mơ -> tỉnh dậy cầm theo ý tưởng
      const d = t > DROP2 ? { R: t - DROP2, L: Math.max(0, t - DROP2 - 0.05) } : undefined, hit = t > DROP2 + 0.5, wake = t > T20B;
      sitOng(t, { slow: !hit, face: hit ? WIDE : SL, drop: d, armL: wake ? 'up' : 'hang', armR: wake ? 'up' : 'hang', bow: hit ? -0.1 * bell((t - DROP2 - 0.6) / 0.2) : 0 });
      const col = smooth((t - DROP2 - 0.45) / 0.35); ST.dream = (1 - col) * smooth((t - T20) / 0.5); ST.link = ST.dream; ST.lampK = wake ? 1.15 : 0.5; ST.clang = (t - DROP2 - 0.48) / 0.6; if (hit) FLASH = 0.5 * bell((t - DROP2 - 0.55) / 0.12);
      ST.idea = clamp01((t - DROP2 - 0.6) / 0.3); ST.ideaAt = [CHX, ST.head[1] - 0.1, SITZ]; halo(0, CHX, ST.head[1], SITZ);
    }
    // cậu phụ việc: bước vào, hỏi, giật mình, chê
    if (t > Wq(2) - 0.7 && t < TM) { const k = smooth((t - Wq(2) + 0.7) / 0.9), x = lerp(-6.4, -2.7, k), jump = t > Wq(9) && t < T10 + 0.6, dead = t > Wq(12) - 0.3;
      const mo = talk(t, Wq(3), Wq(4) - 0.35) || talk(t, Wq(12), Wq(13) - 0.75);
      phu.show(x, 2.2, 'idle', { face: dead && t > Wq(12) + 0.9 ? null : [t > T10 ? 1.3 : CHX, 1.0], over: { pose: { armL: armOf(jump ? 'up' : dead ? 'hip' : t > Wq(3) && t < Wq(4) ? 'point' : 'chin'), armR: armOf(jump ? 'up' : 'hip'), tilt: dead ? 0.04 : 0 }, face: jump ? SCARED : dead ? { ...BRD, mouth: mo || 'dash' } : { eyes: 'wide', brows: true, brow: -6, mouth: mo || 'frown' } }, ...(k < 1 ? { walk: t * 12, hop: 0.03, hopF: 12 } : jump && t < Wq(9) + 0.5 ? { hop: 0.35 * Math.sin((t - Wq(9)) / 0.5 * Math.PI), hopF: 0.001 } : {}) });
      halo(1, x, headY(phu, false), 2.2, 0.6); }
  } else if (t < TEND) {
    // ================= PHÒNG NGHIÊN CỨU =================
    const rest = t > Wq(23) - 0.2, bot = t > TBOT, tb = t - TBOT;
    ST.eeg = rest ? [0, t > Wq(25) - 0.8 && !(tb > 0.5) ? 1 : (tb > 0.5 ? 0 : (t > Wq(23, 3) ? 1 : 0)), t > Wq(23, 4) ? 2 : 0] : [0, 0, 0];
    const secs = rest ? Math.max(0, 1200 - (t - Wq(23)) * 110) : 1200; ST.timer = t > Wq(27) - 0.2 ? '00:15' : `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`; ST.timerSub = t > Wq(27) - 0.2 ? 'CHỈ CẦN LƠ MƠ' : rest ? 'NGHỈ' : 'GIẢI BÀI TOÁN';
    ST.hi = smooth((t - Wq(22, 8)) / 0.5);
    ST.bar = t > Wq(24) + 0.9 ? [(t - Wq(24) - 1.0) / 0.7, (t - Wq(25) - 0.95) / 0.8, (t - Wq(26) - 1.05) / 0.7].map(clamp01) : null;
    thu.forEach((c, i) => { const sleepy = rest && i > 0 && t > Wq(23, 3) + (i === 2 ? 0 : 0.6), woke = i === 1 && bot && tb > 0.42, deep = i === 2 && sleepy;
      const face = !rest ? { eyes: 'bored', brows: true, brow: -8, mouth: 'frown', sweat: i === 2 } : woke ? WIDE : deep ? { eyes: 'closed', brows: false, mouth: 'o' } : sleepy ? SL : i === 0 ? { eyes: 'wide', brows: true, brow: -4, mouth: 'dash' } : BRD;
      const has2D = rest && !(i === 1 && bot);
      c.show(RECX[i], RECZ + 0.15, 'idle', { over: { pose: { armL: armOf(!rest ? 'chin' : woke ? 'up' : 'down'), armR: armOf(woke ? 'up' : rest ? 'hold' : 'down'), tilt: deep ? 0.12 : i === 0 && rest ? wob(t, 6, 0.03) : 0, headY: deep ? 8 : 0, bow: woke ? -0.08 * bell((tb - 0.55) / 0.2) : 0 }, face, prop: kit({ bottle: has2D ? 'R' : null, rec: i === 1 ? 1 : 0 }) } });
      const hy = RSEAT + 1.37 * HT / 3.5; LHALO[i].position.set(RECX[i], hy, RECZ - 0.1); LHALO[i].scale.setScalar(2.6); LHALO[i].material.opacity = 0.14;
      if (deep) LZ.forEach((s, j) => { const u = (t * 0.45 + j / 4) % 1; s.position.set(RECX[2] + 0.7 + u * 0.7, hy + 0.5 + u * 1.4, RECZ + 0.4); s.scale.setScalar(0.22 + u * 0.4); s.material.opacity = 0.9 * Math.sin(u * Math.PI); });
      if (i === 1 && woke) { const k = clamp01((tb - 0.5) / 0.3); LIDEA.position.set(RECX[1], hy + 1.25 + 0.05 * Math.sin(t * 5), RECZ + 0.4); LIDEA.scale.setScalar(0.9 * easeBack(k)); LIDEA.material.opacity = k; LIDG.position.copy(LIDEA.position); LIDG.scale.setScalar(2.4 * k); LIDG.material.opacity = 0.45 * k; } });
    if (bot) { if (!direct.bp || direct.bt !== TBOT) { const h = handW(thu[1], 'R'); direct.bp = h ? [h.x, h.y, h.z + 0.1] : [RECX[1] + 0.5, 1.5, RECZ + 0.3]; direct.bt = TBOT; } ST.bot = [null, { tau: tb, p: direct.bp }, null]; } else direct.bp = null;
    // nhà khoa học: bước vào -> chỉ bảng bài toán -> đứng cạnh biểu đồ -> chỉ màn hình
    if (t < Wq(22) - 0.15) { const k = smooth((t - TLAB) / 1.6), x = lerp(8.2, 4.1, k); kh.show(x, 2.6, 'idle', { face: t > Wq(21, 6) ? null : [0, 1], over: { pose: { armL: armOf('down'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: talk(t, Wq(21, 6), Wq(22) - 0.5) || 'smirk' } }, ...(k < 1 ? { walk: t * 12, hop: 0.03, hopF: 12 } : {}) }); }
    else if (t < Wq(22, 7)) kh.show(4.9, -2.9, 'idle', { face: [6.7, -5], over: { pose: { armL: armOf('point'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: 'smirk' } } });
    else if (t < Wq(27) - 0.2) { const sh = t > Wq(26) + 1.0; kh.show(2.6, 3.0, 'idle', { face: sh ? null : [5.0, 1.6], over: { pose: { armL: armOf(sh ? 'up' : 'down'), armR: armOf(sh ? 'up' : 'point') }, face: { eyes: 'wide', glasses: true, brows: true, browUp: 6, mouth: sh ? 'frown' : 'smile' } } }); }
    else kh.show(0.4, -2.9, 'idle', { face: [2.2, -5], over: { pose: { armL: armOf('point'), armR: armOf('hold') }, face: { ...BRD, glasses: true, mouth: talk(t, Wq(27), Wq(28) - 0.8) || 'smirk' } } });
  } else {
    // ================= XƯỞNG: cậu phụ việc thử với cái thìa =================
    if (t < T29) { PAPER.forEach((p) => { p.visible = true; });
      phu.show(-3.3, -2.3, 'idle', { face: [-3.6, -4.2], over: { pose: { armL: armOf('scratch'), armR: armOf('hip'), tilt: wob(t, 7, 0.04), bow: 0.1 }, face: { eyes: 'wide', brows: true, brow: -12, mouth: 'frown', sweat: true } } });
      ong.show(1.9, 1.5, 'idle', { face: [-3.3, -2.3], over: { pose: { armL: armOf('back'), armR: armOf('point') }, face: { eyes: 'bored', brows: false, mouth: talk(t, Wq(28, 3), T29) || 'smirk' } } }); halo(1, -3.3, headY(phu, false), -2.3, 0.5);
    } else { const d = t - DROP3, hit = d > 0.5, sl = t > Wq(29) + 0.9 && !hit, hw0 = handW(phuS, 'R');
      phuS.show(CHX, SITZ, 'idle', { over: { pose: { armL: armOf(hit ? 'up' : 'rest'), armR: armOf(hit ? 'up' : 'hang'), sitLegs: sitDrop(phuS), tilt: sl ? 0.06 : 0, headY: sl ? -8 : 0, bow: hit ? -0.1 * bell((d - 0.6) / 0.2) : 0.016 * Math.sin(t * 1.6) }, face: hit ? (d > 1.0 ? HAPPY : WIDE) : sl ? SL : BRD, prop: kit({ rec: 1, spoon: d > 0 ? null : 'R' }) } });
      ST.head = [CHX, headY(phuS, true), SITZ]; ST.zzz = sl ? smooth((t - Wq(29) - 0.9) / 0.5) : 0; ST.lampK = hit ? 1.15 : 0.9;
      if (d > 0) { if (!direct.sp || direct.st !== DROP3) { direct.sp = hw0 ? [hw0.x, hw0.y, hw0.z] : [CHX + PLX, 1.2, PLZ]; direct.st = DROP3; } const pl = PLATES[1].position, [y, n, tl] = fall(direct.sp[1], pl.y + 0.06, d, 0.3), kx = smooth(d / 0.3); SPOON.visible = true; SPOON.position.set(lerp(direct.sp[0], pl.x, kx), y, lerp(direct.sp[2], pl.z, kx)); SPOON.rotation.z = n ? 1.5708 : d * 9; SPOON.rotation.y = d * 3 * (n > 1 ? 0 : 1); } else direct.sp = null;
      ST.clang = (d - 0.48) / 0.6; if (hit) FLASH = 0.5 * bell((d - 0.55) / 0.12);
      ST.idea = clamp01((d - 0.6) / 0.3); ST.ideaAt = [CHX, ST.head[1] - 0.35, SITZ]; halo(0, CHX, ST.head[1], SITZ);
      ong.show(2.9, 0.1, 'idle', { face: [CHX, SITZ], over: { pose: { armL: armOf(d > 1.0 ? 'up' : 'back'), armR: armOf(d > 1.0 ? 'up' : 'back') }, face: d > 1.0 ? HAPPY : { eyes: 'bored', brows: false, mouth: 'smirk' } } }); halo(1, 2.9, headY(ong, false), 0.1, 0.5); }
  }
}

// ---------- bảng cảnh quay ----------
const SH = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// nhoè hậu cảnh (px ở khung rộng 1080, đo từ kênh mẫu): cận/trung 13, toàn thân 8, rộng 0
const cut = (t, mood, set, p0, l0, p1, l1, f0, f1, ap = 0.006, o = {}) => { const fd = dist(p0, l0), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 13 : fd < 9.5 && f0 <= 46 ? 8 : 0); if (dof) ap = 0; SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0, l0], [p1 || p0, l1 || l0]], kap: [ap, ap], kfd: [fd, dist(p1 || p0, l1 || l0)], shake: 0.002, on(lt, tt) { direct(tt); }, ...o }); };
const HX = CHX, HY = SEATH + 1.37;
cut(0, 'xuong', 'xuong', [0.5, 3.5, 11.8], [0.2, 2.2, 0.5], [0.4, 3.0, 9.0], [0.2, 2.0, 0.6], 44, 42, 0.003);
cut(Wq(1) - 0.1, 'xuong', 'xuong', [-1.7, 1.0, 5.4], [-0.8, 0.72, 1.46], [-1.5, 0.95, 5.0], [-0.8, 0.7, 1.46], 27, 26, 0.01);
cut(Wq(1, 5), 'xuong', 'xuong', [0.2, 5.6, 4.6], [0.2, 0.3, 1.3], [0.2, 5.0, 4.2], [0.2, 0.3, 1.3], 46, 44, 0.004);
cut(Wq(2) - 0.15, 'xuong', 'xuong', [-1.2, 2.6, 6.6], [-2.7, 2.2, 2.2], [-1.4, 2.6, 6.0], [-2.7, 2.3, 2.2], 36, 34, 0.008);
cut(Wq(3) - 0.15, 'xuong', 'xuong', [-5.2, 2.9, 6.0], [-0.9, 2.0, 1.3], [-4.9, 2.9, 5.6], [-0.8, 2.0, 1.3], 42, 40, 0.006);
cut(Wq(4) - 0.2, 'xuong', 'xuong', [1.1, 2.3, 7.0], [HX, HY - 0.55, 1.46], [1.0, 2.3, 6.6], [HX, HY - 0.5, 1.46], 38, 36, 0.008);
cut(Wq(5) - 0.15, 'xuong', 'xuong', [2.2, 2.5, 6.4], [HX, 1.8, 1.4], [1.9, 2.4, 5.9], [HX, 1.85, 1.4], 36, 34, 0.008, { fg: ['jar', 1] });
cut(Wq(6) - 0.15, 'xuong', 'xuong', [-1.8, 2.6, 7.4], [HX, HY - 0.6, 1.46], [-1.6, 2.5, 6.8], [HX, HY - 0.55, 1.46], 38, 36, 0.008);
cut(Wq(7) - 0.15, 'xuong', 'xuong', [0.5, 2.2, 8.2], [HX, 1.35, 1.46], [0.45, 2.1, 7.6], [HX, 1.3, 1.46], 40, 38, 0.008);
cut(Wq(8) - 0.12, 'xuong', 'xuong', [1.7, 0.9, 5.2], [1.15, 0.8, 1.4], [1.6, 0.5, 5.0], [1.17, 0.4, 1.3], 30, 30, 0.01);
cut(Wq(9) - 0.04, 'xuong', 'xuong', [-1.4, 0.5, 4.4], [-0.78, 0.3, 1.3], [-1.5, 0.55, 4.8], [-0.78, 0.35, 1.3], 30, 33, 0.008, { shake: 0.012 });
cut(Wq(9) + 0.45, 'xuong', 'xuong', [0.3, 2.6, 7.4], [-0.6, 2.0, 1.4], [0.3, 2.6, 7.6], [-0.6, 2.0, 1.4], 46, 46, 0.005, { shake: 0.006 });
cut(T10 - 0.05, 'xuong', 'xuong', [-1.2, 2.7, 7.2], [0.8, 2.2, 1.0], [-0.9, 2.7, 6.6], [1.0, 2.2, 1.0], 42, 40, 0.006);
cut(Wq(11) - 0.15, 'xuong', 'xuong', [3.4, 2.6, 7.2], [1.35, 1.7, 1.15], [3.2, 2.55, 6.8], [1.35, 1.72, 1.15], 38, 36, 0.008, { fg: ['books', 1] });
cut(Wq(12) - 0.2, 'xuong', 'xuong', [-1.1, 2.5, 7.6], [-2.7, 1.8, 2.2], [-1.2, 2.5, 7.2], [-2.7, 1.82, 2.2], 38, 36, 0.008, { fg: ['jar', -1] });
cut(Wq(13) - 0.2, 'xuong', 'xuong', [-4.6, 2.7, 4.2], [0.6, 2.3, 0.6], [-3.4, 2.7, 5.0], [0.9, 2.3, 0.8], 46, 44, 0.005);
cut(Wq(13, 5), 'xuong', 'xuong', [-0.4, 2.5, 7.2], [1.3, 1.75, 1.15], [-0.3, 2.5, 6.8], [1.3, 1.78, 1.15], 38, 36, 0.008);
cut(TM, 'mo', 'xuong', [0.2, 2.6, 7.0], [HX, 2.5, 1.4], [0.2, 3.0, 8.0], [HX, 2.9, 1.4], 40, 42, 0.005);
cut(Wq(15) - 0.15, 'mo', 'xuong', [1.0, HY + 0.2, 6.8], [HX, HY - 0.05, 1.46], [0.8, HY + 0.2, 6.4], [HX, HY - 0.05, 1.46], 31, 30, 0.01);
cut(Wq(16) - 0.15, 'mo', 'xuong', [-1.3, 3.4, 8.6], [HX, 3.4, 1.4], [1.5, 3.6, 9.0], [HX, 3.5, 1.4], 46, 46, 0.004);
cut(Wq(17) - 0.15, 'mo', 'xuong', [-2.6, 2.6, 6.2], [HX, 2.6, 1.4], [-2.2, 2.0, 5.6], [HX, 1.9, 1.4], 40, 38, 0.006);
cut(T18, 'sang', 'xuong', [1.6, 2.5, 6.0], [HX, 2.1, 1.4], [1.4, 2.5, 5.6], [HX, 2.15, 1.4], 36, 34, 0.008, { fg: ['books', -1] });
cut(T19, 'xuong', 'xuong', [-0.6, 2.3, 8.0], [-0.1, 1.5, 1.46], [-0.55, 2.25, 7.4], [-0.1, 1.5, 1.46], 38, 36, 0.008);
cut(T20, 'mo', 'xuong', [0.2, 2.9, 7.6], [HX, 2.7, 1.4], [0.2, 2.7, 7.0], [HX, 2.5, 1.4], 42, 40, 0.005);
cut(T20B, 'xuong', 'xuong', [0.9, 2.6, 7.2], [HX, 2.35, 1.46], [0.7, 2.6, 6.8], [HX, 2.4, 1.46], 34, 32, 0.008, { shake: 0.005 });
// phòng nghiên cứu
cut(TLAB, 'lab', 'lab', [-1.7, 4.4, 17.0], [-1.7, 2.2, 0], [-1.7, 3.6, 13.8], [-1.7, 2.1, 0], 48, 46, 0.003);
cut(Wq(21, 6), 'lab', 'lab', [2.8, 2.6, 8.4], [4.1, 1.75, 2.6], [3.0, 2.6, 8.0], [4.1, 1.78, 2.6], 38, 36, 0.008);
cut(Wq(22) - 0.15, 'lab', 'lab', [6.3, 2.9, 2.0], [6.5, 3.0, -5], [6.4, 2.9, 1.2], [6.6, 3.1, -5], 44, 42, 0.004);
cut(Wq(22, 7), 'lab', 'lab', [-1.7, 3.0, 13.6], [-1.7, 2.0, 0.7], [-1.7, 2.9, 12.6], [-1.7, 2.0, 0.7], 50, 48, 0.003);
cut(Wq(23) - 0.15, 'lab', 'lab', [2.0, 3.5, 2.4], [2.2, 3.7, -5], [2.1, 3.55, 1.7], [2.2, 3.7, -5], 50, 48, 0.004);
cut(Wq(23, 4), 'lab', 'lab', [-1.0, 2.3, 7.0], [-1.55, 1.6, 0.8], [-1.1, 2.3, 6.6], [-1.55, 1.62, 0.8], 40, 38, 0.008, { fg: ['plant', 1] });
cut(Wq(24) - 0.15, 'lab', 'lab', [-3.0, 2.5, 7.0], [-3.9, 1.65, 0.8], [-3.1, 2.5, 6.6], [-3.9, 1.68, 0.8], 40, 38, 0.008);
cut(Wq(24) + 0.9, 'lab', 'lab', [4.5, 2.4, 13.2], [5.0, 1.9, 1.6], [4.5, 2.4, 12.7], [5.0, 1.92, 1.6], 46, 46, 0.003);
cut(Wq(25) - 0.15, 'lab', 'lab', [-2.2, 2.5, 7.0], [-1.6, 1.65, 0.8], [-2.1, 2.5, 6.6], [-1.6, 1.68, 0.8], 40, 38, 0.008);
cut(Wq(25) + 0.9, 'lab', 'lab', [4.5, 2.3, 12.9], [5.0, 1.9, 1.6], [4.5, 2.9, 13.6], [5.0, 2.3, 1.6], 46, 47, 0.003);
cut(Wq(26) - 0.15, 'lab', 'lab', [1.5, 2.5, 7.0], [0.7, 1.65, 0.8], [1.4, 2.5, 6.6], [0.7, 1.68, 0.8], 40, 38, 0.008, { fg: ['mug', -1] });
cut(Wq(26) + 1.0, 'lab', 'lab', [4.4, 2.6, 13.4], [5.0, 2.0, 1.8], [4.4, 2.6, 12.9], [5.0, 2.0, 1.8], 47, 47, 0.003);
cut(Wq(27) - 0.2, 'lab', 'lab', [0.6, 3.3, 3.2], [1.9, 3.5, -5], [0.9, 3.4, 2.4], [2.0, 3.6, -5], 44, 42, 0.004);
// về lại xưởng
cut(TEND, 'xuong', 'xuong', [-0.9, 2.7, 2.4], [-3.4, 2.1, -2.6], [-1.1, 2.7, 2.0], [-3.4, 2.15, -2.6], 44, 42, 0.006);
cut(T29, 'xuong', 'xuong', [1.9, 2.4, 6.6], [HX, 1.8, 1.4], [1.7, 2.4, 6.2], [HX, 1.85, 1.4], 38, 36, 0.008, { fg: ['jar', 1] });
cut(Wq(30) - 0.1, 'xuong', 'xuong', [0.45, 2.2, 8.0], [0.6, 1.3, 1.46], [0.45, 1.9, 7.4], [0.75, 0.9, 1.3], 40, 40, 0.008);
cut(DROP3 + 0.52, 'xuong', 'xuong', [0.7, 2.5, 7.0], [HX, 2.2, 1.46], [0.6, 2.5, 6.6], [HX, 2.25, 1.46], 34, 32, 0.008, { shake: 0.006 });
cut(DROP3 + 1.5, 'xuong', 'xuong', [0.8, 2.8, 7.6], [1.2, 2.2, 0.9], [1.0, 3.3, 11.0], [1.0, 2.2, 0.6], 42, 44, 0.004);
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH;
SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
console.log('so canh', SHOTS.length, 'dai nhat', Math.max(...SHOTS.map((s) => s.dur)).toFixed(2));
await new Promise((r) => setTimeout(r, 4000));
