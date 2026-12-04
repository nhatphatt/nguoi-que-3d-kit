// Dàn nhân vật tập 8 "Ngủ gật cầm bi" — mỗi người một kiểu mũ, áo, nét mặt riêng (vẽ bằng các hàm hat / outfit.fill / outfit.draw / face.extra của chars3.js).
const INK = '#17171c';
const hand = (hands, s) => hands.find((x) => x.side === s);
// ====================== đạo cụ cầm tay ======================
function spoon(g, h, dir) { g.save(); g.translate(h.x, h.y); g.scale(dir, 1); g.rotate(0.9); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 20); g.lineTo(0, -150); g.stroke(); g.strokeStyle = '#c9ced9'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#c9ced9'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -190, 40, 54, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(0, -188, 26, 38, 0, 0, 7); g.fill(); g.restore(); }
// viên bi sắt (nằm trong lòng bàn tay)
function ball(g, h) { g.save(); g.translate(h.x, h.y + 26); const r = 40; g.fillStyle = '#aeb6c2'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.clip(); g.fillStyle = 'rgba(30,40,70,.3)'; g.beginPath(); g.ellipse(14, 16, 40, 30, 0.5, 0, 7); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-14, -15, 11, 7, -0.6, 0, 7); g.fill(); g.restore(); }
// bút chì
function pen(g, h, dir) { g.save(); g.translate(h.x, h.y); g.scale(dir, 1); g.rotate(0.55); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#f2c230'; g.beginPath(); g.rect(-11, -150, 22, 170); g.fill(); g.stroke(); g.fillStyle = '#e8c9a0'; g.beginPath(); g.moveTo(-11, 20); g.lineTo(0, 54); g.lineTo(11, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(-4, 42); g.lineTo(0, 54); g.lineTo(4, 42); g.fill(); g.fillStyle = '#e2666e'; g.beginPath(); g.rect(-11, -176, 22, 26); g.fill(); g.stroke(); g.restore(); }
// sổ tay mở (k = độ đầy chữ 0..1)
function note(g, h, dir, k = 0.6) { g.save(); g.translate(h.x, h.y - 20); g.scale(dir, 1); g.rotate(-0.12); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#6b3a24'; g.beginPath(); g.roundRect(-128, -92, 256, 172, 10); g.fill(); g.stroke(); g.fillStyle = '#fbf6e6'; g.beginPath(); g.roundRect(-116, -84, 232, 150, 6); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, -84); g.lineTo(0, 66); g.stroke(); g.strokeStyle = 'rgba(40,50,90,.7)'; g.lineWidth = 5; g.lineCap = 'round'; const n = Math.round(10 * k); for (let i = 0; i < n; i++) { const sd = i < 5 ? -1 : 1, r = i % 5, x0 = sd < 0 ? -102 : 14; g.beginPath(); g.moveTo(x0, -62 + r * 26); g.lineTo(x0 + 60 + ((i * 37) % 28), -62 + r * 26); g.stroke(); } g.restore(); }
// bảng kẹp giấy của nhà khoa học
function clip(g, h, dir) { g.save(); g.translate(h.x, h.y - 30); g.scale(dir, 1); g.rotate(0.1); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#b98a4a'; g.beginPath(); g.roundRect(-86, -130, 172, 240, 10); g.fill(); g.stroke(); g.fillStyle = '#fbfaf4'; g.lineWidth = 5; g.beginPath(); g.rect(-70, -104, 140, 196); g.fill(); g.stroke(); g.fillStyle = '#8f98a6'; g.lineWidth = 6; g.beginPath(); g.roundRect(-34, -146, 68, 34, 8); g.fill(); g.stroke(); g.strokeStyle = 'rgba(40,50,90,.6)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-52, -70 + i * 30); g.lineTo(20 + (i * 23) % 34, -70 + i * 30); g.stroke(); } g.strokeStyle = '#2e9d57'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, 64); g.lineTo(-34, 78); g.lineTo(-8, 48); g.stroke(); g.restore(); }
// chai nhựa (đồ vật người thử cầm trong thí nghiệm)
function bottle(g, h, dir) { g.save(); g.translate(h.x, h.y + 20); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = 'rgba(190,228,255,.9)'; g.beginPath(); g.moveTo(-34, 40); g.lineTo(-34, -70); g.quadraticCurveTo(-34, -104, -14, -116); g.lineTo(-14, -136); g.lineTo(14, -136); g.lineTo(14, -116); g.quadraticCurveTo(34, -104, 34, -70); g.lineTo(34, 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2f7de0'; g.beginPath(); g.rect(-17, -152, 34, 20); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-31, -50, 62, 40); g.fillStyle = '#2f7de0'; g.fillRect(-31, -40, 62, 8); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-24, -96, 7, 120); g.restore(); }
// o: { balls: 'L'|'R'|'LR', pen, note, noteK, clip, bottle, spoon }
export const kit = (o) => (g, { hands, dot, bx }) => { const H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1);
  if (o.rec) { const T = g.getTransform(), P = {}; hands.forEach((h) => { const q = new DOMPoint(h.x, h.y + 26).matrixTransform(T); P[h.side] = [q.x, q.y]; }); globalThis.HANDP = P; }
  (o.balls || '').split('').forEach((sd) => { const h = H(sd); if (h) { ball(g, h); dot(h.x, h.y, 12.5); } });
  [['note', (h) => note(g, h, out(h), o.noteK ?? 0.6)], ['pen', (h) => pen(g, h, out(h))], ['clip', (h) => clip(g, h, out(h))], ['bottle', (h) => bottle(g, h, out(h))], ['spoon', (h) => spoon(g, h, out(h))]].forEach(([n, fn]) => { const h = H(o[n]); if (h) { fn(h); dot(h.x, h.y, 12.5); } }); };

// ====================== mũ ======================
const path = (H, pts, fill, w = 13) => { const b = H.smoothClosed(pts, 8); H.fillPts(b, fill); const g = H.g; if (g) { g.save(); g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip(); const xs = b.map((p) => p[0]), ys = b.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); g.fillStyle = 'rgba(10,12,40,.2)'; g.beginPath(); g.ellipse(x1 - (x1 - x0) * 0.12, (y0 + y1) / 2 + (y1 - y0) * 0.2, (x1 - x0) * 0.3, (y1 - y0) * 0.75, 0.2, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + (x1 - x0) * 0.2, y0 + (y1 - y0) * 0.55); g.quadraticCurveTo(x0 + (x1 - x0) * 0.24, y0 + (y1 - y0) * 0.28, x0 + (x1 - x0) * 0.4, y0 + (y1 - y0) * 0.2); g.stroke(); g.restore(); } H.ink(b, w, w, INK, 1.2, true); return b; };
// mũ đầu bếp cao, xếp nếp
const toque = (g, H) => { const { hx, hy } = H; path(H, [[hx - 176, hy - 372], [hx - 252, hy - 400], [hx - 262, hy - 478], [hx - 196, hy - 532], [hx - 96, hy - 520], [hx - 40, hy - 548], [hx + 44, hy - 550], [hx + 104, hy - 520], [hx + 200, hy - 534], [hx + 264, hy - 478], [hx + 252, hy - 400], [hx + 176, hy - 372]], '#ffffff');
  const b = [[hx - 172, hy - 150], [hx - 182, hy - 392], [hx + 182, hy - 392], [hx + 172, hy - 150], [hx + 90, hy - 132], [hx, hy - 126], [hx - 90, hy - 132]]; H.fillPts(b, '#ffffff'); g.fillStyle = 'rgba(40,50,90,.1)'; g.fillRect(hx + 70, hy - 392, 112, 250); H.ink(b, 13, 13, INK, 0.6, true);
  for (let i = -3; i <= 3; i++) H.ink([[hx + i * 44, hy - 160], [hx + i * 46, hy - 372]], 4.5, 4.5, 'rgba(43,34,40,.55)', 0.3); };
// mũ hai sừng của thuyền trưởng: viền vàng, phù hiệu
const bicorne = (col) => (g, H) => { const { hx, hy } = H; path(H, [[hx - 340, hy - 96], [hx - 262, hy - 232], [hx - 120, hy - 318], [hx, hy - 344], [hx + 120, hy - 318], [hx + 262, hy - 232], [hx + 340, hy - 96], [hx + 170, hy - 142], [hx, hy - 120], [hx - 170, hy - 142]], col);
  H.ink(H.smoothOpen([[hx - 322, hy - 110], [hx - 250, hy - 222], [hx - 116, hy - 300], [hx, hy - 324], [hx + 116, hy - 300], [hx + 250, hy - 222], [hx + 322, hy - 110]], 10), 13, 13, '#e0b040', 0.6);
  H.faceD(() => { H.dot(hx, hy - 220, 46, INK); H.dot(hx, hy - 220, 38, '#c0392b'); H.dot(hx, hy - 220, 24, '#f5f0e1'); H.dot(hx, hy - 220, 12, '#e0b040'); H.ink([[hx, hy - 262], [hx + 8, hy - 330]], 12, 6, '#e0b040', 0.5); }); };
// khăn trùm đầu có nút thắt và hai đuôi khăn
const bandana = (col, dots = '#f5f0e1') => (g, H) => { const { hx, hy } = H, sd = H.sH >= 0 ? -1 : 1;
  path(H, [[hx + sd * 262, hy - 96], [hx + sd * 330, hy - 30], [hx + sd * 300, hy + 60], [hx + sd * 268, hy - 30]], col, 10); path(H, [[hx + sd * 262, hy - 110], [hx + sd * 350, hy - 120], [hx + sd * 372, hy - 40], [hx + sd * 292, hy - 70]], col, 10);
  path(H, [[hx - 256, hy - 66], [hx - 244, hy - 186], [hx - 130, hy - 254], [hx, hy - 268], [hx + 130, hy - 254], [hx + 244, hy - 186], [hx + 256, hy - 66], [hx, hy - 124]], col);
  g.save(); g.beginPath(); g.rect(hx - 250, hy - 262, 500, 190); g.clip(); for (let r = 0; r < 4; r++) for (let c = -4; c <= 4; c++) { const x = hx + c * 56 + (r % 2) * 28, y = hy - 236 + r * 44; if (Math.hypot((x - hx) / 250, (y - hy + 60) / 200) < 0.92 && y < hy - 96 - Math.abs(x - hx) * 0.06) H.dot(x, y, 9, dots); } g.restore();
  H.dot(hx + sd * 262, hy - 96, 26, INK); H.dot(hx + sd * 262, hy - 96, 18, col); };
// mũ ba sừng đen của tên đầu sỏ: viền vàng, hình sọ, lông đỏ
const tricorn = (g, H) => { const { hx, hy } = H; const fe = H.smoothClosed([[hx + 150, hy - 250], [hx + 250, hy - 420], [hx + 380, hy - 440], [hx + 330, hy - 330], [hx + 230, hy - 236]], 8); H.fillPts(fe, '#d8262c'); H.ink(fe, 10, 10, INK, 1, true); H.ink(H.quad([hx + 180, hy - 250], [hx + 270, hy - 360], [hx + 350, hy - 420], 8), 5, 3, 'rgba(255,255,255,.6)', 0.5);
  path(H, [[hx - 336, hy - 100], [hx - 226, hy - 176], [hx - 170, hy - 316], [hx, hy - 268], [hx + 170, hy - 316], [hx + 226, hy - 176], [hx + 336, hy - 100], [hx + 150, hy - 132], [hx, hy - 112], [hx - 150, hy - 132]], '#1c1c22');
  H.ink(H.smoothOpen([[hx - 318, hy - 110], [hx - 216, hy - 182], [hx - 164, hy - 298], [hx, hy - 252], [hx + 164, hy - 298], [hx + 216, hy - 182], [hx + 318, hy - 110]], 10), 11, 11, '#e0b040', 0.6);
  H.faceD(() => { H.ink([[hx - 46, hy - 150], [hx + 46, hy - 214]], 15, 15, '#f1ede2', 0.4); H.ink([[hx + 46, hy - 150], [hx - 46, hy - 214]], 15, 15, '#f1ede2', 0.4); H.dot(hx, hy - 190, 34, '#f1ede2'); H.dot(hx - 13, hy - 194, 8, '#1c1c22'); H.dot(hx + 13, hy - 194, 8, '#1c1c22'); }); };
// mũ thuỷ thủ trắng có băng xanh và dải ruy băng
const sailorCap = (g, H) => { const { hx, hy } = H, sd = H.sH >= 0 ? -1 : 1; H.ink([[hx + sd * 200, hy - 150], [hx + sd * 262, hy - 60]], 16, 10, '#1f3a6b', 0.6); H.ink([[hx + sd * 206, hy - 150], [hx + sd * 300, hy - 96]], 16, 10, '#1f3a6b', 0.6);
  path(H, [[hx - 250, hy - 186], [hx - 216, hy - 262], [hx, hy - 300], [hx + 216, hy - 262], [hx + 250, hy - 186], [hx, hy - 210]], '#fbfaf4'); path(H, [[hx - 234, hy - 190], [hx, hy - 152], [hx + 234, hy - 190], [hx + 230, hy - 124], [hx, hy - 86], [hx - 230, hy - 124]], '#1f3a6b', 11);
  H.faceD(() => { g.fillStyle = '#e0b040'; g.font = '900 46px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚓', hx, hy - 122); }); };

// ====================== hoạ tiết áo ======================
const stripes = (c, n = 7, k0 = 0.02, k1 = 0.74) => (g, { bx, yb }) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(bx - 260, yb(k0 + (k1 - k0) * (i + 0.5) / n) - 10, 520, 20); };
const belt = (g, { bx, yb, ink, dot }, y = 0.7, c = '#3b2a1a') => { ink([[bx - 126, yb(y)], [bx + 126, yb(y)]], 30, 30, INK, 0.4); ink([[bx - 122, yb(y)], [bx + 122, yb(y)]], 20, 20, c, 0.4); g.fillStyle = '#e0b040'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(bx - 26, yb(y) - 22, 52, 44, 6); g.fill(); g.stroke(); g.fillStyle = c; g.fillRect(bx - 12, yb(y) - 9, 24, 18); };
const DRAW = {
  // áo bếp hai hàng khuy + khăn cổ đỏ
  chef: (g, C) => { const { bx, bTop, yb, ink, fillPts } = C; const k = [[bx - 40, bTop + 4], [bx + 40, bTop + 4], [bx, bTop + 62]]; fillPts(k, '#e23a3a'); ink(k, 6, 6, INK, 0.5, true);
    ink(C.smoothOpen([[bx - 78, yb(0.98)], [bx - 86, yb(0.4)], [bx - 60, yb(0.3)], [bx + 60, yb(0.3)], [bx + 86, yb(0.4)], [bx + 78, yb(0.98)]], 8), 5.5, 5.5, INK, 0.4); ink([[bx - 60, yb(0.3)], [bx - 34, bTop + 30]], 5, 5, INK, 0.3); ink([[bx + 60, yb(0.3)], [bx + 34, bTop + 30]], 5, 5, INK, 0.3); ink(C.smoothOpen([[bx - 44, yb(0.62)], [bx - 40, yb(0.8)], [bx + 40, yb(0.8)], [bx + 44, yb(0.62)]], 6), 4.5, 4.5, INK, 0.3); },
  // áo khoác thuyền trưởng: ve áo viền vàng, cầu vai có tua, dải chéo đỏ, huy chương
  captain: (g, C) => { const { bx, bTop, yb, ink, dot, fillPts } = C; const sash = [[bx - 110, bTop + 40], [bx - 72, bTop + 16], [bx + 124, yb(0.62)], [bx + 112, yb(0.72)]]; fillPts(sash, '#c0392b'); ink(sash, 6, 6, INK, 0.6, true);
    [-1, 1].forEach((s) => { const l = [[bx + s * 20, bTop + 14], [bx + s * 84, bTop + 22], [bx + s * 58, bTop + 150], [bx + s * 8, bTop + 96]]; fillPts(l, '#17264a'); ink(l, 7, 7, INK, 0.7, true); ink([[bx + s * 82, bTop + 26], [bx + s * 58, bTop + 146]], 7, 7, '#e0b040', 0.4);
      g.fillStyle = '#e0b040'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(bx + s * 100 - 34, bTop + 20, 68, 26, 8); g.fill(); g.stroke(); for (let i = -2; i <= 2; i++) ink([[bx + s * 100 + i * 13, bTop + 46], [bx + s * 100 + i * 13, bTop + 72]], 6, 4, '#e0b040', 0.3); });
    for (let r = 0; r < 3; r++) [-1, 1].forEach((s) => { dot(bx + s * 30, bTop + 190 + r * 60, 13, INK); dot(bx + s * 30, bTop + 190 + r * 60, 9, '#f2c230'); }); dot(bx - 66, bTop + 170, 20, INK); dot(bx - 66, bTop + 170, 14, '#f2c230'); ink([[bx - 74, bTop + 130], [bx - 66, bTop + 152]], 9, 9, '#2f7de0', 0.3); belt(g, C, 0.76, '#11162a'); },
  // áo gi-lê hở ngực của cướp + thắt lưng to
  vest: (c) => (g, C) => { const { bx, bTop, yb, ink, fillPts } = C; [-1, 1].forEach((s) => { const v = [[bx + s * 30, bTop + 8], [bx + s * 150, bTop + 30], [bx + s * 150, yb(0.66)], [bx + s * 56, yb(0.66)], [bx + s * 74, bTop + 190]]; fillPts(v, c); ink(v, 8, 8, INK, 0.8, true); ink([[bx + s * 70, bTop + 60], [bx + s * 84, bTop + 180]], 5, 4, 'rgba(255,255,255,.25)', 0.5); });
    [0, 1, 2].forEach((i) => ink(H2(bx, bTop + 70 + i * 26), 4, 3, 'rgba(23,23,28,.55)', 0.5)); belt(g, C, 0.7); },
  // áo thuỷ thủ: cổ vuông + khăn
  sailor: (g, C) => { const { bx, bTop, ink, fillPts } = C; const col = [[bx - 96, bTop + 8], [bx + 96, bTop + 8], [bx + 56, bTop + 110], [bx, bTop + 150], [bx - 56, bTop + 110]]; fillPts(col, '#1f3a6b'); ink(col, 7, 7, INK, 0.7, true); ink([[bx - 80, bTop + 24], [bx, bTop + 126], [bx + 80, bTop + 24]], 6, 6, '#fbfaf4', 0.4); const k = [[bx - 18, bTop + 132], [bx + 18, bTop + 132], [bx + 30, bTop + 200], [bx, bTop + 178], [bx - 30, bTop + 200]]; fillPts(k, '#d8262c'); ink(k, 6, 6, INK, 0.6, true); belt(g, C, 0.76, '#1d2233'); },
  // áo choàng thế kỷ 18 của Franklin: ve áo rộng, khăn cổ xếp nếp, hàng khuy
  frank: (g, C) => { const { bx, bTop, yb, ink, dot, fillPts } = C; const w = [[bx - 44, bTop + 20], [bx + 44, bTop + 20], [bx + 56, yb(0.86)], [bx - 56, yb(0.86)]]; fillPts(w, '#c9a24a'); ink(w, 6, 6, INK, 0.6, true); for (let i = 0; i < 5; i++) { dot(bx, bTop + 150 + i * 56, 10, INK); dot(bx, bTop + 150 + i * 56, 6, '#f2e6c8'); }
    [-1, 1].forEach((s) => { const l = [[bx + s * 36, bTop + 10], [bx + s * 120, bTop + 30], [bx + s * 92, bTop + 250], [bx + s * 44, bTop + 150]]; fillPts(l, '#4a3122'); ink(l, 7, 7, INK, 0.7, true); });
    const j = [[bx - 56, bTop + 8], [bx + 56, bTop + 8], [bx + 44, bTop + 86], [bx + 16, bTop + 70], [bx, bTop + 120], [bx - 16, bTop + 70], [bx - 44, bTop + 86]]; fillPts(j, '#fbfaf4'); ink(j, 7, 7, INK, 0.7, true); ink([[bx - 20, bTop + 30], [bx - 12, bTop + 64]], 4, 3, 'rgba(23,23,28,.4)', 0.4); ink([[bx + 20, bTop + 30], [bx + 12, bTop + 64]], 4, 3, 'rgba(23,23,28,.4)', 0.4); },
};
function H2(bx, y) { return [[bx - 22, y], [bx - 8, y + 8], [bx + 8, y - 2], [bx + 22, y + 6]]; }
// ====================== chi tiết mặt ======================
const EXTRA = {
  beard: (c) => (g, { mx, my, smoothClosed, fillPts, ink }) => { const b = smoothClosed([[mx - 150, my - 30], [mx - 60, my - 4], [mx, my + 40], [mx + 60, my - 4], [mx + 150, my - 30], [mx + 132, my + 96], [mx + 60, my + 176], [mx, my + 196], [mx - 60, my + 176], [mx - 132, my + 96]], 8); fillPts(b, c); ink(b, 9, 9, INK, 1.4, true); [-60, 0, 60].forEach((d) => ink([[mx + d, my + 70], [mx + d * 0.8, my + 150]], 5, 3, 'rgba(255,255,255,.18)', 0.6)); },
  bushy: (c) => (g, { mx, my, smoothClosed, fillPts, ink }) => { const b = smoothClosed([[mx - 104, my - 24], [mx - 60, my - 66], [mx, my - 44], [mx + 60, my - 66], [mx + 104, my - 24], [mx + 70, my + 6], [mx, my - 8], [mx - 70, my + 6]], 8); fillPts(b, c); ink(b, 8, 8, INK, 0.6, true); },
  scar: (g, { fx, fy, ink }) => { ink([[fx + 120, fy - 70], [fx + 170, fy + 60]], 7, 5, '#b3202c', 0.6); [-36, 0, 36].forEach((d) => ink([[fx + 128, fy - 6 + d], [fx + 162, fy - 14 + d]], 5, 4, '#b3202c', 0.4)); },
  goldTooth: (g, { mx, my }) => { g.fillStyle = '#f2c230'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(mx - 28, my - 14, 26, 24); g.fill(); g.stroke(); },
  ring: (g, { fx, fy }) => { g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(fx + 252, fy + 96, 22, 0.6, 5.4); g.stroke(); g.strokeStyle = '#f2c230'; g.lineWidth = 9; g.stroke(); },
  sideburn: (c) => (g, { fx, fy, smoothClosed, fillPts, ink }) => { [-1, 1].forEach((s) => { const b = smoothClosed([[fx + s * 236, fy - 40], [fx + s * 186, fy + 20], [fx + s * 176, fy + 120], [fx + s * 214, fy + 150], [fx + s * 246, fy + 60]], 8); fillPts(b, c); ink(b, 7, 7, INK, 1, true); }); },
};
const both = (...fs) => (g, C) => fs.forEach((f) => f(g, C));

// ---- thêm cho tập 8 ----
// mũ lưỡi trai bẹt của cậu phụ việc
const flatcap = (col, dark) => (g, H) => { const { hx, hy } = H, sd = H.sH >= 0 ? 1 : -1; path(H, [[hx + sd * 60, hy - 150], [hx + sd * 250, hy - 176], [hx + sd * 330, hy - 128], [hx + sd * 250, hy - 96], [hx + sd * 80, hy - 100]], dark, 11);
  path(H, [[hx - 262, hy - 112], [hx - 250, hy - 226], [hx - 120, hy - 300], [hx + 30, hy - 310], [hx + 190, hy - 276], [hx + 266, hy - 190], [hx + 262, hy - 112], [hx, hy - 150]], col); H.dot(hx, hy - 300, 16, INK); H.dot(hx, hy - 300, 10, dark);
  [-150, -50, 60, 160].forEach((d) => H.ink([[hx + d, hy - 140], [hx + d * 0.72, hy - 286]], 4.5, 4.5, 'rgba(43,34,40,.35)', 0.4)); };
// mũ đo sóng não: mũ vải trắng, các điểm điện cực, bó dây sau gáy
const eegcap = (g, H) => { const { hx, hy } = H, sd = H.sH >= 0 ? -1 : 1; [[0, '#d8262c'], [22, '#2f7de0'], [44, '#f2c230']].forEach(([d, c]) => { H.ink(H.quad([hx + sd * 236, hy - 120 + d], [hx + sd * 330, hy - 40 + d], [hx + sd * 300, hy + 120 + d], 10), 15, 15, INK, 0.5); H.ink(H.quad([hx + sd * 236, hy - 120 + d], [hx + sd * 330, hy - 40 + d], [hx + sd * 300, hy + 120 + d], 10), 8, 8, c, 0.5); });
  path(H, [[hx - 262, hy - 60], [hx - 250, hy - 196], [hx - 130, hy - 262], [hx, hy - 276], [hx + 130, hy - 262], [hx + 250, hy - 196], [hx + 262, hy - 60], [hx + 120, hy - 116], [hx, hy - 128], [hx - 120, hy - 116]], '#f4f6fa');
  [[-180, -150], [-90, -206], [0, -226], [90, -206], [180, -150], [-130, -130], [0, -160], [130, -130]].forEach(([dx, dy], i) => { H.dot(hx + dx, hy + dy, 19, INK); H.dot(hx + dx, hy + dy, 13, ['#2f7de0', '#d8262c', '#2e9d57'][i % 3]); });
  H.ink(H.quad([hx - 250, hy - 56], [hx - 268, hy + 80], [hx - 180, hy + 186], 8), 9, 9, '#c9ced9', 0.5); };
Object.assign(DRAW, {
  // áo gi-lê sẫm + nơ cổ + dây đồng hồ của ông chủ xưởng
  waist: (c) => (g, C) => { const { bx, bTop, yb, ink, dot, fillPts } = C; [-1, 1].forEach((s) => { const v = [[bx + s * 26, bTop + 10], [bx + s * 150, bTop + 26], [bx + s * 150, yb(0.72)], [bx + s * 40, yb(0.8)], [bx + s * 10, yb(0.62)], [bx + s * 8, bTop + 200]]; fillPts(v, c); ink(v, 8, 8, INK, 0.8, true); });
    for (let i = 0; i < 3; i++) { dot(bx + 22, bTop + 250 + i * 62, 11, INK); dot(bx + 22, bTop + 250 + i * 62, 7, '#e0b040'); } ink(C.smoothOpen([[bx + 30, bTop + 300], [bx + 70, bTop + 360], [bx + 122, bTop + 320]], 8), 5, 5, '#e0b040', 0.4);
    [-1, 1].forEach((s) => { const b = [[bx, bTop + 34], [bx + s * 66, bTop + 4], [bx + s * 72, bTop + 70]]; fillPts(b, '#b3202c'); ink(b, 7, 7, INK, 0.6, true); }); dot(bx, bTop + 36, 15, INK); dot(bx, bTop + 36, 10, '#b3202c'); },
  // dây đeo quần + tay áo xắn của cậu phụ việc
  susp: (c) => (g, C) => { const { bx, bTop, yb, ink, dot } = C; [-1, 1].forEach((s) => { ink([[bx + s * 96, bTop + 12], [bx + s * 62, yb(0.7)]], 30, 30, INK, 0.4); ink([[bx + s * 96, bTop + 12], [bx + s * 62, yb(0.7)]], 20, 20, c, 0.4); dot(bx + s * 62, yb(0.7), 13, INK); dot(bx + s * 62, yb(0.7), 8, '#c9ced9'); }); belt(g, C, 0.76, '#4a3122'); },
  // áo choàng phòng thí nghiệm: ve áo, hàng khuy, túi ngực cài bút, thẻ tên
  coat: (g, C) => { const { bx, bTop, yb, ink, dot, fillPts } = C; const sh = [[bx - 40, bTop + 8], [bx + 40, bTop + 8], [bx, bTop + 150]]; fillPts(sh, '#7fb2e6'); ink(sh, 6, 6, INK, 0.5, true);
    [-1, 1].forEach((s) => { const l = [[bx + s * 34, bTop + 6], [bx + s * 110, bTop + 22], [bx + s * 70, bTop + 210], [bx + s * 4, bTop + 150]]; fillPts(l, '#ffffff'); ink(l, 7, 7, INK, 0.7, true); }); ink([[bx, bTop + 156], [bx, yb(0.98)]], 5.5, 5.5, INK, 0.4);
    for (let i = 0; i < 3; i++) { dot(bx - 22, bTop + 250 + i * 70, 10, INK); dot(bx - 22, bTop + 250 + i * 70, 6, '#dfe5ee'); }
    g.strokeStyle = INK; g.lineWidth = 5.5; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(bx + 44, bTop + 232, 70, 64, 6); g.fill(); g.stroke(); ink([[bx + 62, bTop + 196], [bx + 62, bTop + 250]], 12, 12, INK, 0.3); ink([[bx + 62, bTop + 200], [bx + 62, bTop + 250]], 6, 6, '#d8262c', 0.3); ink([[bx + 86, bTop + 204], [bx + 86, bTop + 250]], 12, 12, INK, 0.3); ink([[bx + 86, bTop + 208], [bx + 86, bTop + 250]], 6, 6, '#2f7de0', 0.3);
    g.fillStyle = '#2f7de0'; g.beginPath(); g.roundRect(bx - 112, bTop + 236, 58, 40, 5); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(bx - 104, bTop + 250, 42, 7); },
  // áo nỉ có mũ: dây rút + túi bụng
  hood: (g, C) => { const { bx, bTop, yb, ink, dot } = C; ink(C.smoothOpen([[bx - 110, bTop + 16], [bx - 50, bTop + 78], [bx, bTop + 92], [bx + 50, bTop + 78], [bx + 110, bTop + 16]], 8), 7, 7, INK, 0.5); [-1, 1].forEach((s) => { ink([[bx + s * 26, bTop + 90], [bx + s * 30, bTop + 190]], 12, 12, INK, 0.4); ink([[bx + s * 26, bTop + 90], [bx + s * 30, bTop + 186]], 6, 6, '#f4f6fa', 0.4); dot(bx + s * 30, bTop + 194, 9, INK); });
    ink(C.smoothOpen([[bx - 92, yb(0.86)], [bx - 70, yb(0.6)], [bx + 70, yb(0.6)], [bx + 92, yb(0.86)]], 8), 5.5, 5.5, INK, 0.4); },
});
EXTRA.freckles = (g, { fx, fy }) => { g.fillStyle = 'rgba(190,110,70,.75)'; [[-150, 70], [-120, 92], [-176, 96], [150, 70], [120, 92], [176, 96]].forEach(([x, y]) => { g.beginPath(); g.arc(fx + x, fy + y, 7, 0, 7); g.fill(); }); };
EXTRA.thickBrow = (c) => (g, { fx, fy, ink }) => { [-1, 1].forEach((s) => ink([[fx + s * 150, fy - 96], [fx + s * 60, fy - 112]], 26, 20, INK, 0.5)); [-1, 1].forEach((s) => ink([[fx + s * 148, fy - 96], [fx + s * 62, fy - 111]], 15, 11, c, 0.5)); };

// ====================== nhân vật (bản đơn giản: thân trơn, ít chi tiết) ======================
export const BORED = { eyes: 'bored', brows: false, lidSlant: -2, mouth: 'dash', mouthX: -6, mouthY: 22 };
const bow = (c) => (g, C) => { const { bx, bTop, ink, dot, fillPts } = C; [-1, 1].forEach((s) => { const b = [[bx, bTop + 30], [bx + s * 58, bTop + 4], [bx + s * 62, bTop + 60]]; fillPts(b, c); ink(b, 7, 7, INK, 0.6, true); }); dot(bx, bTop + 32, 14, INK); dot(bx, bTop + 32, 9, c); };
const vneck = (c) => (g, C) => { const { bx, bTop, ink, fillPts } = C; const v = [[bx - 46, bTop + 6], [bx + 46, bTop + 6], [bx, bTop + 120]]; fillPts(v, c); ink(v, 6, 6, INK, 0.5, true); };
// ông chủ xưởng: tóc bạc rẽ ngôi, áo đen, nơ trắng
export const ONG = { skin: '#fdf6ef', seed: 811, hair: { style: 'buzz', color: '#b9b3a7' }, outfit: { type: 'none', color: '#2e2c36', wide: 1.1, draw: bow('#f4f1e8') }, pose: { armL: 'down', armR: 'down' }, face: { ...BORED } };
// cậu phụ việc: mũ lưỡi trai, áo xanh
export const PHU = { skin: '#fdf6ef', seed: 823, hat: flatcap('#8a6a44', '#5b4630'), hair: { style: 'buzz', color: '#b5622b' }, outfit: { type: 'none', color: '#3f7fc4', wide: 1.08 }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'wide', brow: -10, mouth: 'dash', mouthY: 26 } };
// nhà khoa học: tóc búi, kính, áo trắng cổ chữ V xanh
export const KH = { skin: '#fdf6ef', seed: 829, hair: { style: 'bun', color: '#6b3a24' }, outfit: { type: 'none', color: '#f4f6fa', wide: 1.1, draw: vneck('#7fb2e6') }, pose: { armL: 'down', armR: 'hold' }, face: { ...BORED, lidSlant: 4, glasses: true, mouth: 'smirk' }, prop: kit({ clip: 'R' }) };
// ba người thử: áo trơn ba màu, đội mũ đo sóng não
export const THU = [
  { skin: '#fdf6ef', seed: 839, hat: eegcap, hair: { style: 'none', color: '#2a2a2a' }, outfit: { type: 'none', color: '#2e9d57', wide: 1.1 }, face: { ...BORED } },
  { skin: '#fdf6ef', seed: 853, hat: eegcap, hair: { style: 'long', color: '#2a2030' }, outfit: { type: 'none', color: '#e2668e', wide: 1.08 }, face: { ...BORED, mouthX: 8, lidSlant: 3 } },
  { skin: '#fdf6ef', seed: 857, hat: eegcap, hair: { style: 'none', color: '#c9622b' }, outfit: { type: 'none', color: '#f29b30', wide: 1.12 }, face: { ...BORED } },
];

