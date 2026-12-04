// ====== tập 14 "Ba con bò ngoài hành tinh": diễn xuất theo câu + bảng cảnh quay ======
let FLASH = 0, ST = {};
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wq = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const We = (s) => SW[s][SW[s].length - 1].end;
const S0 = (s) => Wq(s) - 0.1;
const rmp = (t, a, b) => clamp01((t - a) / Math.max(0.01, b - a));
const ARM = { ...ARMSET, cheer: CHEER, sip: [[104, 60, 0], [70, -70, -90]], surr: [[110, -40, 10], [116, -230, 20]], none: 'none', give: [[130, 60, 40], [250, -20, 60]], strike: [[130, 10, 60], [262, -30, 150]], wind: [[110, 60, -60], [60, -40, -120]], big: [[110, 60, 40], [170, 130, 60]] };
const armOf = (n) => (Array.isArray(n) ? n : n === 'none' ? 'none' : ARM[n] || ARM.down);
const BRD = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const WIDE = { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, SHOCK = { eyes: 'wide', brows: true, browUp: 12, mouth: 'o', sweat: true }, HAPPY = { eyes: 'happy', brows: false, mouth: 'smile' }, LAUGH = { eyes: 'happy', brows: false, mouth: 'laugh' };
const HMM = { eyes: 'bored', brows: true, brow: 8, mouth: 'o' }, SAD = { eyes: 'closed', brows: true, brow: 10, mouth: 'frown' }, MAD = { eyes: 'wide', brows: true, brow: -12, mouth: 'frown' }, SLY = { eyes: 'bored', brows: true, brow: -8, mouth: 'smirk' }, GRIN = { eyes: 'wide', brows: true, brow: -8, mouth: 'grin' };
const F = (b, f) => ({ ...b.face, ...f });
const props = (...fs) => (g, A) => fs.forEach((f) => f && f(g, A));
const VAR = (b, i, col, over = {}) => ({ ...b, seed: 1600 + i * 13, outfit: { ...b.outfit, color: col || b.outfit.color }, ...over });
const mkc = (p, spec, h = 3.4) => makeChar(p, spec, {}, h);
// --- dàn nhân vật theo bối cảnh ---
const town = DAN.map((d, i) => mkc(TT, morph(d, QUAI[i]), [3.4, 3.3, 2.8, 3.4][i])), reedT = mkc(TT, { ...REED, prop: kit14({ flask: 'R' }) });
const reedL = mkc(LB, REED), sueL = mkc(LB, ghost(SUE), 3.3), jonL = mkc(LB, morph(JON, JONF, true)), benL = mkc(LB, BEN, 3.5), cowL = mkc(LB, xray(BO[0]), 5.4);
const fake = [mkc(NT, morph(SKR[0], REED)), mkc(NT, morph(SKR[2], SUE), 3.3), mkc(NT, morph(SKR[0], { ...JONF })), mkc(NT, morph(SKR[1], BEN), 3.5)], sk = SKR.map((x) => mkc(NT, x)), cm = SKR.map((x, i) => mkc(NT, morph(x, { ...BO[i], cow: { ...BO[i].cow, view: 'front' } }, true), 3.9)), bo = BO.map((x) => mkc(NT, x, 4.1)), bt = BOT.map((x) => mkc(NT, x, 4.0));
const rN = mkc(NT, REED), sN = mkc(NT, SUE, 3.3), jN = mkc(NT, JON), bN = mkc(NT, BEN, 3.5), li = [0, 1, 2, 3].map((i) => mkc(NT, VAR(LINH, i, ['#7d9152', '#8a9a5a', '#6f8448', '#869458'][i]))), dN = mkc(NT, DAN[0]);
const benG = mkc(GK, { ...BEN, prop: props(BEN.prop, gadget('fist', 'R')) }, 3.5), wk = mkc(GK, CONG), wk2 = mkc(GK, VAR(CONG, 3, '#f2a03a', { hair: { style: 'side', color: '#b5622b' } }));
const jonQ = mkc(QT, { ...JONF, prop: gadget('flame', 'R') }), pq = [mkc(QT, { ...DAN[1], prop: null }, 3.2), mkc(QT, { ...DAN[3], prop: null }), mkc(QT, VAR(DAN[0], 4, '#4a7ab8', { prop: null }))], sueJ = mkc(QT, { ...ghost(SUE), prop: kit14({ gem: 'R' }) }, 3.3), clerk = mkc(QT, VAR(DAN[3], 7, '#2a2440', { hat: null, prop: null, hair: { style: 'side', color: '#5a3a24' } }));
const rU = mkc(TU, REED), sU = mkc(TU, ghost(SUE), 3.3), jU = mkc(TU, morph(JON, JONF, true)), bU = mkc(TU, BEN, 3.5), lU = mkc(TU, LINH), skU = mkc(TU, morph(SKR[0], CHUOT)), mou = mkc(TU, CHUOT);
const rM = mkc(TM, REED), sM = mkc(TM, SUE, 3.3), jM = mkc(TM, JON), bM = mkc(TM, BEN, 3.5), chi = mkc(TM, CHI, 3.8), arm = [0, 1, 2, 3, 4, 5].map((i) => mkc(TM, VAR(SKR[i % 3], 20 + i)));
const tg = mkc(CC, morph(TUONG, TUONGQ), 3.5), lC = mkc(CC, LINH), lC2 = mkc(CC, VAR(LINH, 9, '#8a9a5a', { prop: kit14({ cup: 'R' }) })), dC = mkc(CC, { ...DAN[0], prop: kit14({ bottle: 'R' }) });
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, y: o.y, turn: o.turn, hturn: o.turn, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, ...(o.face ? { face: o.face, faceOv: o.fo } : {}), ...(o.prop !== undefined ? { prop: o.prop } : {}), ...(o.ov || {}) }, ...(o.walk != null ? { walk: o.walk, hop: 0.05, hopF: 12 } : {}), ...(o.hop ? { hop: o.hop, hopF: o.hopF || 13 } : {}) });
const cow = (c, x, z, cw = {}, o = {}) => c.show(x, z, 'idle', { y: o.y, turn: 0, over: { cow: { ...(c.specs.idle.cow || {}), ...cw }, ...(o.ov || {}) } });
const sho = (x, z, d = 1, y = 0) => [x + d * 0.22, 1.9 + y, z + 0.12];
const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7));
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ESC = [We(5) + 0.1, We(5) + 0.75, We(5) + 1.35, We(5) + 1.95];   // bốn mốc vượt ngục (quãng nghỉ sau câu 5)

