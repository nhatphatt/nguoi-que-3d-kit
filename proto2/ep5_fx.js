// Hình minh hoạ 2D của tập 5 "Bỏng thì hai mươi phút" — dùng chung cho bảng duyệt (ep5_cast.html) và lớp phủ trong phim.
const INK = '#17171c';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// dấu X đỏ (k: 0..1 = nét vẽ dần)
export function fxX(g, cx, cy, s, k = 1) { g.save(); g.lineCap = 'round';
  [[-1, -1, 1, 1, 0], [1, -1, -1, 1, 0.5]].forEach(([ax, ay, bx, by, t0]) => { const u = Math.max(0, Math.min(1, (k - t0) / 0.5)); if (u <= 0) return;
    [[s * 0.3, INK], [s * 0.19, '#e5262b']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx + ax * s * 0.5, cy + ay * s * 0.5); g.lineTo(cx + (ax + (bx - ax) * u) * s * 0.5, cy + (ay + (by - ay) * u) * s * 0.5); g.stroke(); }); });
  g.restore(); }
// dấu tích xanh
export function fxOK(g, cx, cy, s, k = 1) { g.save(); g.lineCap = g.lineJoin = 'round'; const P = [[-0.5, 0.02], [-0.14, 0.4], [0.52, -0.42]], n = Math.max(0, Math.min(1, k)) * 2;
  [[s * 0.3, INK], [s * 0.19, '#2fb457']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx + P[0][0] * s, cy + P[0][1] * s);
    for (let i = 1; i <= 2; i++) { const u = Math.max(0, Math.min(1, n - (i - 1))); if (u <= 0) break; g.lineTo(cx + (P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u) * s, cy + (P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u) * s); } g.stroke(); });
  g.restore(); }
