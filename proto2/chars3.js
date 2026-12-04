// Bộ vẽ nhân vật người que v2: nét mực tay (run nhẹ, đậm nhạt), đầu to, thân hạt đậu có chi tiết trang phục,
// tay chân có dáng, tóc có lọn. Vẽ ra canvas 900x1400; chân chạm đất ở y=FOOT_Y, đáy thân ở y=SEAT_Y.
// v3: xoay thật quanh trục đứng (turn/hturn, radian) + cúi người (pose.bow) + gật đầu (pose.nod); có lề quanh hình để không xén nón/tóc.
export const PADX = 300, PADT = 260, BASE_H = 1400, CW = 900 + PADX * 2, CH = 1400 + PADT + 20, HEAD = { x: 450, y: 292, rx: 252, ry: 236 };
const FOOT0 = 1352, SEAT0 = 905;
export const FOOT_Y = FOOT0 + PADT, SEAT_Y = SEAT0 + PADT;
export const INK = '#17171c';
// kiểu nét: jit = độ run tay, w = hệ số bề dày, ink = màu mực, shade = độ đậm bóng trên đầu (setStyle để đổi cho cả tập)
const ST = { jit: 1, w: 1, ink: INK, shade: 0.05, lump: 0, fs: 1, limb: 1, eyeY: 0, eyeA: 1, lidW: 1, eyeS: 1 };   // limb = bề dày tay chân, eyeY = dời mắt lên/xuống, eyeA = khoảng cách hai mắt, lidW = bề dày mí   // lump = đầu méo tự nhiên (mỗi người một kiểu), fs = cỡ nét mặt
// v4 (theo số đo kênh mẫu, skill nguoi-que-3d-short): thick = viền dày lên ở phía dưới-phải (0 = đều), noHi = bỏ đốm sáng trong mắt,
// hand = cỡ chấm bàn tay, limbMix = tay chân pha màu áo với mực (0 = mực trơn), bodyGrad = thân tô chuyển sắc mềm thay cho mảng bóng
// v5: cel = độ đậm mảng tối kiểu cel (đầu lưỡi liềm, nửa thân, bóng cằm, bóng vành mũ; 0 = tắt), hair2 = tóc sau đầu dạng khối tròn khi quay (gáy bo tròn, không che mặt)
// v7: lightX = hướng nắng trên màn hình (-1 = từ trái, +1 = từ phải, ~0 = từ trước/sau); celK = độ mạnh bóng theo cường độ nắng. Engine đặt lại mỗi khung.
export function setStyle(o) { Object.assign(ST, o); }
const LX = () => (ST.lightX ?? -1), LS = () => (LX() < 0 ? -1 : 1), CEL = () => (ST.cel || 0) * (ST.celK ?? 1) * (0.45 + 0.55 * Math.min(1, Math.abs(LX())));

// ---- nhiễu có hạt giống: cùng một nhân vật thì nét run y hệt giữa các biểu cảm (không nhảy hình) ----
function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function noise1(seed) { const r = rng(seed), v = Array.from({ length: 64 }, () => r() * 2 - 1); return (x) => { const i = Math.floor(x), f = x - i, a = v[((i % 64) + 64) % 64], b = v[(((i + 1) % 64) + 64) % 64], u = f * f * (3 - 2 * f); return a + (b - a) * u; }; }

const quad = (p0, p1, p2, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (1 - t) ** 2, b = 2 * (1 - t) * t, c = t * t; return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]; });
function smoothClosed(P, seg = 10) { // Catmull-Rom khép kín
  const out = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let j = 0; j < seg; j++) { const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  return out;
}
function smoothOpen(P, seg = 10) { const Q = [P[0], ...P, P[P.length - 1]], out = [];
  for (let i = 1; i < Q.length - 2; i++) { const [p0, p1, p2, p3] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]];
    for (let j = 0; j < seg; j++) { const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  out.push(P[P.length - 1]); return out;
}

export const LEGSET = {
  stand: [[[-52, 0, 0], [-62, 230, 6], [-58, 448, 0]], [[52, 0, 0], [66, 230, 6], [60, 448, 0]]],
  wide: [[[-56, 0, 0], [-108, 220, 0], [-128, 448, 0]], [[56, 0, 0], [112, 220, 0], [132, 448, 0]]],
  cross: [[[-48, 0, 0], [-10, 220, 20], [44, 448, 30]], [[48, 0, 0], [24, 210, -10], [-52, 448, -20]]],
  walk: [[[-48, 0, 0], [-110, 200, 110], [-150, 440, 170]], [[48, 0, 0], [96, 230, -30], [70, 448, -120]]],
  walk2: [[[-48, 0, 0], [-96, 230, -30], [-70, 448, -120]], [[48, 0, 0], [110, 200, 110], [150, 440, 170]]],
  kneebend: [[[-52, 0, 0], [-112, 200, 70], [-66, 448, 0]], [[52, 0, 0], [118, 200, 70], [70, 448, 0]]],
};
export const ARMSET = {
  down: [[26, 150, 0], [18, 300, 12]], hip: [[86, 120, -34], [20, 232, 14]], wave: [[92, -20, 10], [128, -190, 30]],
  point: [[110, 10, 60], [226, -52, 150]], up: [[66, -120, 10], [38, -300, 24]], out: [[112, 70, 40], [214, 96, 90]],
  hold: [[70, 150, 50], [-36, 170, 96]], chin: [[92, 90, 50], [8, -62, 112]], desk: [[84, 110, 60], [58, 236, 140]],
  shrug: [[104, 40, 20], [150, -62, 50]], back: [[40, 120, -50], [-20, 230, -84]], reach: [[130, 60, 80], [262, 28, 170]],
  facepalm: [[90, 20, 60], [-10, -210, 112]], knee: [[60, 150, 70], [34, 300, 120]], low: [[70, 170, 90], [60, 330, 190]],
};
const L = (A, B, k) => (Array.isArray(A) ? A.map((v, i) => L(v, B[i], k)) : A + (B - A) * k);
export const lerpPts = L;
const n3 = (A) => A.map((p) => (typeof p[0] === 'number' ? [p[0], p[1], p[2] || 0] : n3(p)));
const resArm = (n) => (!n ? ARMSET.down : n === 'none' ? null : n3(Array.isArray(n) ? n : ARMSET[n]));
const resLeg = (n) => n3(Array.isArray(n) ? n : LEGSET[n || 'stand']);
// Trộn mượt hai dáng/biểu cảm: số thì nội suy, mắt-miệng đổi ở giữa kèm một cái chớp mắt.
export function blendSpec(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = merge(k < 0.5 ? a : b, {}), pa = a.pose || {}, pb = b.pose || {}, fa = a.face || {}, fb = b.face || {};
  ['lean', 'tilt', 'headX', 'headY', 'bow', 'nod'].forEach((n) => { o.pose[n] = (pa[n] || 0) + ((pb[n] || 0) - (pa[n] || 0)) * k; });
  ['armL', 'armR'].forEach((n) => { const A = resArm(pa[n]), B = resArm(pb[n]); o.pose[n] = A && B ? L(A, B, k) : (k < 0.5 ? (A || 'none') : (B || 'none')); });
  o.pose.legs = L(resLeg(pa.legs), resLeg(pb.legs), k);
  ['look', 'lookY', 'brow', 'browUp', 'mouthX', 'mouthY', 'lidSlant'].forEach((n) => { o.face[n] = (fa[n] || 0) + ((fb[n] || 0) - (fa[n] || 0)) * k; });
  if (k > 0.32 && k < 0.68 && JSON.stringify(fa.eyes) !== JSON.stringify(fb.eyes)) o.face.eyes = 'closed';
  return o;
}