// =====================================================================
// TẬP 9 "Căn phòng đuổi việc" — thêm đạo cụ + dàn nhân vật (vẽ theo số đo trong skill nguoi-que-3d-short: thân trơn, tối đa ~5 chi tiết)
// =====================================================================
function phone(g, h, dir) { g.save(); g.translate(h.x, h.y - 40); g.scale(dir, 1); g.rotate(-0.25); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#2a2f3d'; g.beginPath(); g.roundRect(-44, -86, 88, 160, 14); g.fill(); g.stroke(); g.fillStyle = '#7fd0ff'; g.beginPath(); g.roundRect(-32, -72, 64, 126, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; [-50, -24, 2, 28].forEach((y) => g.fillRect(-24, y, 48, 12)); g.restore(); }
function comic(g, h, dir) { g.save(); g.translate(h.x, h.y - 30); g.scale(dir, 1); g.rotate(-0.08); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#e8473c'; g.beginPath(); g.roundRect(-130, -100, 260, 180, 8); g.fill(); g.stroke(); g.fillStyle = '#fbf6e6'; [[-118, -88], [6, -88]].forEach(([x, y]) => { g.beginPath(); g.rect(x, y, 112, 156); g.fill(); g.stroke(); }); g.lineWidth = 4; [[-108, -78, 92, 64], [-108, -6, 40, 64], [-60, -6, 44, 64], [16, -78, 92, 136]].forEach(([x, y, w, hh]) => { g.beginPath(); g.rect(x, y, w, hh); g.stroke(); }); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(60, -30, 22, 0, 7); g.fill(); g.restore(); }
function box9(g, h, dir) { g.save(); g.translate(h.x - dir * 40, h.y - 10); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#c8955a'; g.beginPath(); g.rect(-120, -110, 240, 150); g.fill(); g.stroke(); g.fillStyle = '#a5763f'; g.beginPath(); g.rect(-120, -110, 240, 30); g.fill(); g.stroke(); g.restore(); }
export const kit9 = (o) => (g, A) => { const { hands, dot, bx } = A, H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1);
  if (o.rec) { const T = g.getTransform(), P = {}; hands.forEach((h) => { const q = new DOMPoint(h.x, h.y + 26).matrixTransform(T); P[h.side] = [q.x, q.y]; }); globalThis.HANDP = P; }
  [['phone', (h) => phone(g, h, out(h))], ['comic', (h) => comic(g, h, out(h))], ['box', (h) => box9(g, h, out(h))]].forEach(([n, fn]) => { const h = H(o[n]); if (h) { fn(h); dot(h.x, h.y, 12.5); } }); };

const tie = (c) => (g, C) => { const { bx, bTop, ink, fillPts } = C; const t = [[bx - 16, bTop + 20], [bx + 16, bTop + 20], [bx + 11, bTop + 54], [bx + 24, bTop + 200], [bx, bTop + 232], [bx - 24, bTop + 200], [bx - 11, bTop + 54]]; fillPts(t, c); ink(t, 6, 6, INK, 0.5, true); };
const collar = (c) => (g, C) => { const { bx, bTop, ink, fillPts } = C; [-1, 1].forEach((s) => { const k = [[bx + s * 6, bTop + 16], [bx + s * 62, bTop + 4], [bx + s * 40, bTop + 62]]; fillPts(k, c); ink(k, 6, 6, INK, 0.5, true); }); };
const suit = (shirt, tieC) => (g, C) => { const { bx, bTop, yb, ink, fillPts, dot } = C; const v = [[bx - 58, bTop + 2], [bx + 58, bTop + 2], [bx, yb(0.5)]]; fillPts(v, shirt); tie(tieC)(g, C); ink([[bx - 58, bTop + 4], [bx, yb(0.5)], [bx + 58, bTop + 4]], 7, 7, INK, 0.6); dot(bx + 4, yb(0.6), 9); dot(bx + 4, yb(0.72), 9); };
const cardigan = (shirt) => (g, C) => { const { bx, bTop, yb, ink, fillPts, dot } = C; fillPts([[bx - 40, bTop + 2], [bx + 40, bTop + 2], [bx, bTop + 110]], shirt); ink([[bx - 40, bTop + 4], [bx, bTop + 110], [bx, yb(1)]], 6, 6, INK, 0.6); ink([[bx + 40, bTop + 4], [bx, bTop + 110]], 6, 6, INK, 0.6); [0.42, 0.56, 0.7, 0.84].forEach((k) => dot(bx + 16, yb(k), 8)); };
const both9 = (...fs) => (g, C) => fs.forEach((f) => f(g, C));
const HAPPY9 = { eyes: 'happy', brows: false, mouth: 'smile', mouthY: 18 };
// "bạn": nhân viên trẻ, sơ mi trắng, cà vạt xanh than, tóc đen rẽ ngôi
export const BAN = { skin: '#fdf6ef', seed: 911, hair: { style: 'side', color: '#2a2a33' }, outfit: { type: 'none', color: '#eef1f6', wide: 1.06, draw: both9(collar('#ffffff'), tie('#2b3a6b')) }, pose: { armL: 'down', armR: 'down' }, face: { ...BORED } };
// sếp: vest xanh đen, cà vạt đỏ, kính, lúc nào cũng cười
export const SEP = { skin: '#fdf6ef', seed: 919, hair: { style: 'side', color: '#4a4a52' }, outfit: { type: 'none', color: '#283049', wide: 1.12, draw: suit('#f4f6fa', '#c0392b') }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'happy', brows: true, brow: 4, mouth: 'grin', glasses: true } };
// ông chú trong góc: áo len vàng nghệ, đầu hói tóc bạc hai bên, ria
export const CHU = { skin: '#fdf6ef', seed: 929, hair: { style: 'buzz', color: '#d8d3ca' }, outfit: { type: 'none', color: '#d99a2b', wide: 1.18, draw: cardigan('#f2ede2') }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'bored', brows: false, lidSlant: -3, mouth: 'smile', mouthY: 20, mustache: '#cfcac0' } };
// nhân viên mới: sơ mi xanh nhạt, cà vạt vàng, tóc nâu rối
export const MOI = { skin: '#fdf6ef', seed: 937, hair: { style: 'messy', color: '#6b3a24' }, outfit: { type: 'none', color: '#9cc6ea', wide: 1.04, draw: both9(collar('#ffffff'), tie('#e0a92a')) }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'wide', brows: true, browUp: 4, mouth: 'smile' } };
// đồng nghiệp ở văn phòng
export const DN = [
  { skin: '#fdf6ef', seed: 941, hair: { style: 'bob', color: '#2a2030' }, outfit: { type: 'none', color: '#e2668e', wide: 1.06, draw: collar('#ffffff') }, face: { ...BORED, lidSlant: 3 } },
  { skin: '#fdf6ef', seed: 947, hair: { style: 'buzz', color: '#3a3a44' }, outfit: { type: 'none', color: '#3f8f5a', wide: 1.1, draw: tie('#1f2a4d') }, face: { ...BORED, glasses: true } },
  { skin: '#fdf6ef', seed: 953, hair: { style: 'long', color: '#7a4a21' }, outfit: { type: 'none', color: '#7d6bb8', wide: 1.05 }, face: { ...BORED } },
];
export { HAPPY9 };