// đồng hồ đếm: sec = số giây còn lại (1200 = 20:00)
export function fxTimer(g, cx, cy, s, sec, pulse = 0) { g.save(); g.translate(cx, cy); g.scale(1 + 0.04 * pulse, 1 + 0.04 * pulse); const w = s * 2.5, h = s * 1.12;
  g.fillStyle = 'rgba(0,0,0,.28)'; rr(g, -w / 2 + 8, -h / 2 + 12, w, h, h * 0.24); g.fill();
  g.fillStyle = '#fffdf2'; g.strokeStyle = INK; g.lineWidth = s * 0.075; rr(g, -w / 2, -h / 2, w, h, h * 0.24); g.fill(); g.stroke();
  const fr = Math.max(0, Math.min(1, 1 - sec / 1200)); g.save(); rr(g, -w / 2, -h / 2, w, h, h * 0.24); g.clip(); g.fillStyle = '#bfe6ff'; g.fillRect(-w / 2, -h / 2, w * fr, h); g.restore(); rr(g, -w / 2, -h / 2, w, h, h * 0.24); g.stroke();
  const m = Math.floor(sec / 60), ss = Math.floor(sec % 60), txt = String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  g.fillStyle = INK; g.font = `900 ${s * 0.8}px "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, s * 0.04);
  g.restore(); }
// mặt cắt da: heat 0..1 = sức nóng ăn sâu tới đâu; cool 0..1 = nước mát đang kéo nóng ra; label = có ghi chữ lớp da
export function fxSkin(g, x, y, w, h, heat, cool = 0, t = 0, label = true) { g.save();
  g.fillStyle = 'rgba(0,0,0,.28)'; rr(g, x + 10, y + 14, w, h, 26); g.fill();
  g.save(); rr(g, x, y, w, h, 26); g.clip();
  const L = [[0, 0.3, '#cfeaff'], [0.3, 0.42, '#f6c9b4'], [0.42, 0.78, '#f29d8a'], [0.78, 1, '#f7dc8c']];
  L.forEach(([a, b, c]) => { g.fillStyle = c; g.fillRect(x, y + h * a, w, h * (b - a) + 1); });
  // mặt da gợn nhẹ + chân lông
  g.fillStyle = '#f6c9b4'; g.beginPath(); g.moveTo(x, y + h * 0.31); for (let i = 0; i <= 20; i++) g.lineTo(x + w * i / 20, y + h * (0.3 - 0.008 * Math.sin(i * 1.7))); g.lineTo(x + w, y + h * 0.36); g.lineTo(x, y + h * 0.36); g.fill();
  g.strokeStyle = 'rgba(150,60,50,.5)'; g.lineWidth = 5; [0.22, 0.5, 0.8].forEach((u) => { g.beginPath(); g.moveTo(x + w * u, y + h * 0.3); g.lineTo(x + w * (u + 0.015), y + h * 0.62); g.stroke(); });
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(x + w * (0.08 + i * 0.105), y + h * (0.86 + 0.05 * Math.sin(i * 2.3)), w * 0.04, h * 0.045, 0, 0, 7); g.fill(); }
  // sức nóng
  const hk = heat * (1 - 0.82 * cool);
  if (hk > 0.01) { const d = h * (0.1 + 0.52 * hk), gy = y + h * 0.3, gr = g.createLinearGradient(0, gy, 0, gy + d); gr.addColorStop(0, 'rgba(226,38,24,.9)'); gr.addColorStop(0.55, 'rgba(244,110,30,.62)'); gr.addColorStop(1, 'rgba(250,170,40,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x + w * 0.1, gy); for (let i = 0; i <= 24; i++) { const u = i / 24; g.lineTo(x + w * (0.1 + 0.8 * u), gy + d * Math.sin(u * Math.PI) ** 0.6 * (0.9 + 0.1 * Math.sin(u * 19 + t * 3))); } g.closePath(); g.fill();
    if (cool < 0.5) { g.strokeStyle = '#fff3d0'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; [0.3, 0.5, 0.7].forEach((u, i) => { const ay = gy + d * 0.3 + ((t * 40 + i * 23) % 44); g.beginPath(); g.moveTo(x + w * u, ay); g.lineTo(x + w * u, ay + 46); g.moveTo(x + w * u - 17, ay + 28); g.lineTo(x + w * u, ay + 48); g.lineTo(x + w * u + 17, ay + 28); g.stroke(); }); } }
  // nước mát
  if (cool > 0.01) { g.fillStyle = 'rgba(70,160,235,.8)'; g.fillRect(x, y + h * 0.235, w, h * 0.07); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + ((w * (i * 0.19) + t * 90) % w), y + h * 0.255, 26, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(70,160,235,.9)'; [0.2, 0.42, 0.63, 0.84].forEach((u, i) => { const dy = ((t * 260 + i * 70) % (h * 0.2)); g.beginPath(); g.ellipse(x + w * u, y + h * 0.03 + dy, 9, 20, 0, 0, 7); g.fill(); });
    g.strokeStyle = '#eaf6ff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; [0.3, 0.5, 0.7].forEach((u, i) => { const ay = y + h * 0.5 - ((t * 40 + i * 23) % 44); g.beginPath(); g.moveTo(x + w * u, ay); g.lineTo(x + w * u, ay - 46); g.moveTo(x + w * u - 17, ay - 28); g.lineTo(x + w * u, ay - 48); g.lineTo(x + w * u + 17, ay - 28); g.stroke(); }); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 12; rr(g, x, y, w, h, 26); g.stroke();
  if (label) { g.font = `800 ${Math.round(h * 0.062)}px "Segoe UI", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = INK;
    [['da ngoài', 0.36], ['da trong', 0.72], ['mỡ', 0.93]].forEach(([s, u]) => { g.strokeText(s, x + 22, y + h * u); g.fillText(s, x + 22, y + h * u); }); }
  g.restore(); }
