// Dàn nhân vật tập 5 "Bỏng thì hai mươi phút" — dùng chung cho bảng duyệt (ep5_cast.html) và phim (ep5.js).
import { VS } from './ep3_cast.js';
const INK = '#17171c';
const hand = (hands, s) => hands.find((x) => x.side === s);
// ---------- đạo cụ cầm tay ----------
function tube(g, h, dir) { g.save(); g.translate(h.x, h.y); g.rotate(dir * 0.35); g.lineJoin = 'round';
  g.fillStyle = '#f7f7f2'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, 26); g.lineTo(30, 26); g.lineTo(46, -150); g.lineTo(-46, -150); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e5262b'; g.fillRect(-36, -92, 72, 34); g.fillStyle = '#2f7de0'; g.fillRect(-34, -52, 68, 14);
  g.fillStyle = '#2f7de0'; g.lineWidth = 7; g.beginPath(); g.roundRect(-22, 26, 44, 34, 6); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-46, -150); g.lineTo(46, -150); g.stroke(); g.restore(); }
function bottle(g, h, dir) { g.save(); g.translate(h.x, h.y - 6); g.rotate(dir * 0.12); g.lineJoin = 'round';
  g.fillStyle = '#b8742a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-44, 40); g.lineTo(-44, -90); g.quadraticCurveTo(-44, -128, -18, -140); g.lineTo(-18, -196); g.lineTo(18, -196); g.lineTo(18, -140); g.quadraticCurveTo(44, -128, 44, -90); g.lineTo(44, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7a3d12'; g.fillRect(-40, -66, 80, 102); g.fillStyle = '#f4ead0'; g.lineWidth = 5; g.beginPath(); g.roundRect(-36, -58, 72, 62, 4); g.fill(); g.stroke();
  g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(0, -27, 22, 13, 0, 0, 7); g.fill();
  g.fillStyle = '#d43a2a'; g.lineWidth = 7; g.beginPath(); g.roundRect(-22, -218, 44, 28, 5); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-28, -100, 6, 26, 0, 0, 7); g.fill(); g.restore(); }
function iceBowl(g, a, b) { const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 8; g.save(); g.translate(cx, cy); g.lineJoin = 'round';
  [[-62, -62, -0.3], [-8, -80, 0.2], [48, -60, 0.5], [-34, -98, 0.1], [22, -104, -0.25]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#dff3ff'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-27, -25, 54, 50, 9); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-17, -16, 12, 22); g.restore(); });
  g.fillStyle = '#eef1f5'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-118, -52); g.lineTo(118, -52); g.quadraticCurveTo(104, 44, 0, 48); g.quadraticCurveTo(-104, 44, -118, -52); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#2f7de0'; g.lineWidth = 8; g.beginPath(); g.moveTo(-104, -24); g.quadraticCurveTo(0, 6, 104, -24); g.stroke(); g.restore(); }
// vết bỏng trên bàn tay: quầng đỏ + khói nóng
function burn(g, h, k = 1) { const r = g.createRadialGradient(h.x, h.y, 4, h.x, h.y, 86); r.addColorStop(0, `rgba(235,40,30,${0.95 * k})`); r.addColorStop(0.45, `rgba(245,90,50,${0.55 * k})`); r.addColorStop(1, 'rgba(245,90,50,0)'); g.fillStyle = r; g.beginPath(); g.arc(h.x, h.y, 86, 0, 7); g.fill();
  g.strokeStyle = `rgba(229,38,43,${0.9 * k})`; g.lineWidth = 8; g.lineCap = 'round'; [-38, 0, 38].forEach((dx, i) => { g.beginPath(); g.moveTo(h.x + dx, h.y - 62); g.bezierCurveTo(h.x + dx - 18, h.y - 92, h.x + dx + 18, h.y - 112, h.x + dx, h.y - 142 - (i === 1 ? 16 : 0)); g.stroke(); }); }
// dòng nước mát từ vòi chảy xuống bàn tay
function stream(g, h) { g.save(); const top = h.y - 270, gr = g.createLinearGradient(0, top, 0, h.y + 540); gr.addColorStop(0, 'rgba(120,195,245,.95)'); gr.addColorStop(1, 'rgba(120,195,245,.75)');
  g.fillStyle = gr; g.strokeStyle = 'rgba(40,110,190,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(h.x - 17, top); g.lineTo(h.x - 22, h.y - 20); g.quadraticCurveTo(h.x - 52, h.y - 6, h.x - 30, h.y + 40); g.lineTo(h.x - 16, h.y + 540); g.lineTo(h.x + 16, h.y + 540); g.lineTo(h.x + 30, h.y + 40); g.quadraticCurveTo(h.x + 52, h.y - 6, h.x + 22, h.y - 20); g.lineTo(h.x + 17, top); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(h.x - 6, top + 20); g.lineTo(h.x - 8, h.y - 40); g.stroke();
  g.fillStyle = 'rgba(120,195,245,.95)'; [[-84, -30, 13], [86, -22, 11], [-104, 16, 9], [106, 26, 10], [-70, -66, 8], [66, -62, 8]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(h.x + dx, h.y + dy, r * 0.8, r * 1.25, dx > 0 ? 0.5 : -0.5, 0, 7); g.fill(); g.stroke(); });
  g.restore(); }
