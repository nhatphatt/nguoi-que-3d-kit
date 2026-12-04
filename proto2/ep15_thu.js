// Muông thú tập 15 "Thần Sấm hoá ếch": ếch, chuột cống, cá sấu, dê kéo xe. Vẽ riêng qua spec.custom, tham số trong spec.cow (engine đọc sẵn).
import { FOOT_Y, CW, shade } from './chars3.js';
const GY = FOOT_Y - 12;
// ---- bộ cọ chung: khối có viền mực, bóng lưỡi liềm theo nắng, vệt sáng ----
export function brush(g, E, dir = 1) {
  const L = E.LS * dir, cel = E.CEL || 0.2;
  const bl = (P, n2 = 10) => { const n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let j = 0; j < n2; j++) { const t = j / n2, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } return out; };
  const tr = (P, close = true) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
  const line = (P, w, c = E.ink) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; tr(P, false); g.stroke(); };
  const curve = (P, w, c = E.ink) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(P[0][0], P[0][1]); if (P.length === 3) g.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); else g.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); g.stroke(); };
  const shp = (P, fill, w = 15, inner, o = {}) => {
    const b = o.raw ? P : bl(P); g.lineJoin = 'round'; g.fillStyle = fill; tr(b); g.fill(); g.save(); tr(b); g.clip(); if (inner) inner();
    const xs = b.map((p) => p[0]), ys = b.map((p) => p[1]), x1 = Math.min(...xs), y1 = Math.min(...ys), W = Math.max(...xs) - x1, H = Math.max(...ys) - y1, dx = L * Math.min(60, W * 0.13), dy = -Math.min(44, H * 0.15), x0 = x1 - 90, y0 = y1 - 90;
    g.fillStyle = `rgba(22,14,52,${cel * 1.35})`; g.beginPath(); g.rect(x0, y0, W + 180, H + 180); b.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.closePath(); g.fill('evenodd');
    if (!o.flat) { g.save(); g.beginPath(); g.rect(L < 0 ? x0 : x1 + W / 2, y0, W / 2 + 90, H * 0.42 + 90); g.clip(); g.strokeStyle = `rgba(255,255,255,${o.hi ?? 0.3})`; g.lineWidth = Math.min(15, W * 0.05); tr(b.map(([x, y]) => [x - L * Math.min(22, W * 0.06), y + Math.min(22, H * 0.07)])); g.stroke(); g.restore(); }
    g.restore(); g.strokeStyle = E.ink; g.lineWidth = w; tr(b); g.stroke(); return b; };
  const el = (x, y, a, b, r = 0, n = 26) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, X = Math.cos(t) * a, Y = Math.sin(t) * b; return [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]; });
  const ell = (x, y, a, b, r, fill, w = 13, inner, o) => shp(el(x, y, a, b, r), fill, w, inner, { raw: 1, ...o });
  const tube = (P, w, c, w2 = w) => { g.lineCap = g.lineJoin = 'round'; const n = P.length, seg = (cc, a, b) => { g.strokeStyle = cc; for (let i = 1; i < n; i++) { g.lineWidth = a + (b - a) * i / (n - 1); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } }; seg(E.ink, w + 22, w2 + 22); seg(c, w, w2); g.strokeStyle = `rgba(22,14,52,${cel * 1.2})`; g.lineWidth = Math.min(w, w2) * 0.4; tr(P.map(([x, y]) => [x - L * w * 0.26, y]), false); g.stroke(); };
  const sm = (P, seg = 8) => { const Q = [P[0], ...P, P[P.length - 1]], out = []; for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, d] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]]; for (let j = 0; j < seg; j++) { const t = j / seg, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } out.push(P[P.length - 1]); return out; };
  const dots = (A, c) => A.forEach(([x, y, r]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill(); });
  // ngón chân/tay ếch: viền rồi ruột
  const fan = (e, D, col, wo = 36, wi = 18) => { D.forEach(([x, y]) => line([e, [e[0] + x, e[1] + y]], wo)); D.forEach(([x, y]) => line([e, [e[0] + x, e[1] + y]], wi, col)); };
  return { bl, tr, line, curve, shp, ell, tube, sm, dots, fan, L, cel };
}
// ---- búa thần (cầm tay / nằm đất). o.s cỡ, o.rot góc, o.glow sáng, o.chip mẻ góc ----
export function hammer(g, x, y, o = {}) {
  const s = o.s || 1, INK = o.ink || '#241726'; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  if (o.glow) { const r = g.createRadialGradient(0, -190, 10, 0, -190, 230); r.addColorStop(0, `rgba(150,215,255,${0.8 * o.glow})`); r.addColorStop(1, 'rgba(150,215,255,0)'); g.fillStyle = r; g.fillRect(-240, -430, 480, 480); }
  g.strokeStyle = INK; g.lineWidth = 44; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -140); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 28; g.stroke(); g.strokeStyle = '#5c3a20'; g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-13, 44 - k * 30); g.lineTo(13, 30 - k * 30); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.ellipse(0, 96, 20, 34, 0, 0, 7); g.stroke(); g.strokeStyle = '#a0683a'; g.lineWidth = 8; g.stroke();
  const P = [[-150, -268], [-128, -292], [128, -292], [150, -268], [150, -158], [128, -134], [-128, -134], [-150, -158]], tr = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  g.fillStyle = '#aab4c4'; tr(); g.fill(); g.save(); tr(); g.clip(); g.fillStyle = '#d4dce8'; g.fillRect(-160, -300, 320, 46); g.fillStyle = '#7d879a'; g.fillRect(-160, -178, 320, 60); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-140, -284, 200, 10); g.restore();
  g.strokeStyle = INK; g.lineWidth = 14; tr(); g.stroke(); g.lineWidth = 7; [-104, 104].forEach((x2) => { g.beginPath(); g.moveTo(x2, -290); g.lineTo(x2, -136); g.stroke(); });
  g.strokeStyle = 'rgba(50,60,86,.75)'; g.lineWidth = 8; g.beginPath(); g.arc(0, -213, 40, 0.4, 5.9); g.stroke(); g.beginPath(); g.moveTo(-40, -213); g.lineTo(40, -213); g.moveTo(0, -253); g.lineTo(0, -173); g.stroke();
  if (o.chip) { g.fillStyle = INK; g.beginPath(); g.moveTo(152, -294); g.lineTo(96, -296); g.lineTo(120, -262); g.lineTo(154, -240); g.fill(); }
  g.restore(); }
