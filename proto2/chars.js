// Bộ vẽ nhân vật người que v2: nét mực tay (run nhẹ, đậm nhạt), đầu to, thân hạt đậu có chi tiết trang phục,
// tay chân có dáng, tóc có lọn. Vẽ ra canvas 900x1400; chân chạm đất ở y=FOOT_Y, đáy thân ở y=SEAT_Y.
export const CW = 900, CH = 1400, FOOT_Y = 1352, SEAT_Y = 905, HEAD = { x: 450, y: 292, rx: 252, ry: 236 };
export const INK = '#17171c';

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
  stand: [[[-52, 0], [-62, 230], [-58, 448]], [[52, 0], [66, 230], [60, 448]]],
  wide: [[[-56, 0], [-108, 220], [-128, 448]], [[56, 0], [112, 220], [132, 448]]],
  cross: [[[-48, 0], [-10, 220], [44, 448]], [[48, 0], [24, 210], [-52, 448]]],
  walk: [[[-48, 0], [-110, 200], [-150, 440]], [[48, 0], [96, 230], [70, 448]]],
  walk2: [[[-48, 0], [-96, 230], [-70, 448]], [[48, 0], [110, 200], [150, 440]]],
  kneebend: [[[-52, 0], [-112, 200], [-66, 448]], [[52, 0], [118, 200], [70, 448]]],
};
export const ARMSET = {
  down: [[26, 150], [18, 300]], hip: [[86, 120], [20, 232]], wave: [[92, -20], [128, -190]],
  point: [[110, 10], [226, -52]], up: [[66, -120], [38, -300]], out: [[112, 70], [214, 96]],
  hold: [[70, 150], [-36, 170]], chin: [[92, 90], [8, -62]], desk: [[84, 110], [58, 236]],
  shrug: [[104, 40], [150, -62]], back: [[40, 120], [-20, 230]], reach: [[130, 60], [262, 28]],
  facepalm: [[90, 20], [-10, -210]],
};
const L = (A, B, k) => (Array.isArray(A) ? A.map((v, i) => L(v, B[i], k)) : A + (B - A) * k);
export const lerpPts = L;
const resArm = (n) => (!n ? ARMSET.down : n === 'none' ? null : Array.isArray(n) ? n : ARMSET[n]);
const resLeg = (n) => (Array.isArray(n) ? n : LEGSET[n || 'stand']);
// Trộn mượt hai dáng/biểu cảm: số thì nội suy, mắt-miệng đổi ở giữa kèm một cái chớp mắt.
export function blendSpec(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = merge(k < 0.5 ? a : b, {}), pa = a.pose || {}, pb = b.pose || {}, fa = a.face || {}, fb = b.face || {};
  ['lean', 'tilt', 'headX', 'headY'].forEach((n) => { o.pose[n] = (pa[n] || 0) + ((pb[n] || 0) - (pa[n] || 0)) * k; });
  ['armL', 'armR'].forEach((n) => { const A = resArm(pa[n]), B = resArm(pb[n]); o.pose[n] = A && B ? L(A, B, k) : (k < 0.5 ? (A || 'none') : (B || 'none')); });
  o.pose.legs = L(resLeg(pa.legs), resLeg(pb.legs), k);
  ['look', 'lookY', 'brow', 'browUp', 'mouthX', 'mouthY', 'lidSlant'].forEach((n) => { o.face[n] = (fa[n] || 0) + ((fb[n] || 0) - (fa[n] || 0)) * k; });
  if (k > 0.32 && k < 0.68 && JSON.stringify(fa.eyes) !== JSON.stringify(fb.eyes)) o.face.eyes = 'closed';
  return o;
}