// ---------- thẻ minh hoạ ----------
export function fxDim(g, a = 0.55) { g.fillStyle = `rgba(12,16,30,${a})`; g.fillRect(0, 0, 1080, 1920); }
export function fxCard(g, x, y, w, h, c = '#fffdf2') { g.fillStyle = 'rgba(0,0,0,.28)'; rr(g, x + 10, y + 14, w, h, 30); g.fill(); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 12; rr(g, x, y, w, h, 30); g.fill(); g.stroke(); }
// vẽ fn quanh tâm (cx, cy) với hiệu ứng bật ra theo k (0..1)
export function fxPop(g, cx, cy, k, fn) { if (k <= 0) return; const u = Math.min(1, k), s = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); fn(); g.restore(); }
export function fxJewel(g, cx, cy, s, kind) { g.save(); g.translate(cx, cy); g.lineJoin = g.lineCap = 'round';
  if (kind === 'ring') { g.strokeStyle = INK; g.lineWidth = s * 0.3; g.beginPath(); g.arc(0, s * 0.12, s * 0.42, 0, 7); g.stroke(); g.strokeStyle = '#f2c230'; g.lineWidth = s * 0.17; g.stroke();
    g.fillStyle = '#6fd3f2'; g.strokeStyle = INK; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(-s * 0.2, -s * 0.36); g.lineTo(0, -s * 0.62); g.lineTo(s * 0.2, -s * 0.36); g.lineTo(0, -s * 0.2); g.closePath(); g.fill(); g.stroke(); }
  if (kind === 'bangle') { g.strokeStyle = INK; g.lineWidth = s * 0.34; g.beginPath(); g.ellipse(0, 0, s * 0.52, s * 0.4, -0.3, 0, 7); g.stroke(); g.strokeStyle = '#4fbf8a'; g.lineWidth = s * 0.21; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = s * 0.05; g.beginPath(); g.ellipse(0, 0, s * 0.52, s * 0.4, -0.3, 3.4, 4.4); g.stroke(); }
  if (kind === 'watch') { g.fillStyle = '#6b4a2a'; g.strokeStyle = INK; g.lineWidth = s * 0.07; rr(g, -s * 0.2, -s * 0.72, s * 0.4, s * 1.44, s * 0.08); g.fill(); g.stroke(); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(0, 0, s * 0.4, 0, 7); g.fill(); g.lineWidth = s * 0.09; g.stroke();
    g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.24); g.moveTo(0, 0); g.lineTo(s * 0.17, s * 0.06); g.stroke(); }
  g.restore(); }
// ngón tay đeo nhẫn sưng dần (k: 0..1)
export function fxFinger(g, cx, cy, s, k, t = 0) { g.save(); g.translate(cx, cy); const w = s * (0.34 + 0.2 * k), c = `rgb(${255},${Math.round(214 - 110 * k)},${Math.round(196 - 120 * k)})`;
  g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = s * 0.07; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-s * 0.2, s * 0.9); g.lineTo(-s * 0.19, s * 0.1); g.bezierCurveTo(-w * 1.0, -s * 0.1, -w * 0.9, -s * 0.5, -s * 0.17, -s * 0.62); g.quadraticCurveTo(0, -s * 0.98, s * 0.17, -s * 0.62); g.bezierCurveTo(w * 0.9, -s * 0.5, w * 1.0, -s * 0.1, s * 0.19, s * 0.1); g.lineTo(s * 0.2, s * 0.9); g.fill(); g.stroke();
  g.fillStyle = '#f2c230'; rr(g, -s * 0.24, s * 0.12, s * 0.48, s * 0.17, s * 0.05); g.fill(); g.stroke();
  if (k > 0.5) { g.strokeStyle = '#e5262b'; g.lineWidth = s * 0.06; g.lineCap = 'round'; [-1, 1].forEach((d) => [-0.45, -0.2, 0.05].forEach((y, i) => { const a = s * (0.62 + 0.06 * Math.sin(t * 14 + i)); g.beginPath(); g.moveTo(d * a, s * y); g.lineTo(d * (a + s * 0.18), s * (y - 0.05)); g.stroke(); })); }
  g.restore(); }