// =====================================================================
// TẬP 10 "Tiệm bi không ai đánh bạc" — đạo cụ + nhân vật mới (dùng lại BAN của tập 9)
// =====================================================================
function bucket(g, h, dir) { g.save(); g.translate(h.x + dir * 10, h.y + 60); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = '#e8473c'; g.beginPath(); g.moveTo(-80, -70); g.lineTo(80, -70); g.lineTo(62, 90); g.lineTo(-62, 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c9ced9'; for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) { g.beginPath(); g.arc(c * 22 + (r % 2) * 11, -78 - r * 18, 13, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); } g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-60, -40, 14, 100); g.restore(); }
function tokens(g, h, dir) { g.save(); g.translate(h.x, h.y - 10); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; [[-20, 0], [6, -16], [24, 6]].forEach(([x, y]) => { g.fillStyle = '#f2c230'; g.beginPath(); g.roundRect(x - 18, y - 12, 36, 24, 5); g.fill(); g.stroke(); }); g.restore(); }
function cash(g, h, dir) { g.save(); g.translate(h.x + dir * 20, h.y - 20); g.rotate(-0.2 * dir); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.fillStyle = ['#9ec98a', '#b7d9a4', '#cfe6c0'][i]; g.beginPath(); g.roundRect(-70 + i * 6, -40 - i * 8, 140, 76, 6); g.fill(); g.stroke(); } g.fillStyle = '#5f8f50'; g.beginPath(); g.arc(-50, -40, 14, 0, 7); g.fill(); g.restore(); }
export const kit10 = (o) => (g, A) => { const { hands, dot, bx } = A, H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1);
  [['bucket', (h) => bucket(g, h, out(h))], ['tokens', (h) => tokens(g, h, out(h))], ['cash', (h) => cash(g, h, out(h))]].forEach(([n, fn]) => { const h = H(o[n]); if (h) { fn(h); dot(h.x, h.y, 12.5); } }); };