// mũ cánh nhỏ cho ếch Throg
function helmF(g, B, x, y, o) { const s = o.s || 1; g.save(); g.translate(x, y); g.scale(s, s); [-1, 1].forEach((d) => B.shp([[d * 60, 10], [d * 130, 0], [d * 210, -50], [d * 270, -190], [d * 180, -150], [d * 110, -110], [d * 66, -70]], '#fbfdff', 11)); B.shp([[-84, 30], [-92, -40], [-54, -96], [0, -112], [54, -96], [92, -40], [84, 30], [40, 8], [0, 46], [-40, 8]], '#c3ccda', 13); g.restore(); }
// ================= ẾCH =================
// o: view side|front|back, dir, col, belly, spot, hop 0..1 (duỗi người nhảy), eyes normal|wide|closed|angry|dead|happy, mouth line|smile|open|grit|frown,
//    arms [trái, phải] down|up|[x,y] (chính diện), arm [x,y] (nghiêng), leaf (khăn lá phong), brow (lông mày vàng), crown, belt, big (mắt lồi), throat 0..1, spear, hammer {…}, helm
export function drawFrog(g, sp, E) {
  const o = sp.cow || {}, dir = o.dir || 1, B = brush(g, E, dir), { shp, ell, tube, sm, line, curve, dots, fan } = B, col = o.col || '#6fae4a', belly = o.belly || '#f0ecc0', spot = o.spot || '#4f7d2a', hop = o.hop || 0, th = o.throat || 0, rgb = (k) => shade(col, k);
  g.translate(CW / 2, GY - 250 * hop * (o.lift ?? 1)); g.scale(dir, 1); if (hop) { g.translate(0, -260); g.rotate(-0.5 * hop + (o.air || 0)); g.translate(0, 260); }
  const eye = (x, y, r, lk = 0) => {
    const e = o.eyes || 'normal', R = r * (o.big ? 1.3 : 1); ell(x, y, R * 1.22, R * 1.2, 0, col, 14);
    if (e === 'closed' || e === 'happy') curve([[x - R * 0.74, y + (e === 'happy' ? 12 : -2)], [x, y + (e === 'happy' ? -R * 0.9 : R * 0.6)], [x + R * 0.74, y + (e === 'happy' ? 12 : -2)]], 12);
    else if (e === 'dead') { line([[x - 26, y - 26], [x + 26, y + 26]], 11); line([[x + 26, y - 26], [x - 26, y + 26]], 11); }
    else {
      g.fillStyle = '#fff8dc'; g.beginPath(); g.ellipse(x + lk * 6, y + 2, R * 0.86, R * 0.88, 0, 0, 7); g.fill(); g.strokeStyle = E.ink; g.lineWidth = 9; g.stroke();
      if (e !== 'wide') { g.fillStyle = '#f2c84a'; g.beginPath(); g.ellipse(x + lk * 12, y + 4, R * 0.62, R * 0.66, 0, 0, 7); g.fill(); }
      const w = e === 'wide'; g.fillStyle = E.ink; g.beginPath(); g.ellipse(x + lk * 18 + (o.px || 0), y + 4 + (o.py || 0), R * (w ? 0.22 : 0.42), R * (w ? 0.22 : 0.3), 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x + lk * 12 + R * 0.26 * B.L, y - R * 0.3, R * 0.13, 0, 7); g.fill();
      if (!w) { const an = e === 'angry', s = an ? (lk ? 1 : -Math.sign(x)) * 0.34 : 0, cut = an ? R * 0.1 : -R * 0.12; g.save(); g.beginPath(); g.ellipse(x, y, R * 1.16, R * 1.14, 0, 0, 7); g.clip(); g.translate(x, y - R * 0.42); g.rotate(s); g.fillStyle = col; g.fillRect(-R * 1.6, -R * 2, R * 3.2, R * 2 + cut); g.restore(); g.save(); g.translate(x, y - R * 0.42); g.rotate(s); line([[-R, cut], [R, cut]], 11); g.restore(); }
    }
    if (o.brow) { const s = lk ? 1 : -Math.sign(x), yy = y - R * 1.3 - (e === 'wide' ? 22 : 0), t = (e === 'angry' ? 20 : -6) * s; [[38, E.ink], [22, '#f4c542']].forEach(([w, c]) => line([[x - R * 0.9, yy - t], [x, yy - 14], [x + R * 0.9, yy + t]], w, c)); } };
  const toes = (x, y, n = 1) => { const D = [[-52 * n, -4], [0, 8], [52 * n, -4]]; fan([x, y - 14], D, col, 44, 24); dots(D.map(([a, b]) => [x + a, y - 14 + b, 14]), rgb(0.25)); };
  const mouthF = (x, y, w) => { const m = o.mouth || 'line';
    if (m === 'open' || m === 'grit') { const h = m === 'open' ? 110 : 52; shp([[x - w, y - 10], [x, y - 4], [x + w, y - 10], [x + w * 0.72, y + h * 0.8], [x, y + h], [x - w * 0.72, y + h * 0.8]], m === 'open' ? '#5a1824' : '#fffdf4', 11, () => { if (m === 'open') { g.fillStyle = '#ff7d8c'; g.beginPath(); g.ellipse(x, y + h * 0.9, w * 0.55, 42, 0, 0, 7); g.fill(); } else { [-0.5, 0, 0.5].forEach((k) => line([[x + w * k, y - 20], [x + w * k, y + 70]], 6)); line([[x - w, y + 22], [x + w, y + 22]], 6); } }, { flat: 1 }); }
    else { const d = m === 'smile' ? 64 : m === 'frown' ? -30 : 22; curve([[x - w, y - 4], [x, y + d], [x + w, y - 4]], 12); [-1, 1].forEach((s) => line([[x + s * (w - 4), y - 18], [x + s * (w + 8), y + 4]], 9)); } };
  const leafCape = (pts) => shp(pts, '#d8452e', 12, () => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); pts.forEach((p) => line([c, p], 6, 'rgba(110,20,20,.55)')); });
  const knot = (P, x, y) => { line(P, 24); line(P, 11, '#8a5a34'); ell(x, y, 22, 20, 0, '#f4c542', 8); };
  if (o.view === 'front' || o.view === 'back') {
    const bk = o.view === 'back', br = (o.breathe || 0) * 8, HH = 70 * 0; void HH;
    if (o.leaf && !bk) leafCape([[-190, -360], [-270, -250], [-390, -230], [-320, -150], [-400, -60], [-250, -80], [-200, -10], [0, -50], [200, -10], [250, -80], [400, -60], [320, -150], [390, -230], [270, -250], [190, -360]]);
    [-1, 1].forEach((s) => { ell(s * 214, -120, 116, 136, s * 0.35, rgb(-0.06), 15, () => dots([[s * 250, -170, 26], [s * 220, -90, 18]], spot)); toes(s * 270, 0, 1.15); });
    shp([[-196, -300], [-150, -380], [0, -400], [150, -380], [196, -300], [214, -150], [150, -30], [0, -6], [-150, -30], [-214, -150]], col, 16, () => { if (bk) { dots([[-90, -250, 40], [70, -200, 34], [-40, -120, 30], [110, -300, 26]], spot); return; } g.fillStyle = belly; g.beginPath(); g.ellipse(0, -140 - br, 148, 178 + br, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,110,60,.3)'; g.lineWidth = 6; [-190, -130, -70].forEach((y) => { g.beginPath(); g.moveTo(-90, y); g.quadraticCurveTo(0, y + 26, 90, y); g.stroke(); }); });
    if (o.belt) { line([[-204, -120], [0, -96], [204, -120]], 36); line([[-200, -120], [0, -96], [200, -120]], 20, '#b98a3e'); if (!bk) ell(0, -98, 30, 26, 0, '#e8c45a', 9); }
    const A = o.arms || ['down', 'down'], end = (s, a) => (a === 'up' ? [s * 260, -570] : Array.isArray(a) ? a : [s * 150, -34]);
    const arm = (s, a) => { const sh = [s * 176, -300], e = end(s, a), P = a === 'up' ? [sh, [s * 310, -400], e] : Array.isArray(a) ? [sh, [(sh[0] + e[0]) / 2 + s * 60, (sh[1] + e[1]) / 2 + 40], e] : [sh, [s * 236, -170], e]; tube(sm(P), 50, rgb(0.04), 40); if (a === 'down') toes(e[0], -4, 0.8); else fan(e, [[-34, -22], [0, -36], [34, -22]], col, 38, 20); };
    if (o.spear) { const e = end(1, A[1]), x = e[0]; line([[x + 24, 0], [x - 8, -640]], 26); line([[x + 24, 0], [x - 8, -640]], 13, '#9a7a4a'); shp([[x - 10, -760], [x + 26, -660], [x - 10, -630], [x - 46, -660]], '#c9d2dc', 10); }
    if (A[0] === 'down' || Array.isArray(A[0])) arm(-1, A[0]); if (A[1] === 'down') arm(1, A[1]);
    if (o.leaf && bk) leafCape([[-170, -370], [-250, -240], [-330, -190], [-250, -130], [-290, -30], [-150, -70], [0, 0], [150, -70], [290, -30], [250, -130], [330, -190], [250, -240], [170, -370]]);
    shp([[-250, -430], [-220, -530], [-120, -590], [0, -600], [120, -590], [220, -530], [250, -430], [200, -340], [80, -306 + th * 30], [0, -300 + th * 40], [-80, -306 + th * 30], [-200, -340]], col, 17, () => { if (bk) { dots([[-120, -480, 36], [90, -520, 30], [0, -400, 26], [170, -420, 22]], spot); return; } g.fillStyle = belly; g.beginPath(); g.ellipse(0, -318 + th * 20, 210, 82 + th * 34, 0, 0, 7); g.fill(); dots([[-200, -470, 17], [-222, -430, 11], [206, -474, 16], [226, -434, 11], [-60, -570, 15], [56, -574, 12]], spot); });
    if (bk) [-1, 1].forEach((s) => ell(s * 142, -596, 74, 70, 0, col, 14));
    else { [-1, 1].forEach((s) => eye(s * 142, -600, 62)); mouthF(0, -412, 168); [-1, 1].forEach((s) => { g.fillStyle = E.ink; g.beginPath(); g.ellipse(s * 30, -486, 8, 11, s * 0.4, 0, 7); g.fill(); }); if (o.leaf) knot([[-200, -340], [0, -284], [200, -340]], 0, -286); }
    if (o.crown) { shp([[-62, -604], [-104, -690], [-50, -676], [-36, -760], [0, -700], [36, -760], [50, -676], [104, -690], [62, -604], [0, -588]], '#f6d6e6', 12, () => dots([[-34, -690, 15], [34, -690, 15], [0, -650, 16]], '#f49ac0')); ell(0, -628, 22, 20, 0, '#f4c542', 8); }
    if (o.helm) helmF(g, B, 0, -606, o.helm);
    if (o.hammer && !bk) { const e = end(1, A[1]); hammer(g, e[0], e[1], { ink: E.ink, ...o.hammer }); }
    if (A[0] === 'up') arm(-1, A[0]); if (A[1] !== 'down') arm(1, A[1]);
  } else {
    const st = o.step || 0, fly = hop > 0.5;
    if (o.leaf) leafCape([[40, -370], [-60, -410], [-200, -370], [-330, -350 - hop * 60], [-310, -260], [-410, -200], [-290, -180], [-300, -90], [-120, -170], [20, -250]]);
    tube(sm([[120, -190], [170, -110], [210 + hop * 150, -20 - hop * 160]]), 40, rgb(-0.2), 34);
    if (fly) tube(sm([[-150, -170], [-320, -170], [-480, -140]]), 54, rgb(-0.2), 34);
    shp([[-300, -110], [-290, -220], [-190, -320], [-40, -390], [110, -420], [230, -420], [300, -350], [270, -250], [170, -140], [40, -56], [-140, -40], [-260, -60]], col, 17, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(120, -120, 250, 120, -0.5, 0, 7); g.fill(); dots([[-180, -270, 36], [-60, -340, 30], [-110, -220, 24], [40, -330, 22], [-250, -190, 20], [-20, -250, 18]], spot); });
    if (o.belt) { line([[-30, -396], [40, -60]], 34); line([[-30, -396], [40, -60]], 18, '#b98a3e'); }
    shp([[60, -440], [140, -500], [250, -500], [370, -440], [424, -380], [400, -320], [300, -280 + th * 30], [170, -250 + th * 40], [80, -320]], col, 16, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(290, -262 + th * 10, 190, 80 + th * 24, -0.12, 0, 7); g.fill(); dots([[110, -420, 18], [140, -380, 13], [330, -450, 12]], spot); });
    const m = o.mouth || 'line';
    if (m === 'open' || m === 'grit') shp([[206, -350], [320, -366], [412, -372], [380, -300], [290, -270], [222, -300]], m === 'open' ? '#5a1824' : '#fffdf4', 10, () => { if (m === 'open') { g.fillStyle = '#ff7d8c'; g.beginPath(); g.ellipse(300, -280, 70, 26, 0, 0, 7); g.fill(); } else [260, 310, 360].forEach((x) => line([[x, -380], [x, -270]], 6)); }, { flat: 1 });
    else curve([[418, -376], [300, m === 'smile' ? -320 : -366], [196, m === 'frown' ? -316 : m === 'smile' ? -376 : -344]], 12);
    g.fillStyle = E.ink; g.beginPath(); g.ellipse(384, -418, 9, 8, 0, 0, 7); g.fill(); ell(140, -380, 32, 32, 0, rgb(-0.16), 8, null, { flat: 1 }); eye(220, -512, 64, 0.8);
    if (o.leaf) knot([[60, -410], [110, -270], [180, -230]], 150, -246);
    if (fly) { tube(sm([[-190, -190], [-340, -110], [-520, -40]]), 74, rgb(0.04), 40); fan([-520, -40], [[-90, 10], [-84, 40], [-70, -16]], col, 42, 22); }
    else { line([[-230, -22], [30, -14]], 62); line([[-230, -22], [30, -14]], 38, rgb(-0.05)); fan([10, -14], [[60, -20], [86, 4], [60, 18]], col); ell(-170, -140, 160, 112, -0.35, rgb(0.05), 16, () => dots([[-220, -170, 26], [-140, -130, 20], [-180, -90, 15]], spot)); }
    const fA = o.arm ? [[150, -230], [(150 + o.arm[0]) / 2 + 30, (o.arm[1] - 230) / 2 + 40], o.arm] : fly ? [[150, -220], [270, -190], [390, -200]] : [[150, -220], [120, -110], [180 + 40 * Math.sin(st), -24]];
    if (o.hammer && o.arm) hammer(g, o.arm[0], o.arm[1], { ink: E.ink, ...o.hammer });
    tube(sm(fA), 50, rgb(0.05), 40); fan(fA[2], [[44, -10], [52, 6], [34, 14]], col);
    if (o.crown) { shp([[150, -570], [130, -660], [190, -630], [216, -710], [250, -636], [310, -670], [290, -570], [220, -550]], '#f6d6e6', 12); ell(220, -600, 22, 20, 0, '#f4c542', 8); }
    if (o.helm) helmF(g, B, 190, -586, { ...o.helm, s: 0.8 });
  }
}
// ================= CHUỘT CỐNG =================  o: view side|up|front, dir, col, step, eyes red|wide|dead, mouth shut, bag 1|'hand' (bao độc), scar, spear, arm
export function drawRat(g, sp, E) {
  const o = sp.cow || {}, dir = o.dir || 1, B = brush(g, E, dir), { shp, ell, tube, sm, line, curve, dots } = B, col = o.col || '#7d6a66', bel = shade(col, 0.32), dk = shade(col, -0.22), pk = '#e0a0a0', st = o.step || 0, F = { flat: 1 };
  g.translate(CW / 2, GY); g.scale(dir, 1);
  const eye = (x, y, r = 24) => { if (o.eyes === 'dead') { line([[x - 16, y - 16], [x + 16, y + 16]], 9); line([[x + 16, y - 16], [x - 16, y + 16]], 9); return; } if (o.eyes === 'wide') { ell(x, y, r * 1.5, r * 1.6, 0, '#fff', 8, null, F); dots([[x + 4, y, 9]], E.ink); return; } g.fillStyle = E.ink; g.beginPath(); g.ellipse(x, y, r * 1.1, r * 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#ff4a3a'; g.beginPath(); g.ellipse(x, y, r * 0.74, r * 0.74, 0, 0, 7); g.fill(); g.fillStyle = '#ffd0a0'; g.beginPath(); g.arc(x + r * 0.2 * B.L, y - r * 0.25, r * 0.22, 0, 7); g.fill(); line([[x - r * 1.5, y - r * 1.5], [x + r * 1.4, y - r * 0.6]], 11); };
  const fur = (A) => A.forEach(([x, y]) => line([[x, y], [x + 16, y + 22]], 5, 'rgba(30,18,30,.5)'));
  const tail = (P) => { curve(P, 30); curve(P, 14, pk); };
  const bag = (x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); shp([[-120, 0], [-150, 110], [-110, 220], [0, 250], [110, 220], [150, 110], [120, 0], [40, -40], [60, -100], [0, -80], [-60, -100], [-40, -40]], '#4a5a3a', 14, () => { g.fillStyle = '#9be04a'; g.beginPath(); g.ellipse(0, 225, 130, 50, 0, 0, 7); g.fill(); }); line([[-46, -40], [46, -40]], 24); line([[-46, -40], [46, -40]], 11, '#c9a24a'); ell(0, 88, 48, 46, 0, '#f4f0da', 8, null, F); dots([[-17, 82, 13], [17, 82, 13]], E.ink); line([[-20, 116], [20, 116]], 7); [-10, 0, 10].forEach((q) => line([[q, 108], [q, 124]], 5)); dots([[-70, 268, 12], [60, 286, 15]], '#9be04a'); g.restore(); };
  const head = (X, Y, rot, k = 1) => { g.save(); g.translate(X, Y); g.rotate(rot); g.scale(k, k); ell(-60, -110, 66, 72, -0.2, dk, 13); ell(-60, -104, 40, 46, -0.2, pk, 6, null, F); shp([[-130, -40], [-60, -110], [60, -96], [180, -30], [238, 20], [220, 56], [100, 84], [-50, 90], [-130, 50]], col, 15, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(80, 80, 180, 46, -0.1, 0, 7); g.fill(); }); ell(6, -112, 70, 76, 0.2, col, 13); ell(10, -104, 44, 50, 0.2, pk, 6, null, F); ell(236, 24, 26, 22, 0, '#d8707c', 10); eye(100, -30);
    if (o.mouth !== 'shut') { curve([[214, 58], [140, 74], [70, 52]], 11); shp([[168, 62], [196, 58], [194, 104], [176, 106]], '#fff6d8', 8, null, F); shp([[92, 60], [112, 64], [100, 96]], '#fff6d8', 7, null, F); } else curve([[222, 60], [150, 78], [86, 52]], 11);
    [[190, 20, 300, -26], [190, 32, 312, 30], [186, 42, 300, 80]].forEach(([a, b, c, d]) => line([[a, b], [c, d]], 5)); if (o.scar) { line([[40, -60], [150, 30]], 9, '#d8707c'); [0.2, 0.5, 0.8].forEach((q) => line([[26 + 110 * q, -48 + 90 * q], [54 + 110 * q, -72 + 90 * q]], 6, '#d8707c')); } g.restore(); };
  if (o.view === 'front') {
    tail([[150, -30], [360, -20], [380, -220]]); [-1, 1].forEach((s) => ell(s * 150, -50, 70, 56, 0, dk, 14));
    shp([[-190, -190], [-120, -330], [120, -330], [190, -190], [160, -40], [0, -10], [-160, -40]], col, 16, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(0, -90, 100, 120, 0, 0, 7); g.fill(); });
    [-1, 1].forEach((s) => { tube([[s * 90, -120], [s * 96, -16]], 44, col); line([[s * 80, -6], [s * 130, -2]], 28); line([[s * 80, -6], [s * 130, -2]], 14, pk); ell(s * 148, -480, 92, 96, 0, col, 15); ell(s * 148, -470, 60, 64, 0, pk, 6, null, F); });
    shp([[-180, -380], [-110, -470], [0, -490], [110, -470], [180, -380], [140, -270], [60, -200], [0, -190], [-60, -200], [-140, -270]], col, 16, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(0, -230, 80, 60, 0, 0, 7); g.fill(); });
    eye(-74, -370, 30); g.save(); g.translate(74, 0); g.scale(-1, 1); eye(0, -370, 30); g.restore(); ell(0, -268, 34, 26, 0, '#d8707c', 10); curve([[-60, -236], [0, -206], [60, -236]], 10); [-17, 17].forEach((x) => shp([[x - 15, -222], [x + 15, -222], [x + 12, -170], [x - 12, -170]], '#fff6d8', 8, null, F)); [-1, 1].forEach((s) => [-20, 0, 22].forEach((d) => line([[s * 60, -258 + d * 0.4], [s * 210, -270 + d * 2]], 5)));
  } else if (o.view === 'up') {
    tail([[-110, -40], [-300, 10], [-380, -130], [-330, -240]]); if (o.bag && o.bag !== 'hand') bag(-150, -480, 1.05);
    [-56, 70].forEach((x, i) => { const s = Math.sin(st + i * 3.1), e = x + 46 * s; tube(sm([[x, -120], [x + 20 * s, -60], [e, -20]]), 44, i ? col : dk, 34); line([[e, -8], [e + 70, -4]], 34); line([[e, -8], [e + 70, -4]], 16, pk); });
    shp([[-160, -150], [-140, -330], [-60, -470], [60, -480], [130, -360], [150, -180], [90, -70], [-80, -60]], col, 16, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(90, -230, 70, 150, 0, 0, 7); g.fill(); }); fur([[-120, -200], [-110, -270], [-90, -340], [-60, -150], [-70, -250]]); head(70, -540, 0.06, 0.95);
    const a = o.arm || [210, -330]; if (o.spear) { line([[a[0] - 60, 0], [a[0] + 40, -660]], 24); line([[a[0] - 60, 0], [a[0] + 40, -660]], 11, '#9aa0aa'); shp([[a[0] + 46, -760], [a[0] + 76, -660], [a[0] + 10, -650]], '#d8dce4', 10); } if (o.bag === 'hand') bag(a[0] + 40, a[1] + 60, 0.8); tube(sm([[80, -400], [150, -330], a]), 36, col, 28); dots([[a[0], a[1], 26]], E.ink); dots([[a[0], a[1], 16]], pk);
  } else {
    tail([[-260, -120], [-420, -60], [-470, -200], [-380, -260]]);
    const leg = (x, ph, c) => { const s = Math.sin(st + ph), e = x + 60 * s; tube(sm([[x, -120], [x + 20 * s - 10, -60], [e, -16]]), 40, c, 30); line([[e, -6], [e + 54, -2]], 32); line([[e, -6], [e + 54, -2]], 15, pk); };
    leg(-150, 2.4, dk); leg(150, 0.5, dk); shp([[-290, -120], [-260, -240], [-120, -310], [40, -290], [190, -240], [230, -150], [150, -70], [-60, -50], [-230, -60]], col, 17, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(0, -60, 220, 50, 0, 0, 7); g.fill(); });
    fur([[-200, -220], [-150, -260], [-90, -220], [-30, -250], [40, -220], [-220, -150], [100, -200], [-120, -150]]); leg(-190, 0.2, col); leg(110, 3.2, col); if (o.bag) bag(-60, -470, 0.9); head(290, -220, o.bite ? 0.3 : 0.08, 1);
  }
}
// ================= CÁ SẤU =================  o: view side|front, dir, jaw 0..1, step, eyes glow, col
export function drawGator(g, sp, E) {
  const o = sp.cow || {}, dir = o.dir || 1, B = brush(g, E, dir), { shp, ell, tube, sm, line, dots } = B, col = o.col || '#5f8a4a', dk = shade(col, -0.3), bel = '#e6e2ac', st = o.step || 0, jaw = o.jaw || 0, R = { raw: 1, flat: 1 };
  g.translate(CW / 2 - (o.view === 'front' ? 0 : 20 * dir), GY); g.scale(dir * (o.view === 'front' ? 1 : 0.95), o.view === 'front' ? 1 : 0.95);
  const eye = (x, y, r = 34) => { ell(x, y, r * 1.35, r * 1.3, 0, col, 13); g.fillStyle = o.eyes === 'glow' ? '#d8ff5a' : '#f2d24a'; g.beginPath(); g.ellipse(x + 4, y + 2, r * 0.9, r * 0.9, 0, 0, 7); g.fill(); g.strokeStyle = E.ink; g.lineWidth = 8; g.stroke(); g.fillStyle = E.ink; g.beginPath(); g.ellipse(x + 8, y + 2, r * 0.2, r * 0.7, 0, 0, 7); g.fill(); line([[x - r * 1.4, y - r * 0.9], [x + r * 1.3, y - r * 0.3]], 12); };
  const teeth = (x0, x1, y, h, n, up) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; shp([[x - 18, y], [x + 18, y], [x, y + (up ? -h : h)]], '#fffbe8', 7, null, R); } };
  const scute = (x, y, w, h) => shp([[x - w, y], [x, y - h], [x + w, y]], dk, 10, null, { raw: 1 });
  if (o.view === 'front') {
    [-1, 1].forEach((s) => { tube(sm([[s * 200, -160], [s * 330, -120], [s * 340, -20]]), 80, dk, 64); line([[s * 300, -10], [s * 400, -6]], 48); line([[s * 300, -10], [s * 400, -6]], 26, col); });
    shp([[-240, -220], [-160, -340], [0, -370], [160, -340], [240, -220], [200, -70], [0, -30], [-200, -70]], col, 16, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(0, -70, 150, 90, 0, 0, 7); g.fill(); });
    g.translate(0, -jaw * 130); const j = 60 + jaw * 150; shp([[-190, -250], [190, -250], [200, -140 + jaw * 60], [120, -120 + j], [0, -100 + j], [-120, -120 + j], [-200, -140 + jaw * 60]], bel, 15, () => { if (!jaw) return; g.fillStyle = '#7a2430'; g.beginPath(); g.ellipse(0, -190, 160, 60 + jaw * 130, 0, 0, 7); g.fill(); g.fillStyle = '#e07a86'; g.beginPath(); g.ellipse(0, -120 + j * 0.4, 90, 56, 0, 0, 7); g.fill(); });
    if (jaw) [-130, -70, 70, 130].forEach((x) => shp([[x - 20, -130 + j * 0.62], [x + 20, -130 + j * 0.62], [x, -190 + j * 0.62]], '#fffbe8', 7, null, R));
    shp([[-210, -330], [-120, -390], [0, -380], [120, -390], [210, -330], [220, -230], [140, -180], [0, -170], [-140, -180], [-220, -230]], col, 16, () => dots([[-110, -300, 16], [100, -290, 14], [-20, -330, 12], [40, -240, 11]], dk)); [-160, -90, -30, 30, 90, 160].forEach((x) => shp([[x - 20, -192 - Math.abs(x) * 0.1], [x + 20, -192 - Math.abs(x) * 0.1], [x, -128 - Math.abs(x) * 0.1]], '#fffbe8', 8, null, R)); [-1, 1].forEach((s) => { ell(s * 60, -250, 34, 26, 0, dk, 10); dots([[s * 60, -246, 14]], E.ink); }); eye(-130, -420, 40); g.save(); g.scale(-1, 1); eye(-130, -420, 40); g.restore();
  } else {
    shp([[-240, -230], [-420, -190], [-600, -140], [-700, -60], [-600, -50], [-420, -70], [-240, -70]], col, 16, () => dots([[-380, -150, 18], [-500, -120, 14]], dk)); [-600, -510, -420, -320].forEach((x, i) => scute(x, -140 - i * 22, 34, 64));
    const leg = (x, ph, c) => { const e = x + 46 * Math.sin(st + ph); tube(sm([[x, -120], [x + 26, -70], [e, -24]]), 66, c, 52); line([[e, -12], [e + 76, -8]], 46); line([[e, -12], [e + 76, -8]], 24, c); }; leg(-170, 2.2, dk); leg(200, 0.4, dk); [-210, -120, -30, 60, 150].forEach((x) => scute(x, -276, 38, 70));
    shp([[-290, -130], [-260, -250], [-60, -300], [140, -290], [280, -240], [300, -120], [140, -60], [-160, -56]], col, 17, () => { g.fillStyle = bel; g.beginPath(); g.ellipse(0, -60, 300, 46, 0, 0, 7); g.fill(); dots([[-180, -190, 22], [-90, -220, 17], [20, -200, 22], [120, -220, 16], [-40, -150, 15], [180, -160, 18]], dk); g.strokeStyle = 'rgba(60,60,20,.3)'; g.lineWidth = 6; for (let k = -220; k < 240; k += 60) { g.beginPath(); g.moveTo(k, -104); g.lineTo(k + 10, -60); g.stroke(); } }); leg(-220, 0.2, col); leg(150, 3.2, col);
    g.save(); g.translate(250, -170); g.save(); g.rotate(jaw * 0.28); shp([[-20, 0], [180, 10], [400, 6], [470, 34], [420, 70], [180, 84], [0, 70]], bel, 15); teeth(110, 440, 12, 44, 6, true); g.restore();
    if (jaw > 0.15) { g.fillStyle = '#7a2430'; g.beginPath(); g.moveTo(-10, 10); g.lineTo(230, -jaw * 100); g.lineTo(220, 20 + jaw * 66); g.fill(); g.fillStyle = '#e07a86'; g.beginPath(); g.ellipse(190, 10 + jaw * 30, 120, 20, jaw * 0.2, 0, 7); g.fill(); }
    g.rotate(-jaw * 0.42); teeth(110, 460, 8, 46, 7, false); shp([[-60, -20], [-40, -110], [60, -130], [160, -86], [380, -70], [470, -60], [490, -10], [440, 20], [180, 14], [0, 30]], col, 16, () => dots([[250, -50, 13], [330, -44, 10], [30, -60, 18], [100, -40, 13]], dk)); ell(446, -56, 34, 26, 0, col, 12); dots([[456, -60, 10]], E.ink); eye(70, -130, 40); g.restore();
  }
}
// ================= DÊ KÉO XE =================  o: view side|front, dir, col, horn, step, kick 0..1 (đá hậu), talk 0..1, eyes wide|closed
export function drawGoat(g, sp, E) {
  const o = sp.cow || {}, dir = o.dir || 1, B = brush(g, E, dir), { shp, ell, tube, sm, line, curve, dots } = B, col = o.col || '#f2ece0', dk = shade(col, -0.24), hn = o.horn || '#b99a6a', hd = shade(hn, -0.35), st = o.step || 0, kick = o.kick || 0, talk = o.talk || 0, F = { flat: 1 };
  g.translate(CW / 2, GY); g.scale(dir, 1);
  const eye = (x, y, r = 30) => { if (o.eyes === 'closed') { curve([[x - 28, y], [x, y + 18], [x + 28, y]], 10); return; } const w = o.eyes === 'wide'; ell(x, y, r * 1.15, r * 1.1, 0, w ? '#fff' : '#f4d06a', 9, null, F); g.fillStyle = E.ink; g.beginPath(); if (w) g.arc(x, y, 10, 0, 7); else g.roundRect(x - r * 0.72, y - r * 0.26, r * 1.44, r * 0.52, 6); g.fill(); if (!w) line([[x - r * 1.3, y - r * 0.8], [x + r * 1.3, y - r * 0.55]], 11); };
  const horn = (P, w) => { const Q = sm(P, 10), n = Q.length, seg = (c, f) => { for (let i = 1; i < n; i++) { g.lineCap = 'round'; g.strokeStyle = typeof c === 'function' ? c(i) : c; g.lineWidth = f(i / n); g.beginPath(); g.moveTo(...Q[i - 1]); g.lineTo(...Q[i]); g.stroke(); } }; seg(E.ink, (k) => w * (1 - 0.8 * k) + 22); seg((i) => (i % 5 === 0 ? hd : hn), (k) => w * (1 - 0.8 * k)); };
  const tuft = (A) => A.forEach(([x, y]) => line([[x, y], [x + 8, y + 30]], 7, dk));
  if (o.view === 'front') {
    [-120, 120].forEach((x) => tube([[x, -240], [x * 1.02, -30]], 46, dk, 40)); [-62, 62].forEach((x) => { tube([[x, -260], [x * 1.05, -24]], 50, col, 42); g.fillStyle = E.ink; g.beginPath(); g.roundRect(x * 1.05 - 36, -32, 72, 36, 10); g.fill(); });
    shp([[-200, -360], [-150, -520], [0, -560], [150, -520], [200, -360], [160, -220], [0, -180], [-160, -220]], col, 17); tuft([[-90, -330], [-40, -300], [20, -320], [80, -310], [-60, -240], [50, -240]]); line([[-170, -440], [0, -380], [170, -440]], 46); line([[-170, -440], [0, -380], [170, -440]], 28, '#8a2f2a'); ell(0, -384, 40, 38, 0, '#f0c440', 11); dots([[0, -384, 15]], '#4fb8ff');
    [-1, 1].forEach((s) => { horn([[s * 70, -740], [s * 150, -900], [s * 300, -900], [s * 340, -760], [s * 270, -680]], 62); shp([[s * 110, -690], [s * 240, -690], [s * 270, -640], [s * 120, -630]], col, 13); });
    shp([[-130, -720], [0, -780], [130, -720], [120, -580], [84, -470], [0, -440], [-84, -470], [-120, -580]], col, 16); shp([[-70, -780], [-30, -840], [0, -790], [40, -850], [74, -780], [40, -720], [-40, -720]], shade(col, -0.1), 11); eye(-70, -650); eye(70, -650); ell(0, -520, 76, 58, 0, '#f0c8bc', 12); dots([[-28, -530, 11], [28, -530, 11]], E.ink); if (talk > 0.2) shp([[-50, -498], [50, -498], [34, -498 + 70 * talk], [-34, -498 + 70 * talk]], '#5a1824', 9, null, F); else curve([[-40, -494], [0, -478], [40, -494]], 9); shp([[-34, -456 + talk * 30], [34, -456 + talk * 30], [10, -340 + talk * 30], [-6, -330 + talk * 30]], shade(col, -0.12), 11);
  } else {
    g.save(); if (kick) { g.translate(230, -60); g.rotate(kick * 0.22); g.translate(-230, 60); }
    const leg = (x, ph, c, hind) => { const s = Math.sin(st + ph), k2 = hind && kick > 0.1, P = k2 ? [[x, -300], [x - 160 * kick, -330], [x - 330 * kick - 24 * ph, -420 + 74 * (ph - 1)]] : [[x, -300], [x + 18 * s + (hind ? -14 : 8), -160], [x + 56 * s, -24]]; tube(sm(P), 50, c, 38); const e = P[2]; g.save(); g.translate(e[0], e[1]); if (k2) g.rotate(1.3); g.fillStyle = E.ink; g.beginPath(); g.roundRect(-34, -10, 70, 36, 9); g.fill(); g.restore(); };
    leg(-200, 2.2, dk, 1); if (!kick) leg(200, 0.5, dk); shp([[-330, -520], [-400, -590], [-420, -520], [-360, -440]], col, 13);
    shp([[-340, -420], [-300, -560], [-100, -590], [120, -580], [280, -600], [340, -500], [310, -340], [150, -250], [-100, -240], [-280, -280]], col, 18); tuft([[-240, -500], [-160, -470], [-80, -510], [0, -470], [120, -510], [-200, -360], [-110, -330], [-20, -350], [80, -320], [150, -380], [-260, -300], [-40, -280], [100, -285]]);
    [66, -54].forEach((x) => { const P = [[x - 6, -586], [x + 34, -420], [x - 12, -250]]; curve(P, 42); curve(P, 25, '#8a2f2a'); ell(x + 8, -500, 26, 26, 0, '#f0c440', 9); }); line([[-40, -440], [-420, -420]], 26); line([[-40, -440], [-420, -420]], 12, '#8a2f2a'); leg(-250, 0.2, col, 1); if (!kick) leg(150, 3.2, col); g.restore(); if (kick) { leg(220, 0.5, dk); leg(170, 3.2, col); }
    shp([[220, -560], [300, -700], [400, -740], [430, -620], [360, -470], [280, -420]], col, 16); tuft([[300, -600], [330, -520], [350, -650]]);
    g.save(); g.translate(430, -740); horn([[-30, -70], [-60, -220], [-220, -230], [-260, -80], [-170, -20]], 64); shp([[-70, 20], [-190, 30], [-200, 80], [-70, 70]], col, 13); shp([[-90, -70], [20, -110], [110, -60], [220, 60], [230, 130], [160, 160], [30, 130], [-80, 60]], col, 16); shp([[-70, -90], [-20, -160], [20, -110], [60, -150], [80, -80], [20, -50]], shade(col, -0.1), 11); eye(58, -14, 32); shp([[150, 50], [224, 70], [236, 130], [170, 156], [130, 120]], '#f0c8bc', 12); dots([[206, 88, 10]], E.ink); if (talk > 0.2) shp([[110, 130], [210, 140], [190, 140 + 56 * talk], [100, 130 + 50 * talk]], '#5a1824', 9, null, F); else curve([[226, 126], [170, 140], [110, 116]], 9); shp([[60, 134 + talk * 34], [140, 148 + talk * 34], [110, 270 + talk * 34], [86, 260 + talk * 34]], shade(col, -0.12), 11); g.restore();
  }
}
const A = (fn, cow, seed) => ({ seed, custom: fn, cow });
// ---- dàn thú ----
export const ECHTHOR = A(drawFrog, { col: '#7cb342', spot: '#4f7d2a', leaf: 1, brow: 1 }, 1601);          // Thor hoá ếch: lông mày vàng, khăn lá phong đỏ
export const ECHPUD = A(drawFrog, { col: '#9ac25a', spot: '#c98a3a', belt: 1 }, 1603);                     // Puddlegulp: đai sậy
export const ECHVUA = A(drawFrog, { col: '#6f9a6a', spot: '#4a6a4a', belly: '#e8e4d0', crown: 1 }, 1605);  // vua ếch: vương miện hoa súng
export const ECHLOI = A(drawFrog, { col: '#b6a04a', spot: '#7a6428', big: 1 }, 1607);                      // ếch mắt lồi
export const ECHLINH = [A(drawFrog, { col: '#5f9e6a', spot: '#3a6a48', spear: 1, arms: ['down', [290, -240]], view: 'front' }, 1609), A(drawFrog, { col: '#8fae3e', spot: '#5a7422', spear: 1, arms: ['down', [290, -240]], view: 'front' }, 1611)];
export const THROG = A(drawFrog, { col: '#9ac25a', spot: '#c98a3a', belt: 1, view: 'front', helm: { s: 1 }, eyes: 'angry', arms: ['down', 'up'], hammer: { s: 0.8, glow: 1 } }, 1603);
export const CHUOT = [A(drawRat, { col: '#7d6a66' }, 1621), A(drawRat, { col: '#5f5662' }, 1623), A(drawRat, { col: '#8a6a4a', scar: 1 }, 1625)];
export const SAU = [A(drawGator, { col: '#5f8a4a' }, 1631), A(drawGator, { col: '#4a7a6a' }, 1633)];
export const DE = [A(drawGoat, { col: '#f2ece0' }, 1641), A(drawGoat, { col: '#c9a888', horn: '#6a5a4a' }, 1643)];