export function drawChar(g, spec) {
  if (spec.custom) { g.save(); spec.custom(g, spec, { LS: LS(), CEL: CEL(), ink: ST.ink }); g.restore(); return; }   // v8: nhân vật vẽ riêng (bò…) dùng chung khung thẻ
  const S = spec.seed || 7, nz = noise1(S), nw = noise1(S + 99);
  let strokeId = 0;
  g.lineCap = g.lineJoin = 'round';
  // nét mực: run nhẹ theo pháp tuyến + bề dày thay đổi dọc nét
  const LIMBC = ST.limbMix ? mixHex((spec.outfit || {}).color || '#444444', ST.ink, ST.limbMix) : INK;
  function ink(pts, w0 = 13, w1 = w0, color = INK, jit = 1.5, closed = false) { jit *= ST.jit; w0 *= ST.w; w1 *= ST.w; if (color === INK) color = ST.ink;
    const id = (strokeId++) * 7.31; let acc = 0; g.strokeStyle = color;
    const P = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; if (i) acc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const o = nz(id + acc / 46) * jit; return [p[0] - dy / L * o, p[1] + dx / L * o, acc];
    });
    if (closed) P.push([P[0][0], P[0][1], acc]);
    let cx0 = 0, cy0 = 0; if (closed && ST.thick) { P.forEach((q) => { cx0 += q[0]; cy0 += q[1]; }); cx0 /= P.length; cy0 /= P.length; }
    for (let i = 1; i < P.length; i++) {
      const u = P[i][2] / (acc || 1), dk = closed && ST.thick ? 1 + ST.thick * Math.cos(Math.atan2(P[i][1] - cy0, P[i][0] - cx0) - (LS() < 0 ? 1.117 : Math.PI - 1.117)) : 1;
      g.lineWidth = Math.max(1.5, (w0 + (w1 - w0) * u) * dk * (1 + 0.16 * ST.jit * nw(id + P[i][2] / 60)));
      g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke();
    }
  }
  const fillPts = (pts, color) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = color; g.fill(); };
  const blob = (cx, cy, rx, ry, k = 0.02, off = 0, n = 90) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + ST.jit * (k * nz(off + i / n * 5) + k * 0.5 * nz(off + 31 + i / n * 11)); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
  const dot = (x, y, r, c = INK) => { if (c === INK) c = ST.ink; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

  g.save(); g.translate(PADX, PADT);
  const o = spec.outfit || {}, pose = spec.pose || {}, f = spec.face || {}, hair = spec.hair || {};
  const lean = pose.lean || 0, bTop = 492, bBot = SEAT0, H0 = bBot - bTop, bx = 450;
  const seated = !!pose.seated;
  // góc: th = thân, hth = đầu (0 = nhìn máy quay, + = quay sang phải màn hình, PI = quay lưng); bow = cúi thân ra trước
  const oy = spec.yaw || 0, th = spec.turn ?? (spec.byaw ?? oy * 0.6) * 0.9, hth = spec.hturn ?? (spec.turn !== undefined ? spec.turn : oy * 0.75);
  const sT = Math.sin(th), cT = Math.cos(th), sH = Math.sin(hth), cH = Math.cos(hth), bow = pose.bow || 0, sb = Math.sin(bow), cbw = Math.cos(bow), nod = (pose.nod || 0) + bow * 0.55;
  const ws = Math.hypot(cT, 0.8 * sT);                                    // bề ngang thân theo góc xoay
  const hip = [450 - sT * sb * 80, bBot], neck = [hip[0] + lean + sT * sb * H0, bBot - H0 * (0.42 + 0.58 * cbw) + (1 - Math.abs(sT)) * sb * 30];
  const ax = (hip[0] - neck[0]) / H0, ay = (hip[1] - neck[1]) / H0, al = Math.hypot(ax, ay), nx = ay / al, ny = -ax / al;
  const bodyFrame = () => g.transform(nx * ws, ny * ws, ax, ay, neck[0] - (nx * ws * 450 + ax * bTop), neck[1] - (ny * ws * 450 + ay * bTop));
  const hs = (1 + 0.12 * sb * cT) * (ST.hk ?? 1);   // ST.hk = cỡ đầu so với thân (1 = đầu to kiểu cũ)                                           // cúi về phía máy quay thì đầu to lên chút
  const HD = 200 - HEAD.ry * (1 - (ST.hk ?? 1)); const hx = neck[0] - ax / al * HD * hs + lean * 0.6 + (pose.headX || 0) + sT * sb * 26, hy = neck[1] - ay / al * HD * (0.8 + 0.2 * cbw) + (pose.headY || 0) + (1 - Math.abs(sT)) * sb * 40;
  const tilt = (pose.tilt || 0) + Math.atan2(neck[0] - hip[0] - lean, hip[1] - neck[1]) * 0.6;

  // v9: ống màu có viền mực (chân, tay áo, giày, găng). pts = đường tâm; w = bề rộng ngoài
  const tubeC = (pts, w, col, w1 = w) => { const n = pts.length; const st = (c, a, b) => { g.strokeStyle = c; for (let i = 1; i < n; i++) { g.lineWidth = a + (b - a) * i / n; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } }; st(ST.ink, w + 13, w1 + 13); st(col, w, w1); g.strokeStyle = 'rgba(20,14,50,.26)'; g.lineWidth = w * 0.42; g.beginPath(); pts.forEach((p, i) => { const x = p[0] - LS() * w * 0.27; i ? g.lineTo(x, p[1]) : g.moveTo(x, p[1]); }); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = w * 0.16; g.beginPath(); pts.forEach((p, i) => { const x = p[0] + LS() * w * 0.28; i ? g.lineTo(x, p[1]) : g.moveTo(x, p[1]); }); g.stroke(); };
  const cuffC = (p, q, w, col) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx2 = -dy / L, ny2 = dx / L, a = [p[0] + nx2 * w / 2, p[1] + ny2 * w / 2], b = [p[0] - nx2 * w / 2, p[1] - ny2 * w / 2]; [[ST.ink, 25], [col, 13]].forEach(([c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); };
  // ---------- chân ----------
  strokeId = 0;
  if (!seated) {
    const LEGS = resLeg(pose.legs);
    LEGS.forEach((Lg, i) => {
      const s = i ? 1 : -1, P = Lg.map(([x, y, z]) => [hip[0] + lean * 0.3 + x * cT + z * sT, bBot - 22 + y]);
      const end = P[2]; end[1] = FOOT0 - 12; const fx2 = s * 44 * cT + 42 * sT;
      if (o.pants || o.boots) { const sp = smoothOpen(P, 14), n = sp.length, kc = Math.floor(n * 0.62), bt = sp.slice(kc); if (o.pants) tubeC(sp, 25, o.pants, 21); else ink(sp, 14.5 * ST.limb, 12.5 * ST.limb, LIMBC);
        if (o.boots) { tubeC(bt, 27, o.boots, 25); const ft = quad([end[0] - fx2 * 0.1, end[1] - 4], [end[0] + fx2 * 0.5, end[1] + 2], [end[0] + fx2 * 1.1, end[1]], 8); g.lineCap = 'round'; [[ST.ink, 45], [o.boots, 31]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); ft.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }); g.strokeStyle = ST.ink; g.lineWidth = 8; g.beginPath(); g.moveTo(end[0] - fx2 * 0.1 - 18, end[1] + 18); g.lineTo(end[0] + fx2 * 1.1 + (fx2 > 0 ? 16 : -16), end[1] + 18); g.stroke(); cuffC(bt[0], bt[1], 32, o.cuff || shade(o.boots, 0.35)); } }
      else { ink(smoothOpen(P, 14), 14.5 * ST.limb, 12.5 * ST.limb, LIMBC);
      ink(quad(end, [end[0] + fx2 * 0.52, end[1] + 10], [end[0] + fx2, end[1] + 4], 8), 15 * ST.limb, 13 * ST.limb, LIMBC); } // bàn chân
    });
  }

  if (seated && pose.sitLegs) { const dr = pose.sitLegs; [-1, 1].forEach((s) => { const P = [[hip[0] + s * 50, bBot - 30], [hip[0] + s * 128, bBot + 34], [hip[0] + s * 112, bBot - 22 + dr]]; const end = P[2];
    ink(smoothOpen(P, 14), 14.5 * ST.limb, 12.5 * ST.limb, LIMBC); ink(quad(end, [end[0] + s * 24, end[1] + 10], [end[0] + s * 46, end[1] + 4], 8), 15 * ST.limb, 13 * ST.limb, LIMBC); }); }

  // ---------- tay (cánh tay phía khuất vẽ sau thân) ----------
  const hands = [];
  const shB = [neck[0] + ax * 62, neck[1] + ay * 62];
  function arm(side, name, force) {
    const A = resArm(name); if (!A) return;
    const s = side === 'L' ? -1 : 1;
    const sh = [shB[0] + s * 96 * cT, shB[1]], el = [sh[0] + s * A[0][0] * cT + A[0][2] * sT, sh[1] + A[0][1]], hd = [sh[0] + s * A[1][0] * cT + A[1][2] * sT, sh[1] + A[1][1]];
    const depth = -s * 96 * sT + (-s * A[1][0] * sT + A[1][2] * cT) * 0.6;
    const behind = force || depth < -30;
    const draw = () => { strokeId = s < 0 ? 20 : 26;
      if (o.sleeve || o.gloves) { const sp = smoothOpen([sh, el, hd], 16), n = sp.length, kc = Math.floor(n * 0.66), gl = sp.slice(kc); if (o.sleeve) tubeC(sp, 24, o.sleeve, 20); else ink(sp, 14.5 * ST.limb, 12 * ST.limb, LIMBC); if (o.gloves) { tubeC(gl, 24, o.gloves, 22); cuffC(gl[0], gl[1], 30, o.cuff || shade(o.gloves, 0.35)); } const hc2 = o.gloves || spec.skin || '#fdf6ef'; const tx = hd[0] + (hd[0] >= 450 ? -1 : 1) * 15, ty = hd[1] - 14; g.fillStyle = ST.ink; [[hd[0], hd[1], 30], [tx, ty, 17]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = hc2; [[hd[0], hd[1], 22.5], [tx, ty, 10]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.strokeStyle = ST.ink; g.lineWidth = 5; [-7, 3].forEach((d) => { g.beginPath(); g.moveTo(hd[0] + d - 2, hd[1] + 9); g.lineTo(hd[0] + d, hd[1] + 20); g.stroke(); }); return; }
      ink(smoothOpen([sh, el, hd], 16), 14.5 * ST.limb, 12 * ST.limb, LIMBC); dot(hd[0], hd[1], 12.5 * (ST.limb < 1 ? 0.92 : 1) * (ST.hand || 1)); };
    hands.push({ side, x: hd[0], y: hd[1] });
    return behind ? draw() : draw;
  }
  const front = [];
  [['L', pose.armL || 'down'], ['R', pose.armR || 'down']].forEach(([s, n]) => { const d = arm(s, n, (pose.behind || '').includes(s)); if (d) front.push(d); });
  const frontD = (fn) => { if (cT > 0.06) { g.save(); g.translate(450 + sT * 100, 0); g.scale(cT, 1); g.translate(-450, 0); fn(); g.restore(); } };
  const backD = (fn) => { if (cT < -0.06) { g.save(); g.translate(450 - sT * 100, 0); g.scale(-cT, 1); g.translate(-450, 0); fn(); g.restore(); } };

  // ---------- thân hạt đậu ----------
  strokeId = 40;
  const B = [[-84, 22], [0, 0], [84, 22], [112, 130], [124, 282], [98, 386], [0, 410], [-98, 386], [-124, 282], [-112, 130]]
    .map(([x, y]) => [bx + x * (1 + ((o.wide || 1) - 1) * Math.min(1, y / 200)), bTop + y * ((bBot - bTop) / 410)]);
  g.save(); bodyFrame();
  const body = smoothClosed(B, 12).map((p, i, a) => [p[0] + 2.2 * nz(50 + i / a.length * 6), p[1]]);
  fillPts(body, o.color || '#f2a007');
  g.save(); g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  const yb = (k) => bTop + (bBot - bTop) * k;
  g.save();
  if (o.type === 'diver') {
    g.fillStyle = o.accent || '#22252e'; g.fillRect(bx - 200, yb(0.78), 400, 200);                       // quần
    g.fillStyle = o.stripe || '#ffe14a'; g.fillRect(bx - 200, yb(0.5), 400, 30);                          // sọc ngực
    g.fillStyle = '#e8eaf0'; g.fillRect(bx - 200, yb(0.5) + 10, 400, 9);
    g.fillStyle = o.accent || '#22252e'; g.beginPath(); g.ellipse(bx, bTop + 8, 78, 34, 0, 0, 7); g.fill(); // cổ áo
  } else if (o.type === 'shirt') {
    g.fillStyle = o.accent || '#2b3350'; g.fillRect(bx - 200, yb(0.74), 400, 200);                         // quần
    g.fillStyle = '#6b4a2b'; g.fillRect(bx - 200, yb(0.74) - 8, 400, 20);                                  // thắt lưng
    frontD(() => { g.fillStyle = '#f2c230'; g.fillRect(bx - 16, yb(0.74) - 11, 32, 26); });
  } else if (o.type === 'polo') {
    g.fillStyle = o.accent || '#1d2233'; g.fillRect(bx - 200, yb(0.8), 400, 200);
    g.fillStyle = o.trim || '#ffffff'; g.fillRect(bx - 200, yb(0.3), 400, 16);
  } else if (o.type === 'captain') {
    g.fillStyle = o.accent || '#11162a'; g.fillRect(bx - 200, yb(0.8), 400, 200);
  } else if (o.type === 'apron') {
    g.fillStyle = o.accent || '#3b2f2a'; g.fillRect(bx - 200, yb(0.82), 400, 200);                         // quần
    frontD(() => { g.fillStyle = o.apron || '#8a5a34'; g.beginPath(); g.roundRect(bx - 84, yb(0.3), 168, 330, 14); g.fill(); // tạp dề da
    g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.roundRect(bx - 50, yb(0.58), 100, 70, 8); g.fill(); });     // túi
  } else if (o.type === 'aothe') {
    g.fillStyle = 'rgba(255,255,255,.07)'; for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) { g.beginPath(); g.arc(bx + c * 62 + (r % 2) * 31, bTop + 60 + r * 62, 15, 0, 7); g.fill(); }   // hoa văn gấm chìm
    g.fillStyle = o.accent || '#f1ede2'; g.fillRect(bx - 260, yb(0.9), 520, 200);                         // quần trắng lộ dưới vạt
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(bx - 260, yb(0.9) - 7, 520, 9);
  } else if (o.type === 'baba') {
    g.fillStyle = o.accent || '#2b2622'; g.fillRect(bx - 200, yb(0.76), 400, 200);                         // quần
    g.fillStyle = o.sash || '#c0392b'; g.fillRect(bx - 200, yb(0.68), 400, 34);                            // dải lưng
  }
  if (o.fill) o.fill(g, { bx, bTop, yb });
  g.restore();
  // bóng đổ kiểu cel ở bên phải + vệt sáng bên trái
  if (ST.bodyGrad) { const gr = g.createLinearGradient(bx + 140 * LS(), bTop, bx - 150 * LS(), bBot); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.45, 'rgba(20,14,40,0)'); gr.addColorStop(1, `rgba(20,14,40,${ST.bodyGrad})`); g.fillStyle = gr; g.fillRect(bx - 220, bTop - 20, 440, bBot - bTop + 60);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 9; g.beginPath(); g.moveTo(bx - 104 * LS(), yb(0.3)); g.quadraticCurveTo(bx - 122 * LS(), yb(0.55), bx - 98 * LS(), yb(0.85)); g.stroke(); }
  else { g.fillStyle = 'rgba(10,12,40,.17)'; g.beginPath(); g.ellipse(bx + 150, yb(0.55), 110, 290, 0.08, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 12; g.beginPath(); g.moveTo(bx - 88, yb(0.2)); g.quadraticCurveTo(bx - 104, yb(0.36), bx - 100, yb(0.47)); g.stroke(); }
  g.restore();
  strokeId = 44; ink(body, 14.5, 14.5, INK, 1.2, true); strokeId = 50;
  // chi tiết trang phục vẽ đè (trượt theo hướng xoay thân, cắt trong thân)
  g.save(); g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  backD(() => { if (o.type === 'apron') { const ac = o.apron || '#8a5a34'; ink([[bx - 60, bTop + 6], [bx + 70, yb(0.62)]], 9, 9, ac, 0.6); ink([[bx + 60, bTop + 6], [bx - 70, yb(0.62)]], 9, 9, ac, 0.6); ink([[bx - 140, yb(0.62)], [bx + 140, yb(0.62)]], 9, 9, ac, 0.6); } else ink([[bx, bTop + 30], [bx + 2, yb(0.6)]], 5, 4, 'rgba(0,0,0,.25)', 0.8); });
  frontD(() => {
  if (o.type === 'diver') {
    ink([[bx, bTop + 42], [bx + 2, yb(0.5)]], 6, 5, INK, 0.8);                                             // khoá kéo
    g.fillStyle = '#c9ced9'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(bx - 9, bTop + 44, 18, 26, 4); g.fill(); g.stroke();
    ink(quad([bx - 76, bTop + 12], [bx, bTop + 52], [bx + 76, bTop + 12]), 8, 8, INK, 0.8);
  }
  if (o.type === 'shirt') {
    fillPts([[bx - 62, bTop + 6], [bx - 6, bTop + 78], [bx - 78, bTop + 92]], '#ffffff'); fillPts([[bx + 62, bTop + 6], [bx + 6, bTop + 78], [bx + 78, bTop + 92]], '#ffffff');
    ink([[bx - 62, bTop + 8], [bx - 6, bTop + 78], [bx - 78, bTop + 92]], 7, 6, INK, 0.8); ink([[bx + 62, bTop + 8], [bx + 6, bTop + 78], [bx + 78, bTop + 92]], 7, 6, INK, 0.8);
    const tie = [[bx - 17, bTop + 62], [bx + 17, bTop + 62], [bx + 12, bTop + 96], [bx + 26, bTop + 236], [bx, bTop + 270], [bx - 26, bTop + 236], [bx - 12, bTop + 96]];
    fillPts(tie, o.tie || '#c0392b'); ink(tie, 7, 7, INK, 0.8, true);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(bx - 20, bTop + 122 + i * 36); g.lineTo(bx + 20, bTop + 100 + i * 36); g.stroke(); }
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(bx + 44, bTop + 128, 54, 56, 5); g.fill(); g.stroke();  // túi + bút
    ink([[bx + 58, bTop + 106], [bx + 58, bTop + 150]], 7, 7, '#2563eb', 0.5); ink([[bx + 76, bTop + 110], [bx + 76, bTop + 150]], 7, 7, '#e11d48', 0.5);
  }
  if (o.type === 'polo') {
    fillPts([[bx - 70, bTop + 8], [bx, bTop + 70], [bx - 52, bTop + 92]], o.trim || '#fff'); fillPts([[bx + 70, bTop + 8], [bx, bTop + 70], [bx + 52, bTop + 92]], o.trim || '#fff');
    ink([[bx - 70, bTop + 10], [bx, bTop + 70], [bx - 52, bTop + 92]], 7, 6, INK, 0.8); ink([[bx + 70, bTop + 10], [bx, bTop + 70], [bx + 52, bTop + 92]], 7, 6, INK, 0.8);
    ink([[bx, bTop + 70], [bx, bTop + 150]], 5, 5, INK, 0.6); dot(bx, bTop + 100, 6); dot(bx, bTop + 132, 6);
  }
  if (o.type === 'captain') {
    ink(quad([bx - 70, bTop + 14], [bx, bTop + 70], [bx + 70, bTop + 14]), 8, 8, INK, 0.8);
    for (let r = 0; r < 3; r++) [-1, 1].forEach((s) => { dot(bx + s * 36, bTop + 140 + r * 66, 13, INK); dot(bx + s * 36, bTop + 140 + r * 66, 9, '#f2c230'); });
    [-1, 1].forEach((s) => { g.fillStyle = '#f2c230'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(bx + s * 92 - 24, bTop + 30, 48, 20, 6); g.fill(); g.stroke(); });
  }
  if (o.type === 'apron') {
    g.save(); g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    ink([[bx - 84, yb(0.3)], [bx + 84, yb(0.3)]], 7, 7, INK, 0.8); ink([[bx - 84, yb(0.3)], [bx - 86, yb(1)]], 7, 7, INK, 0.8); ink([[bx + 84, yb(0.3)], [bx + 86, yb(1)]], 7, 7, INK, 0.8);
    ink([[bx - 70, yb(0.3)], [bx - 44, bTop]], 9, 9, INK, 0.6); ink([[bx + 70, yb(0.3)], [bx + 44, bTop]], 9, 9, INK, 0.6);
    ink([[bx - 50, yb(0.58)], [bx + 50, yb(0.58)]], 6, 6, INK, 0.6); g.restore();
  }
  if (o.type === 'aothe') {
    const tr = o.trim || '#c9a24a';
    ink(quad([bx - 58, bTop + 16], [bx, bTop + 40], [bx + 58, bTop + 16], 10), 13, 13, tr, 0.6);        // cổ đứng
    ink(smoothOpen([[bx + 8, bTop + 36], [bx + 60, bTop + 86], [bx + 108, bTop + 150], [bx + 112, yb(0.9)]], 12), 6, 5, INK, 0.8);   // tà cài lệch bên phải
    [[bx + 34, bTop + 62], [bx + 82, bTop + 112], [bx + 112, bTop + 176], [bx + 114, bTop + 250]].forEach(([x, y]) => { ink([[x - 20, y + 4], [x + 6, y - 2]], 6, 6, tr, 0.4); dot(x - 20, y + 4, 8.5, INK); dot(x - 20, y + 4, 5.5, tr); });   // khuy vải
    ink([[bx - 108, yb(0.72)], [bx - 112, yb(0.9)]], 5, 4, 'rgba(0,0,0,.35)', 0.6);                      // đường xẻ tà
  }
  if (o.type === 'baba') {
    ink([[bx - 40, bTop + 10], [bx + 30, bTop + 120], [bx + 20, yb(0.68)]], 7, 6, INK, 0.9);                 // vạt áo chéo
    [0, 1, 2].forEach((i) => dot(bx + 34 - i * 4, bTop + 150 + i * 46, 7));
  }
  if (o.badge) { const [px, py] = [bx - 62, bTop + 150]; dot(px, py, 27, INK); dot(px, py, 21, o.badge); g.fillStyle = '#fff'; g.font = '900 26px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', px, py + 2); }
  if (o.folds) { const fc = 'rgba(18,12,46,.42)'; [[[-118, 0.3], [-82, 0.36], [-60, 0.47]], [[118, 0.28], [86, 0.35], [70, 0.43]], [[-126, 0.58], [-92, 0.6], [-64, 0.565]], [[128, 0.57], [98, 0.6], [74, 0.575]], [[-120, 0.83], [-80, 0.87], [-30, 0.865]], [[122, 0.8], [84, 0.85], [44, 0.86]]].forEach((P) => ink(smoothOpen(P.map(([x, k]) => [bx + x * (o.wide || 1), yb(k)]), 6), 8, 2.5, fc, 0.6)); }
  if (o.draw) o.draw(g, { bx, bTop, yb, ink, fillPts, dot, quad, smoothOpen, smoothClosed, blob, shade });
  if (o.tag) {
    g.save(); g.translate(bx + 30, yb(o.type === 'diver' ? 0.33 : 0.4)); g.rotate(-0.06);
    g.fillStyle = '#fffdf2'; g.strokeStyle = INK; g.lineWidth = 5.5; g.beginPath(); g.roundRect(-92, -30, 184, 60, 5); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = `700 ${o.tagSize || 36}px "Ink Free", "Segoe Print", "Comic Sans MS"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.tag, 0, 3);
    g.restore();
  }
  });
  if (ST.cel) { const sh = body.map(([x, y]) => [x - 165 * LS(), y + 10]); g.fillStyle = `rgba(22,14,52,${CEL() * 1.5})`; g.beginPath(); sh.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
    g.fillStyle = `rgba(22,14,52,${CEL() * 1.3})`; g.beginPath(); g.ellipse(bx - 10 * LS(), bTop + 6, 96, 40, 0, 0, 7); g.fill(); }
  g.restore();
  g.restore();
  front.forEach((d) => d()); strokeId = 90;
  if (spec.prop) spec.prop(g, { hands, bx, bTop, ink, dot, fillPts });

  // ---------- đầu ----------
  strokeId = 100;
  g.save(); g.translate(hx, hy); g.rotate(tilt); g.scale(hs, hs); g.translate(-hx, -hy);
  const sg = sH >= 0 ? 1 : -1, nodY = Math.sin(nod) * 150, clipTo = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip(); };
  // đặt một chi tiết lên mặt cầu của đầu: a = góc lệch ngang của chi tiết so với chính diện
  const s01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, aH = Math.abs(hth);
  // đặt một chi tiết lên mặt: trượt đúng theo góc quay, mắt phía xa hẹp dần rồi khuất; miệng được kéo vào trong để nhìn nghiêng vẫn đọc được nét mặt
  const feat = (a, x0, fn) => { const pull = a === 0 ? 0.3 : 0.12, an = a + hth, c = Math.cos(an), cc = Math.max(0, c), vis = s01((c + 0.02 + pull * 0.7) / 0.3); if (vis < 0.06) return;
    const m = 0.25 + pull, sx = (m + (1 - m) * cc) * (0.4 + 0.6 * vis), sy = 0.55 + 0.45 * vis, X = hx + (f.look || 0) * Math.max(0, cH) + HEAD.rx * 0.9 * Math.sin(an) * (1 - pull * (1 - cc));
    strokeId = 140 + Math.round((a + 1) * 40); g.save(); g.translate(X, fy); g.scale(sx * ST.fs, sy * ST.fs); g.translate(-x0, -fy); fn(); g.restore(); };
  const mapX = (x) => { const an = Math.asin(Math.max(-1, Math.min(1, (x - hx) / HEAD.rx))) + hth; return Math.cos(an) >= 0 ? hx + HEAD.rx * Math.sin(an) : hx + sg * HEAD.rx; };
  // viền tóc: chỉ kẻ mực các đoạn mái còn nhìn thấy (không kẻ vạch ngang sau gáy)
  const inkHair = (arcPts, fr, w, j) => { const id0 = strokeId; let run = [...arcPts], all = true; fr.forEach(([x, y]) => { const an = Math.asin(Math.max(-1, Math.min(1, (x - hx) / HEAD.rx))) + hth; if (Math.cos(an) >= 0) run.push([mapX(x), y + nodY * 0.7]); else { all = false; if (run.length > 1) ink(run, w, w, INK, j); run = []; } }); if (all) run.push(arcPts[0]); if (run.length > 1) ink(run, w, w, INK, j); strokeId = id0 + 3; };
  const mapP = (P) => P.map(([x, y]) => [mapX(x), y + nodY * 0.7]);
  if (spec.hat === 'cap' && cH < 0) drawVisor();
  const head = ST.lump ? Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2, L = ST.lump, r = 1 + L * (0.034 * Math.cos(a - S * 1.3) + 0.03 * Math.cos(2 * a - S * 0.7) + 0.02 * Math.cos(3 * a - S * 2.1) + 0.012 * Math.cos(5 * a - S * 0.4)); return [hx + Math.cos(a) * HEAD.rx * 1.03 * r, hy + Math.sin(a) * HEAD.ry * 0.985 * r]; }) : blob(hx, hy, HEAD.rx, HEAD.ry, 0.016, 3);
  const hc = hair.color || '#7a4a21', hd2 = hair.dark || shade(hc, -0.28), hl = hair.light || shade(hc, 0.22);
  // tóc phía sau đầu
  if (hair.style === 'bun') { g.save(); g.translate(-sH * 80, 0); const b = blob(hx + 18, hy - HEAD.ry - 44, 84, 70, 0.04, 9, 40); fillPts(b, hc); ink(b, 12, 12, INK, 1.4, true);
    ink(quad([hx - 20, hy - HEAD.ry - 60], [hx + 20, hy - HEAD.ry - 86], [hx + 64, hy - HEAD.ry - 62]), 6, 4, hd2, 0.8);
    ink([[hx - 76, hy - HEAD.ry - 6], [hx + 122, hy - HEAD.ry - 104]], 13, 13, '#f2c230', 0.6); ink([[hx + 122, hy - HEAD.ry - 104], [hx + 144, hy - HEAD.ry - 115]], 13, 9, '#f6a5b8', 0.4); g.restore(); }
  // v8: tóc dài buông (hair.flow) xoay theo đầu: nhìn trước = hai lọn sau cổ, nhìn nghiêng = dồn ra sau, nhìn lưng = phủ gáy
  const flowHair = () => { const cx = hx - sH * 96, hw = 262 * Math.hypot(cH, 0.6 * sH), nt = Math.max(0, cH), P = smoothClosed([[cx - hw, hy - 40], [cx - hw * 0.97, hy + 180], [cx - hw * 0.6, hy + 262], [cx - hw * 0.22, hy + 256 - 110 * nt], [cx + hw * 0.22, hy + 250 - 100 * nt], [cx + hw * 0.6, hy + 262], [cx + hw * 0.97, hy + 180], [cx + hw, hy - 40], [cx, hy - (cH > -0.1 ? 200 : 120)]], 8); fillPts(P, hc); if (cH > -0.1) ink(P, 12, 12, INK, 1.4, true); else { const n = P.length; ink(P.slice(0, Math.round(n * 7.2 / 9)), 12, 12, INK, 1.4); if (hair.locks) { g.save(); clipTo(P); for (let k = -9; k <= 9; k++) { const u = k / 9.5; g.strokeStyle = k % 3 === 0 ? hl : hd2; g.globalAlpha = 0.8; g.lineWidth = k % 3 === 0 ? 8 : 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + hw * u * 0.75, hy - 120); g.bezierCurveTo(cx + hw * u * 1.05, hy + 20, cx + hw * u * 0.95 + 8 * Math.sin(k), hy + 140, cx + hw * u * 0.88, hy + 232); g.stroke(); } g.globalAlpha = 1; g.fillStyle = `rgba(22,12,40,${0.16 + CEL()})`; g.beginPath(); g.ellipse(cx - hw * 0.8 * LS(), hy + 80, hw * 0.5, 300, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 20; g.beginPath(); g.ellipse(cx, hy - 10, hw * 0.8, 150, 0, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.restore(); } else [-0.45, 0, 0.4].forEach((k) => ink(quad([cx + hw * k, hy + 60], [cx + hw * k * 1.1, hy + 150], [cx + hw * k * 1.05, hy + 220], 8), 5, 3, hd2, 0.6)); } };
  if (hair.flow && cH > -0.1) flowHair();
  if (hair.style === 'long' && !hair.flow) { const b = smoothClosed([[hx - 262, hy - 40], [hx - 250, hy + 190], [hx - 150, hy + 262], [hx - 60, hy + 150], [hx + 60, hy + 150], [hx + 150, hy + 262], [hx + 250, hy + 190], [hx + 262, hy - 40], [hx, hy - 240]], 8); fillPts(b, hc); ink(b, 12, 12, INK, 1.4, true); }
  fillPts(head, spec.skin || '#ffffff');
  g.save(); g.beginPath(); head.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  if (ST.cel) { const sk = spec.skin || '#ffffff'; g.fillStyle = `rgba(70,46,120,${CEL()})`; g.fillRect(hx - 400, hy - 400, 800, 800); g.fillStyle = sk; g.beginPath(); g.ellipse(hx + HEAD.rx * 0.17 * LS(), hy - HEAD.ry * 0.15, HEAD.rx * 0.99, HEAD.ry * 0.97, 0, 0, 7); g.fill();
    if (spec.hat && spec.hat !== 'nonla' && !spec.noBrim) { g.fillStyle = `rgba(50,30,90,${CEL() * 2.0})`; g.beginPath(); g.ellipse(hx - 20 * LS(), hy - HEAD.ry * 0.52, HEAD.rx * 1.2, HEAD.ry * 0.24, 0, 0, 7); g.fill(); } }
  if (ST.bodyGrad) { const rg = g.createRadialGradient(hx + 70 * LS(), hy - 80, HEAD.rx * 0.6, hx + 70 * LS(), hy - 80, HEAD.rx * 1.45); rg.addColorStop(0, 'rgba(60,40,90,0)'); rg.addColorStop(1, `rgba(60,40,90,${ST.shade})`); g.fillStyle = rg; g.fillRect(hx - 400, hy - 400, 800, 800); } else {
  g.fillStyle = `rgba(70,90,170,${ST.shade})`; g.beginPath(); g.ellipse(hx + 214, hy + 150, 200, 170, -0.5, 0, 7); g.fill(); } if (ST.shade > 0.06 && !ST.bodyGrad) { g.fillStyle = `rgba(60,70,130,${ST.shade * 0.7})`; g.beginPath(); g.ellipse(hx + 40, hy + 290, 300, 110, 0, 0, 7); g.fill(); }          // bóng rất nhẹ ở má
  g.restore();
  const off = 0.6 * (1 - s01((aH - 2.0) / 1.0)), bk = Math.cos(Math.max(0, aH - off));                 // bk: 1 = chưa lộ gáy ... -1 = thấy toàn gáy
  strokeId = 110; let HFX = null, HEADINKED = false;
  if (ST.hair2 && hair.style !== 'none' && hair.style !== 'tuft') {
    // tóc = phần mặt cầu nằm trên đường chân tóc 3D (cao ở trán, ngang tai hai bên, thấp ở gáy); xoay theo hth rồi chiếu lên ảnh -> đúng ở mọi góc
    const st2 = hair.style || 'messy', HLN = { buzz: [-0.42, 0.04, 0.58], side: [-0.32, 0.08, 0.62], messy: [-0.3, 0.12, 0.64], bob: [-0.28, 0.32, 0.6], long: [-0.28, 0.32, 0.6], bun: [-0.38, 0.08, 0.56] }[st2] || [-0.32, 0.08, 0.62];
    const [yF, yS, yB] = HLN;
    const yAt = (ph) => { const c = Math.cos(ph); let y = c >= 0 ? yS + (yF - yS) * c : yS + (yB - yS) * (-c); if (st2 === 'messy') y += 0.045 * Math.sin(ph * 7 + S) * Math.max(0, c); if (st2 === 'side') y += 0.07 * Math.exp(-((ph - 0.55) ** 2) / 0.06) - 0.05 * Math.exp(-((ph + 0.2) ** 2) / 0.2); if (hair.locks) { const f = hair.locks, z = ((ph * f / Math.PI + 9.37 + 0.13 * S) % 1 + 1) % 1, tri = z < 0.72 ? z / 0.72 : (1 - z) / 0.28; y += (0.05 + 0.085 * Math.max(0, c)) * (tri - 0.35); } return y; };
    const NLN = hair.locks ? 181 : 73;
    const line = Array.from({ length: NLN }, (_, k) => { const pv = -Math.PI / 2 + Math.PI * k / (NLN - 1), y = Math.max(-0.97, Math.min(0.97, yAt(pv - hth))), r = Math.sqrt(1 - y * y); return [hx + Math.sin(pv) * r * HEAD.rx * 1.04, hy + y * HEAD.ry + nodY * 0.6 * Math.cos(pv)]; });
    const L0 = line[0], L1 = line[line.length - 1], aR = Math.atan2((L1[1] - hy) / HEAD.ry, (L1[0] - hx) / HEAD.rx); let aL = Math.atan2((L0[1] - hy) / HEAD.ry, (L0[0] - hx) / HEAD.rx); if (aL > aR) aL -= Math.PI * 2;
    const puff = 1.06 + 0.02 * (st2 === 'messy'), outer = Array.from({ length: 41 }, (_, k) => { const a = aR + (aL - aR) * k / 40, w = 1 + (puff - 1 + (hair.vol || 0)) * Math.min(1, Math.sin(Math.PI * k / 40) * 2.2) + (hair.locks ? 0.014 * Math.sin(k * 1.9 + S) * Math.min(1, Math.sin(Math.PI * k / 40) * 3) : 0); return [hx + Math.cos(a) * HEAD.rx * 1.03 * w, hy + Math.sin(a) * HEAD.ry * 0.985 * w]; });
    const cap = [...line, ...outer]; strokeId = 120; ink(head, 15.5, 15.5, INK, 1.6, true); strokeId = 112; HEADINKED = true;
    g.save(); fillPts(cap, hc);
    g.save(); clipTo(cap); g.strokeStyle = hl; g.lineCap = 'round'; [[0.62, 10], [0.48, 6]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.ellipse(hx + HEAD.rx * 0.18 * LS(), hy - HEAD.ry * 0.12, HEAD.rx * r, HEAD.ry * r * 1.02, 0, LS() < 0 ? Math.PI * 1.12 : Math.PI * 1.58, LS() < 0 ? Math.PI * 1.42 : Math.PI * 1.88); g.stroke(); }); g.restore();
    if (hair.locks) { g.save(); clipTo(cap); g.lineCap = 'round'; const dir0 = hair.part ?? 0.5; for (let i = -16; i <= 16; i++) { const ph = i * 0.19 + 0.05 * nz(i * 1.3), y1 = Math.min(0.9, yAt(ph)), run = []; for (let q = 0; q <= 14; q++) { const u = q / 14, y = -0.96 + (y1 + 0.96) * u, pp = ph + (dir0 - 0.5) * 0.9 * (1 - u) + 0.05 * Math.sin(u * 5 + i), r = Math.sqrt(Math.max(0, 1 - y * y)), an = pp + hth; if (Math.cos(an) > -0.02) run.push([hx + Math.sin(an) * r * HEAD.rx * 1.03, hy + y * HEAD.ry + nodY * 0.6 * Math.cos(an)]); } if (run.length > 4) { g.strokeStyle = i % 3 === 0 ? hl : hd2; g.globalAlpha = i % 3 === 0 ? 0.75 : 0.85; for (let q = 1; q < run.length; q++) { g.lineWidth = (i % 3 === 0 ? 7 : 9) * Math.sin(Math.PI * (0.12 + 0.8 * q / run.length)); g.beginPath(); g.moveTo(run[q - 1][0], run[q - 1][1]); g.lineTo(run[q][0], run[q][1]); g.stroke(); } } } g.globalAlpha = 1;
      // mảng sáng phía nắng + mảng tối phía khuất trên khối tóc
      g.fillStyle = `rgba(22,12,40,${0.2 + CEL() * 0.8})`; g.beginPath(); g.ellipse(hx - HEAD.rx * 0.75 * LS(), hy - HEAD.ry * 0.1, HEAD.rx * 0.52, HEAD.ry * 1.1, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 20; g.beginPath(); g.ellipse(hx + HEAD.rx * 0.1 * LS(), hy - HEAD.ry * 0.05, HEAD.rx * 0.62, HEAD.ry * 0.74, 0, LS() < 0 ? Math.PI * 1.16 : Math.PI * 1.6, LS() < 0 ? Math.PI * 1.4 : Math.PI * 1.84); g.stroke(); g.restore(); }
    if (hair.temple) { g.save(); clipTo(cap); g.lineCap = 'round'; [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) { const ph = s * (1.0 + k * 0.12), an = ph + hth, c = Math.cos(an); if (c < -0.3) continue; const r0 = [hx + Math.sin(an) * HEAD.rx * 0.97, hy + HEAD.ry * (yAt(ph) - 0.03) + nodY * 0.4], r1 = [hx + Math.sin(an) * HEAD.rx * 0.95, hy - HEAD.ry * (0.3 + 0.06 * ((k * 7) % 3))]; g.strokeStyle = k % 2 ? hair.temple : shade(hair.temple, -0.2); g.lineWidth = 13 - k * 0.8; g.beginPath(); g.moveTo(r0[0], r0[1]); g.quadraticCurveTo((r0[0] + r1[0]) / 2 + s * 4, (r0[1] + r1[1]) / 2, r1[0], r1[1]); g.stroke(); } }); g.restore(); }
    if (hair.tuft2) { const tx = hx + sH * 60 + 20 * LS(), ty = hy - HEAD.ry * 0.97, tf = smoothClosed([[tx - 96, ty + 34], [tx - 60, ty - 26], [tx - 18, ty - 12], [tx + 16, ty - 52], [tx + 46, ty - 12], [tx + 86, ty - 20], [tx + 100, ty + 34], [tx, ty + 56]], 6); fillPts(tf, hc); ink(tf.slice(0, Math.floor(tf.length * 0.8)), 13, 13, INK, 0.8); }
    ink(line, 9, 9, INK, 1.0); ink(outer, 15.5, 15.5, INK, 1.4); g.restore();
    if (hair.flow && cH <= -0.1) flowHair();
    HFX = hx - sg * HEAD.rx * Math.cos(aH);
  } else if (aH > off + 0.04 && hair.style !== 'none' && hair.style !== 'tuft') {
    const N = 28, napeY = hy + HEAD.ry * 0.46, cur = Array.from({ length: N + 1 }, (_, i) => { const v = -Math.PI / 2 + Math.PI * i / N; return [hx - sg * HEAD.rx * bk * Math.cos(v), hy + HEAD.ry * Math.sin(v)]; });
    const arc = Array.from({ length: N + 1 }, (_, i) => { const v = Math.PI / 2 - Math.PI * i / N; return [hx + sg * HEAD.rx * 1.05 * Math.cos(v), hy + HEAD.ry * 1.05 * Math.sin(v)]; });
    g.save(); clipTo(head); fillPts(head, hc); if (bk > -0.995) fillPts([...cur, ...arc], (spec.skin || '#ffffff'));
    g.fillStyle = (spec.skin || '#ffffff'); g.fillRect(hx - HEAD.rx - 20, napeY, HEAD.rx * 2 + 40, HEAD.ry);                // gáy để trắng
    const top = cur.filter((q) => q[1] <= napeY + 2), e = [hx - sg * HEAD.rx * 1.02, napeY - 16];
    if (top.length > 1 && bk > -0.995) ink([...top, [(top[top.length - 1][0] + e[0]) / 2, napeY + 10], e], 9, 9, INK, 1.2);
    else ink(quad([hx - HEAD.rx, napeY - 8], [hx, napeY + 22], [hx + HEAD.rx, napeY - 8], 14), 9, 9, INK, 1.2);
    g.restore();
  }
  strokeId = 120; if (!HEADINKED) ink(head, 15.5, 15.5, INK, 1.6, true);
  // mũi nhô nhẹ ra mép đầu khi quay nghiêng -> nhìn là biết mặt đang hướng về đâu (mặc định TẮT theo lựa chọn của chủ kênh; bật bằng spec.nose = true)
  { const nk = spec.nose !== true ? 0 : s01((Math.abs(sH) - 0.42) / 0.3) * s01((cH + 0.5) / 0.3); if (nk > 0.05) { const nx0 = hx + sg * HEAD.rx * 0.985, ny = hy + 38 + nodY * 0.5, P = quad([nx0 - sg * 10, ny - 34], [nx0 + sg * 56 * nk, ny + 4], [nx0 - sg * 10, ny + 30], 10); fillPts(P, '#ffffff'); ink(P, 13.5, 13.5, INK, 1); } }

  // ---------- mặt (trượt trên đầu tròn theo hướng quay, cắt trong đầu) ----------
  g.save(); clipTo(head);
  const lx = f.look || 0, ly = f.lookY || 0, fx = hx, fy = hy + 6 + ly + nodY + ST.eyeY, ex = 82 * (ST.fs < 1 ? 0.86 : 1);
  const eyes = f.eyes || 'dot', brow = f.brow || 0, browUp = f.browUp || 0;
  strokeId = 300;
  { const ek = s01((aH - off - 0.12) / 0.35) * s01((2.75 - aH) / 0.3); if (ek > 0.05 && !spec.noEar) { const X = HFX != null ? HFX + sg * 6 : hx - sg * HEAD.rx * bk + sg * 44, Y = hy + 30 + nodY * 0.6; ink(quad([X + sg * 4, Y - 30 * ek], [X - sg * 36 * ek, Y], [X + sg * 4, Y + 30 * ek], 10), 9, 8, INK, 0.7); ink(quad([X - sg * 2, Y - 10 * ek], [X - sg * 13 * ek, Y + 2], [X - sg * 2, Y + 12 * ek], 6), 5, 4, INK, 0.4); } }   // tai
  if (f.chops) [-1, 1].forEach((s) => feat(s * 1.32, fx + s * 222, () => { const x = fx + s * 222, P = [[x + s * 30, fy - 96], [x + s * 34, fy + 40], [x + s * 10, fy + 140], [x - s * 30, fy + 176], [x - s * 34, fy + 90], [x - s * 26, fy - 20], [x - s * 6, fy - 92]]; fillPts(P, f.chops); ink([...P, P[0]], 6, 6, INK, 0.5); }));
  [-1, 1].forEach((s) => feat(s * 0.36 * ST.eyeA, fx + s * ex, () => {
    const x = fx + s * ex, y = fy;
    const ek = Array.isArray(eyes) ? eyes[s < 0 ? 0 : 1] : eyes; { const es = ek === 'wide' ? 1 + (ST.eyeS - 1) * 0.35 : ST.eyeS; if (es !== 1) { g.translate(x, y); g.scale(es, es); g.translate(-x, -y); } }
    if (ek === 'none') { /* mắt vẽ riêng (ếch…) */ } else if (ek === 'wide') {
      const w = blob(x, y, 50, 53, 0.02, s * 3 + 20, 40); fillPts(w, '#fff'); ink(w, 8.5, 8.5, INK, 0.9, true);
      dot(x + lx * 0.22 + (f.pupilX || 0), y + ly * 0.4 + (f.pupilY || 0), 15);
    } else if (ek === 'happy') { ink(quad([x - 36, y + 14], [x, y - 36], [x + 36, y + 14], 14), 11, 9, INK, 0.8);
    } else if (ek === 'closed') { ink(quad([x - 36, y], [x, y + 16], [x + 36, y], 12), 10, 8, INK, 0.8);
    } else if (ek === 'x') { ink([[x - 26, y - 24], [x + 26, y + 24]], 11, 9); ink([[x + 26, y - 24], [x - 26, y + 24]], 11, 9);
    } else {
      g.fillStyle = INK; g.beginPath(); g.ellipse(x, y + 4, 20, 25, 0, 0, 7); g.fill();
      if (!ST.noHi) dot(x - 6, y - 5, 5.5, '#fff');
      if (ek === 'lid' || ek === 'bored') {
        const cut = ek === 'bored' ? 2 : -4;
        g.fillStyle = (spec.skin || '#ffffff'); g.fillRect(x - 46, y - 46, 92, 46 + cut);
        ink([[x - 42, y + cut], [x + 42, y + cut - s * (f.lidSlant || 0)]], 10.5 * ST.lidW, 9.5 * ST.lidW, INK, 0.7);
      }
    }
    // lông mày
    const by = y - (ek === 'wide' ? 84 : 66) - browUp, slope = brow * s;
    if (f.brows !== false) ink(quad([x - 44, by - slope + (f.browArc || 0)], [x, by - 8 - (f.browArc || 0)], [x + 44, by + slope + (f.browArc || 0)], 10), 12.5, 9.5, INK, 0.8);
    if (f.bags) ink(quad([x - 30, fy + 40], [x, fy + 54], [x + 30, fy + 40], 8), 6, 4, 'rgba(60,60,90,.6)', 0.5);
    if (f.patch === s) { const b = blob(x, fy + 2, 60 / ST.eyeS * 1.12, 54 / ST.eyeS * 1.12, 0.02, 70 + s, 30); fillPts(b, '#17171c'); ink(b, 8, 8, INK, 0.7, true); ink([[x - 150, fy - 96], [x - 40, fy - 30]], 9, 9, INK, 0.5); ink([[x + 40, fy - 30], [x + 150, fy - 70]], 9, 9, INK, 0.5); }
    if (f.glasses) { const b = blob(x, fy + 2, 62, 58, 0.01, 60 + s, 40); g.fillStyle = 'rgba(190,225,255,.28)'; g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); ink(b, 9, 9, INK, 0.7, true); }
  }));
  feat(0, hx, () => {
  const mx = fx + (f.mouthX || 0), my = fy + 112 + (f.mouthY || 0), m = f.mouth || 'smile';
  if (m === 'smile') ink(quad([mx - 46, my - 6], [mx, my + 34], [mx + 46, my - 6], 14), 10.5, 9, INK, 0.8);
  else if (m === 'smirk') { ink(quad([mx - 40, my + 6], [mx + 14, my + 26], [mx + 58, my - 22], 14), 10.5, 8.5, INK, 0.8); ink(quad([mx + 52, my - 36], [mx + 66, my - 22], [mx + 62, my - 8], 6), 7, 5, INK, 0.5); }
  else if (m === 'flat') ink([[mx - 36, my + 4], [mx + 36, my + 2]], 10.5, 9, INK, 0.8);
  else if (m === 'dash') ink([[mx - 17, my + 2], [mx + 17, my + 1]], 13, 12, INK, 0.5);
  else if (m === 'frown') ink(quad([mx - 42, my + 20], [mx, my - 14], [mx + 42, my + 20], 14), 10.5, 9, INK, 0.8);
  else if (m === 'wavy') ink(smoothOpen([[mx - 48, my + 6], [mx - 24, my - 8], [mx, my + 8], [mx + 24, my - 8], [mx + 48, my + 6]], 6), 10, 8.5, INK, 0.6);
  else if (m === 'o') { const b = blob(mx, my + 6, 20, 25, 0.03, 40, 28); fillPts(b, '#3a1016'); ink(b, 8.5, 8.5, INK, 0.7, true); }
  else if (m === 'open' || m === 'shout' || m === 'laugh') {
    const w = m === 'shout' ? 62 : 54, hgt = m === 'shout' ? 92 : m === 'laugh' ? 70 : 58;
    const P = m === 'laugh' ? [[mx - w, my - 14], [mx + w, my - 14], [mx + w * 0.72, my + hgt * 0.55], [mx, my + hgt], [mx - w * 0.72, my + hgt * 0.55]]
      : [[mx - w * 0.8, my - 10], [mx, my - 22], [mx + w * 0.8, my - 10], [mx + w * 0.7, my + hgt * 0.6], [mx, my + hgt], [mx - w * 0.7, my + hgt * 0.6]];
    const b = smoothClosed(P, 8); fillPts(b, '#3a1016');
    g.save(); g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(mx + 6, my + hgt + 4, w * 0.62, hgt * 0.42, 0, 0, 7); g.fill();     // lưỡi
    g.fillStyle = '#fff'; g.fillRect(mx - w, my - 30, w * 2, m === 'laugh' ? 34 : 30);                                  // răng trên
    g.restore(); ink(b, 9.5, 9.5, INK, 0.8, true);
  } else if (m === 'grin' || m === 'teeth') {
    const b = smoothClosed(m === 'grin' ? [[mx - 66, my - 16], [mx + 66, my - 16], [mx + 46, my + 34], [mx, my + 50], [mx - 46, my + 34]] : [[mx - 60, my - 18], [mx + 60, my - 18], [mx + 62, my + 30], [mx - 62, my + 30]], 8);
    fillPts(b, '#fff'); ink(b, 9.5, 9.5, INK, 0.8, true);
    ink([[mx - 60, my + 8], [mx + 60, my + 8]], 5, 5, INK, 0.5); [-28, 0, 28].forEach((d) => ink([[mx + d, my - 14], [mx + d, my + 34]], 4.5, 4.5, INK, 0.4));
  }
  if (f.mustache) { const mc = f.mustache === true ? INK : f.mustache; [-1, 1].forEach((s) => { const P = smoothClosed([[mx, my - 34], [mx + s * 50, my - 44], [mx + s * 104, my - 12], [mx + s * 60, my - 6], [mx + s * 10, my - 12]], 6); fillPts(P, mc); ink(P, 6, 6, INK, 0.6, true); }); }
  if (f.stubble) for (let i = 0; i < 46; i++) { const a = 0.15 + nz(i * 1.7 + 70) * 0.6 + (i % 2 ? 0.9 : 1.6), r = 150 + 70 * Math.abs(nz(i * 2.3)); dot(hx + Math.cos(a) * r * 1.02, hy + 60 + nodY + Math.sin(a) * r * 0.72, 3.4, 'rgba(40,40,50,.55)'); }
  if (f.glasses) ink([[fx - 22, fy - 6], [fx + 22, fy - 6]], 8, 8, INK, 0.5);
  if (f.extra) f.extra(g, { fx, fy, mx, my, ink, fillPts, dot, blob, smoothClosed, smoothOpen, quad, shade });
  }, true);
  if (ST.face9 && aH > 0.3 && aH < 1.25 && !f.noNose) { const nx3 = hx + HEAD.rx * 0.9 * Math.sin(hth * 0.95), ny3 = fy + 46; strokeId = 168; ink(quad([nx3 - sg * 4, ny3 - 22], [nx3 + sg * 20, ny3 + 2], [nx3 - sg * 6, ny3 + 12], 8), 7.5, 5, INK, 0.4); }
  if (f.blush) [-1, 1].forEach((s) => feat(s * 0.7, fx + s * 150, () => { g.fillStyle = 'rgba(255,120,130,.38)'; g.beginPath(); g.ellipse(fx + s * 150, fy + 66, 34, 20, 0, 0, 7); g.fill(); }));
  g.restore();
  // ---------- tóc phía trước (xê theo hướng quay) ----------
  strokeId = 220;
  g.save();
  const R = (a, rr = 1) => [hx + Math.cos(a) * HEAD.rx * rr, hy + Math.sin(a) * HEAD.ry * rr];
  const st = hair.style || 'messy', rr = rng(S + 5);
  if (ST.hair2 && st !== 'tuft') { /* tóc 3D đã vẽ ở trên */ } else if (st === 'messy') {
    const out = []; const n = 13;
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1.02 + 0.96 * i / n); out.push(R(a, 1.035 + (i % 2 ? 0.13 + rr() * 0.07 : 0.03)) ); }
    const fringe = [[hx + 236, hy - 60], [hx + 150, hy - 132], [hx + 96, hy - 92], [hx + 30, hy - 150], [hx - 40, hy - 100], [hx - 110, hy - 150], [hx - 170, hy - 96], [hx - 240, hy - 44]];
    const arcS = smoothOpen(out, 5), shape = [...arcS, ...mapP(fringe)]; fillPts(shape, hc);
    g.save(); g.beginPath(); shape.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    for (let i = 0; i < 12; i++) { const a = Math.PI * (1.08 + 0.84 * i / 11), p0 = R(a, 1.12), p1 = R(a + 0.05, 0.7); ink(quad(p0, [(p0[0] + p1[0]) / 2 + 16, (p0[1] + p1[1]) / 2], p1, 8), 7, 3, i % 3 ? hd2 : hl, 0.6); }
    g.restore(); inkHair(arcS, fringe, 12.5, 1.4);
  } else if (st === 'side' || st === 'bun' || st === 'long' || st === 'bob') {
    const out = []; for (let i = 0; i <= 16; i++) out.push(R(Math.PI * (0.98 + 1.04 * i / 16), 1.045));
    const fringe = st === 'side' ? [[hx + 244, hy - 30], [hx + 170, hy - 120], [hx + 40, hy - 166], [hx - 90, hy - 128], [hx - 168, hy - 60], [hx - 246, hy - 26]]
      : [[hx + 246, hy + 10], [hx + 204, hy - 70], [hx + 120, hy - 128], [hx + 20, hy - 108], [hx - 60, hy - 150], [hx - 150, hy - 110], [hx - 214, hy - 40], [hx - 248, hy + 10]];
    const arcS = smoothOpen(out, 4), frS = smoothOpen(fringe, 6), shape = [...arcS, ...mapP(frS)]; fillPts(shape, hc);
    g.save(); g.beginPath(); shape.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + 0.76 * i / 8), p0 = R(a, 1.05), p1 = [hx - 40 + i * 14, hy - 120]; ink(quad(p0, [(p0[0] + p1[0]) / 2, p0[1] - 6], p1, 8), 7, 3, i % 3 === 1 ? hl : hd2, 0.6); }
    g.restore(); inkHair(arcS, frS, 12.5, 1.3);
  } else if (st === 'tuft') {
    const tx = hx + sH * 118, ty = hy - HEAD.ry * 0.9 - 4;
    const tf = smoothClosed([[tx - 96, ty + 34], [tx - 84, ty - 20], [tx - 46, ty - 58], [tx - 30, ty - 22], [tx + 2, ty - 78], [tx + 26, ty - 26], [tx + 58, ty - 56], [tx + 88, ty - 14], [tx + 96, ty + 34], [tx, ty + 56]], 7);
    fillPts(tf, hc); ink(tf, 11.5, 11.5, INK, 1.2, true); ink(quad([tx - 30, ty + 20], [tx - 10, ty - 20], [tx + 6, ty - 46], 8), 6, 3, hl, 0.5); ink(quad([tx + 30, ty + 24], [tx + 40, ty - 6], [tx + 54, ty - 30], 8), 6, 3, hd2, 0.5);
  } else if (st === 'buzz') {
    const out = []; for (let i = 0; i <= 16; i++) out.push(R(Math.PI * (1.03 + 0.94 * i / 16), 1.02));
    const inner = []; for (let i = 16; i >= 0; i--) inner.push(R(Math.PI * (1.03 + 0.94 * i / 16), 0.8 + (i % 2) * 0.012));
    const shape = [...out, ...inner]; fillPts(shape, hc); ink(shape, 11, 11, INK, 1.1, true);
  }
  if (spec.hat === 'cap') {
    strokeId = 260;
    const col = spec.hatColor || '#1f2a4d';
    const crown = smoothClosed([[hx - 230, hy - 150], [hx - 190, hy - 262], [hx, hy - 300], [hx + 190, hy - 262], [hx + 230, hy - 150], [hx, hy - 118]], 8);
    fillPts(crown, col); ink(crown, 13, 13, INK, 1.3, true);
    const band = smoothClosed([[hx - 236, hy - 150], [hx, hy - 112], [hx + 236, hy - 150], [hx + 232, hy - 112], [hx, hy - 70], [hx - 232, hy - 112]], 8); fillPts(band, shade(col, -0.35)); ink(band, 11, 11, INK, 1.1, true);
    if (cH >= 0) drawVisor();
    if (cH > 0.15) { g.save(); g.translate(hx + HEAD.rx * 0.8 * sH, 0); g.scale(cH, 1); g.translate(-hx, 0); dot(hx, hy - 206, 40, INK); dot(hx, hy - 206, 32, '#f2c230'); g.fillStyle = col; g.font = '900 40px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚓', hx, hy - 204); g.restore(); }
  }
  if (spec.hat === 'nonla') {
    strokeId = 260;
    const col = spec.hatColor || '#ecd28c';
    const cone = [[hx - 348, hy - 96], [hx - 10, hy - 372], [hx + 10, hy - 372], [hx + 348, hy - 96], ...quad([hx + 348, hy - 96], [hx, hy - 30], [hx - 348, hy - 96], 14)];
    fillPts(cone, col);
    g.save(); g.beginPath(); cone.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    g.fillStyle = 'rgba(120,80,20,.2)'; g.beginPath(); g.moveTo(hx + 20, hy - 372); g.lineTo(hx + 348, hy - 96); g.lineTo(hx + 120, hy - 40); g.fill();
    for (let i = -3; i <= 3; i++) ink([[hx, hy - 366], [hx + i * 96, hy - 66 - Math.abs(i) * 6]], 4, 3, shade('#b08a3c', -0.1), 0.6);
    [0.35, 0.62, 0.86].forEach((k) => ink(quad([hx - 348 * k, hy - 372 + 276 * k], [hx, hy - 372 + 330 * k], [hx + 348 * k, hy - 372 + 276 * k], 12), 4, 4, shade('#b08a3c', -0.1), 0.6));
    g.restore(); ink(cone, 13, 13, INK, 1.3, true);
    // (đã bỏ quai nón: nó chỉ hiện ở vài góc nên trông không nhất quán khi quay đầu)
  }
  if (spec.hat === 'khanxep') {
    strokeId = 260;
    const col = spec.hatColor || '#1b2238', X0 = hx + HEAD.rx * 0.8 * sH;
    const b = smoothClosed([[hx - 256, hy - 52], [hx - 244, hy - 170], [hx - 130, hy - 252], [hx, hy - 274], [hx + 130, hy - 252], [hx + 244, hy - 170], [hx + 256, hy - 52], [hx + 136, hy - 112], [hx, hy - 130], [hx - 136, hy - 112]], 8);
    fillPts(b, col); g.save(); g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(hx + 190, hy - 150, 110, 150, 0.3, 0, 7); g.fill();
    [1, 2, 3].forEach((k) => { const a = cH > 0 ? cH * 30 : 0; ink(quad([hx - 262, hy - 52 - k * 44], [cH > 0 ? X0 : hx, hy - 128 - k * 40 + a], [hx + 262, hy - 52 - k * 44], 14), 5, 5, shade(col, 0.32), 0.6); });   // các nếp xếp
    g.restore(); ink(b, 13, 13, INK, 1.3, true);
  }
  if (spec.hat === 'beanie') {
    strokeId = 260;
    const col = spec.hatColor || '#d62839';
    const b = smoothClosed([[hx - 250, hy - 96], [hx - 214, hy - 232], [hx, hy - 290], [hx + 214, hy - 232], [hx + 250, hy - 96], [hx, hy - 136]], 8); fillPts(b, col); ink(b, 13, 13, INK, 1.3, true);
    const cuff = smoothClosed([[hx - 258, hy - 104], [hx, hy - 150], [hx + 258, hy - 104], [hx + 252, hy - 44], [hx, hy - 88], [hx - 252, hy - 44]], 8); fillPts(cuff, shade(col, 0.2)); ink(cuff, 11, 11, INK, 1.1, true);
    for (let i = -4; i <= 4; i++) ink([[hx + i * 50, hy - 140 + Math.abs(i) * 8], [hx + i * 50, hy - 86 + Math.abs(i) * 8]], 5, 5, shade(col, -0.25), 0.4);
    const pom = blob(hx, hy - 300, 44, 40, 0.07, 80, 30); fillPts(pom, '#fff'); ink(pom, 10, 10, INK, 1.2, true);
  }
  if (typeof spec.hat === 'function') { strokeId = 260; spec.hat(g, { g, lx: LS(), cel: CEL(), hx, hy, HEAD, sH, cH, hth, ink, fillPts, blob, smoothClosed, smoothOpen, quad, dot, shade, faceD: (fn) => { if (cH > 0.12) { g.save(); g.translate(hx + HEAD.rx * 0.8 * sH, 0); g.scale(cH, 1); g.translate(-hx, 0); fn(); g.restore(); } } }); }
  if (spec.headset) {
    strokeId = 280;
    const arc = []; for (let i = 0; i <= 20; i++) arc.push(R(Math.PI * (1.06 + 0.88 * i / 20), 1.12));
    ink(arc, 22, 22, INK, 0.8); ink(arc, 12, 12, '#3a4052', 0.8);
    [-1, 1].forEach((s) => { const c = smoothClosed([[hx + s * 250 - 30, hy - 62], [hx + s * 250 + 30, hy - 62], [hx + s * 250 + 34, hy + 62], [hx + s * 250 - 34, hy + 62]], 8); fillPts(c, '#2a2f3d'); ink(c, 10, 10, INK, 0.9, true); dot(hx + s * 250, hy, 12, '#ff5b6b'); });
    ink(smoothOpen([[hx - 254, hy + 56], [hx - 236, hy + 150], [hx - 130, hy + 160]], 10), 9, 8, INK, 0.7);
    const mic = blob(hx - 122, hy + 160, 22, 17, 0.03, 90, 24); fillPts(mic, '#2a2f3d'); ink(mic, 7, 7, INK, 0.6, true);
  }
  g.restore();
  strokeId = 320;
  if (f.sweat) { const sx = hx - 168, sy = hy - 150; const d = smoothClosed([[sx, sy - 44], [sx + 26, sy + 6], [sx, sy + 30], [sx - 26, sy + 6]], 8); fillPts(d, '#7fd4ff'); ink(d, 7.5, 7.5, INK, 0.7, true); ink(quad([sx - 10, sy + 2], [sx - 8, sy + 14], [sx + 2, sy + 18], 6), 5, 3, '#fff', 0.3); }
  if (f.anger) { const ax = hx + 176, ay = hy - 176; [[[-22, -6], [-6, -6], [-6, -22]], [[6, -22], [6, -6], [22, -6]], [[22, 6], [6, 6], [6, 22]], [[-6, 22], [-6, 6], [-22, 6]]].forEach((P) => ink(P.map(([x, y]) => [ax + x, ay + y]), 8, 8, '#e11d2e', 0.4)); }
  g.restore();
  g.restore();
  function drawVisor() { strokeId = 250; const N = 12, inn = [], out = []; for (let i = 0; i <= N; i++) { const a = (-1.15 + 2.3 * i / N), r2 = HEAD.rx * 0.98 + 150 * Math.cos(a * 1.25); inn.push([hx + HEAD.rx * 0.98 * Math.sin(a + hth), hy - 100 - 14 * Math.cos(a + hth)]); out.push([hx + r2 * Math.sin(a + hth), hy - 84 + 30 * Math.cos(a + hth) * Math.cos(a * 1.25)]); } const v = [...inn, ...out.reverse()]; fillPts(v, '#15171f'); ink(v, 11, 11, INK, 1.1, true); }
}

function mixHex(a, b, k) { const p = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, A = p(a), B = p(b); const c = A.map((v, i) => Math.round(v + (B[i] - v) * k)); return `rgb(${c[0]},${c[1]},${c[2]})`; }
export function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return `rgb(${c[0]},${c[1]},${c[2]})`; }

// Gộp sâu spec gốc với phần đổi theo biểu cảm/dáng
export function merge(base, o = {}) {
  const out = { ...base, ...o };
  for (const k of ['outfit', 'pose', 'face', 'hair']) out[k] = { ...(base[k] || {}), ...(o[k] || {}) };
  return out;
}

// ---------- dàn nhân vật gốc của đoạn thử ----------
export const CAST = {
  linhmoi: { seed: 11, hair: { style: 'messy', color: '#b0692c' }, outfit: { type: 'diver', color: '#ff8a1f', tag: 'LÍNH MỚI', tagSize: 34 }, face: { eyes: 'dot', mouth: 'smile' } },
  chihuy: { seed: 23, hair: { style: 'side', color: '#2a2a33' }, headset: true, outfit: { type: 'shirt', color: '#f1f3f8', tie: '#c0392b' }, face: { eyes: 'lid', mouth: 'flat', bags: true } },
  sonar: { seed: 37, hair: { style: 'bun', color: '#c9622b' }, headset: true, outfit: { type: 'polo', color: '#2f7fd6', trim: '#ffffff', badge: '#f2a007' }, face: { eyes: 'dot', mouth: 'smile', glasses: true } },
  lai: { seed: 41, hair: { style: 'buzz', color: '#3a3a44' }, headset: true, outfit: { type: 'polo', color: '#4b9a6a', trim: '#f4e9c9', badge: '#d62839' }, face: { eyes: 'bored', mouth: 'flat', stubble: true } },
  thuyentruong: { seed: 53, hair: { style: 'side', color: '#8d8f99' }, hat: 'cap', outfit: { type: 'captain', color: '#1f2a4d' }, face: { eyes: 'lid', mouth: 'frown', brow: -9 } },
};