const shades = (g, C) => { const { fx, fy, ink } = C; const P = (x) => [[x - 40, fy - 22], [x + 40, fy - 22], [x + 36, fy + 18], [x - 36, fy + 18]]; [-70, 70].forEach((d) => { const q = P(fx + d); g.fillStyle = '#241726'; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(fx + d - 28, fy - 14, 18, 8); }); ink([[fx - 30, fy - 18], [fx + 30, fy - 18]], 8, 8, '#241726', 0.4); };
const policeCap = (g, H) => { const { hx, hy } = H; path(H, [[hx - 236, hy - 120], [hx - 250, hy - 230], [hx - 120, hy - 300], [hx + 120, hy - 300], [hx + 250, hy - 230], [hx + 236, hy - 120], [hx, hy - 96]], '#283a73');
  path(H, [[hx - 240, hy - 130], [hx + 240, hy - 130], [hx + 236, hy - 92], [hx - 236, hy - 92]], '#1b2448');
  H.faceD(() => { path(H, [[hx - 170, hy - 98], [hx + 170, hy - 98], [hx + 120, hy - 54], [hx - 120, hy - 54]], '#1b2448'); H.dot(hx, hy - 200, 30, '#241726'); H.dot(hx, hy - 200, 22, '#f2c230'); }); };