// bọng nước + cây kim (k: 0..1 kim tiến lại)
export function fxBlister(g, cx, cy, s, k) { g.save(); g.translate(cx, cy); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#f6c9b4'; g.strokeStyle = INK; g.lineWidth = s * 0.06; rr(g, -s * 1.2, s * 0.1, s * 2.4, s * 0.5, s * 0.12); g.fill(); g.stroke();
  g.fillStyle = 'rgba(245,110,80,.55)'; g.beginPath(); g.ellipse(0, s * 0.14, s * 0.85, s * 0.12, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,240,170,.92)'; g.beginPath(); g.moveTo(-s * 0.6, s * 0.12); g.bezierCurveTo(-s * 0.55, -s * 0.55, s * 0.55, -s * 0.55, s * 0.6, s * 0.12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-s * 0.22, -s * 0.17, s * 0.13, s * 0.06, -0.5, 0, 7); g.fill();
  const u = Math.min(1, k), nx = s * (1.5 - 0.95 * u), ny = -s * (1.25 - 0.85 * u); g.strokeStyle = INK; g.lineWidth = s * 0.09; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + s * 0.75, ny - s * 0.68); g.stroke(); g.strokeStyle = '#c9ced9'; g.lineWidth = s * 0.045; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(nx + s * 0.77, ny - s * 0.7, s * 0.08, 0, 7); g.fill(); g.restore(); }
// bàn tay (để so cỡ vết bỏng)
export function fxHand(g, cx, cy, s, fill = '#fffdf2') { g.save(); g.translate(cx, cy); g.lineJoin = g.lineCap = 'round'; g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = s * 0.07;
  [[-0.33, -0.25, 0.62, -0.08], [-0.11, -0.3, 0.74, -0.02], [0.11, -0.3, 0.7, 0.03], [0.33, -0.25, 0.56, 0.09]].forEach(([x, y, l, a]) => { g.save(); g.translate(s * x, s * y); g.rotate(a); rr(g, -s * 0.095, -s * l, s * 0.19, s * l + s * 0.1, s * 0.09); g.fill(); g.stroke(); g.restore(); });
  g.save(); g.translate(-s * 0.42, s * 0.12); g.rotate(-0.9); rr(g, -s * 0.1, -s * 0.5, s * 0.2, s * 0.6, s * 0.1); g.fill(); g.stroke(); g.restore();
  rr(g, -s * 0.45, -s * 0.34, s * 0.9, s * 0.86, s * 0.22); g.fill(); g.stroke(); g.fillRect(-s * 0.4, -s * 0.36, s * 0.8, s * 0.2); g.restore(); }
export function fxBlob(g, cx, cy, r, t = 0) { g.fillStyle = 'rgba(232,52,38,.88)'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + t * 2)); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.9); } g.closePath(); g.fill(); g.stroke(); }
// hình người + n chấm đỏ: mặt, bàn tay, khớp, chỗ kín
export function fxBody(g, cx, cy, s, n, t = 0) { g.save(); g.translate(cx, cy); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = s * 0.075;
  [[-0.17, 0.5, -0.24, 1.32], [0.17, 0.5, 0.24, 1.32], [-0.3, -0.38, -0.72, 0.18], [0.3, -0.38, 0.72, 0.18]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(s * a, s * b); g.lineTo(s * c, s * d); g.stroke(); });
  g.fillStyle = '#9fc6e8'; rr(g, -s * 0.34, -s * 0.52, s * 0.68, s * 1.1, s * 0.3); g.fill(); g.stroke(); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(0, -s * 0.95, s * 0.42, 0, 7); g.fill(); g.stroke();
  const P = [[0, -0.95, 0.3], [0.72, 0.18, 0.2], [-0.2, 0.92, 0.2], [0, 0.46, 0.2]];
  P.forEach(([x, y, r], i) => { if (n <= i) return; const k = Math.min(1, n - i), p = 1 + 0.12 * Math.sin(t * 7 + i); g.fillStyle = 'rgba(232,52,38,.3)'; g.beginPath(); g.arc(s * x, s * y, s * r * 1.5 * k * p, 0, 7); g.fill(); g.fillStyle = 'rgba(232,52,38,.88)'; g.beginPath(); g.arc(s * x, s * y, s * r * 0.8 * k, 0, 7); g.fill(); });
  if (n > 2) { const k = Math.min(1, n - 2); g.fillStyle = 'rgba(232,52,38,.88)'; g.beginPath(); g.arc(-s * 0.51, -s * 0.1, s * 0.16 * k, 0, 7); g.fill(); }
  g.restore(); }
