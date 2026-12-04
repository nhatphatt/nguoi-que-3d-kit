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
