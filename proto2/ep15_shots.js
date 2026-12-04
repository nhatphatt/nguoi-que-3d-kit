// ====== tập 15: diễn xuất theo câu + bảng cảnh quay ======
const CHEER = [[150, -50, 20], [210, -240, 30]], BORED = { eyes: 'bored' };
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
const stand = (c, x, z, o = {}) => c.show(x, z, 'idle', { face: o.look, y: o.y, turn: o.turn, hturn: o.turn, over: { pose: { armL: armOf(o.armL || 'down'), armR: armOf(o.armR || 'down'), tilt: o.tilt || 0, bow: o.bow || 0 }, ...(o.face ? { face: o.face, faceOv: o.fo } : {}), ...(o.prop !== undefined ? { prop: o.prop } : {}), ...(o.ov || {}) }, ...(o.walk != null ? { walk: o.walk, hop: 0.05, hopF: 12 } : {}), ...(o.hop ? { hop: o.hop, hopF: o.hopF || 13 } : {}) });
const mixA = (a, b, k) => { const A = armOf(a), B = armOf(b); return A.map((p, i) => p.map((v, j) => (v || 0) + ((B[i][j] || 0) - (v || 0)) * k)); };
const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7));
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// --- dàn nhân vật theo bối cảnh ---
const UPR = [[150, -50, 20], [210, -240, 30]], HOLDR = [[100, 110, 40], [170, 20, 70]];
const thB = mkc(NY, THORB, 3.5), thN = mkc(NY, THOR, 3.5), gN = mkc(NY, GAI, 3.2), gP = mkc(NY, GAIP, 3.2), eN = mkc(NY, ECHTHOR, 1.5);
const lkM = mkc(MY, LOKI, 3.5), lkP = mkc(MY, { ...LOKI, prop: phep({ hands: 'R' }) }, 3.5), lkA = mkc(AG, LOKI, 3.5), eB = mkc(BP, ECHTHOR, 3.4);
const beast = (c, x, z, o = {}, y = 0, hp = 0) => c.show(x, z, 'idle', { y: y + hp, turn: 0, over: { cow: { ...(c.specs.idle.cow || {}), ...o } } });
// nhảy cóc n bước giữa hai điểm: trả về [tỉ lệ đi, độ cao, đang bay]
const hops = (u, n) => { const q = clamp01(u) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = clamp01((f - 0.18) / 0.64); return [(i + smooth(a)) / n, Math.sin(a * Math.PI), a > 0 && a < 1 ? 1 : 0]; };
const blink = (t, p = 0) => ((t + p) % 1.7 < 0.1);
const W15 = { eyes: 'wide', brows: true, browUp: 10, mouth: 'none' };
const ease = (t, a, b) => smooth(rmp(t, a, b));