function directAll(t) {
  ST = {}; FLASH = 0; GY = () => 0;
  // 0: cả thị trấn uống sữa -> biến dạng
  if (t < S0(1)) { const m = (i) => rmp(t, Wq(0, 4) + i * 0.1, Wq(0, 6) + 0.2 + i * 0.1), P = [[-6.3, 1.4], [-4.5, -0.4], [-2.9, 2.2], [-7.6, -0.6]], sip = t < Wq(0, 4); ST = { smoke: 1 };
    town.forEach((c, i) => stand(c, P[i][0], P[i][1], { look: [P[i][0] * 0.4 - 2.4, 9], armR: sip && i !== 0 ? (Math.sin(t * 6 + i) > -0.2 ? 'sip' : 'hold') : 'hold', ov: { mk: m(i) }, tilt: m(i) > 0 && m(i) < 1 ? 0.06 * Math.sin(t * 40) : 0, hop: m(i) >= 1 ? 0.06 : 0 })); return; }
  // 1: Reed, Bộ Tứ
  if (t < S0(2)) { if (t < Wq(1, 8) - 0.05) { const k = smooth(rmp(t, S0(1) + 0.15, Wq(1, 5))), tip = mix3([-1.4, 2.0, 2.2], [0.2, 8.4, -10.4], k); ST = { arm: [sho(-2.7, 2.0), mix3([-2.0, 1.8, 2.3], [-0.9, 2.3, 2.6], k), mix3([-1.7, 1.9, 2.3], [1.4, 5.4, -1.5], k), mix3([-1.5, 2.0, 2.2], [0.6, 7.6, -7], k), tip] };
      stand(reedL, -2.7, 2.0, { look: [3, -10], armL: 'hip', armR: 'none', face: F(REED, { mouth: 'smirk' }) }); return; }
    const u = t - Wq(1, 8), fl = rmp(u, 0.75, 1.15); ST = {};
    stand(reedL, -1.45, 2.2, { look: [0, 12], armL: 'hip', armR: 'hip', face: F(REED, SLY) }); stand(sueL, -0.3, 1.2, { look: [0, 12], armL: 'down', armR: 'hip', face: F(SUE, HAPPY), ov: { gk: 1 - 0.75 * Math.max(0, Math.sin(rmp(u, 0.5, 1.3) * Math.PI)) } }); stand(jonL, 0.8, 1.9, { look: [0.4, 12], armL: 'hip', armR: fl > 0.6 ? 'cheer' : 'down', ov: { mk: fl } }); stand(benL, 2.1, 1.0, { look: [0.6, 12], armL: u > 1.2 ? 'cheer' : 'hip', armR: u > 1.2 ? 'cheer' : 'hip', face: F(BEN, u > 1.2 ? { eyes: 'happy', mouth: 'grin' } : {}) }); return; }
  // 2: Skrull đáp xuống
  if (t < S0(3)) { const dn = smooth(rmp(t, S0(2), Wq(2, 10) + 0.1)); ST = { ufo: 1, ufoY: 15 * (1 - dn), ufoX: 5 * (1 - dn) }; if (t > Wq(2, 13) - 0.06) { const w = rmp(t, Wq(2, 13), We(2) + 0.2); sk.forEach((c, i) => stand(c, -10.4 + i * 1.35 + w * 3.0, 4.0 + (i % 2) * 1.0 + w * 1.6, { look: [i - 4, 14], walk: t * 8 + i, armL: 'chin', armR: 'hold', bow: 0.12, face: F(SKR[i], i === 1 ? { eyes: 'wide', mouth: 'dash' } : SLY) })); } return; }
  // 3: biến thành ai cũng được
  if (t < S0(4)) { ST = { ufo: 1 }; const a = rmp(t, Wq(3, 1) - 0.1, Wq(3, 1) + 0.5), b = rmp(t, Wq(3, 3) - 0.05, Wq(3, 3) + 0.45); stand(fake[1], -5.6, 4.2, { look: [-5, 14], armL: 'hip', ov: { mk: a } }); stand(fake[2], -3.9, 4.8, { look: [-4, 14], armL: 'hip', armR: 'down', ov: { mk: b } }); return; }
  // 4: bốn kẻ giả đi phá
  if (t < S0(5)) {
    if (t < Wq(4, 9) - 0.05) { ST = { ufo: 1 }; const X = [-7.8, -6.6, -5.4, -4.1], k = (i) => rmp(t, Wq(4, 2) + i * 0.12, Wq(4, 4) + i * 0.12); fake.forEach((c, i) => stand(c, X[i], 4.2 + (i % 2) * 0.5, { look: [-6, 14], armL: 'hip', armR: 'hip', ov: { mk: k(i) }, hop: k(i) >= 1 ? 0.05 : 0 })); return; }
    if (t < Wq(4, 12) - 0.05) { const h = t - (Wq(4, 10) + 0.02), st = t > Wq(4, 10) - 0.1; ST = { hit: h > 0 ? h : undefined, hitP: [1.1, 2.0, -0.4] }; stand(benG, -0.9, 2.2, { look: [2, -2], armL: 'down', armR: st ? 'strike' : 'wind', bow: st ? 0.12 : -0.05, face: F(BEN, GRIN) }); stand(wk, -3.0, 0.4, { look: [1, 0], armL: h > 0 ? 'surr' : 'down', armR: h > 0 ? 'surr' : 'down', face: h > 0 ? SHOCK : HMM, hop: h > 0 ? 0.12 : 0 }); stand(wk2, 3.4, 2.6, { look: [1, 0], armL: 'surr', armR: 'surr', face: SHOCK }); return; }
    if (t < Wq(4, 15) - 0.05) { const g = 1 - 0.85 * rmp(t, Wq(4, 14), Wq(4, 15)); ST = { bell: t > Wq(4, 13) ? 1 : 0 }; stand(sueJ, 120.5, 0.9, { look: [118.6, 9], armR: 'hold', face: F(SUE, SLY), ov: { gk: g } }); stand(clerk, 119.0, -4.3, { y: 1.1, look: [120, 0], armL: t > Wq(4, 13) ? 'surr' : 'down', armR: t > Wq(4, 13) ? 'surr' : 'down', face: t > Wq(4, 13) ? SHOCK : BRD }); return; }
    const m = rmp(t, Wq(4, 15), We(4) + 0.4); ST = { melt: m, smoke: 1 }; stand(jonQ, -2.0, 3.0, { look: [2, -5], armL: 'down', armR: 'reach', face: GRIN }); stand(pq[0], 1.9, 4.2, { look: [0, -4], armL: 'chin', face: SHOCK }); stand(pq[1], 3.4, 2.4, { look: [0, -4], armL: 'surr', armR: 'surr', face: SHOCK, hop: 0.08 }); stand(pq[2], -4.6, 0.6, { look: [0, -4], armL: 'chin', face: WIDE }); return; }
  // 5: Bộ Tứ thật bị vây, vào tù
  if (t < ESC[0]) {
    if (t < Wq(5, 8) - 0.05) { const su = t > Wq(5, 4); ST = {}; stand(rN, -0.6, 2.2, { look: [2, 9], armL: 'surr', armR: 'surr', face: F(REED, HMM) }); stand(sN, 0.45, 1.6, { look: [0, 9], armL: 'surr', armR: 'surr', face: F(SUE, WIDE) }); stand(jN, 1.5, 2.3, { look: [-2, 9], armL: 'surr', armR: 'surr', face: F(JON, WIDE) }); stand(bN, -1.7, 1.2, { look: [0, 9], armL: 'surr', armR: 'surr', face: F(BEN, {}) });
      const w = smooth(rmp(t, S0(5), Wq(5, 6))); [[-2.7, 3.6, 1], [2.6, 3.8, -1], [-1.8, 5.6, 1], [1.75, 5.8, -1]].forEach(([x, z, d], i) => stand(li[i], x - d * 2.2 * (1 - w), z, { look: [0, 1.6], armR: 'hold', face: F(LINH, MAD), walk: w < 1 ? t * 10 : undefined })); return; }
    ST = {}; stand(bU, 12.5, -1.75, { look: [12.4, 8], armL: 'hold', armR: 'hold', face: F(BEN, {}) }); stand(lU, 14.5, 1.4, { look: [12.4, -2], armR: 'hold', face: F(LINH, MAD) }); return; }
  // vượt ngục: Reed luồn tay – Sue tàng hình – Johnny nung cửa – Ben đấm tường
  if (t < ESC[1]) { const k = smooth(rmp(t, ESC[0] + 0.05, ESC[1] - 0.12)); ST = { alarm: 1, arm: [sho(-14.2, -0.6), mix3([-13.8, 1.8, -0.4], [-13.0, 1.6, 0.4], k), mix3([-13.7, 1.8, -0.3], [-12.0, 2.2, 1.1], k), mix3([-13.6, 1.9, -0.2], [-12.1, 3.0, 1.4], k), mix3([-13.5, 1.9, -0.1], [-11.4, 3.5 + 0.12 * Math.sin(t * 20), 1.6], k)] }; stand(rU, -14.2, -0.6, { look: [-11, 4], armL: 'down', armR: 'none', face: F(REED, SLY) }); stand(lU, -11.2, 2.2, { look: t > ESC[0] + 0.3 ? [-11.8, 1] : [-8, 8], armL: 'surr', face: t > ESC[0] + 0.35 ? SHOCK : BRD, prop: null }); return; }
  if (t < ESC[2]) { const g = 1 - rmp(t, ESC[1] + 0.06, ESC[2] - 0.14); ST = { alarm: 1, open: 1 }; stand(sU, -5.2, -1.8, { look: [-4, 8], armL: 'hip', face: F(SUE, SLY), ov: { gk: Math.max(0.02, g) } }); stand(lU, -2.9, 1.2, { look: [-5.4, -2], armL: 'chin', face: g < 0.4 ? SHOCK : HMM, prop: null, bow: 0.06 }); return; }
  if (t < ESC[3]) { const k = rmp(t, ESC[2], ESC[2] + 0.3); ST = { alarm: 1, meltC: pop(k), torch: [4.5, 1.7, 0.4, 1, 0, -1] }; stand(jU, 4.5, 0.2 + 0.9 * rmp(t, ESC[2] + 0.2, ESC[3]), { look: [4.6, 9], armL: 'hip', armR: 'cheer', ov: { mk: 1 } }); return; }
  if (t < Wq(6, 3) - 0.05) { const h = t - (ESC[3] + 0.28), st = h > -0.08; ST = { alarm: 1, open: 3, hole: h > 0 ? h : -1 }; stand(bU, 11.9 + (h > 0.5 ? (h - 0.5) * 1.2 : 0), -3.0, { look: [14, -6], armR: st ? 'strike' : 'wind', armL: 'down', bow: st ? 0.14 : -0.05, face: F(BEN, st ? { eyes: 'wide', mouth: 'shout' } : {}) }); return; }
  // 6: tóm lũ giả mạo, lái tàu của chúng
  if (t < S0(7)) {
    if (t < Wq(6, 8) - 0.05) { const k = smooth(rmp(t, Wq(6, 3), Wq(6, 5) + 0.1)), pts = [sho(-1.6, 3.2), [-0.9, 1.6, 3.6], [-0.3, 1.6, 3.8]], n = Math.max(2, Math.round(34 * k)); for (let q = 0; q < n; q++) { const a = q / 34 * Math.PI * 6 + 2.6; pts.push([1.2 + Math.cos(a) * 0.95, 1.0 + q / 34 * 1.05, 3.0 + Math.sin(a) * 0.95]); }
      const r = rmp(t, Wq(6, 5), Wq(6, 6) + 0.2); ST = { arm: pts, armR: 0.055 }; stand(rN, -1.6, 3.2, { look: [2, 3], armL: 'hip', armR: 'none', face: F(REED, SLY) }); stand(fake[3], 1.2, 3.0, { look: [-2, 4], armL: 'down', armR: 'down', ov: { mk: 1 - r }, tilt: 0.05 * Math.sin(t * 26) }); stand(jN, 2.6, 1.0, { look: [1.2, 3], armL: 'hip', armR: 'cheer', face: F(JON, LAUGH) }); return; }
    const u = t - Wq(6, 8), k = u / (S0(7) - Wq(6, 8)); ST = { rk: [-5 + 8 * k, -3 + 9 * k, 10 - 26 * k], rkR: [-0.95, -0.4 + 0.1 * Math.sin(t * 2)] }; return; }
  // 7–9: khoang chỉ huy
  if (t < S0(10)) {
    const line = (o = {}) => arm.forEach((c, i) => stand(c, [-2.6, -1.9, 1.9, 2.6, -2.5, 2.5][i], [-1.4, -3.6, -3.6, -1.4, 0.8, 0.8][i], { look: o.look || [0, 3], armR: 'hold', armL: o.up ? 'cheer' : 'down', face: F(SKR[i % 3], o.face || MAD), hop: o.up ? 0.06 : 0 }));
    ST = {};
    if (t < S0(8)) { line({ up: t > Wq(7, 5) }); stand(chi, 0, -6.6, { look: [0, 4], y: 1.4, armL: 'hip', armR: t > Wq(7, 5) ? 'point' : 'hip', face: F(CHI, { brow: -10 }) }); return; }
    if (t < S0(9)) { line({ look: [0.4, 5] }); stand(chi, 0, -6.6, { look: [0, 5], y: 1.4, armL: 'hip', armR: 'point', face: F(CHI, MAD) }); stand(rM, -0.7, 5.0, { turn: 2.75 }); stand(sM, 0.4, 5.6, { turn: 3.14 }); stand(jM, 1.4, 5.0, { turn: -2.75 }); stand(bM, -1.9, 5.6, { turn: 2.8 }); return; }
    stand(rM, 0, 4.4, { look: [0.1, 12], armL: 'down', armR: t > Wq(9, 1) ? [[110, 60, 60], [70, -90, 110]] : 'down', face: F(REED, { mouth: t > Wq(9, 2) ? 'smirk' : 'dash', brow: -8 }), tilt: 0.05 * Math.sin(t * 12) }); return; }
  // 10–12: cú lừa
  if (t < S0(13)) {
    const crowd = (f, o = {}) => arm.slice(0, 4).forEach((c, i) => stand(c, [-3.4, -2.2, 2.8, 4.0][i], [-2.4, -4.0, -4.0, -2.4][i], { look: [0.5, 1], armL: o.armL || 'down', armR: o.armL || 'down', face: F(SKR[i % 3], f), hop: o.hop || 0 }));
    ST = {};
    if (t < Wq(10, 4) - 0.05) { const k = rmp(t, S0(10), Wq(10, 4)); crowd(BRD); stand(rM, 0.1 + 0.5 * k, 4.4 - 1.6 * k, { look: [0.6, 12], armL: 'down', armR: [[130, 60, 40], [262, -30, 60]], prop: kit14({ mask: 'R' }), walk: t * 8, face: F(REED, SLY) }); stand(chi, 0, -6.6, { look: [0.4, 3], y: 1.4, armL: 'hip', armR: 'hip' }); return; }
    if (t < S0(11)) { const sc = t > Wq(10, 9); crowd(sc ? SHOCK : HMM, sc ? { armL: 'chin' } : {}); stand(rM, -1.25, -0.6, { look: [1, -4], armL: 'down', armR: 'give', prop: kit14({ monster: 'R' }), face: F(REED, SLY) }); stand(chi, 1.15, -1.8, { look: [-0.6, 0], armL: sc ? 'chin' : 'hip', armR: sc ? 'surr' : 'hip', face: F(CHI, sc ? SHOCK : { brow: 4 }), tilt: sc ? 0.05 * Math.sin(t * 34) : 0 }); return; }
    if (t < S0(12)) { ST = {}; stand(bM, 2.9, 5.4, { look: [4.6, 3.6], armL: 'down', armR: 'down', face: F(BEN, { eyes: 'happy', mouth: 'grin' }) }); stand(sM, 6.6, 1.6, { look: [4.6, 3.2], armL: 'chin', face: F(SUE, HAPPY) }); return; }
    if (t < Wq(12, 4) - 0.05) { crowd(SHOCK, { armL: 'surr', hop: 0.16 }); stand(chi, 0.3, -1.4, { look: [0.2, 9], armL: 'surr', armR: 'surr', face: F(CHI, { eyes: 'wide', browUp: 14, mouth: 'shout', sweat: true }), tilt: 0.06 * Math.sin(t * 36), hop: 0.08, hopF: 22 }); return; }
    if (t < Wq(12, 9) - 0.05) { ST = { flee: Math.max(0.01, t - Wq(12, 4)) }; return; }
    const md = t > Wq(12, 13); crowd(HAPPY, { armL: md ? 'cheer' : 'down', hop: md ? 0.06 : 0 }); stand(rM, -0.85, 1.2, { look: [0, 12], armL: 'down', armR: 'down', face: F(REED, md ? { eyes: 'bored', mouth: 'smirk' } : { eyes: 'wide', mouth: 'o' }), ov: md ? { outfit: { ...REED.outfit, draw: (g, C) => { REED.outfit.draw(g, C); medal(g, C); } } } : {} }); stand(chi, 0.85, 0.4, { look: [-1, 2], armL: md ? 'down' : 'reach', armR: 'down', face: F(CHI, { eyes: 'happy', brows: false, mouth: 'smile', sweat: true }) }); return; }
  // 13: còn ba tên Skrull
  if (t < S0(14)) { ST = {}; const X = [-1.3, 0.1, 1.5]; sk.forEach((c, i) => { if (t > Wq(13, 4) - 0.06 + i * 0.16) stand(c, X[i], 3.2 + (i % 2) * 0.4, { look: [0, 12], armL: i === 1 ? 'shrug' : 'down', armR: i === 1 ? 'shrug' : 'hip', face: F(SKR[i], [HMM, { eyes: 'happy', mouth: 'smile' }, BRD][i]) }); }); return; }
  // 14: thả nguy hiểm, nhốt không nổi
  if (t < S0(15)) {
    if (t < Wq(14, 5) - 0.05) { const m = rmp(t, Wq(14, 2), Wq(14, 4)); ST = {}; stand(fake[3], 0.9, 3.4, { look: [-1, 12], armL: m > 0.9 ? 'cheer' : 'down', armR: m > 0.9 ? 'cheer' : 'down', ov: { mk: m } }); stand(rN, -1.5, 2.2, { look: [1, 4], armL: 'chin', face: F(REED, m > 0.6 ? WIDE : HMM) }); return; }
    const m = rmp(t, Wq(14, 8), Wq(14, 10)), go = rmp(t, Wq(14, 10), We(14) + 0.3); ST = {}; if (m < 1) stand(skU, -13.3, -1.6, { look: [-13, 8], armL: 'hip', face: F(SKR[0], SLY), fo: F(SKR[0], SLY), ov: { mk: m } }); else mou.show(-13.3 + 2.6 * go, -1.6 + 4.6 * go, 'idle', { turn: 0, over: { cow: { dir: 1, step: t * 26 } }, hop: 0.12, hopF: 22 }); stand(lU, -10.9, 1.4, { look: m < 1 ? [-13, -1] : [-13.3 + 2.6 * go, -1.6 + 4.6 * go], armL: m >= 1 ? 'surr' : 'down', armR: 'hold', face: m >= 1 ? SHOCK : F(LINH, {}), prop: null }); return; }
  // 15: biến bò + thôi miên
  if (t < S0(16)) {
    const X = [-0.2, 1.2, 2.5];
    if (t < Wq(15, 6) - 0.05) { ST = {}; stand(rN, -2.0, 3.4, { look: [2, 3], armL: 'down', armR: 'point', face: F(REED, {}) }); cm.forEach((c, i) => stand(c, X[i], 2.4 - (i % 2) * 0.8, { look: [-2, 6], ov: { mk: rmp(t, Wq(15, 3) + i * 0.15, Wq(15, 5) + 0.12 + i * 0.12), cow: { eyes: 'wide' } } })); return; }
    const sw = Math.sin(t * 5.2); ST = { hyp: rmp(t, Wq(15, 6), Wq(15, 7)), hypA: [-0.9, 1.9, 2.9], hypB: [0.9, 2.2, 2.5] }; stand(rN, -1.65, 3.0, { look: [2, 2], armL: 'down', armR: [[110, 20 + 8 * sw, 60], [220 + 26 * sw, -40, 150]], prop: kit14({ watch: 'R' }), face: F(REED, { brow: -8 }) }); const sp = t > Wq(15, 8); cm.forEach((c, i) => c.show(X[i] + 0.1, 2.2 - (i % 2) * 0.8, 'idle', { turn: 0, over: { mk: 1, cow: { eyes: sp ? 'spiral' : 'wide', spin: t * 5, chew: t > Wq(15, 11) ? 0.5 + 0.5 * Math.sin(t * 9 + i) : 0 }, pose: { tilt: 0 } } })); return; }
  // 16: gặm cỏ, Bộ Tứ quên luôn
  if (t < S0(17)) { const ch = 0.5 + 0.5 * Math.sin(t * 8); ST = {}; cow(bo[0], 0.5, 4.8, { graze: 0.86 + 0.14 * Math.sin(t * 3), eyes: 'closed', step: 0.3 * Math.sin(t) }); cow(bo[1], 3.4, 1.0, { dir: -1, chew: ch, eyes: 'bored', step: 0.4 }); cow(bo[2], -1.5, 1.4, { view: 'front', chew: ch, graze: 0.3 + 0.3 * Math.sin(t * 2) });
    const k = rmp(t, Wq(16, 7), We(16) + 0.4); if (k > 0) [[rN, -1.6], [sN, -0.5], [jN, 0.6], [bN, 1.8]].forEach(([c, x], i) => stand(c, x * 1.2 + 1.6, -1.6 - 5 * k - (i % 2) * 0.5, { turn: Math.PI, walk: t * 10 + i, armL: i === 2 ? 'cheer' : 'down' })); return; }
  // 17: 1983, uống sữa
  if (t < S0(18)) {
    if (t < Wq(17, 10) - 0.05) { ST = {}; cow(bo[0], 1.7, 1.8, { dir: -1, chew: 0.5 + 0.5 * Math.sin(t * 8), eyes: 'bored' }); cow(bt[0], -2.6, -2.2, { step: t * 2 }); cow(bt[1], 4.4, -3.6, { view: 'front' }); cow(bo[2], -4.6, -6, { dir: 1, graze: 1, eyes: 'closed' }); stand(dN, -1.2, 3.6, { look: [0.6, 12], armL: 'hip', armR: t > Wq(17, 4) ? 'cheer' : 'hold', face: F(DAN[0], HAPPY) }); return; }
    ST = {}; const P = [[-5.9, 1.2], [-4.3, -0.2], [-3.0, 2.0], [-7.3, -0.2]]; town.forEach((c, i) => stand(c, P[i][0], P[i][1], { look: [P[i][0] * 0.4 - 2.4, 9], armR: i === 0 ? 'cheer' : Math.sin(t * 7 + i * 1.3) > -0.3 ? 'sip' : 'hold', ov: { mk: 0 }, hop: 0.03 })); return; }
  // 18–19: giải thích trong phòng thí nghiệm
  if (t < S0(20)) { const th = t > Wq(18, 8) ? pop(rmp(t, Wq(18, 8), Wq(18, 8) + 0.35)) : t > S0(19) ? 1 : 0, xr = rmp(t, Wq(19, 6), Wq(19, 8)); ST = { scan: 1, think: t < Wq(19, 5) ? th : Math.max(0.01, 1 - rmp(t, Wq(19, 5), Wq(19, 6))) };
    cow(cowL, 2.3, -2.4, { chew: 0.5 + 0.5 * Math.sin(t * 8), eyes: t > Wq(18, 4) && t < Wq(19) ? 'spiral' : 'bored', spin: t * 5 }, { y: 0.7, ov: { xr } }); if (t < S0(19)) stand(reedL, 0.2, 2.6, { look: t < Wq(18, 2) ? [0, 12] : [3, -3], armL: 'hip', armR: 'point', face: F(REED, { mouth: 'smile' }) }); return; }
  // 20: ai uống cũng biến dạng
  if (t < S0(21)) { ST = {}; const m = rmp(t, Wq(20, 8), Wq(20, 10) + 0.1), m2 = rmp(t, Wq(20, 9), Wq(20, 11)); stand(town[2], -3.4, 2.6, { look: [-3, 9], armR: t < Wq(20, 8) ? (Math.sin(t * 8) > -0.4 ? 'sip' : 'hold') : 'hold', ov: { mk: m }, tilt: m > 0 && m < 1 ? 0.08 * Math.sin(t * 44) : 0, hop: m >= 1 ? 0.12 : 0 }); stand(town[1], -5.3, 1.0, { look: [-3.4, 4], armR: t < Wq(20, 9) ? 'sip' : 'hold', ov: { mk: m2 } }); return; }
  // 21: Reed chế thuốc chữa
  if (t < S0(22)) {
    if (t < Wq(21, 4) - 0.05) { ST = {}; stand(reedL, -6.0, -1.2, { look: [-5.4, 8], armL: 'hip', armR: [[110, 40, 40], [130, -90 + 26 * Math.sin(t * 22), 60]], prop: kit14({ flask: 'R' }), face: F(REED, { eyes: 'wide', brow: -6, mouth: 'smile' }) }); return; }
    ST = {}; const P = [[-6.2, 1.0], [-4.6, -0.4], [-3.0, 1.6], [-7.6, -0.6]]; town.forEach((c, i) => { const k = 1 - rmp(t, Wq(21, 5) + i * 0.1, Wq(21, 7) + i * 0.1); stand(c, P[i][0], P[i][1], { look: [-4.6, 5], armL: k < 0.05 ? 'cheer' : 'down', armR: k < 0.05 ? 'cheer' : 'hold', ov: { mk: k }, hop: k < 0.05 ? 0.1 : 0 }); }); stand(reedT, -4.6, 4.0, { look: [-5, -2], armL: 'down', armR: [[120, 0, 40], [190, -120, 60]] }); return; }
  // 22: lô sữa cuối cùng lên xe
  if (t < S0(23)) { const k = rmp(t, Wq(22, 3), We(22) + 0.3); ST = { truck: -4.5 + 26 * k * k, drive: 1 }; const wr = t > Wq(22, 7); stand(town[0], 2.0, 5.2, { look: wr ? [12, 1] : [0, 12], armL: 'down', armR: wr ? 'surr' : 'cheer', ov: { mk: 0, prop: null }, hop: wr ? 0.06 : 0 }); stand(reedT, 3.6, 4.6, { look: wr ? [14, 1] : [2, 10], armL: wr ? 'surr' : 'down', armR: 'down', prop: null, face: F(REED, wr ? SHOCK : HAPPY) }); return; }
  // 23: căn cứ quân đội
  if (t < Wq(23, 5) - 0.05) { const k = smooth(rmp(t, S0(23), Wq(23, 5))); ST = { truck: -13 + 5.2 * k, bar: smooth(rmp(t, S0(23), Wq(23, 2))) }; stand(lC, -1.0, 0.4, { look: [-6, 2], armR: 'hold', armL: 'cheer', face: F(LINH, HAPPY) }); stand(lC2, 3.4, 0.4, { look: [-4, 2], armR: 'hold', face: HAPPY }); stand(tg, 1.8, 2.0, { look: [-3, 4], armR: 'hold', ov: { mk: 0 } }); return; }
  const m = rmp(t, We(23) + 0.45, We(23) + 0.95), sip = t > Wq(23, 5) + 0.15 && t < We(23) + 0.35; ST = { truck: -8, bar: 1 }; stand(tg, 1.8, 2.4, { look: [1.8, 12], armR: sip ? 'sip' : 'hold', ov: { mk: m }, tilt: m > 0 && m < 1 ? 0.08 * Math.sin(t * 44) : 0 }); stand(lC, -0.2, -0.2, { look: m > 0.4 ? [1.8, 2.4] : [0, 10], armR: 'hold', face: m > 0.4 ? SHOCK : BRD }); stand(lC2, 3.7, 0.2, { look: m > 0.4 ? [1.8, 2.4] : [2, 10], armR: m > 0.4 ? 'hold' : 'sip', face: m > 0.4 ? SHOCK : HAPPY });
}