// vải sạch che vết bỏng
function wrap(g, h) { g.save(); g.translate(h.x, h.y); g.fillStyle = '#fbfbf6'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.roundRect(-46, -40, 92, 80, 26); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(23,23,28,.45)'; g.lineWidth = 5; [-14, 12].forEach((y) => { g.beginPath(); g.moveTo(-40, y); g.lineTo(40, y + 10); g.stroke(); }); g.restore(); }
// o: { tube, bottle, burn, stream, wrap: 'L'|'R'; ice: true; heat: 0..1 }
export const kit = (o) => (g, { hands, dot, bx }) => { const H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1);
  const t = H(o.tube), b = H(o.bottle), bu = H(o.burn), st = H(o.stream), w = H(o.wrap);
  if (o.ice) { const a = hand(hands, 'L'), c = hand(hands, 'R'); if (a && c) { iceBowl(g, a, c); dot(a.x, a.y, 12.5); dot(c.x, c.y, 12.5); } }
  if (t) { tube(g, t, out(t)); dot(t.x, t.y, 12.5); } if (b) { bottle(g, b, out(b)); dot(b.x, b.y, 12.5); }
  if (bu) { burn(g, bu, o.heat ?? 1); dot(bu.x, bu.y, 13, '#d8362c'); }
  if (st) { burn(g, st, 0.35); dot(st.x, st.y, 13, '#e58a80'); stream(g, st); }
  if (w) wrap(g, w); };

// ---------- bé Na ----------
export const NA = { seed: 421, hair: { style: 'bob', color: '#1e1e24' }, outfit: { type: 'baba', color: '#e58fa6', sash: '#fff2c9', accent: '#4a3a4c' }, face: { eyes: 'dot', mouth: 'smile', blush: true } };
export const NAVAR = {
  hurt: { pose: { armL: 'up', armR: 'out' }, face: { eyes: 'closed', mouth: 'shout', browUp: 10, sweat: true, blush: true }, prop: kit({ burn: 'R' }) },
  ouch: { pose: { armL: 'chin', armR: 'out' }, face: { eyes: 'wide', mouth: 'frown', browUp: 10, sweat: true, blush: true }, prop: kit({ burn: 'R' }) },
  tap: { pose: { armL: 'down', armR: 'out' }, face: { eyes: 'wide', mouth: 'o', browUp: 6, blush: true }, prop: kit({ stream: 'R' }) },
  tapcalm: { pose: { armL: 'hip', armR: 'out' }, face: { eyes: 'dot', mouth: 'flat', blush: true }, prop: kit({ stream: 'R' }) },
  tapok: { pose: { armL: 'hip', armR: 'out' }, face: { eyes: 'happy', mouth: 'smile', blush: true }, prop: kit({ stream: 'R' }) },
  wrap: { pose: { armL: 'down', armR: 'out' }, face: { eyes: 'dot', mouth: 'smile', blush: true }, prop: kit({ wrap: 'R' }) },
  walk: { pose: { armL: 'down', armR: 'hold' }, face: { eyes: 'happy', mouth: 'smile', blush: true }, prop: kit({ wrap: 'R' }) },
};
// ---------- bà ----------
export const BA = { seed: 307, hair: { style: 'bun', color: '#dcd9d2' }, outfit: { type: 'baba', color: '#6a4a72', sash: '#e8d9b0', accent: '#2f2630' }, face: { eyes: 'lid', mouth: 'smile', bags: true } };
export const BAVAR = {
  panic: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true, bags: true } },
  tube: { pose: { armL: 'hip', armR: 'shrug' }, face: { eyes: 'dot', mouth: 'smile', bags: true }, prop: kit({ tube: 'R' }) },
  oops: { pose: { armL: 'down', armR: 'shrug' }, face: { eyes: 'wide', mouth: 'o', browUp: 8, sweat: true, bags: true }, prop: kit({ tube: 'R' }) },
  guide: { pose: { armL: 'hip', armR: 'point' }, face: { eyes: 'lid', mouth: 'shout', brow: -6, bags: true } },
  watch: { pose: { armL: 'hip', armR: 'chin' }, face: { eyes: 'lid', mouth: 'flat', bags: true } },
  ask: { pose: { armL: 'shrug', armR: 'shrug' }, face: { eyes: 'dot', mouth: 'o', browUp: 6, bags: true } },
  away: { pose: { armL: 'down', armR: 'back' }, face: { eyes: 'happy', mouth: 'smile', bags: true } },
  glad: { pose: { armL: 'hip', armR: 'hip' }, face: { eyes: 'happy', mouth: 'smile', bags: true } },
};
// ---------- hàng xóm (cùng người với tập 3: bác đội nón áo xanh, chú tóc rối áo lục) ----------
export const BAC = VS[0], CHU = VS[2];
export const HXVAR = {
  bottle: { pose: { armL: 'hip', armR: 'shrug' }, face: { eyes: 'happy', mouth: 'shout' }, prop: kit({ bottle: 'R' }) },
  bottleX: { pose: { armL: 'down', armR: 'shrug' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true }, prop: kit({ bottle: 'R' }) },
  ice: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'happy', mouth: 'smile' }, prop: kit({ ice: true }) },
  iceX: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true }, prop: kit({ ice: true }) },
  learn: { pose: { armL: 'down', armR: 'chin' }, face: { eyes: 'dot', mouth: 'o', browUp: 6 } },
  nod: { pose: { armL: 'hip', armR: 'hip' }, face: { eyes: 'happy', mouth: 'smile' } },
  far: { pose: { armL: 'down', armR: 'wave' }, face: { eyes: 'dot', mouth: 'shout' } },
};