function directAll(t) {
  ST = {}; FLASH = 0; GY = () => 0;
  // 0: Thor giơ búa trước mặt trời -> chớp phép -> con ếch bên cây búa
  const TB = Wq(0, 5) + 0.02;
  if (t < S0(1)) { const up = ease(t, 0.0, 0.34), tk = rmp(t, 0.5, 0.95), bl = t > 0.34 && t < 0.62 ? 1 - (t - 0.34) / 0.28 : 0;
    ST = { burst: t - TB, burstP: [0, 0, 5.8], burstS: 1.1, bolt: bl, rim: ['#ffb468', 0.95, 0.4] };
    if (t < TB) { stand(thB, 0, 6, { look: [tk > 0 ? lerp(0.2, 1.4, tk) : 0.2, 12], armL: 'hip', armR: mixA(HOLDR, UPR, up * (1 - 0.0)), face: { eyes: 'bored', brows: true, brow: -8, mouth: 'none' }, tilt: 0.02 * Math.sin(t * 3) }); if (t > TB - 0.08) ST.burst = t - TB + 0.02; }
    else { const u = t - TB, dz = 0.16 * Math.max(0, Math.sin(Math.min(1, u / 0.3) * Math.PI)); ST.ham = [1.05, dropY(u, 2.5), 5.5]; ST.hamZ = u < 0.34 ? 0.9 * (1 - u / 0.34) : 0; const j = t > Wq(0, 11) ? 0.5 * Math.abs(Math.sin(rmp(t, Wq(0, 11), Wq(0, 11) + 0.3) * Math.PI)) * 0.4 : 0; beast(eN, 0, 6.2, { view: 'front', eyes: blink(t, 0.3) && u > 0.7 ? 'closed' : 'wide', mouth: u < 0.75 ? 'open' : 'frown', arms: u < 0.75 ? ['up', 'up'] : ['down', 'down'] }, 0, dz + j); const k = pop(rmp(t, Wq(0, 11) - 0.02, Wq(0, 11) + 0.26)); if (k > 0) ST.pops = [null, [0.27, 0.5 + j, 6.4, 0.62 * k, 0.95]]; ST.smoke = 1; }
    return; }
  // 1: Loki quay lại trước cỗ máy gươm lửa; rồi với tay về phía ngai vàng
  if (t < S0(2)) { if (t < Wq(1, 8) - 0.05) { const k = ease(t, Wq(1, 3) - 0.1, Wq(1, 4) + 0.16), a = lerp(Math.PI * 0.97, 0.12, k), sm = rmp(t, Wq(1, 5), Wq(1, 6)); ST = { rim: ['#ff9a5a', 0.95, 0.5], fire: 0.5 }; const c = lkM; stand(c, -0.2, 1.6, { turn: a, armL: k > 0.5 ? 'hip' : 'down', armR: mixA('down', [[120, 70, 40], [190, -30, 70]], ease(t, Wq(1, 5), Wq(1, 7))), face: { eyes: 'bored', brows: true, brow: -9, mouth: sm > 0.3 ? 'grin' : 'smirk' } }); return; }
    const k = ease(t, Wq(1, 8), Wq(1, 11)); ST = { rim: ['#ffe0a0', 0.9, -0.4] }; stand(lkA, 0.25, -8.6 - 0.8 * rmp(t, Wq(1, 8), S0(2)), { turn: Math.PI, armL: mixA('down', UPR, k), armR: mixA('down', UPR, k), walk: t * 6 }); return; }
  // 2: cần trục hạ từ trời xuống đại lộ; Thor vác búa đi qua đống đổ nát
  if (t < S0(3)) { if (t < Wq(2, 10) - 0.05) { ST = { rim: ['#ffb468', 0.95, 0.4] }; stand(thB, 0.1, -1.0 + 1.1 * rmp(t, S0(2), Wq(2, 10)), { look: [0.4, 14], walk: t * 5.2, armL: 'down', armR: HOLDR, face: { eyes: 'bored', brows: true, brow: -6, mouth: 'none' }, y: 0 }); return; }
    const w = rmp(t, Wq(2, 10), S0(3)), st = t > Wq(2, 15) - 0.1; ST = { rim: ['#ffb468', 0.95, 0.4] }; stand(thB, 0.5 + 0.1 * w, 3.4 + 2.6 * Math.min(w, 0.85), { look: st ? [-3, 12] : [1.2, 14], ...(w < 0.85 ? { walk: t * 6.4 } : {}), armL: st ? 'hip' : 'down', armR: HOLDR, face: { eyes: 'bored', brows: true, brow: -6, mouth: 'none' }, tilt: 0.02 * Math.sin(t * 9) }); return; }
  // 3: Loki phóng phép -> cô gái trúng phép -> lao tới hôn
  const T3a = Wq(3, 5) - 0.02, T3b = Wq(3, 10) - 0.05;
  if (t < S0(4)) { if (t < T3a) { const c = ease(t, S0(3), Wq(3, 1)), f = rmp(t, Wq(3, 1), Wq(3, 1) + 0.18); ST = { rim: ['#8aff9a', 0.95, -0.5], ray: f, rayA: [-1.72, 2.35, 0.7], rayB: [-3.5, 3.0, -0.1] }; stand(lkP, -1.0, 0.6, { look: [-3.2, 4.4], armL: 'hip', armR: mixA([[60, 60, -40], [110, -60, -60]], [[130, 10, 60], [250, -20, 120]], c), face: { eyes: 'wide', brows: true, brow: -12, mouth: f > 0 ? 'laugh' : 'grin' }, tilt: f > 0 ? 0.02 * Math.sin(t * 50) : 0 }); return; }
    if (t < T3b) { const h = rmp(t, T3a, T3a + 0.2), z = t > T3a + 0.34; ST = { rim: ['#8aff9a', 0.9, 0.5], ray: t < T3a + 0.42 ? rmp(t, T3a - 0.06, T3a + 0.12) : 0, rayA: [-1.6, 15, 2], rayB: [-3.4, 2.3, 5.3], burst: t - T3a - 0.16, burstP: [-3.4, 0.2, 5.1], burstS: 0.7 }; const sp = { look: [2, 8] }; if (!z) stand(gN, -3.4, 5.2, { look: [0, 14], armL: UPR, armR: UPR, face: { eyes: 'wide', brows: true, browUp: 10, mouth: 'o' }, tilt: 0.05 * Math.sin(t * 46) }); else stand(gP, -3.4, 5.2, { look: [2.4, 7], armL: 'down', armR: 'down', tilt: 0.03 * Math.sin(t * 5) }); return; }
    const r = ease(t, T3b, Wq(3, 12) + 0.02), ks = rmp(t, Wq(3, 12), Wq(3, 12) + 0.14), gx = lerp(-3.6, 0.02, r), hop = 0; ST = { rim: ['#ffb468', 1.0, 0.4], ham: [2.1, 0, 4.6] };
    stand(thN, 1.05, 5.0, { look: ks > 0 ? [-2, 7.6] : t > Wq(3, 10) + 0.1 ? [-3, 8] : [2, 12], armL: ks > 0 ? [[120, 40, 20], [200, -80, 30]] : 'down', armR: ks > 0 ? 'surr' : 'down', face: { eyes: 'wide', brows: true, browUp: ks > 0 ? 14 : 6, mouth: 'none' }, tilt: ks > 0 ? 0.05 : 0 });
    stand(gP, gx, 5.16, { look: [3, 7.2], ...(r < 1 ? { walk: t * 15 } : {}), armL: 'reach', armR: 'reach', tilt: ks * 0.06 }); const hk = pop(rmp(t, Wq(3, 12) + 0.02, Wq(3, 12) + 0.3)); if (hk > 0) ST.pops = [[0.52, 3.15 + 0.5 * rmp(t, Wq(3, 12), S0(4)), 5.6, hk, 1], null]; return; }
  // 4: chớp mắt, ếch ngước nhìn
  const T4 = Wq(4, 0) + 0.02, T4b = Wq(4, 5) - 0.05;
  if (t < S0(5)) { if (t < T4b) { const u = t - T4; ST = { burst: u, burstP: [1.05, 0, 4.9], burstS: 1.1, rim: ['#ffb468', 0.95, 0.4], ham: [2.3, 0, 4.6] }; stand(u < 0.3 ? gP : gN, 0.02 - 0.35 * ease(t, T4 + 0.1, T4 + 0.5), 5.0, { look: [2, 7], armL: u < 0.1 ? 'reach' : UPR, armR: u < 0.1 ? 'reach' : UPR, ...(u >= 0.3 ? { face: SHOCK } : {}) }); if (u < 0.03) stand(thN, 1.05, 5.0, { look: [-2, 7.6], armL: 'surr', armR: 'surr', face: { eyes: 'wide', brows: true, browUp: 14, mouth: 'none' } }); else beast(eN, 1.05, 5.2, { view: 'front', eyes: 'wide', mouth: 'open', arms: ['up', 'up'] }, 0, 0.2 * Math.max(0, Math.sin(Math.min(1, u / 0.35) * Math.PI))); return; }
    const u = t - T4b; ST = { rim: ['#ffb468', 0.95, 0.4], ham: [2.2, 0, 4.4] }; stand(gN, -0.35, 3.6, { look: [1, 7], bow: 0.12 * ease(t, T4b, T4b + 0.4), armL: 'chin', armR: 'down', face: SHOCK }); beast(eN, 0.95, 5.5, { view: t > Wq(4, 9) ? 'front' : 'back', eyes: t > Wq(4, 9) ? (blink(t, 0.6) ? 'closed' : 'wide') : 'wide', mouth: 'frown', arms: ['down', 'down'] }, 0, 0.1 * Math.max(0, Math.sin(rmp(t, Wq(4, 9) - 0.1, Wq(4, 9) + 0.14) * Math.PI))); return; }
  // 5: lẻn qua mặt bàn bếp; viết chữ cầu cứu
  const T5 = Wq(5, 6) - 0.05;
  if (t < T5) { const [k, h, air] = hops(rmp(t, S0(5), T5 + 0.1), 3); ST = { wr: 0, rim: ['#ffd08a', 0.8, -0.5] }; beast(eB, lerp(-6.8, -0.6, k), 7.4 - 0.5 * k, { hop: air, eyes: 'wide' }, 5.78, 1.5 * h); return; }
  if (t >= S0(6)) { direct2(t); return; }
  const p = rmp(t, T5 - 0.02, We(5) + 0.2); ST = { wr: p, rim: ['#ffd08a', 0.8, -0.5] }; BPX.setMsg(p); const [x, z] = BPX.tipW(), q = p * 9, hh = Math.abs(Math.sin(q * Math.PI)), en = ease(t, We(5) + 0.2, We(5) + 0.4); beast(eB, x + 0.25 - 0.3 * en, z - 0.1 + 1.5 * en, p < 1 ? { view: 'front', eyes: 'wide', mouth: 'line', arms: ['down', 'down'] } : { view: 'front', eyes: 'happy', mouth: 'smile', arms: ['up', 'up'] }, 5.8, 0.55 * hh);
}
// ====== câu 6–23 ======
const vanish = (b) => ({ ...b, custom: (g, s, E) => { const T = g.getTransform(), k = s.vk ?? 0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height * (1 - k)); g.clip(); g.setTransform(T); b.custom(g, s, E); g.restore(); } });
const qB = mkc(BP, QUAN, 10.2), hC = (x, z) => CVX.h(x, z);
const eC = mkc(CV, ECHTHOR, 3.6), kC = mkc(CV, ECHVUA, 3.8), pC = mkc(CV, ECHPUD, 3.5), gho = mkc(CV, vanish(THOR), 9.5), thrC = mkc(CV, THROG, 4.2);
const frC = [ECHLINH[0], ECHLINH[1], ECHLOI, ECHLINH[0], ECHLINH[1]].map((s, i) => mkc(CV, { ...s, seed: 1800 + i, cow: { ...s.cow, col: ['#5f9e6a', '#8fae3e', '#b6a04a', '#7fb05a', '#4f8f74'][i] } }, 3.2 + (i % 2) * 0.25));
const raC = [0, 1, 2, 0, 1].map((k, i) => mkc(CV, { ...CHUOT[k], seed: 1820 + i }, 4.4 + (i % 2) * 0.4));
const eG = mkc(CG, ECHTHOR, 2.7), frG = [ECHLINH[0], ECHLINH[1], ECHLOI].map((s, i) => mkc(CG, { ...s, seed: 1840 + i, cow: { ...s.cow, spear: 0, arms: ['down', 'down'] } }, 2.6)), raG = [0, 1, 2, 0].map((k, i) => mkc(CG, { ...CHUOT[k], seed: 1850 + i }, 3.6)), gaG = [0, 1, 0].map((k, i) => mkc(CG, { ...SAU[k], seed: 1860 + i }, [9.4, 8.4, 7.6][i])), piG = mkc(CG, SAO, 8.2), piN = mkc(CG, { ...SAO, prop: null }, 8.2);
const eH = mkc(HM, ECHTHOR, 3.2), eT = mkc(HM, ECHTSH, 11.4), lH = mkc(HM, LOKI, 9.6), tHm = mkc(HM, THOR, 9.6);
const eA = mkc(AG, ECHTSH, 4.3), tA = mkc(AG, THOR, 3.5), tAB = mkc(AG, THORB, 3.5), vA = mkc(AG, VOL, 3.6), aA = ASG.map((s, i) => mkc(AG, s, 3.3 + 0.1 * i)), gA = DE.map((s) => mkc(AG, s, 4.3));
const axe = (g, A) => { const h = A.hands && (A.hands.R || A.hands[1]); if (!h) return; g.save(); g.translate(h.x, h.y); g.rotate(0.35); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#241726'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 160); g.lineTo(0, -330); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 20; g.stroke(); g.fillStyle = '#c3ccda'; g.strokeStyle = '#241726'; g.lineWidth = 13; [1, -1].forEach((s) => { g.beginPath(); g.moveTo(s * 10, -330); g.quadraticCurveTo(s * 70, -330, s * 150, -390); g.quadraticCurveTo(s * 190, -280, s * 150, -170); g.quadraticCurveTo(s * 70, -230, s * 10, -230); g.closePath(); g.fill(); g.stroke(); }); g.restore(); };
const vM = mkc(MY, { ...VOL, prop: axe }, 3.8);
const bC = (c, x, z, o = {}, hp = 0) => beast(c, x, z, o, hC(x, z), hp);
const WARC = (t, k) => {   // hai phe lao vào nhau: k 0..1
  const FP = [[-5.4, 1.4], [-6.6, 3.0], [-4.6, 3.6], [-7.4, 0.6], [-6.0, 4.6]], RP = [[5.4, 1.0], [6.8, 2.6], [4.8, 3.4], [7.6, 0.4], [6.2, 4.4]];
  frC.forEach((c, i) => { const q = clamp01(k * 1.25 - i * 0.05), h = Math.abs(Math.sin(t * 8 + i * 1.7)), atk = q > 0.85; bC(c, lerp(FP[i][0], -0.5 - 0.75 * (i % 3) + (i > 2 ? -0.6 : 0), q), FP[i][1], atk ? { view: 'front', eyes: 'angry', mouth: 'grit', arms: ['up', [290, -240 - 120 * h]] } : { view: 'side', dir: 1, hop: h > 0.45 ? 1 : 0, eyes: 'angry', spear: 0 }, atk ? 0.35 * h : 0.8 * h); });
  raC.forEach((c, i) => { const q = clamp01(k * 1.25 - i * 0.05), atk = q > 0.85, s = Math.sin(t * 9 + i * 2); bC(c, lerp(RP[i][0], 0.95 + 0.8 * (i % 3) + (i > 2 ? 0.6 : 0), q), RP[i][1], atk ? { view: 'up', dir: -1, spear: i % 2, step: t * 9 + i, mouth: 'open', arm: [210, -330 - 60 * s] } : { dir: -1, step: t * 14 + i, mouth: 'open' }, atk ? 0.16 * Math.abs(s) : 0.12 * Math.abs(s)); }); };
function direct2(t) {
  // 6: quản gia quét; đuổi ếch
  const T6 = Wq(6, 5) - 0.05;
  if (t < T6) { const sw = rmp(t, Wq(6, 3) - 0.05, Wq(6, 4) + 0.15), w = Math.sin(t * 13) * ease(t, Wq(6, 2), Wq(6, 3)), inn = ease(t, S0(6), Wq(6, 2)); ST = { wr: 1, sweep: sw > 0 ? sw : -1, rim: ['#ffd08a', 0.8, -0.6] }; stand(qB, lerp(6.2, 2.2, inn), -3.0, { y: 0.9, look: [-1, 6], armL: [[60, 110, 0], [120, 60 + 30 * w, 0]], armR: [[90, 100, 30], [170, 60 + 60 * w, 60]], tilt: 0.05 * w, face: F(QUAN, { eyes: 'wide', brows: true, brow: -10, mouth: 'frown' }) }); beast(eB, -1.5 - 0.5 * sw, 5.4, { view: 'front', eyes: 'wide', mouth: sw > 0.1 ? 'open' : 'frown', arms: sw > 0.1 ? ['up', 'up'] : ['down', 'down'] }, 5.8, 0.7 * Math.abs(Math.sin(sw * 6))); return; }
  if (t < S0(7)) { const u = rmp(t, T6, S0(7)), [k, h, air] = hops(u, 3), w = Math.sin(t * 16); ST = { wr: 1, msg: 0, rim: ['#ffd08a', 0.8, -0.6] }; beast(eB, lerp(-0.6, 0.9, k), lerp(12.4, 17.6, k), { view: 'front', eyes: 'wide', mouth: 'open', arms: air ? ['up', 'up'] : ['down', 'down'] }, 0.1, 1.3 * h); stand(qB, 0.2 + 0.5 * u, 9.6 + 2.4 * u, { look: [1, 20], walk: t * 12, armL: [[90, 30, 0], [190, -120, 0]], armR: [[110, 10, 40], [200, -110 + 40 * w, 60]], tilt: 0.06 * w, face: F(QUAN, { eyes: 'wide', brows: true, brow: -14, mouth: 'shout' }) }); return; }
  // 7: băng qua cỏ, gặp chiến trận
  const T7 = Wq(7, 4) - 0.05;
  if (t < T7) { const u = rmp(t, S0(7), T7), [k, h, air] = hops(u, 2); ST = {}; bC(eC, lerp(-4.0, 1.2, k), 6.6, { view: 'side', dir: 1, hop: air, eyes: 'wide' }, 1.1 * h); return; }
  if (t < S0(8)) { const k = rmp(t, T7 + 0.3, Wq(7, 11)), cl = t - Wq(7, 10); ST = { shk: cl > 0 ? cl : -1, shkP: [0.2, hC(0.2, 2.4), 2.4], shkS: 0.55 }; WARC(t, k); const j = t > Wq(7, 6) ? 0.3 * Math.max(0, Math.sin(rmp(t, Wq(7, 6), Wq(7, 6) + 0.3) * Math.PI)) : 0; bC(eC, -1.0, 6.6, { view: 'back', arms: j > 0 ? ['up', 'up'] : ['down', 'down'] }, j); return; }
  // 8: vua ếch hấp hối; bầy chuột và thuốc độc
  const T8 = Wq(8, 7) - 0.05, talk = (p = 0) => (Math.sin(t * 17 + p) > 0 ? 1 : 0);
  if (t < T8) { const u = rmp(t, S0(8), T8); ST = { rim: ['#ffc0a0', 0.9, 0.5] }; bC(kC, -3.6, 3.4, { view: 'front', eyes: t > Wq(8, 5) ? (blink(t) ? 'closed' : 'normal') : 'closed', mouth: t > Wq(8, 5) && talk() ? 'open' : 'frown', throat: talk() * 0.5, arms: ['down', t > Wq(8, 4) ? [240, -300 + 20 * Math.sin(t * 7)] : 'down'], py: 8 }, -0.03 * Math.abs(Math.sin(t * 2))); bC(eC, -1.5, 4.0, { view: 'side', dir: -1, eyes: 'wide', mouth: 'frown' }, 0.05 * u); bC(frC[0], -5.5, 3.9, { view: 'front', eyes: 'closed', mouth: 'frown' }); bC(frC[1], -2.9, 1.6, { view: 'front', eyes: 'closed', mouth: 'frown' }); return; }
  if (t < S0(9)) { const u = rmp(t, T8, S0(9)), s = Math.sin(t * 9); ST = { poison: 1, drip: t > Wq(8, 10) ? [1.1, 1.6, -0.9] : null, rim: ['#b8ff5a', 0.8, 0.5] }; bC(raC[0], lerp(-3.6, -0.6, u), 2.2, { bag: 1, step: t * 10, dir: 1 }, 0.1 * Math.abs(s)); bC(raC[1], lerp(-6.2, -2.8, u), 3.2, { bag: 1, step: t * 10 + 2, dir: 1 }, 0.1 * Math.abs(Math.sin(t * 9 + 2))); bC(raC[2], 4.7, 1.6, { view: 'up', dir: -1, bag: 1, mouth: 'open', arm: [210, -350 + 40 * s] }, 0.05 * Math.abs(s)); bC(raC[3], 0.9, -0.1, { view: 'up', bag: 'hand', dir: 1, arm: [230, -300 + 30 * s] }); return; }
  // 9: một mình trước bầy chuột
  if (t < S0(10)) { ST = { smoke: 0 }; bC(raC[0], -1.45, 8.8, { view: 'up', spear: 1, dir: 1, step: 0.3 }, 0); bC(raC[2], 1.65, 8.4, { view: 'up', spear: 1, dir: -1, step: 0.6 }, 0); bC(raC[1], -3.6, 6.0, { dir: 1, step: t * 2 }, 0); bC(raC[4], 3.9, 6.2, { dir: -1, step: t * 2 }, 0); const b = (t > Wq(9, 5) && t < Wq(9, 5) + 0.12) || (t > Wq(9, 7) + 0.1 && t < Wq(9, 7) + 0.22); bC(eC, 0.05, 2.6, { view: 'front', eyes: b ? 'closed' : 'wide', mouth: t > Wq(9, 5) ? 'frown' : 'line', px: t > Wq(9, 2) && t < Wq(9, 4) ? 12 * Math.sin(t * 9) : 0 }); return; }
  // 10: bóng Thor tan; vẽ kế trận
  const T10 = Wq(10, 8) - 0.05;
  if (t < T10) { const k = ease(t, Wq(10, 2), Wq(10, 7) + 0.2); ST = { rim: ['#ffe49a', 0.9, -0.5], burst: t - Wq(10, 2), burstP: [0.1, 1.0, 1.4], burstS: 1.5 }; if (k < 0.98) gho.show(0.1, 0.8, 'idle', { face: [0.3, 14], y: hC(0.1, 0.8) - 0.1, over: { vk: k, pose: { armL: armOf('hip'), armR: armOf('hip') }, face: { eyes: 'bored', brows: true, brow: -6, mouth: 'none' } } }); bC(eC, 0.1, 3.8, { view: 'front', eyes: t > Wq(10, 6) ? (blink(t, 0.2) ? 'closed' : 'normal') : 'closed', mouth: 'frown' }); return; }
  if (t < S0(11)) { const p = rmp(t, T10 + 0.1, Wq(10, 15) + 0.1); ST = { plan: p, smoke: 0 }; bC(eC, lerp(-1.6, 1.4, p), 2.0, { view: 'front', eyes: 'angry', mouth: p > 0.97 ? 'smile' : 'line', arms: ['down', [240, -120 + 50 * Math.sin(t * 15)]] }, 0.05 * Math.abs(Math.sin(t * 7))); bC(frC[0], -4.0, 3.4, { view: 'front', eyes: 'wide', mouth: 'line', spear: 0, arms: ['down', 'down'] }, 0); bC(frC[2], 4.2, 3.6, { view: 'front', eyes: 'wide', mouth: p > 0.6 ? 'open' : 'line' }, p > 0.9 ? 0.15 * Math.abs(Math.sin(t * 9)) : 0); bC(pC, -3.0, 1.2, { view: 'front', eyes: 'wide', mouth: p > 0.6 ? 'smile' : 'line' }); return; }
  // 11: xuống cống, giật sáo
  const T11 = Wq(11, 4) - 0.05;
  if (t < T11) { const u = rmp(t, S0(11) + 0.02, T11 - 0.4), y = 10.5 * (1 - u * u) - 0.75; ST = { splash: t - (T11 - 0.42), splashP: [-2.4, -0.7, 2.6], rim: ['#c8ffe4', 0.95, 0.5] }; if (u < 1) beast(eG, -2.4, 2.6, { view: 'front', eyes: 'wide', mouth: 'open', arms: ['up', 'up'] }, y); else if (t > T11 - 0.24) beast(eG, -2.4, 2.6, { view: 'front', eyes: 'angry', mouth: 'line' }, -1.5 + 0.7 * pop(rmp(t, T11 - 0.24, T11 - 0.04))); return; }
  if (t < S0(12)) { const g = Wq(11, 5), k = rmp(t, g - 0.35, g + 0.02), k2 = rmp(t, g + 0.02, g + 0.5), got = t > g + 0.02, X = got ? lerp(0.9, 3.5, smooth(k2)) : lerp(-6.4, 0.9, k), Y = got ? lerp(5.6, 1.75, k2) + 2.2 * Math.sin(k2 * Math.PI) : lerp(0.1, 5.6, k) + 2.0 * Math.sin(k * Math.PI), fly = k > 0 && k2 < 1; ST = { rim: ['#c8ffe4', 0.9, 0.5], flute: got ? [X + 0.5, Y + 1.0, lerp(-7.2, -4.7, k2)] : null, fluteR: got ? 0.5 - 0.9 * k2 : 0, notes: !got ? [0.8, 5.2, -9.2] : null };
    if (!got) stand(piG, 0, -10, { look: [0, 8], y: 0.9, armR: 'hold', armL: 'hip', tilt: 0.05 * Math.sin(t * 6), face: F(SAO, { eyes: 'closed', mouth: 'smirk' }) }); else stand(piN, 0, -10, { look: [5, 0], y: 0.9, armL: UPR, armR: UPR, tilt: 0.03 * Math.sin(t * 40), face: F(SAO, { eyes: 'wide', brows: true, browUp: 12, mouth: 'shout' }) });
    beast(eG, X, got ? lerp(-7.4, -4.9, k2) : -7.4, fly ? { view: 'side', dir: 1, hop: 1, eyes: got ? 'happy' : 'angry', mouth: got ? 'smile' : 'line' } : { view: 'side', dir: got ? -1 : 1, eyes: got ? 'happy' : 'angry', mouth: got ? 'smile' : 'line' }, Math.max(0, Y)); beast(gaG[1], -3.0, -3.4, { view: 'front', jaw: 0.1 + 0.1 * Math.sin(t * 3) }, -1.5); beast(gaG[2], 3.6, -5.2, { view: 'front', jaw: 0 }, -1.7); return; }
  // 12: ếch nhử chuột
  if (t < S0(13)) { const u = rmp(t, S0(12), S0(13)); ST = { rim: ['#c8ffe4', 0.9, 0.5] }; frG.forEach((c, i) => { const [k, h, air] = hops(clamp01(u * 1.1 - i * 0.02), 5 - (i === 2 ? 1 : 0)); beast(c, 5.9 + (i % 2) * 2.0 + 0.4 * (i === 2 ? 1 : 0), lerp(-9 - i * 1.8, 8.6 - i * 1.6, k), { view: 'front', eyes: 'wide', mouth: i === 1 ? 'smile' : 'open', arms: air ? ['up', 'up'] : ['down', 'down'] }, 0.02, 1.3 * h); }); raG.forEach((c, i) => beast(c, 6.0 + (i % 2) * 1.7, lerp(-13 - i * 1.7, 5.2 - i * 1.9, u), { view: 'front', step: t * 14 + i }, 0.02, 0.35 * Math.abs(Math.sin(t * 14 + i * 1.4)))); return; }
  // 13: cá sấu trồi lên
  if (t < S0(14)) { const up = (i) => pop(rmp(t, Wq(13, 0) + 0.12 + i * 0.2, Wq(13, 0) + 0.6 + i * 0.2)), jw = ease(t, Wq(13, 3), Wq(13, 4)), sc = t > Wq(13, 1); ST = { splash: t - Wq(13, 0) - 0.2, splashP: [0, -0.7, -1.4], rim: ['#c8ffe4', 0.9, 0.5], flute: [7.4, 1.7, -3.2], fluteR: 0.2, notes: [7.2, 2.0, -3.2] }; gaG.forEach((c, i) => beast(c, [0.1, -3.5, 3.7][i], [-1.4, -4.0, -4.6][i], { view: 'front', jaw: jw * (i ? 0.7 : 1) + 0.06 * Math.sin(t * 12 + i), eyes: t < Wq(13, 2) ? 'glow' : undefined }, -4.4 + 3.4 * up(i))); raG.slice(0, 3).forEach((c, i) => { const back = ease(t, Wq(13, 3) + 0.1, S0(14)); beast(c, [-1.6, 1.7, -3.3][i] + (i % 2 ? 1 : -1) * 0.4 * back, 5.4 + i * 0.7 + 1.0 * back, sc ? { view: 'up', dir: i % 2 ? -1 : 1, eyes: 'wide', mouth: 'open', arm: [200, -430], step: t * 16 } : { dir: i % 2 ? -1 : 1, step: t * 12 }, -0.6, sc ? 0.25 * Math.abs(Math.sin(t * 17 + i)) : 0); }); beast(eG, 7.6, -3.6, { view: 'front', eyes: 'happy', mouth: 'smile', arms: ['down', [60, -330]] }, 0); return; }
  // 14: thắng trận; từ chối ngai
  const T14 = Wq(14, 8) - 0.05;
  if (t < T14) { const c = t > Wq(14, 4); ST = {}; frC.forEach((f, i) => { const h = Math.abs(Math.sin(t * 9 + i * 1.3)); bC(f, [-5.9, -5.0, 0.9, -6.6, 2.3][i], [4.4, 1.0, 3.6, 2.2, 1.6][i], { view: 'front', eyes: 'happy', mouth: 'open', spear: 0, arms: ['up', 'up'] }, 0.55 * h); }); bC(eC, -3.6, 2.6, { view: 'front', eyes: 'wide', mouth: 'smile' }, 0.62); bC(pC, -1.2, 3.4, { view: 'side', dir: -1, eyes: 'happy', mouth: 'smile', crown: c ? 1 : 0 }, 0.1 * Math.abs(Math.sin(t * 6))); return; }
  if (t < S0(15)) { const u = rmp(t, T14, T14 + 0.5), [k, h] = hops(u, 1), a = t > Wq(14, 13) - 0.1; ST = { rim: ['#ffe49a', 1.0, -0.5] }; bC(eC, lerp(-2.6, 0.2, k), 4.6, { view: 'front', eyes: a ? 'angry' : 'wide', mouth: a ? 'grit' : 'line', arms: a ? ['down', [250, -300]] : ['down', 'down'] }, 1.2 * h); bC(frC[0], -3.6, 1.6, { view: 'front', eyes: 'wide', mouth: 'open', spear: 0, arms: ['down', 'down'] }); bC(pC, 3.0, 1.4, { view: 'front', eyes: 'wide', mouth: 'line' }); return; }
  // 15: con ếch tí hon và cây búa
  if (t < S0(16)) { const u = rmp(t, S0(15), Wq(15, 6)), [k, h] = hops(u, 3), lk = t > Wq(15, 6); ST = { glow: 0.35 + 0.25 * Math.sin(t * 3) }; beast(eH, lerp(-5.0, -2.6, k), lerp(8.6, 3.6, k), { view: 'back', arms: lk && t > Wq(15, 9) ? ['up', 'up'] : ['down', 'down'] }, 0, 1.1 * h); return; }
  // 16: dồn hết sức
  if (t < S0(17)) { const st = rmp(t, S0(16), Wq(16, 2)), mvd = t > Wq(16, 7) - 0.06, r = rmp(t, Wq(16, 7) - 0.06, Wq(16, 8) + 0.2); ST = { glow: 0.3 + 0.7 * r, hamSh: mvd ? 1 : 0, hamT: 0.07 * Math.sin(Math.min(1, r) * Math.PI * 0.5), arc: mvd ? 1 : 0, shake: mvd ? 1 : 0 }; const q = Math.sin(t * 46) * 0.03 * st; beast(eH, -2.75 + q + 0.16 * r, 0.4, { view: 'side', dir: 1, eyes: mvd ? 'wide' : 'angry', mouth: mvd ? 'open' : 'grit', arm: [330, -300 + 8 * Math.sin(t * 40)] }, 0, mvd ? 0.05 * Math.abs(Math.sin(t * 20)) : 0); return; }
  // 17: sét giáng, hoá khổng lồ
  const T17 = Wq(17, 3) - 0.05, H17 = Wq(17, 1) - 0.02;
  if (t < T17) { const u = t - H17, b = u > 0 ? Math.max(0, 1 - Math.max(0, u - 0.35) / 0.4) : 0; FLASH = u > 0 && u < 0.07 ? 0.75 : 0; ST = { glow: u > 0 ? 1 : 0.5, bolt: b, arc: u > 0 ? 1 : 0, shk: u > 0 ? u : -1, shkP: [0.6, 0, -1.2], shkS: 1.5, hamOn: 1 }; if (u < 0.1) beast(eH, -2.2, 0.8, { view: 'front', eyes: 'wide', mouth: 'open', arms: ['up', 'up'] }, 0); else { beast(eH, -2.2, 0.8, { view: 'front', eyes: 'closed', mouth: 'grit', arms: ['up', 'up'] }, 0, 0.8 * u); ST.burst = u - 0.1; ST.burstP = [-2.2, 0.6, 1.0]; ST.burstS = 1.3; } return; }
  if (t < S0(18)) { const u = t - T17, b = t > Wq(17, 8) && t < Wq(17, 8) + 0.3 ? 1 : 0; ST = { glow: 1, hamOn: 0, arc: 1, bolt: b, shk: u, shkP: [0.6, 0, -1.0], shkS: 1.8 }; FLASH = b && t < Wq(17, 8) + 0.06 ? 0.5 : 0; const sh = t > Wq(17, 8); stand(eT, 0.6, -1.4, { look: [0.4, 14], armL: 'hip', armR: mixA(HOLDR, UPR, ease(t, Wq(17, 7), Wq(17, 8) + 0.1)), ov: { face: sh ? ECHTSH.face : { ...ECHTSH.face, extra: ECHTS.face.extra } } }); return; }
  // 18: búa chỉ nhận người xứng đáng
  const T18 = Wq(18, 3) - 0.05, T18b = Wq(18, 9) - 0.05;
  if (t < T18) { const q = Math.sin(t * 44); ST = { glow: 0.12 }; stand(lH, -1.15 + 0.03 * q, -0.2, { look: [1.4, 3], bow: 0.1 + 0.04 * q, armL: [[150, 20, 60], [240, -110, 120]], armR: [[150, 10, 60], [270, -130, 100]], tilt: -0.06 + 0.02 * q, face: { eyes: 'closed', brows: true, brow: -14, mouth: 'grit', sweat: true } }); return; }
  if (t < T18b) { const f = t < Wq(18, 7) - 0.02 ? 0 : 1, u = t - (Wq(18, 7) - 0.02); ST = { glow: 0.5 + 0.4 * f, burst: f ? u : -1, burstP: [-3.0, 0.4, 1.2], burstS: 1.6 }; if (!f) stand(tHm, -3.0, 0.8, { look: [0, 12], armL: 'hip', armR: 'hip', face: { eyes: 'bored', brows: true, brow: -6, mouth: 'none' } }); else beast(eH, -3.0, 1.2, { view: 'front', eyes: blink(t) ? 'closed' : 'normal', mouth: 'smile' }, 0, 0.6 * Math.max(0, Math.sin(Math.min(1, u / 0.3) * Math.PI))); return; }
  if (t < S0(19)) { const k = ease(t, T18b, Wq(18, 11)); ST = { glow: 1, hamOn: 0, arc: k > 0.9 ? 1 : 0, bolt: t > Wq(18, 13) && t < Wq(18, 13) + 0.25 ? 1 : 0 }; FLASH = t > Wq(18, 13) && t < Wq(18, 13) + 0.06 ? 0.4 : 0; stand(eT, 0.6, -1.4, { look: [1.2, 14], armL: 'hip', armR: mixA(HOLDR, UPR, k), ov: { face: ECHTS.face } }); return; }
  // 19: Loki đắc ý rồi tái mặt
  const T19 = Wq(19, 7) - 0.05;
  if (t < T19) { ST = { rim: ['#8aff9a', 0.9, -0.5] }; stand(lkP, -1.0, 0.8, { look: [-2.6, 6], armL: 'hip', armR: mixA('down', [[120, 70, 40], [200, -30, 70]], ease(t, Wq(19, 1), Wq(19, 3))), tilt: 0.04 * Math.sin(t * 12), bow: -0.04, face: { eyes: 'happy', brows: false, mouth: 'laugh' } }); return; }
  if (t < S0(20)) { const u = t - T19, w = t > Wq(19, 8); ST = { rim: ['#bfe4ff', 1.0, 0.5] }; FLASH = (u > 0.12 && u < 0.18) || (u > 0.5 && u < 0.55) ? 0.35 : 0; stand(lkM, -0.2, 1.6, { look: w ? [2, 9] : [0, 9], armL: w ? 'surr' : 'down', armR: w ? 'surr' : 'down', tilt: 0.02 * Math.sin(t * 46), face: w ? { eyes: 'wide', brows: true, browUp: 14, mouth: 'shout', sweat: true } : { eyes: 'wide', brows: true, browUp: 4, mouth: 'o' } }); return; }
  // 20: lao vào giữa buổi chọn vua
  const T20 = Wq(20, 6) - 0.05;
  if (t < T20) { const u = rmp(t, S0(20), T20); ST = { rim: ['#ffe0a0', 0.9, -0.4] }; stand(eA, -0.15, lerp(9, -5.2, u * u * 0.4 + u * 0.6), { turn: Math.PI, armL: mixA('down', UPR, ease(t, S0(20), S0(20) + 0.3)), armR: UPR, walk: t * 17, hop: 0.2, hopF: 17 }); const s = u > 0.25; stand(lkA, 0.1, -10.4, { look: [0, 8], y: 0, armL: s ? 'surr' : UPR, armR: s ? 'surr' : UPR, face: s ? SHOCK : { eyes: 'happy', brows: false, mouth: 'grin' } }); aA.forEach((c, i) => stand(c, [-3.4, 3.4, -4.6][i], [-7.4, -6.6, -4.2][i], { look: [0, 2], armL: s ? UPR : 'down', face: W15 })); return; }
  if (t < S0(21)) { const H = Wq(20, 8), u = t - H, hit = u > 0, fly = hit ? 1 - Math.exp(-2.4 * u) : 0; FLASH = u > 0 && u < 0.06 ? 0.6 : 0; ST = { cheer: 0, shk: hit ? u : -1, shkP: [0.4, 0.4, -6.6], shkS: 0.9, rim: ['#ffe0a0', 0.9, -0.4] }; const k = ease(t, T20, H); stand(eA, lerp(-4.0, -0.5, k), -6.6, { look: [4, -4], armL: 'down', armR: hit ? mixA(UPR, [[150, 20, 60], [280, 30, 150]], ease(t, H - 0.06, H + 0.05)) : UPR, ...(hit ? {} : { walk: t * 17 }), tilt: hit ? 0.12 : 0.05 }); stand(lkA, 0.9 + 3.0 * fly, -6.8, { look: [-3, 0], y: hit ? 2.4 * Math.sin(Math.min(1, u / 0.75) * Math.PI) : 0, armL: UPR, armR: UPR, tilt: hit ? -0.9 * fly : 0, face: SHOCK }); aA.slice(0, 2).forEach((c, i) => stand(c, [2.2, -3.2][i], [-10.4, -10.0][i], { look: [0, -4], armL: UPR, face: W15 })); return; }
  // 21: đập máy; trở lại làm người
  const T21 = Wq(21, 9) - 0.05, H21 = Wq(21, 3) + 0.04;
  if (t < T21) { const w = ease(t, S0(21), H21 - 0.25), k = ease(t, H21 - 0.14, H21), u = t - H21; FLASH = u > 0 && u < 0.06 ? 0.6 : 0; ST = { smash: u > 0 ? u : -1, shk: u > 0 ? u : -1, shkP: [0, 1.0, -4.0], shkS: 1.0, rim: ['#ffb04a', 1.0, 0.5] }; const after = u > 0.3; stand(vM, lerp(1.6, 0.9, w), lerp(4.6, 0.2, w), after ? { look: [0.4, 12], armL: 'hip', armR: UPR, face: F(VOL, { eyes: 'happy', brows: false }) } : { turn: 2.6, armL: 'down', armR: mixA(UPR, [[150, 60, 40], [230, 120, 90]], k), ...(w < 1 ? { walk: t * 13 } : {}) }); return; }
  if (t < S0(22)) { const m = Wq(21, 11) - 0.02, u = t - m; ST = { burst: u, burstP: [0, 0.2, 2.4], burstS: 1.5, cheer: u > 0.15 ? 1 : 0, rim: ['#ffe0a0', 0.9, -0.4] }; const sh = 0.04 * Math.sin(t * 44) * rmp(t, T21, m); if (u < 0.06) stand(eA, sh, 2.2, { look: [0, 12], armL: 'down', armR: HOLDR, ov: { face: ECHTS.face } }); else stand(tAB, 0, 2.2, { look: [0.2, 12], armL: u > 0.5 ? UPR : 'down', armR: mixA(HOLDR, UPR, ease(t, m + 0.35, m + 0.6)), face: { eyes: u > 0.5 ? 'happy' : 'wide', brows: true, mouth: 'none' } }); return; }
  // 22: con dê đá búa
  const T22 = Wq(22, 5) - 0.05, K22 = Wq(22, 11) + 0.02;
  if (t < T22) { const w = ease(t, S0(22), T22 - 0.25); ST = { ham: [8.8, 0, 6.6] }; beast(gA[0], 12.0, 7.0, { step: 0.3, talk: 0 }, 0); beast(gA[1], 13.4, 4.0, { eyes: 'closed' }, 0); stand(tA, lerp(5.6, 7.3, w), 5.4, { look: [9, 12], ...(w < 1 ? { walk: t * 8 } : {}), armL: 'hip', armR: w < 1 ? 'down' : 'hip', face: { eyes: 'happy', brows: true, mouth: 'none' } }); stand(vA, 6.2, 2.6, { look: [8, 12], armL: 'down', armR: 'cheer', face: F(VOL, { eyes: 'happy', brows: false }) }); return; }
  if (t < S0(23)) { const u = t - K22, k = u < -0.25 ? 0 : u < 0 ? ease(t, K22 - 0.25, K22) : Math.max(0, 1 - Math.max(0, u - 0.25) / 0.3), cu = Math.max(0, u); ST = { ham: [9.5, 0, 6.2], chip: u > 0 ? [9.3 - 1.76 * cu, 1.0 + 5.2 * cu - 2.0 * cu * cu, 6.6 + 7.0 * cu] : null, chipS: 0.26 + 0.5 * cu, shk: u > 0 ? u : -1, shkP: [9.6, 0.7, 6.4], shkS: 0.32 }; FLASH = u > 0 && u < 0.05 ? 0.4 : 0; beast(gA[0], 11.9, 6.0, { kick: k, eyes: t > Wq(22, 8) - 0.2 && k < 0.5 ? 'closed' : 'wide', talk: t < Wq(22, 8) ? 0.4 * Math.abs(Math.sin(t * 6)) : 0 }, 0, 0.12 * k); stand(tA, 8.2, 3.6, { look: [10, 9], armL: u > 0.1 ? 'facepalm' : 'hip', armR: u > 0.1 ? 'surr' : 'down', face: u > 0.05 ? { eyes: 'wide', brows: true, browUp: 14, mouth: 'none', sweat: true } : { eyes: 'bored', brows: true, mouth: 'none' } }); return; }
  // 23: mảnh vỡ rơi; Puddlegulp nhấc lên thành Throg
  const T23 = Wq(23, 3) - 0.05, L23 = Wq(23, 8) - 0.02, Z23 = We(23) + 0.36;
  if (t < T23) { const m = rmp(t, S0(23), T23 - 0.16); ST = { meteor: m, shard: m >= 1 ? 1 : 0, shk: m >= 1 ? t - (T23 - 0.16) : -1, shkP: [0.6, hC(0.6, 2.2), 2.2], shkS: 0.8 }; FLASH = m >= 1 && t < T23 - 0.1 ? 0.35 : 0; return; }
  if (t < Z23) { const [k, h, air] = hops(rmp(t, T23, Wq(23, 6)), 2), up = ease(t, L23, L23 + 0.4); ST = { shard: 1, shardY: 1.75 * up, shardS: 1 - 0.35 * up, rim: ['#9fd0ff', 0.9, 0.5], cvb: t > Z23 - 0.12 ? 1 : 0 }; bC(pC, lerp(-4.6, -0.75, k) + 1.35 * up, 2.5, up > 0.05 ? { view: 'front', eyes: 'wide', mouth: 'open', arms: ['up', 'up'] } : { view: k < 0.98 ? 'side' : 'front', dir: 1, hop: air, eyes: 'wide', mouth: 'line' }, 0.9 * h); return; }
  const u = t - Z23; FLASH = u < 0.08 ? 0.7 : 0; ST = { cvb: u < 0.5 ? 1 - u : 0, burst: u, burstP: [0.6, hC(0.6, 2.5) + 0.2, 2.5], burstS: 1.0, shk: u, shkP: [0.6, hC(0.6, 2.5), 2.5], shkS: 0.9, rim: ['#9fd0ff', 1.0, 0.5] }; bC(thrC, 0.6, 2.5, { eyes: u > 0.9 && blink(t, 0.4) ? 'closed' : 'angry', mouth: u > 1.2 ? 'smile' : 'line' }, 0.05 * Math.abs(Math.sin(t * 2)));
}
const SH = [], dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cut = (t, mood, set, p0c, l0c, p1c, l1c, f0, f1, o = {}) => { const fd = dist3(p0c, l0c), dof = o.dof ?? (fd < 7.6 && f0 <= 40 ? 11 : fd < 9.8 && f0 <= 46 ? 7 : 0), ap = o.ap ?? (dof ? 0 : 0.003); SH.push({ t, set, mood, dof, fov: [f0, f1 ?? f0], ease: 'lin', kf: [[p0c, l0c], [p1c || p0c, l1c || l0c]], kap: [ap, ap], kfd: [fd, dist3(p1c || p0c, l1c || l0c)], shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// máy quay nhiều mốc: K = [[giây, vị trí, điểm nhìn (= điểm nét), fov], …]
const mv = (t, mood, set, K, o = {}) => { const kt = K.map((k) => k[0]); SH.push({ t, set, mood, dof: o.dof ?? 0, fov: [K[0][3], K[K.length - 1][3]], kt, kf: K.map((k) => [k[1], k[2]]), kfov: K.map((k) => k[3]), kap: K.map(() => o.ap ?? 0.004), kfd: K.map((k) => dist3(k[1], k[2])), ease: 'lin', shake: 0.002, on(lt, tt) { directAll(tt); }, ...o }); };
// 0 — cận thấp Thor trước mặt trời, chớp phép, máy rơi xuống con ếch
mv(0, 'ny', 'ny', [[0, [1.0, 0.8, 11.0], [0.05, 2.7, 6], 48], [0.6, [0.6, 1.1, 10.6], [0.0, 2.6, 6], 47], [Wq(0, 5), [0.4, 1.5, 10.2], [0.0, 2.5, 6], 46], [Wq(0, 5) + 0.28, [0.35, 1.5, 10.1], [0.1, 1.9, 6], 46], [Wq(0, 7) + 0.15, [0.4, 0.55, 9.8], [0.3, 0.6, 6], 42], [S0(1), [0.15, 0.5, 9.0], [0.12, 0.62, 6.1], 42]], { roll: [0.06, -0.03], dof: 5 });
// 1 — từ gươm lửa hạ xuống Loki; thấp sau lưng Loki trước ngai
mv(S0(1), 'may', 'may', [[S0(1), [1.9, 7.4, 1.0], [0, 6.2, -7], 50], [Wq(1, 2), [1.3, 4.4, 5.6], [0, 4.4, -3], 48], [Wq(1, 4) + 0.2, [0.5, 2.2, 8.4], [-0.15, 2.7, 1.6], 44], [Wq(1, 8), [0.3, 2.3, 7.5], [-0.15, 2.7, 1.6], 42]], { roll: [0.1, -0.02], dof: 4 });
mv(Wq(1, 8) - 0.05, 'as', 'as', [[Wq(1, 8) - 0.05, [1.3, 0.8, -3.0], [-0.1, 4.6, -19], 56], [S0(2), [0.5, 1.1, -4.0], [-0.2, 5.0, -19], 52]], { roll: [-0.05, 0.03] });
// 2 — cần trục từ trời hạ xuống đại lộ; thấp sau gạch vụn
mv(S0(2), 'ny', 'ny', [[S0(2), [-3.4, 21, 15], [0.5, 14, -60], 52], [Wq(2, 5), [-2.6, 12, 15], [0.2, 7, -20], 52], [Wq(2, 10), [-1.2, 2.4, 10.6], [0.1, 2.7, 0], 50]], { roll: [-0.05, 0.02] });
mv(Wq(2, 10) - 0.05, 'ny', 'ny', [[Wq(2, 10) - 0.05, [2.2, 0.42, 12.0], [0.5, 2.3, 3], 48], [Wq(2, 15), [1.5, 0.7, 11.8], [0.55, 2.4, 5], 48], [S0(3), [1.2, 0.9, 11.4], [0.6, 2.5, 5.6], 47]], { roll: [0.06, -0.03], dof: 4, shake: 0.004 });
// 3
mv(S0(3), 'may', 'may', [[S0(3), [0.6, 2.0, 7.4], [-1.9, 2.8, 0.2], 46], [Wq(3, 5), [-1.6, 2.5, 7.6], [-1.95, 2.8, 0.2], 46]], { roll: [-0.08, 0.06], dof: 4 });
mv(Wq(3, 5) - 0.02, 'ny', 'ny', [[Wq(3, 5) - 0.02, [-2.2, 1.0, 12.0], [-3.2, 3.9, 4], 52], [Wq(3, 8), [-2.8, 1.5, 10.2], [-3.35, 2.3, 5.2], 46], [Wq(3, 10), [-3.1, 2.1, 8.6], [-3.35, 2.5, 5.2], 42]], { roll: [0.08, -0.03], dof: 4, shake: 0.006 });
mv(Wq(3, 10) - 0.05, 'ny', 'ny', [[Wq(3, 10) - 0.05, [-0.8, 1.3, 12.4], [0.2, 2.3, 5], 46], [Wq(3, 12), [0.3, 1.5, 11.6], [0.5, 2.5, 5], 44], [S0(4), [0.7, 1.8, 10.4], [0.5, 2.6, 5], 43]], { roll: [-0.06, 0.03], dof: 4 });
// 4
mv(S0(4), 'ny', 'ny', [[S0(4), [0.7, 1.8, 10.4], [0.5, 2.6, 5], 43], [Wq(4, 1), [0.7, 1.8, 10.4], [0.6, 2.4, 5], 43], [Wq(4, 3), [1.2, 0.6, 9.0], [0.95, 0.9, 5], 46], [Wq(4, 5), [1.2, 0.5, 8.5], [1.0, 0.7, 5.1], 45]], { roll: [0.03, -0.06], dof: 4, shake: 0.006 });
mv(Wq(4, 5) - 0.05, 'ny', 'ny', [[Wq(4, 5) - 0.05, [1.5, 0.34, 8.0], [0.1, 2.0, 3.6], 60], [S0(5), [1.2, 0.3, 7.5], [0.25, 1.7, 3.8], 58]], { roll: [-0.1, -0.05] });
// 5
mv(S0(5), 'bep', 'bep', [[S0(5), [-5.4, 7.0, 15.6], [-6.2, 7.2, 6], 46], [Wq(5, 6), [-0.8, 7.1, 15.2], [-1.0, 7.2, 6], 46]], { roll: [0.05, -0.04], dof: 5 });
mv(Wq(5, 6) - 0.05, 'bep', 'bep', [[Wq(5, 6) - 0.05, [1.8, 10.6, 14.8], [-0.4, 6.2, 4.6], 58], [We(5) + 0.1, [-0.4, 13.8, 16.6], [-0.5, 6.0, 4.4], 60], [S0(6), [-0.4, 14.0, 16.8], [-0.5, 6.0, 4.4], 60]], { roll: [-0.06, 0.02] });
// 6
mv(S0(6), 'bep', 'bep', [[S0(6), [-2.2, 7.4, 15.4], [0.4, 9.4, -2], 56], [Wq(6, 5), [-0.4, 8.2, 14.2], [0.6, 8.6, -2], 54]], { roll: [0.07, -0.03], dof: 3 });
mv(Wq(6, 5) - 0.05, 'bep', 'bep', [[Wq(6, 5) - 0.05, [0.4, 1.4, 22.6], [0.2, 4.6, 8], 56], [S0(7), [1.0, 1.3, 25.4], [0.5, 4.8, 10], 56]], { roll: [-0.08, 0.05], shake: 0.006 });
// 7
mv(S0(7), 'cv', 'cv', [[S0(7), [-2.6, 1.2, 12.6], [-2.4, 1.6, 6], 50], [Wq(7, 4), [2.2, 1.3, 12.6], [1.8, 1.7, 6], 50]], { roll: [0.06, -0.04], dof: 6, shake: 0.004 });
mv(Wq(7, 4) - 0.05, 'cv', 'cv', [[Wq(7, 4) - 0.05, [0.5, 2.2, 11.8], [0.15, 1.6, 2], 56], [Wq(7, 10), [0.4, 3.6, 12.4], [0.1, 1.3, 2], 56], [S0(8), [0.1, 4.0, 11.4], [0.1, 1.2, 2.2], 56]], { roll: [0.04, -0.04], shake: 0.004 });
// 8
mv(S0(8), 'cvc', 'cv', [[S0(8), [-0.6, 1.4, 10.8], [-2.8, 1.5, 3], 46], [Wq(8, 7), [-1.6, 1.7, 9.2], [-2.8, 1.6, 3.2], 44]], { roll: [-0.04, 0.03], dof: 5 });
mv(Wq(8, 7) - 0.05, 'cvc', 'cv', [[Wq(8, 7) - 0.05, [-2.0, 1.6, 12.0], [-0.2, 1.8, 1], 56], [Wq(8, 11), [0.6, 1.8, 9.6], [1.8, 1.6, 0.8], 50], [S0(9), [2.0, 2.0, 7.6], [2.3, 1.5, 0.9], 46]], { roll: [0.05, -0.05], dof: 3 });
// 9
mv(S0(9), 'cv', 'cv', [[S0(9), [0.2, 2.4, 13.6], [0.05, 1.6, 2.6], 56], [Wq(9, 3), [0.1, 1.7, 11.2], [0.05, 1.3, 2.6], 50], [Wq(9, 5), [0.1, 1.3, 7.4], [0.05, 1.15, 2.6], 40], [S0(10), [0.1, 1.25, 6.7], [0.05, 1.15, 2.6], 38]], { roll: [0.03, 0], dof: 5 });
// 10
mv(S0(10), 'cv', 'cv', [[S0(10), [0.7, 1.5, 11.8], [0.1, 4.3, 1.4], 60], [Wq(10, 8), [-0.2, 1.7, 10.4], [0.1, 2.9, 2], 54]], { roll: [-0.05, 0.03], dof: 2 });
mv(Wq(10, 8) - 0.05, 'cv', 'cv', [[Wq(10, 8) - 0.05, [-1.2, 6.0, 13.4], [0.1, 0.7, 3.6], 58], [S0(11), [1.0, 7.0, 12.4], [0.15, 0.7, 3.6], 56]], { roll: [0.07, -0.05], dof: 2 });
// 11
mv(S0(11), 'cong', 'cong', [[S0(11), [-0.8, 0.4, 10.6], [-2.3, 8.0, 2.4], 58], [Wq(11, 4) - 0.6, [-1.2, 0.7, 10.5], [-2.2, 4.4, 2.4], 57], [Wq(11, 4) - 0.42, [-1.4, 0.9, 10.4], [-2.2, 1.6, 2.4], 56], [Wq(11, 4), [-1.6, 1.0, 10.2], [-2.2, 1.4, 2.4], 54]], { roll: [0.08, -0.04], dof: 2 });
mv(Wq(11, 4) - 0.05, 'cong', 'cong', [[Wq(11, 4) - 0.05, [-2.4, 2.6, 4.6], [0.0, 4.4, -10], 52], [Wq(11, 7), [0.6, 3.0, 4.2], [0.8, 4.2, -10], 52], [S0(12), [2.2, 3.2, 3.4], [2.0, 4.0, -10], 52]], { roll: [-0.08, 0.05], shake: 0.004 });
// 12
mv(S0(12), 'cong', 'cong', [[S0(12), [5.6, 3.0, 2.8], [6.8, 0.6, -10], 54], [S0(13), [5.8, 3.0, 14.4], [6.8, 0.6, 2], 54]], { roll: [0.06, -0.06], shake: 0.008 });
// 13
mv(S0(13), 'cong', 'cong', [[S0(13), [-1.0, 1.8, 13.6], [0.1, 1.2, -1.6], 52], [Wq(13, 3), [-0.4, 1.6, 12.4], [0.1, 2.2, -1.6], 50], [S0(14), [0.3, 1.5, 10.8], [0.1, 2.6, -1.6], 48]], { roll: [-0.06, 0.04], shake: 0.006 });
// 14
mv(S0(14), 'cv', 'cv', [[S0(14), [-3.8, 1.8, 12.4], [-2.5, 2.1, 2.6], 52], [Wq(14, 8), [-1.0, 2.4, 11.8], [-2.2, 1.9, 2.6], 52]], { roll: [0.05, -0.04], dof: 2 });
mv(Wq(14, 8) - 0.05, 'cvc', 'cv', [[Wq(14, 8) - 0.05, [0.9, 1.9, 10.0], [-0.4, 1.8, 4], 48], [S0(15), [0.4, 1.9, 8.8], [0.2, 1.6, 4.4], 44]], { roll: [-0.06, 0.03], dof: 5 });
// 15
mv(S0(15), 'hem', 'hem', [[S0(15), [1.4, 1.6, 4.4], [1.0, 1.4, -1.0], 40], [Wq(15, 3), [0.0, 2.0, 9.0], [0.2, 2.4, -1.2], 48], [Wq(15, 7), [-1.6, 1.2, 12.8], [-0.4, 4.0, -2], 54], [S0(16), [-2.0, 1.1, 13.2], [-0.4, 4.2, -2], 54]], { roll: [0.06, -0.04], dof: 2 });
// 16
mv(S0(16), 'hem', 'hem', [[S0(16), [-3.4, 1.1, 7.8], [-2.2, 1.4, 0.2], 46], [Wq(16, 5), [-2.8, 1.2, 7.0], [-2.1, 1.3, 0.2], 45], [S0(17), [-2.3, 1.1, 6.4], [-2.1, 1.3, 0.2], 45]], { roll: [0.05, -0.08], dof: 4, shake: 0.006 });
// 17
mv(S0(17), 'hem', 'hem', [[S0(17), [-2.4, 1.4, 15.6], [-0.2, 8.6, -2], 58], [Wq(17, 1), [-2.0, 1.4, 15.0], [-0.2, 6.4, -2], 58], [Wq(17, 3), [-1.6, 1.4, 14.2], [-0.4, 5.0, -2], 56]], { roll: [-0.05, 0.06], shake: 0.012 });
mv(Wq(17, 3) - 0.05, 'hem', 'hem', [[Wq(17, 3) - 0.05, [1.8, 1.0, 9.4], [0.6, 1.0, -1.4], 48], [Wq(17, 6), [0.9, 1.3, 12.6], [0.6, 4.2, -1.4], 50], [Wq(17, 8), [0.2, 1.6, 17.6], [0.6, 7.2, -1.4], 54], [S0(18), [0.0, 2.0, 19.6], [0.6, 7.2, -1.4], 54]], { roll: [0.08, -0.03], shake: 0.006 });
// 18
mv(S0(18), 'hem', 'hem', [[S0(18), [2.8, 2.6, 14.2], [0.2, 5.0, -1], 50], [Wq(18, 3), [1.4, 2.8, 13.0], [0.1, 5.2, -1], 48]], { roll: [0.05, -0.02], dof: 2 });
mv(Wq(18, 3) - 0.05, 'hem', 'hem', [[Wq(18, 3) - 0.05, [-2.4, 2.4, 17.0], [-0.9, 4.6, -0.6], 50], [Wq(18, 9), [-1.2, 1.8, 14.6], [-1.2, 3.6, -0.4], 50]], { roll: [-0.05, 0.03] });
mv(Wq(18, 9) - 0.05, 'hem', 'hem', [[Wq(18, 9) - 0.05, [-0.6, 5.0, 14.8], [0.9, 7.6, -1.4], 48], [S0(19), [0.8, 7.6, 11.4], [1.5, 9.4, -1.4], 46]], { roll: [0.05, -0.05], dof: 2 });
// 19
mv(S0(19), 'may', 'may', [[S0(19), [1.0, 1.6, 8.6], [-1.6, 2.7, 0.2], 48], [Wq(19, 7), [-0.4, 2.2, 7.6], [-1.7, 2.8, 0.2], 46]], { roll: [0.08, -0.05], dof: 4 });
mv(Wq(19, 7) - 0.05, 'may', 'may', [[Wq(19, 7) - 0.05, [0.3, 2.2, 10.4], [-0.15, 2.7, 1.6], 34], [Wq(19, 9), [0.2, 2.5, 5.4], [-0.15, 2.8, 1.6], 58], [S0(20), [0.2, 2.6, 4.9], [-0.15, 2.85, 1.6], 60]], { roll: [0, 0.07], dof: 2 });
// 20
mv(S0(20), 'as', 'as', [[S0(20), [1.6, 1.4, 15.0], [0.1, 3.4, -8], 56], [Wq(20, 6), [1.3, 1.5, 1.0], [0.1, 3.0, -10], 58]], { roll: [0.06, -0.05], shake: 0.01 });
mv(Wq(20, 6) - 0.05, 'as', 'as', [[Wq(20, 6) - 0.05, [-0.6, 1.3, 1.6], [-0.4, 2.5, -7], 54], [Wq(20, 8), [0.4, 1.2, 1.0], [0.4, 2.5, -7], 52], [S0(21), [1.6, 1.5, 1.8], [1.5, 2.8, -7], 54]], { roll: [-0.05, 0.12], shake: 0.014 });
// 21
mv(S0(21), 'may', 'may', [[S0(21), [2.6, 1.2, 11.8], [0.8, 4.6, -3], 56], [Wq(21, 3), [1.4, 1.4, 11.0], [0.6, 4.6, -3], 56], [Wq(21, 9), [0.2, 1.8, 10.2], [0.5, 3.8, -2], 54]], { roll: [-0.08, 0.06], shake: 0.01 });
mv(Wq(21, 9) - 0.05, 'as', 'as', [[Wq(21, 9) - 0.05, [-1.4, 1.0, 9.6], [0, 2.8, 2], 50], [Wq(21, 13), [-0.4, 1.1, 9.0], [0, 2.8, 2], 50], [S0(22), [0.6, 1.3, 9.4], [0, 3.0, 2], 52]], { roll: [0.05, -0.03], dof: 2 });
// 22
mv(S0(22), 'as', 'as', [[S0(22), [7.8, 1.5, 18.2], [9.2, 2.8, 5], 52], [Wq(22, 5), [9.4, 1.6, 17.6], [9.9, 2.6, 5], 52]], { roll: [-0.05, 0.03], dof: 2 });
mv(Wq(22, 5) - 0.05, 'as', 'as', [[Wq(22, 5) - 0.05, [11.4, 1.2, 16.2], [10.7, 2.1, 5.6], 50], [Wq(22, 11), [10.9, 1.1, 15.4], [10.5, 2.0, 5.6], 50], [S0(23), [10.0, 1.5, 16.0], [10.0, 2.7, 5.6], 52]], { roll: [0.04, -0.07], shake: 0.006 });
// 23
mv(S0(23), 'cvd', 'cv', [[S0(23), [0.4, 1.6, 13.4], [-5, 16, -14], 56], [Wq(23, 3), [0.4, 1.8, 12.2], [0.4, 2.4, 1], 54]], { roll: [-0.08, 0.02], shake: 0.006 });
mv(Wq(23, 3) - 0.05, 'cvd', 'cv', [[Wq(23, 3) - 0.05, [-0.2, 1.8, 10.8], [-0.9, 1.5, 2.2], 48], [Wq(23, 7), [0.9, 1.8, 9.2], [0.1, 1.5, 2.2], 44], [We(23) + 0.36, [0.9, 1.8, 8.4], [0.5, 1.9, 2.3], 42]], { roll: [0.04, -0.02], dof: 4 });
mv(We(23) + 0.36, 'cvd', 'cv', [[We(23) + 0.36, [1.6, 1.8, 10.0], [0.6, 2.1, 2.4], 50], [DURATION - 0.9, [0.5, 1.9, 7.8], [0.6, 1.8, 2.5], 44], [DURATION, [0.5, 1.9, 7.5], [0.6, 1.8, 2.5], 43]], { roll: [0.08, -0.02], dof: 3 });
SH.forEach((s, i) => { if (i && s.t <= SH[i - 1].t + 0.3) throw new Error('canh ' + i + ' qua ngan: ' + SH[i - 1].t.toFixed(2) + ' -> ' + s.t.toFixed(2)); });
const SHOTS = SH; SHOTS.forEach((s, i) => { s.i = i; s.dur = (SHOTS[i + 1] ? SHOTS[i + 1].t : DURATION) - s.t; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 6000));