const vest = (c, shirt) => (g, C) => { const { bx, bTop, yb, ink, fillPts } = C; fillPts([[bx - 54, bTop + 2], [bx + 54, bTop + 2], [bx, yb(0.42)]], shirt); ink([[bx - 54, bTop + 4], [bx, yb(0.42)], [bx + 54, bTop + 4]], 6, 6, INK, 0.5); [-1, 1].forEach((s) => { const b = [[bx, bTop + 26], [bx + s * 44, bTop + 8], [bx + s * 44, bTop + 46]]; fillPts(b, c); ink(b, 6, 6, INK, 0.5, true); }); };
const loudShirt = (g, { bx, bTop, yb }) => { g.fillStyle = 'rgba(255,255,255,.55)'; for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) { const x = bx + c * 60 + (r % 2) * 30, y = bTop + 50 + r * 64; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 9, 5, a, 0, 7); } g.fill(); } };
const shadesHat = (g, H) => { const { hx, hy } = H; H.faceD(() => { const y = hy - 16; [-74, 74].forEach((d) => { const q = [[hx + d - 46, y - 26], [hx + d + 46, y - 26], [hx + d + 40, y + 24], [hx + d - 40, y + 24]]; g.fillStyle = '#241726'; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(hx + d - 32, y - 16, 22, 10); }); H.ink([[hx - 30, y - 20], [hx + 30, y - 20]], 9, 9, '#241726', 0.3); }); };
// cô nhân viên quầy đổi thưởng: áo gi-lê đỏ, sơ mi trắng, nơ nhỏ, tóc búi
export const NV = { skin: '#fdf6ef', seed: 1011, hair: { style: 'bun', color: '#2a2030' }, outfit: { type: 'none', color: '#c0392b', wide: 1.04, draw: vest('#f2c230', '#ffffff') }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'bored', brows: false, lidSlant: 2, mouth: 'smile', mouthY: 18 } };
// ông chú dân chơi: kính râm, áo hoa sặc sỡ, tóc vuốt
export const CHU2 = { skin: '#fdf6ef', seed: 1021, hat: shadesHat, hair: { style: 'side', color: '#1b1b22' }, outfit: { type: 'none', color: '#2e9d8f', wide: 1.16, fill: loudShirt, draw: collar('#ffffff') }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'bored', brows: false, mouth: 'smirk' } };
// cảnh sát tuần tra
export const CS = { skin: '#fdf6ef', seed: 1031, hat: policeCap, hair: { style: 'buzz', color: '#2a2a33' }, outfit: { type: 'none', color: '#3f5f9f', wide: 1.08, draw: both9(collar('#cfe0ff'), tie('#1b2448')) }, pose: { armL: 'down', armR: 'down' }, face: { ...BORED } };
// khách chơi trong tiệm
export const KHACH = [
  { skin: '#fdf6ef', seed: 1041, hair: { style: 'messy', color: '#5a3a22' }, outfit: { type: 'none', color: '#7d6bb8', wide: 1.1 }, face: { eyes: 'wide', brows: true, browUp: 6, mouth: 'o' } },
  { skin: '#fdf6ef', seed: 1043, hair: { style: 'long', color: '#2a2030' }, outfit: { type: 'none', color: '#f29b30', wide: 1.06 }, face: { ...BORED } },
  { skin: '#fdf6ef', seed: 1047, hair: { style: 'buzz', color: '#cfcac0' }, outfit: { type: 'none', color: '#3f8f5a', wide: 1.14 }, face: { eyes: 'happy', brows: false, mouth: 'laugh' } },
];