// ---------- bảng cảnh quay ----------
const SH = [], dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0c, l0c, p1c, l1c, f0, f1, o = {}) => { const fd = dist3(p0c, l0c), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 11 : fd < 9.8 && f0 <= 46 ? 7 : 0), ap = o.ap ?? (dof ? 0 : 0.003); SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0c, l0c], [p1c || p0c, l1c || l0c]], kap: [ap, ap], kfd: [fd, dist3(p1c || p0c, l1c || l0c)], shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// 0
cut(0, 'tt', 'tt', [-3.4, 3.2, 14.6], [-5.0, 3.8, -5], [-3.9, 2.9, 11.8], [-5.1, 3.2, -4], 52, 50, { dof: 0 });
cut(Wq(0, 8) - 0.05, 'tt', 'tt', [-4.0, 2.3, 9.6], [-5.0, 2.4, -2], [-4.1, 2.2, 8.7], [-5.0, 2.4, -2], 50, 48, { dof: 0, shake: 0.004 });
// 1
cut(S0(1), 'lab', 'lab', [-2.6, 3.8, 11.8], [-1.2, 5.4, -6], [-2.2, 3.9, 10.8], [-1.0, 5.6, -6], 56, 55, { dof: 0 });
cut(Wq(1, 8) - 0.05, 'lab', 'lab', [0.2, 2.4, 12.0], [0.3, 2.9, 0], [0.3, 2.4, 11.0], [0.3, 2.8, 0], 52, 51, { dof: 0 });
// 2
cut(S0(2), 'nt', 'nt', [-2.6, 1.8, 15.5], [-9, 8.6, -1], [-3.2, 1.9, 14.8], [-11, 5.4, -1], 54, 52);
cut(Wq(2, 7) - 0.05, 'nt', 'nt', [-6.4, 2.0, 12.6], [-12.6, 4.6, -1], [-6.8, 2.0, 11.8], [-12.6, 3.4, -1], 54, 52, { shake: 0.005 });
cut(Wq(2, 13) - 0.05, 'nt', 'nt', [-4.8, 2.2, 13.4], [-8.0, 2.5, 2], [-4.6, 2.2, 12.6], [-7.0, 2.4, 3], 52, 51, { dof: 0 });
// 3
cut(S0(3), 'nt', 'nt', [-4.6, 2.3, 12.0], [-4.8, 2.5, 3], [-4.7, 2.3, 11.0], [-4.8, 2.5, 3], 44, 43, { dof: 5 });
// 4
cut(S0(4), 'nt', 'nt', [-5.4, 1.7, 13.8], [-5.9, 2.6, 3], [-5.6, 1.7, 12.8], [-5.9, 2.6, 3], 52, 51, { dof: 0 });
cut(Wq(4, 9) - 0.05, 'gk', 'gk', [-3.6, 2.2, 10.6], [0.2, 4.2, -4], [-3.0, 2.3, 9.8], [0.3, 4.6, -4], 54, 53, { dof: 0, shake: 0.006 });
cut(Wq(4, 12) - 0.05, 'jw', 'qt', [119.5, 3.4, 9.0], [120.0, 3.2, -4], [119.7, 3.3, 8.2], [120.0, 3.2, -4], 50, 48, { dof: 0 });
cut(Wq(4, 15) - 0.05, 'qt', 'qt', [-3.4, 2.6, 12.0], [0.1, 5.2, -5], [-2.9, 2.7, 10.8], [0.1, 5.0, -5], 56, 55, { dof: 0, shake: 0.003 });
// 5
cut(S0(5), 'nt', 'nt', [0.1, 4.4, 15.2], [0, 2.0, 2], [0.0, 4.0, 14.2], [0, 2.1, 2], 50, 49, { dof: 0 });
cut(Wq(5, 8) - 0.05, 'tu', 'tu', [12.9, 2.8, 8.0], [13.1, 2.6, -3], [12.9, 2.7, 7.2], [13.1, 2.6, -3], 48, 46, { dof: 0 });
// vượt ngục
cut(ESC[0], 'tu', 'tu', [-12.5, 2.7, 9.0], [-12.6, 2.6, -2], [-12.5, 2.7, 8.4], [-12.5, 2.6, -2], 48, 47, { dof: 0, shake: 0.004 });
cut(ESC[1], 'tu', 'tu', [-4.0, 2.7, 8.8], [-4.0, 2.5, -3], [-4.1, 2.6, 8.0], [-4.0, 2.5, -3], 48, 46, { dof: 0, shake: 0.004 });
cut(ESC[2], 'tu', 'tu', [4.5, 2.8, 9.6], [4.5, 3.0, -3], [4.5, 2.7, 8.6], [4.5, 2.9, -3], 50, 49, { dof: 0, shake: 0.005 });
cut(ESC[3], 'tu', 'tu', [11.6, 2.8, 5.4], [13.0, 2.9, -6], [11.9, 2.8, 4.6], [13.1, 3.0, -6], 58, 57, { dof: 0, shake: 0.007 });
// 6
cut(Wq(6, 3) - 0.05, 'nt', 'nt', [0.0, 2.3, 12.6], [0.05, 2.3, 3], [0.0, 2.3, 11.6], [0.05, 2.3, 3], 50, 48, { dof: 0 });
cut(Wq(6, 8) - 0.05, 'kg', 'kg', [-9, 2, 30], [0, 4, -10], [-6, 3, 27], [3, 7, -24], 52, 52, { ap: 0 });
// 7
cut(S0(7), 'kg', 'kg', [-12, 15, 16], [4, 14, -44], [-9, 15.5, 12], [5, 14, -44], 54, 52, { ap: 0 });
cut(Wq(7, 2) - 0.05, 'tm', 'tm', [0.3, 3.0, 11.0], [0, 4.2, -8], [0.2, 2.9, 9.8], [0, 4.0, -8], 56, 55, { dof: 0 });
// 8
cut(S0(8), 'tm', 'tm', [-0.4, 5.2, 15.8], [-0.2, 3.4, -4], [-0.4, 4.9, 14.8], [-0.2, 3.4, -4], 50, 49, { dof: 0 });
// 9
cut(S0(9), 'tm', 'tm', [0.3, 2.7, 10.4], [0.05, 2.2, 4], [0.25, 2.7, 9.9], [0.05, 2.2, 4], 36, 35);
// 10
cut(S0(10), 'tm', 'tm', [-0.2, 2.8, 10.8], [0.8, 2.9, 0], [0.0, 2.7, 10.0], [0.9, 2.8, 0], 48, 47, { dof: 0 });
cut(Wq(10, 4) - 0.05, 'tm', 'tm', [0.0, 2.9, 7.4], [0.0, 2.5, -3], [0.0, 2.8, 6.4], [0.0, 2.5, -3], 48, 46, { dof: 0, shake: 0.004 });
// 11
cut(S0(11), 'tm', 'tm', [4.5, 8.6, 6.8], [4.5, 2.1, 3.1], [4.55, 7.0, 5.9], [4.7, 2.1, 3.0], 48, 44, { dof: 0, shake: 0.0005 });
// 12
cut(S0(12), 'tm', 'tm', [0.5, 2.8, 5.4], [0.3, 2.4, -2], [0.45, 2.8, 4.6], [0.3, 2.5, -2], 46, 44, { dof: 0, shake: 0.007 });
cut(Wq(12, 4) - 0.05, 'kg', 'kg', [-14, 12, 20], [6, 16, -44], [-13, 12, 19], [10, 18, -44], 56, 56, { ap: 0, shake: 0.004 });
cut(Wq(12, 9) - 0.05, 'tm', 'tm', [0.1, 2.6, 9.0], [0.05, 2.5, 0], [0.0, 2.5, 8.0], [0.0, 2.4, 0], 46, 44, { dof: 0 });
// 13
cut(S0(13), 'nt', 'nt', [0.3, 2.4, 11.6], [0.1, 2.4, 2], [0.2, 2.4, 10.8], [0.1, 2.4, 2], 48, 47, { dof: 0 });
// 14
cut(S0(14), 'nt', 'nt', [-0.4, 2.6, 11.4], [-0.1, 2.3, 2], [-0.3, 2.5, 10.6], [0.0, 2.3, 2], 46, 45, { dof: 0 });
cut(Wq(14, 5) - 0.05, 'tu', 'tu', [-12.2, 2.9, 9.0], [-12.3, 2.0, -1], [-12.1, 2.7, 8.2], [-12.0, 1.8, 0], 46, 45, { dof: 0 });
// 15
cut(S0(15), 'nt', 'nt', [0.2, 2.8, 12.8], [0.3, 2.4, 1], [0.3, 2.7, 12.0], [0.35, 2.4, 1], 54, 53, { dof: 0 });
cut(Wq(15, 6) - 0.05, 'nt', 'nt', [0.1, 2.5, 11.8], [0.2, 2.4, 2], [0.15, 2.4, 11.0], [0.25, 2.4, 2], 56, 55, { dof: 0 });
cut(Wq(15, 11) - 0.05, 'nt', 'nt', [1.5, 2.2, 8.2], [1.6, 2.0, 1.6], [1.55, 2.2, 7.6], [1.6, 2.0, 1.6], 46, 44, { dof: 5 });
// 16
cut(S0(16), 'nt', 'nt', [0.2, 2.2, 13.0], [0.8, 2.8, -4], [0.3, 2.2, 12.2], [0.8, 2.8, -4], 52, 51, { dof: 0 });
cut(Wq(16, 7) - 0.05, 'nt', 'nt', [0.4, 4.6, 10.6], [1.6, 1.8, -4], [0.6, 4.8, 11.4], [1.7, 1.9, -4], 46, 47, { dof: 0 });
// 17
cut(S0(17), 'nt', 'nt', [-0.2, 2.3, 12.0], [0.2, 2.8, -2], [-0.1, 2.3, 11.2], [0.3, 2.8, -2], 50, 49, { dof: 0 });
cut(Wq(17, 10) - 0.05, 'tt', 'tt', [-3.8, 2.6, 11.6], [-5.0, 3.0, -4], [-4.0, 2.5, 10.4], [-5.0, 2.8, -4], 48, 46, { dof: 0 });
// 18
cut(S0(18), 'lab', 'lab', [1.1, 3.6, 11.6], [1.7, 3.9, -3], [1.3, 3.6, 10.6], [1.8, 3.9, -3], 54, 53, { dof: 0 });
// 19
cut(S0(19), 'lab', 'lab', [2.2, 3.4, 8.4], [2.4, 3.3, -4], [2.2, 3.3, 7.4], [2.3, 3.0, -4], 50, 48, { dof: 0 });
// 20
cut(S0(20), 'tt', 'tt', [-3.6, 2.2, 10.2], [-4.2, 2.1, 0], [-3.6, 2.1, 8.6], [-4.0, 2.0, 0], 46, 43, { dof: 0, shake: 0.003 });
// 21
cut(S0(21), 'lab', 'lab', [-5.4, 2.8, 6.2], [-6.2, 2.5, -4], [-5.6, 2.8, 5.4], [-6.2, 2.5, -4], 46, 44, { dof: 0 });
cut(Wq(21, 4) - 0.05, 'tt', 'tt', [-4.0, 3.0, 12.6], [-5.0, 3.0, -4], [-4.2, 2.9, 11.6], [-5.0, 2.9, -4], 48, 46, { dof: 0 });
// 22
cut(S0(22), 'tt', 'tt', [1.2, 2.6, 12.8], [1.6, 2.8, 0], [1.6, 2.6, 12.0], [2.4, 2.7, 0], 50, 50, { dof: 0 });
cut(Wq(22, 7) - 0.05, 'tt', 'tt', [2.4, 2.5, 11.6], [3.0, 2.5, 2], [2.6, 2.4, 10.8], [3.1, 2.5, 2], 50, 49, { dof: 0 });
// 23
cut(S0(23), 'cc', 'cc', [-0.4, 3.6, 13.6], [1.2, 4.6, -8], [-0.2, 3.4, 12.6], [1.2, 4.4, -8], 56, 55, { dof: 0 });
cut(Wq(23, 5) - 0.05, 'cc', 'cc', [1.7, 2.7, 9.8], [1.8, 2.2, 2], [1.75, 2.6, 7.6], [1.8, 2.3, 2], 42, 38, { dof: 4 });
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH; SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
