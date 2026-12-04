// ====== cảnh quay tập 5 "Bỏng thì hai mươi phút" ======
let FLASH = 0, RICE = 1, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
let KET = 0, FX = null, TAPON = 0;
// lớp phủ 2D (dấu X, đồng hồ, mặt cắt da, thẻ minh hoạ) vẽ trên khung hình 1080x1920, nằm dưới phụ đề
const fxC = document.createElement('canvas'); fxC.width = 1080; fxC.height = 1920; fxC.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; document.getElementById('stage').insertBefore(fxC, document.getElementById('cap')); const fxG = fxC.getContext('2d');
function fxDraw(t, lt, sh) { fxG.clearRect(0, 0, 1080, 1920); if (FX) FX(fxG, t, lt); }
const na = makeChar(A, NA, NAVAR, 2.0), ba = makeChar(A, BA, BAVAR, 2.75), bac = makeChar(A, BAC, HXVAR, 2.75), chu = makeChar(A, CHU, HXVAR, 2.82);
const SW = TL.sents.map((s) => TL.words.filter((w) => w.s === s.i));
const Wt = (s, n = 0) => SW[s][Math.min(n, SW[s].length - 1)].start - 0.06;
const cam = (lx, y, lz) => HV(lx, y, lz);
const push = (p, l, k) => [[p, l], [p.map((v, i) => v + (l[i] - v) * k), l]];
const bump = (t, T0, h = 0.16, d = 0.3) => (t > T0 && t < T0 + d ? Math.sin((t - T0) / d * Math.PI) * h : 0);
const hs = (c, lx, lz, e, o = {}, dy = 0) => { const [x, z] = HP(lx, lz); c.show(x, z, e, { ...o, y: land(x, z) + dy }); };
const swT = (t, T0, a, b, d = 0.26) => (t < T0 ? [a, {}] : [b, { from: a, k: (t - T0) / d }]);
const pk = (t, T0, d = 0.22) => clamp01((t - T0) / d);
const P2 = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const propPt = (c, h = 1.62, k = 0.5) => { const r = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); return P2(c.x + r.x * k, c.y + h, c.z + r.z * k); };
// đặt nhân vật sao cho bàn tay phải (tư thế 'out') nằm đúng dưới miệng vòi, theo hướng máy quay của cảnh
const HANDK = 0.275;
const atTap = (c, shot, e, o = {}) => { const [p, l] = shot.kf[0], f = new THREE.Vector3(l[0] - p[0], 0, l[2] - p[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x), k = c.Hc * HANDK; c.show(TAPW.x - r.x * k - f.x * 0.14, TAPW.z - r.z * k - f.z * 0.14, e, o); };
const close = (lx, lz, y = 1.95, k = 0.08) => push(cam(lx + 0.6, y + 0.05, lz + 5.4), cam(lx, y, lz), k);
const TAPM = push(cam(0.2, 1.9, 10.6), cam(1.75, 1.35, 3.0), 0.05), TAPC = push(cam(2.75, 1.45, 7.2), cam(2.5, 1.15, 3.0), 0.05);
const YARD2 = push(cam(0.45, 2.0, 11.6), cam(0.4, 1.5, 4.5), 0.06);
const TRAMK = [[[-22.5, 2.5, 15.2], [-38, 2.7, 12.5]], [[-23.2, 2.5, 15.0], [-38, 2.7, 12.5]]];
const BAP = [1.35, 4.3], BACP = [0.3, 4.2], CHUP = [1.75, 4.7], BA3 = [-1.15, 4.7];
// đồng hồ 20 phút: chạy từ lúc "hai mươi phút" (câu 11), về 00:00 ở câu 29
const T11 = Wt(11, 3), T29 = Wt(29) - 0.15, T29e = Wt(29, 7) - 0.1;
const tsec = (t) => (t < T29 ? Math.max(200, 1200 - (t - T11) * 22) : lerp(180, 0, smooth((t - T29) / (T29e - T29))));
const timerTop = (g, t, T0 = -9) => fxPop(g, 540, 300, pk(t, T0), () => fxTimer(g, 540, 300, 150, tsec(t), Math.sin(t * 6.283)));
const xAt = (g, c, t, T0, s = 170, h, k) => { const [x, y] = propPt(c, h, k); fxX(g, x, y, s, pk(t, T0, 0.3)); };
const skinFX = (g, t) => { fxDim(g, 0.5); const T0 = Wt(14) - 0.15, heat = 0.35 * smooth((t - T0) / 0.6) + 0.65 * smooth((t - Wt(15)) / Math.max(0.5, Wt(16) - Wt(15) - 0.3)), cool = 0.9 * smooth((t - Wt(16) - 0.1) / 1.3);
  fxPop(g, 540, 700, pk(t, T0, 0.3), () => fxSkin(g, 90, 320, 900, 760, heat, cool, t)); };

const SHOTS = [
  // --- câu 0: bé Na làm đổ ấm nước sôi lên tay ---
  { t: 0, set: 'lang', mood: 'green', fov: [40, 37], kf: push(cam(-0.9, 2.0, 11.5), cam(-1.2, 1.2, 4.0), 0.1),
    on(lt, t) { const T0 = Wt(0, 3); KET = t > T0 ? 1 : 0; const [e, o] = swT(t, T0, 'idle', 'hurt', 0.16); hs(na, -1.0, 4.6, e, { ...o, turn: t < T0 ? -0.5 : 0.15, ...(t < T0 ? { over: { pose: { armL: 'reach' }, face: { eyes: 'dot', mouth: 'o' } } } : {}) }, bump(t, T0, 0.28, 0.35)); } },
  { t: Wt(0, 6), set: 'lang', mood: 'green', fov: [32, 28], shake: 0.006, kf: close(-1.0, 4.6, 1.4),
    on(lt) { KET = 1; hs(na, -1.0, 4.6, 'hurt', { turn: 0.1 + 0.08 * Math.sin(lt * 16) }); } },
  // --- câu 1: bà chạy đi lấy kem đánh răng ---
  { t: Wt(1) - 0.15, set: 'lang', mood: 'green', fov: [42, 40], kf: push(cam(0.4, 2.2, 12.4), cam(0.3, 1.4, 4.4), 0.06),
    on(lt) { KET = 1; hs(na, -1.0, 4.6, 'ouch', { turn: 0.3 }); const k = smooth(lt / 0.7); hs(ba, lerp(3.4, BAP[0], k), BAP[1], 'panic', { turn: k < 1 ? -1.2 : -0.5, ...(k < 1 ? { walk: lt * 12, hop: 0.03, hopF: 12 } : {}) }); } },
  { t: Wt(1, 4) - 0.05, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...BAP),
    on(lt, t) { KET = 1; const [e, o] = swT(t, Wt(1, 4) + 0.05, 'panic', 'tube', 0.2); hs(ba, ...BAP, e, { ...o, turn: -0.25 }, bump(t, Wt(1, 4) + 0.05)); } },
  // --- câu 2: bác hàng xóm bảo: bôi nước mắm ---
  { t: Wt(2) - 0.1, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...BACP),
    on(lt, t) { KET = 1; hs(bac, ...BACP, 'bottle', { turn: 0.1, nod: 0.05 * Math.sin(lt * 10) }, bump(t, Wt(2, 4))); } },
  // --- câu 3: chú bên cạnh bảo: chườm đá ---
  { t: Wt(3) - 0.1, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...CHUP),
    on(lt, t) { KET = 1; hs(chu, ...CHUP, 'ice', { turn: -0.15, nod: 0.05 * Math.sin(lt * 10) }, bump(t, Wt(3, 4))); } },
  // --- câu 4: cả ba cách đều sai ---
  { t: Wt(4) - 0.15, set: 'lang', mood: 'green', fov: [50, 47], kf: push(cam(0.3, 2.0, 12.6), cam(0.3, 1.5, 4.3), 0.06),
    on(lt, t) { KET = 1; const T0 = Wt(4, 4) - 0.05; [[ba, BA3, 'tube', 'oops', 0.3], [bac, BACP, 'bottle', 'bottleX', 0], [chu, CHUP, 'ice', 'iceX', -0.3]].forEach(([c, p, a, b, tu], i) => { const [e, o] = swT(t, T0 + i * 0.14 + 0.1, a, b, 0.2); hs(c, ...p, e, { ...o, turn: tu }); });
      FX = (g) => { xAt(g, ba, t, T0); xAt(g, bac, t, T0 + 0.14); xAt(g, chu, t, T0 + 0.28, 170, 1.3, 0); }; } },
  // --- câu 5: kem đánh răng giữ sức nóng lại trong da ---
  { t: Wt(5) - 0.1, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...BAP),
    on(lt, t) { KET = 1; hs(ba, ...BAP, 'oops', { turn: -0.2 }); FX = (g) => { xAt(g, ba, t, -9, 210); fxPop(g, 540, 330, pk(t, Wt(5, 3)), () => fxSkin(g, 250, 130, 580, 400, 0.85 + 0.1 * Math.sin(t * 5), 0, t, false)); }; } },
  // --- câu 6: nước mắm không vô trùng, dễ gây nhiễm trùng ---
  { t: Wt(6) - 0.1, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...BACP),
    on(lt, t) { KET = 1; hs(bac, ...BACP, 'bottleX', { turn: 0.1, hturn: 0.1 + 0.3 * Math.sin(lt * 5) }); FX = (g) => xAt(g, bac, t, -9, 210); } },
  // --- câu 7: đá lạnh làm da tổn thương thêm ---
  { t: Wt(7) - 0.1, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...CHUP),
    on(lt, t) { KET = 1; hs(chu, ...CHUP, 'iceX', { turn: -0.15 }); FX = (g) => xAt(g, chu, t, -9, 210, 1.3, 0); } },
  // --- câu 8: việc đúng chỉ có một ---
  { t: Wt(8) - 0.2, set: 'lang', mood: 'green', fov: [34, 27], kf: close(-1.0, 4.6, 1.4, 0.12),
    on(lt) { KET = 1; hs(na, -1.0, 4.6, 'ouch', { turn: 0.1 }); } },
  // --- câu 9: xả tay dưới vòi nước mát ---
  { t: Wt(9) - 0.15, set: 'lang', mood: 'green', fov: [40, 38], kf: TAPM,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tap', { turn: 0.15 }); hs(ba, 0.5, 3.2, 'guide', { turn: 0.5 }); FX = (g) => fxOK(g, 860, 330, 190, pk(t, Wt(9, 3), 0.3)); } },
  // --- câu 10: nước sạch, mát vừa, chảy nhẹ ---
  { t: Wt(10) - 0.1, set: 'lang', mood: 'green', fov: [30, 28], kf: TAPC,
    on() { KET = 2; TAPON = 1; atTap(na, this, 'tapcalm', { turn: 0.1 }); } },
  // --- câu 11: giữ như thế hai mươi phút ---
  { t: Wt(11) - 0.1, set: 'lang', mood: 'green', fov: [40, 38], kf: TAPM,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapcalm', { turn: 0.15 }); hs(ba, 0.5, 3.2, 'watch', { turn: 0.5 }); FX = (g) => timerTop(g, t, T11); } },
  // --- câu 12: hai mươi phút. Không phải hai phút ---
  { t: Wt(12) - 0.1, set: 'lang', mood: 'green', fov: [30, 28], kf: TAPC,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapcalm', { turn: 0.1 });
      FX = (g) => { fxDim(g, 0.38); fxPop(g, 540, 520, pk(t, Wt(12) - 0.05), () => fxTimer(g, 540, 520, 270, 1200, Math.sin(t * 9))); fxOK(g, 910, 380, 150, pk(t, Wt(12, 1), 0.3));
        const T1 = Wt(12, 3); fxPop(g, 540, 930, pk(t, T1), () => fxTimer(g, 540, 930, 150, 120)); fxX(g, 760, 930, 130, pk(t, T1 + 0.15, 0.3)); }; } },
  // --- câu 13: vì sao lâu vậy? ---
  { t: Wt(13) - 0.15, set: 'lang', mood: 'green', fov: [45, 42], kf: push(cam(1.2, 2.0, 11.2), cam(1.0, 1.75, 4.5), 0.07),
    on(lt, t) { KET = 2; hs(bac, 0.4, 4.4, 'learn', { turn: 0.25, hturn: 0.25 + 0.3 * Math.sin(lt * 4) }); hs(chu, 1.65, 4.7, 'learn', { turn: -0.3, hturn: -0.3 - 0.3 * Math.sin(lt * 4 + 1) });
      FX = (g) => fxPop(g, 540, 330, pk(t, Wt(13, 2)), () => { g.font = '900 300px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 40; g.strokeStyle = '#17171c'; g.strokeText('?', 540, 330); g.fillStyle = '#ffd23a'; g.fillText('?', 540, 330); }); } },
  // --- câu 14-16: sức nóng vẫn còn trong da → ăn sâu xuống → nước mát kéo ra ---
  { t: Wt(14) - 0.15, set: 'lang', mood: 'green', fov: [30, 28], ease: 'lin', kf: TAPC,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tap', { turn: 0.1 }); FX = (g) => skinFX(g, t); } },
  // --- câu 17: vết bỏng nông hơn, đỡ đau hơn, ít sẹo hơn ---
  { t: Wt(17) - 0.1, set: 'lang', mood: 'green', fov: [30, 28], kf: TAPC,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapok', { turn: 0.1 }); FX = (g) => [[0, 250], [4, 540], [7, 830]].forEach(([n, x]) => fxOK(g, x, 300, 170, pk(t, Wt(17, n), 0.3))); } },
  // --- câu 18: trong lúc xả, tháo nhẫn, vòng, đồng hồ ---
  { t: Wt(18) - 0.15, set: 'lang', mood: 'green', fov: [40, 38], kf: TAPM,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapcalm', { turn: 0.15 }); hs(ba, 0.5, 3.2, 'guide', { turn: 0.5 });
      FX = (g) => [['ring', 4, 220], ['bangle', 5, 540], ['watch', 6, 860]].forEach(([kind, n, x]) => fxPop(g, x, 310, pk(t, Wt(18, n)), () => { fxCard(g, x - 135, 175, 270, 270); fxJewel(g, x, 310, 150, kind); })); } },
  // --- câu 19: vì tay sẽ sưng lên rất nhanh ---
  { t: Wt(19) - 0.1, set: 'lang', mood: 'green', fov: [30, 28], kf: TAPC,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tap', { turn: 0.1 });
      FX = (g) => { fxDim(g, 0.45); fxPop(g, 540, 640, pk(t, Wt(19) - 0.05), () => { fxCard(g, 290, 300, 500, 680); fxFinger(g, 540, 660, 300, smooth((t - Wt(19, 3)) / 0.9), t); }); }; } },
  // --- câu 20: áo dính vào da thì đừng giật ra ---
  { t: Wt(20) - 0.15, set: 'lang', mood: 'green', fov: [40, 38], kf: TAPM,
    on(lt, t) { KET = 2; TAPON = 1; const T0 = Wt(20, 5); atTap(na, this, 'tap', { turn: 0.15 }); const [e, o] = swT(t, T0, 'panic', 'watch', 0.25); hs(ba, 0.75, 3.2, e, { ...o, turn: 0.7, ...(t < T0 ? { over: { pose: { armL: 'down', armR: 'reach' }, face: { eyes: 'dot', mouth: 'flat', sweat: false, browUp: 0 } } } : {}) });
      FX = (g) => { timerTop(g, t); const [x, y] = P2((na.x + ba.x) / 2, na.y + 1.25, (na.z + ba.z) / 2); fxX(g, x, y, 190, pk(t, T0, 0.3)); }; } },
  // --- câu 21: xả xong, che vết bỏng bằng vải sạch ---
  { t: Wt(21) - 0.15, set: 'lang', mood: 'green', fov: [38, 35], kf: YARD2,
    on(lt, t) { KET = 2; hs(na, -0.15, 4.6, 'wrap', { turn: 0.1 }, bump(t, Wt(21, 6))); hs(ba, 1.35, 4.4, 'glad', { turn: -0.3 }); FX = (g) => fxOK(g, 860, 330, 190, pk(t, Wt(21, 6), 0.3)); } },
  // --- câu 22: đừng chọc vỡ bọng nước ---
  { t: Wt(22) - 0.1, set: 'lang', mood: 'green', fov: [35, 34], kf: YARD2,
    on(lt, t) { KET = 2; hs(na, -0.15, 4.6, 'wrap', { turn: 0.1 }); hs(ba, 1.35, 4.4, 'glad', { turn: -0.3 });
      FX = (g) => { fxDim(g, 0.5); fxPop(g, 540, 660, pk(t, Wt(22) - 0.05), () => { fxCard(g, 150, 330, 780, 640); fxBlister(g, 500, 760, 230, smooth((t - Wt(22, 1)) / 0.7)); }); fxX(g, 540, 660, 330, pk(t, Wt(22, 2) + 0.1, 0.3)); }; } },
  // --- câu 23: khi nào phải đi viện? ---
  { t: Wt(23) - 0.25, set: 'lang', mood: 'green', fov: [46, 40], kf: [[[-19.5, 3.4, 16.2], [-38, 2.9, 12.5]], TRAMK[0]], on() {} },
  // --- câu 24: vết bỏng to hơn bàn tay người bị ---
  { t: Wt(24) - 0.1, set: 'lang', mood: 'green', fov: [40, 39], kf: TRAMK,
    on(lt, t) { FX = (g) => { fxDim(g, 0.5); fxPop(g, 540, 660, pk(t, Wt(24) - 0.05), () => { fxCard(g, 150, 300, 780, 720); fxBlob(g, 540, 690, 70 + 240 * smooth((t - Wt(24, 2)) / 0.8), t); fxHand(g, 540, 720, 250); }); }; } },
  // --- câu 25: bỏng ở mặt, bàn tay, khớp, chỗ kín ---
  { t: Wt(25) - 0.1, set: 'lang', mood: 'green', fov: [39, 38], kf: TRAMK,
    on(lt, t) { FX = (g) => { fxDim(g, 0.5); fxCard(g, 190, 250, 700, 860); fxBody(g, 540, 640, 290, [2, 3, 5, 6].reduce((s, n) => s + pk(t, Wt(25, n), 0.2), 0), t); }; } },
  // --- câu 26: hoặc người bị là trẻ nhỏ, người già ---
  { t: Wt(26) - 0.1, set: 'lang', mood: 'green', fov: [38, 36], kf: YARD2,
    on(lt, t) { KET = 2; hs(na, -0.15, 4.6, 'wrap', { turn: 0.1 }, bump(t, Wt(26, 4), 0.22)); hs(ba, 1.35, 4.4, 'glad', { turn: -0.3 }, bump(t, Wt(26, 6), 0.16)); } },
  // --- câu 27: xả càng sớm càng tốt. Đừng mất thời gian đi tìm thuốc bôi ---
  { t: Wt(27) - 0.15, set: 'lang', mood: 'green', fov: [30, 28], kf: TAPC,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapok', { turn: 0.1 }); FX = (g) => fxOK(g, 860, 330, 190, pk(t, Wt(27, 2), 0.3)); } },
  { t: Wt(27, 5) - 0.08, set: 'lang', mood: 'green', fov: [34, 31], kf: close(...BAP),
    on(lt, t) { KET = 2; const T0 = Wt(27, 10); const [e, o] = swT(t, T0, 'tube', 'oops', 0.2); hs(ba, ...BAP, e, { ...o, turn: -0.2, hturn: t < T0 ? -0.2 + 0.5 * Math.sin(lt * 6) : -0.2 }); FX = (g) => xAt(g, ba, t, T0, 210); } },
  // --- câu 28: bà cất tuýp kem đánh răng đi ---
  { t: Wt(28) - 0.1, set: 'lang', mood: 'green', fov: [33, 31], kf: close(...BAP, 1.95, 0.04),
    on(lt, t) { KET = 2; const [e, o] = swT(t, Wt(28, 1), 'tube', 'away', 0.3); hs(ba, ...BAP, e, { ...o, turn: -0.2 }); } },
  // --- câu 29: bé Na xả tay đủ hai mươi phút, rồi bà đưa ra trạm xá ---
  { t: T29, set: 'lang', mood: 'green', fov: [40, 38], kf: TAPM,
    on(lt, t) { KET = 2; TAPON = 1; atTap(na, this, 'tapok', { turn: 0.15 }); hs(ba, 0.5, 3.2, t > T29e ? 'glad' : 'watch', { turn: 0.5 }); FX = (g) => { timerTop(g, t); fxOK(g, 880, 300, 150, pk(t, T29e, 0.3)); }; } },
  { t: Wt(29, 8) - 0.05, set: 'lang', mood: 'green', fov: [40, 38], ease: 'lin', kf: TRAMK,
    on(lt) { const z = 14.9 - lt * 0.8; ba.show(-33.5, z, 'glad', { turn: 1.5, walk: lt * 7, hop: 0.03, hopF: 7 }); na.show(-33.3, z - 1.15, 'walk', { turn: 1.5, walk: lt * 9, hop: 0.04, hopF: 9 }); } },
  // --- câu 30: nhớ nhé: bỏng thì nước mát, hai mươi phút ---
  { t: Wt(30) - 0.2, set: 'lang', mood: 'green', fov: [36, 31], kf: [[[-24, 2.3, 13.5], [-38, 2.3, 12.6]], [[-25.2, 2.2, 13.4], [-38, 2.25, 12.6]]],
    on(lt, t) { ba.show(-33.5, 13.3, 'glad', { turn: 0.15 }); na.show(-33.3, 12.0, 'wrap', { turn: -0.1, over: { pose: { armL: 'wave' }, face: { eyes: 'happy', mouth: 'laugh' } } }, ); na.y += bump(t, Wt(30, 6), 0.2);
      FX = (g) => { fxPop(g, 470, 300, pk(t, Wt(30, 6)), () => fxTimer(g, 470, 300, 190, 1200, Math.sin(t * 8))); fxOK(g, 880, 300, 160, pk(t, Wt(30, 8), 0.3)); }; } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));   // chờ ảnh chất liệu tải xong trước khung đầu tiên