export function drawChar(g, spec) {
  const S = spec.seed || 7, nz = noise1(S), nw = noise1(S + 99);
  let strokeId = 0;
  g.lineCap = g.lineJoin = 'round';
  // nét mực: run nhẹ theo pháp tuyến + bề dày thay đổi dọc nét
  function ink(pts, w0 = 13, w1 = w0, color = INK, jit = 1.5, closed = false) {
    const id = (strokeId++) * 7.31; let acc = 0; g.strokeStyle = color;
    const P = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; if (i) acc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const o = nz(id + acc / 46) * jit; return [p[0] - dy / L * o, p[1] + dx / L * o, acc];
    });
    if (closed) P.push([P[0][0], P[0][1], acc]);
    for (let i = 1; i < P.length; i++) {
      const u = P[i][2] / (acc || 1);
      g.lineWidth = Math.max(1.5, (w0 + (w1 - w0) * u) * (1 + 0.16 * nw(id + P[i][2] / 60)));
      g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke();
    }
  }
  const fillPts = (pts, color) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = color; g.fill(); };
  const blob = (cx, cy, rx, ry, k = 0.02, off = 0, n = 90) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + k * nz(off + i / n * 5) + k * 0.5 * nz(off + 31 + i / n * 11); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
  const dot = (x, y, r, c = INK) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

  const o = spec.outfit || {}, pose = spec.pose || {}, f = spec.face || {}, hair = spec.hair || {};
  const lean = pose.lean || 0;                 // nghiêng thân (px ở vai)
  const bx = 450 + lean, bTop = 492, bBot = SEAT_Y;
  const hx = HEAD.x + lean * 1.6 + (pose.headX || 0), hy = HEAD.y + (pose.headY || 0), tilt = pose.tilt || 0;
  const seated = !!pose.seated;
  // xoay giả 3D: yaw > 0 = quay về bên phải màn hình (đầu), byaw = thân
  const yaw = Math.max(-0.9, Math.min(0.9, spec.yaw || 0)), byaw = spec.byaw ?? yaw * 0.6, cb = Math.cos(byaw * 0.9), ysg = Math.sign(yaw);

  // ---------- chân ----------
  if (!seated) {
    const LEGS = resLeg(pose.legs);
    LEGS.forEach((L, i) => {
      const s = i ? 1 : -1, P = L.map(([x, y]) => [450 + lean * 0.3 + x * cb + byaw * 10, bBot - 22 + y]);
      const end = P[2]; end[1] = FOOT_Y - 12;
      ink(smoothOpen(P, 14), 14.5, 12.5);
      ink(quad(end, [end[0] + s * 26, end[1] + 10], [end[0] + s * 50, end[1] + 4], 8), 15, 13); // bàn chân
    });
  }

  // ---------- tay (vẽ sau thân nếu back) ----------
  const ARM = ARMSET;
  const hands = [];
  function arm(side, name, behind) {
    if (!name || name === 'none') return;
    const s = side === 'L' ? -1 : 1, A = Array.isArray(name) ? name : ARM[name];
    const sh = [bx + s * 96 * cb + byaw * 22, bTop + 62], el = [sh[0] + s * A[0][0], sh[1] + A[0][1]], hd = [sh[0] + s * A[1][0], sh[1] + A[1][1]];
    const draw = () => { ink(smoothOpen([sh, el, hd], 16), 14.5, 12); dot(hd[0], hd[1], 12.5); };
    hands.push({ side, x: hd[0], y: hd[1] });
    return behind ? draw() : draw;
  }
  const front = [];
  [['L', pose.armL || 'down'], ['R', pose.armR || 'down']].forEach(([s, n]) => {
    const behind = (pose.behind || '').includes(s) || n === 'back' || (Math.abs(byaw) > 0.4 && (s === 'L' ? -1 : 1) === Math.sign(byaw));
    const d = arm(s, n, behind); if (d && !behind) front.push(d);
  });

  // ---------- thân hạt đậu ----------
  const B = [[-84, 22], [0, 0], [84, 22], [112, 130], [124, 282], [98, 386], [0, 410], [-98, 386], [-124, 282], [-112, 130]]
    .map(([x, y]) => [bx + x * (1 - 0.1 * Math.abs(byaw)) - lean * (y / 410), bTop + y * ((bBot - bTop) / 410)]);
  const body = smoothClosed(B, 12).map((p, i, a) => [p[0] + 2.2 * nz(50 + i / a.length * 6), p[1]]);
  fillPts(body, o.color || '#f2a007');
  g.save(); g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  const yb = (k) => bTop + (bBot - bTop) * k;
  g.save(); g.translate(byaw * 40, 0);
  if (o.type === 'diver') {
    g.fillStyle = o.accent || '#22252e'; g.fillRect(bx - 200, yb(0.78), 400, 200);                       // quần
    g.fillStyle = o.stripe || '#ffe14a'; g.fillRect(bx - 200, yb(0.5), 400, 30);                          // sọc ngực
    g.fillStyle = '#e8eaf0'; g.fillRect(bx - 200, yb(0.5) + 10, 400, 9);
    g.fillStyle = o.accent || '#22252e'; g.beginPath(); g.ellipse(bx, bTop + 8, 78, 34, 0, 0, 7); g.fill(); // cổ áo
  } else if (o.type === 'shirt') {
    g.fillStyle = o.accent || '#2b3350'; g.fillRect(bx - 200, yb(0.74), 400, 200);                         // quần
    g.fillStyle = '#6b4a2b'; g.fillRect(bx - 200, yb(0.74) - 8, 400, 20);                                  // thắt lưng
    g.fillStyle = '#f2c230'; g.fillRect(bx - 16, yb(0.74) - 11, 32, 26);
  } else if (o.type === 'polo') {
    g.fillStyle = o.accent || '#1d2233'; g.fillRect(bx - 200, yb(0.8), 400, 200);
    g.fillStyle = o.trim || '#ffffff'; g.fillRect(bx - 200, yb(0.3), 400, 16);
  } else if (o.type === 'captain') {
    g.fillStyle = o.accent || '#11162a'; g.fillRect(bx - 200, yb(0.8), 400, 200);
  } else if (o.type === 'apron') {
    g.fillStyle = o.accent || '#3b2f2a'; g.fillRect(bx - 200, yb(0.82), 400, 200);                         // quần
    g.fillStyle = o.apron || '#8a5a34'; g.beginPath(); g.roundRect(bx - 84, yb(0.3), 168, 330, 14); g.fill(); // tạp dề da
    g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.roundRect(bx - 50, yb(0.58), 100, 70, 8); g.fill();     // túi
  } else if (o.type === 'baba') {
    g.fillStyle = o.accent || '#2b2622'; g.fillRect(bx - 200, yb(0.76), 400, 200);                         // quần
    g.fillStyle = o.sash || '#c0392b'; g.fillRect(bx - 200, yb(0.68), 400, 34);                            // dải lưng
  }
  g.restore();
  // bóng đổ kiểu cel ở bên phải + vệt sáng bên trái
  g.fillStyle = 'rgba(10,12,40,.17)'; g.beginPath(); g.ellipse(bx + 150, yb(0.55), 110, 290, 0.08, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 12; g.beginPath(); g.moveTo(bx - 88, yb(0.2)); g.quadraticCurveTo(bx - 104, yb(0.36), bx - 100, yb(0.47)); g.stroke();
  g.restore();
  ink(body, 14.5, 14.5, INK, 1.2, true);
  // chi tiết trang phục vẽ đè (trượt theo hướng xoay thân, cắt trong thân)
  g.save(); g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip(); g.translate(byaw * 40, 0);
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
  if (o.type === 'baba') {
    ink([[bx - 40, bTop + 10], [bx + 30, bTop + 120], [bx + 20, yb(0.68)]], 7, 6, INK, 0.9);                 // vạt áo chéo
    [0, 1, 2].forEach((i) => dot(bx + 34 - i * 4, bTop + 150 + i * 46, 7));
  }
  if (o.badge) { const [px, py] = [bx - 62, bTop + 150]; dot(px, py, 27, INK); dot(px, py, 21, o.badge); g.fillStyle = '#fff'; g.font = '900 26px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', px, py + 2); }
  if (o.tag) {
    g.save(); g.translate(bx + 30, yb(o.type === 'diver' ? 0.33 : 0.4)); g.rotate(-0.06);
    g.fillStyle = '#fffdf2'; g.strokeStyle = INK; g.lineWidth = 5.5; g.beginPath(); g.roundRect(-92, -30, 184, 60, 5); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = `700 ${o.tagSize || 36}px "Ink Free", "Segoe Print", "Comic Sans MS"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.tag, 0, 3);
    g.restore();
  }
  g.restore();
  front.forEach((d) => d());
  if (spec.prop) spec.prop(g, { hands, bx, bTop, ink, dot, fillPts });

  // ---------- đầu ----------
  g.save(); g.translate(hx, hy); g.rotate(tilt); g.translate(-hx, -hy);
  const head = blob(hx, hy, HEAD.rx, HEAD.ry, 0.016, 3);
  const hc = hair.color || '#7a4a21', hd2 = hair.dark || shade(hc, -0.28), hl = hair.light || shade(hc, 0.22);
  // tóc phía sau đầu
  if (hair.style === 'bun') { const b = blob(hx + 18, hy - HEAD.ry - 44, 84, 70, 0.04, 9, 40); fillPts(b, hc); ink(b, 12, 12, INK, 1.4, true);
    ink(quad([hx - 20, hy - HEAD.ry - 60], [hx + 20, hy - HEAD.ry - 86], [hx + 64, hy - HEAD.ry - 62]), 6, 4, hd2, 0.8);
    ink([[hx - 76, hy - HEAD.ry - 6], [hx + 122, hy - HEAD.ry - 104]], 13, 13, '#f2c230', 0.6); ink([[hx + 122, hy - HEAD.ry - 104], [hx + 144, hy - HEAD.ry - 115]], 13, 9, '#f6a5b8', 0.4); }
  if (hair.style === 'long') { const b = smoothClosed([[hx - 262, hy - 40], [hx - 250, hy + 190], [hx - 150, hy + 262], [hx - 60, hy + 150], [hx + 60, hy + 150], [hx + 150, hy + 262], [hx + 250, hy + 190], [hx + 262, hy - 40], [hx, hy - 240]], 8); fillPts(b, hc); ink(b, 12, 12, INK, 1.4, true); }
  fillPts(head, '#ffffff');
  g.save(); g.beginPath(); head.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  g.fillStyle = 'rgba(70,90,170,.05)'; g.beginPath(); g.ellipse(hx + 214, hy + 150, 200, 170, -0.5, 0, 7); g.fill();          // bóng rất nhẹ ở má
  g.restore();
  if (Math.abs(yaw) > 0.05 && hair.style !== 'none') {                                                    // mảng tóc sau gáy lộ ra khi quay đầu
    g.save(); g.beginPath(); head.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    fillPts(head, hc); const fc = head.map(([x, y]) => [x + yaw * 150, y + Math.abs(yaw) * 5]); fillPts(fc, '#ffffff'); ink(fc, 9, 9, INK, 1.2, true); g.restore();
  }
  ink(head, 15.5, 15.5, INK, 1.6, true);

  // ---------- mặt (trượt trên đầu tròn theo hướng quay, cắt trong đầu) ----------
  g.save(); g.beginPath(); head.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
  const lx = f.look || 0, ly = f.lookY || 0, fx = hx + lx + yaw * 108, fy = hy + 6 + ly, ex = 82 * (1 - 0.34 * yaw * yaw);
  const eyes = f.eyes || 'dot', brow = f.brow || 0, browUp = f.browUp || 0;
  [-1, 1].forEach((s) => {
    const x = fx + s * ex * (s === ysg ? 1 - 0.2 * Math.abs(yaw) : 1), y = fy;
    const ek = Array.isArray(eyes) ? eyes[s < 0 ? 0 : 1] : eyes;
    if (ek === 'wide') {
      const w = blob(x, y, 50, 53, 0.02, s * 3 + 20, 40); fillPts(w, '#fff'); ink(w, 8.5, 8.5, INK, 0.9, true);
      dot(x + lx * 0.22 + (f.pupilX || 0), y + ly * 0.4 + (f.pupilY || 0), 15);
    } else if (ek === 'happy') { ink(quad([x - 36, y + 14], [x, y - 36], [x + 36, y + 14], 14), 11, 9, INK, 0.8);
    } else if (ek === 'closed') { ink(quad([x - 36, y], [x, y + 16], [x + 36, y], 12), 10, 8, INK, 0.8);
    } else if (ek === 'x') { ink([[x - 26, y - 24], [x + 26, y + 24]], 11, 9); ink([[x + 26, y - 24], [x - 26, y + 24]], 11, 9);
    } else {
      g.fillStyle = INK; g.beginPath(); g.ellipse(x, y + 4, 20, 25, 0, 0, 7); g.fill();
      dot(x - 6, y - 5, 5.5, '#fff');
      if (ek === 'lid' || ek === 'bored') {
        const cut = ek === 'bored' ? 2 : -4;
        g.fillStyle = '#ffffff'; g.fillRect(x - 46, y - 46, 92, 46 + cut);
        ink([[x - 44, y + cut], [x + 44, y + cut - s * (f.lidSlant || 0)]], 10.5, 9, INK, 0.7);
      }
    }
    // lông mày
    const by = y - (ek === 'wide' ? 84 : 66) - browUp, slope = brow * s;
    if (f.brows !== false) ink(quad([x - 44, by - slope + (f.browArc || 0)], [x, by - 8 - (f.browArc || 0)], [x + 44, by + slope + (f.browArc || 0)], 10), 12.5, 9.5, INK, 0.8);
  });
  const mx = fx + (f.mouthX || 0), my = fy + 112 + (f.mouthY || 0), m = f.mouth || 'smile';
  if (m === 'smile') ink(quad([mx - 46, my - 6], [mx, my + 34], [mx + 46, my - 6], 14), 10.5, 9, INK, 0.8);
  else if (m === 'smirk') { ink(quad([mx - 40, my + 6], [mx + 14, my + 26], [mx + 58, my - 22], 14), 10.5, 8.5, INK, 0.8); ink(quad([mx + 52, my - 36], [mx + 66, my - 22], [mx + 62, my - 8], 6), 7, 5, INK, 0.5); }
  else if (m === 'flat') ink([[mx - 36, my + 4], [mx + 36, my + 2]], 10.5, 9, INK, 0.8);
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
  if (f.blush) [-1, 1].forEach((s) => { g.fillStyle = 'rgba(255,120,130,.38)'; g.beginPath(); g.ellipse(fx + s * 150, fy + 66, 34, 20, 0, 0, 7); g.fill(); });
  if (f.bags) [-1, 1].forEach((s) => ink(quad([fx + s * ex - 30, fy + 40], [fx + s * ex, fy + 54], [fx + s * ex + 30, fy + 40], 8), 6, 4, 'rgba(60,60,90,.6)', 0.5));
  if (f.stubble) for (let i = 0; i < 46; i++) { const a = 0.15 + nz(i * 1.7 + 70) * 0.6 + (i % 2 ? 0.9 : 1.6), r = 150 + 70 * Math.abs(nz(i * 2.3)); dot(hx + Math.cos(a) * r * 1.02, hy + 60 + Math.sin(a) * r * 0.72, 3.4, 'rgba(40,40,50,.55)'); }
  if (f.glasses) { [-1, 1].forEach((s) => { const b = blob(fx + s * ex, fy + 2, 62, 58, 0.01, 60 + s, 40); g.fillStyle = 'rgba(190,225,255,.28)'; g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); ink(b, 9, 9, INK, 0.7, true); }); ink([[fx - 22, fy - 6], [fx + 22, fy - 6]], 8, 8, INK, 0.5); }

  g.restore();
  // ---------- tóc phía trước (xê theo hướng quay) ----------
  g.save(); g.translate(yaw * 36, 0);
  const R = (a, rr = 1) => [hx + Math.cos(a) * HEAD.rx * rr, hy + Math.sin(a) * HEAD.ry * rr];
  const st = hair.style || 'messy', rr = rng(S + 5);
  if (st === 'messy') {
    const out = []; const n = 13;
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1.02 + 0.96 * i / n); out.push(R(a, 1.035 + (i % 2 ? 0.13 + rr() * 0.07 : 0.03)) ); }
    const fringe = [[hx + 236, hy - 60], [hx + 150, hy - 132], [hx + 96, hy - 92], [hx + 30, hy - 150], [hx - 40, hy - 100], [hx - 110, hy - 150], [hx - 170, hy - 96], [hx - 240, hy - 44]];
    const shape = [...smoothOpen(out, 5), ...fringe]; fillPts(shape, hc);
    g.save(); g.beginPath(); shape.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    for (let i = 0; i < 12; i++) { const a = Math.PI * (1.08 + 0.84 * i / 11), p0 = R(a, 1.12), p1 = R(a + 0.05, 0.7); ink(quad(p0, [(p0[0] + p1[0]) / 2 + 16, (p0[1] + p1[1]) / 2], p1, 8), 7, 3, i % 3 ? hd2 : hl, 0.6); }
    g.restore(); ink(shape, 12.5, 12.5, INK, 1.4, true);
  } else if (st === 'side' || st === 'bun' || st === 'long' || st === 'bob') {
    const out = []; for (let i = 0; i <= 16; i++) out.push(R(Math.PI * (0.98 + 1.04 * i / 16), 1.045));
    const fringe = st === 'side' ? [[hx + 244, hy - 30], [hx + 170, hy - 120], [hx + 40, hy - 166], [hx - 90, hy - 128], [hx - 168, hy - 60], [hx - 246, hy - 26]]
      : [[hx + 246, hy + 10], [hx + 204, hy - 70], [hx + 120, hy - 128], [hx + 20, hy - 108], [hx - 60, hy - 150], [hx - 150, hy - 110], [hx - 214, hy - 40], [hx - 248, hy + 10]];
    const shape = [...smoothOpen(out, 4), ...smoothOpen(fringe, 6)]; fillPts(shape, hc);
    g.save(); g.beginPath(); shape.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + 0.76 * i / 8), p0 = R(a, 1.05), p1 = [hx - 40 + i * 14, hy - 120]; ink(quad(p0, [(p0[0] + p1[0]) / 2, p0[1] - 6], p1, 8), 7, 3, i % 3 === 1 ? hl : hd2, 0.6); }
    g.restore(); ink(shape, 12.5, 12.5, INK, 1.3, true);
  } else if (st === 'buzz') {
    const out = []; for (let i = 0; i <= 16; i++) out.push(R(Math.PI * (1.03 + 0.94 * i / 16), 1.02));
    const inner = []; for (let i = 16; i >= 0; i--) inner.push(R(Math.PI * (1.03 + 0.94 * i / 16), 0.8 + (i % 2) * 0.012));
    const shape = [...out, ...inner]; fillPts(shape, hc); ink(shape, 11, 11, INK, 1.1, true);
  }
  if (spec.hat === 'cap') {
    const col = spec.hatColor || '#1f2a4d';
    const crown = smoothClosed([[hx - 230, hy - 150], [hx - 190, hy - 262], [hx, hy - 300], [hx + 190, hy - 262], [hx + 230, hy - 150], [hx, hy - 118]], 8);
    fillPts(crown, col); ink(crown, 13, 13, INK, 1.3, true);
    const band = smoothClosed([[hx - 236, hy - 150], [hx, hy - 112], [hx + 236, hy - 150], [hx + 232, hy - 112], [hx, hy - 70], [hx - 232, hy - 112]], 8); fillPts(band, shade(col, -0.35)); ink(band, 11, 11, INK, 1.1, true);
    const visor = smoothClosed([[hx - 150, hy - 96], [hx + 236, hy - 118], [hx + 300, hy - 62], [hx + 110, hy - 40], [hx - 120, hy - 60]], 8); fillPts(visor, '#15171f'); ink(visor, 11, 11, INK, 1.1, true);
    dot(hx, hy - 206, 40, INK); dot(hx, hy - 206, 32, '#f2c230'); g.fillStyle = col; g.font = '900 40px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚓', hx, hy - 204);
  }
  if (spec.hat === 'nonla') {
    const col = spec.hatColor || '#ecd28c';
    const cone = [[hx - 348, hy - 96], [hx - 10, hy - 372], [hx + 10, hy - 372], [hx + 348, hy - 96], ...quad([hx + 348, hy - 96], [hx, hy - 30], [hx - 348, hy - 96], 14)];
    fillPts(cone, col);
    g.save(); g.beginPath(); cone.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    g.fillStyle = 'rgba(120,80,20,.2)'; g.beginPath(); g.moveTo(hx + 20, hy - 372); g.lineTo(hx + 348, hy - 96); g.lineTo(hx + 120, hy - 40); g.fill();
    for (let i = -3; i <= 3; i++) ink([[hx, hy - 366], [hx + i * 96, hy - 66 - Math.abs(i) * 6]], 4, 3, shade('#b08a3c', -0.1), 0.6);
    [0.35, 0.62, 0.86].forEach((k) => ink(quad([hx - 348 * k, hy - 372 + 276 * k], [hx, hy - 372 + 330 * k], [hx + 348 * k, hy - 372 + 276 * k], 12), 4, 4, shade('#b08a3c', -0.1), 0.6));
    g.restore(); ink(cone, 13, 13, INK, 1.3, true);
    ink(smoothOpen([[hx - 226, hy - 74], [hx - 236, hy + 120], [hx - 120, hy + 236]], 10), 7, 6, spec.strap || '#c0392b', 0.8);
  }
  if (spec.hat === 'beanie') {
    const col = spec.hatColor || '#d62839';
    const b = smoothClosed([[hx - 250, hy - 96], [hx - 214, hy - 232], [hx, hy - 290], [hx + 214, hy - 232], [hx + 250, hy - 96], [hx, hy - 136]], 8); fillPts(b, col); ink(b, 13, 13, INK, 1.3, true);
    const cuff = smoothClosed([[hx - 258, hy - 104], [hx, hy - 150], [hx + 258, hy - 104], [hx + 252, hy - 44], [hx, hy - 88], [hx - 252, hy - 44]], 8); fillPts(cuff, shade(col, 0.2)); ink(cuff, 11, 11, INK, 1.1, true);
    for (let i = -4; i <= 4; i++) ink([[hx + i * 50, hy - 140 + Math.abs(i) * 8], [hx + i * 50, hy - 86 + Math.abs(i) * 8]], 5, 5, shade(col, -0.25), 0.4);
    const pom = blob(hx, hy - 300, 44, 40, 0.07, 80, 30); fillPts(pom, '#fff'); ink(pom, 10, 10, INK, 1.2, true);
  }
  if (spec.headset) {
    const arc = []; for (let i = 0; i <= 20; i++) arc.push(R(Math.PI * (1.06 + 0.88 * i / 20), 1.12));
    ink(arc, 22, 22, INK, 0.8); ink(arc, 12, 12, '#3a4052', 0.8);
    [-1, 1].forEach((s) => { const c = smoothClosed([[hx + s * 250 - 30, hy - 62], [hx + s * 250 + 30, hy - 62], [hx + s * 250 + 34, hy + 62], [hx + s * 250 - 34, hy + 62]], 8); fillPts(c, '#2a2f3d'); ink(c, 10, 10, INK, 0.9, true); dot(hx + s * 250, hy, 12, '#ff5b6b'); });
    ink(smoothOpen([[hx - 254, hy + 56], [hx - 236, hy + 150], [hx - 130, hy + 160]], 10), 9, 8, INK, 0.7);
    const mic = blob(hx - 122, hy + 160, 22, 17, 0.03, 90, 24); fillPts(mic, '#2a2f3d'); ink(mic, 7, 7, INK, 0.6, true);
  }
  g.restore();
  if (f.sweat) { const sx = hx - 168, sy = hy - 150; const d = smoothClosed([[sx, sy - 44], [sx + 26, sy + 6], [sx, sy + 30], [sx - 26, sy + 6]], 8); fillPts(d, '#7fd4ff'); ink(d, 7.5, 7.5, INK, 0.7, true); ink(quad([sx - 10, sy + 2], [sx - 8, sy + 14], [sx + 2, sy + 18], 6), 5, 3, '#fff', 0.3); }
  if (f.anger) { const ax = hx + 176, ay = hy - 176; [[[-22, -6], [-6, -6], [-6, -22]], [[6, -22], [6, -6], [22, -6]], [[22, 6], [6, 6], [6, 22]], [[-6, 22], [-6, 6], [-22, 6]]].forEach((P) => ink(P.map(([x, y]) => [ax + x, ay + y]), 8, 8, '#e11d2e', 0.4)); }
  g.restore();
}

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
