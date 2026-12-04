// Dàn nhân vật tập 4 "Ngọn đèn thứ bốn mươi mốt" — dùng chung cho bảng duyệt (ep4_cast.html) và phim (ep4.js).
import { VS } from './ep3_cast.js';
const INK = '#17171c';
const hand = (hands, s) => hands.find((x) => x.side === s);
// ---------- đạo cụ: đèn lồng treo đầu gậy, mõ tre, dùi ----------
function lantern(g, h, ink, dir) { const tx = h.x + dir * 118, ty = h.y - 96;
  ink([[h.x - dir * 26, h.y + 22], [tx, ty]], 13, 11, '#6b4a2a', 0.5); ink([[tx, ty], [tx, ty + 34]], 5, 5, INK, 0.3);
  g.save(); g.translate(tx, ty + 30); g.scale(1.35, 1.35); g.lineJoin = 'round';
  g.fillStyle = '#ffcf6a'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-50, 12, 100, 124, 34); g.fill(); g.stroke();
  g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(0, 78, 24, 38, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 86, 10, 18, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(170,90,20,.65)'; g.lineWidth = 5; [-24, 24].forEach((x) => { g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x * 1.5, 74, x, 130); g.stroke(); });
  g.fillStyle = '#3b2a1a'; g.strokeStyle = INK; g.lineWidth = 7; [[0, 20], [128, 18]].forEach(([y, hh]) => { g.beginPath(); g.roundRect(-36, y, 72, hh, 6); g.fill(); g.stroke(); });
  g.strokeStyle = '#b3202c'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 146); g.lineTo(0, 178); g.stroke(); g.restore(); }
function moTre(g, h) { g.save(); g.translate(h.x, h.y - 52); g.rotate(-0.1); g.lineJoin = 'round';
  g.fillStyle = '#8a6a30'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-11, 30, 22, 46, 6); g.fill(); g.stroke();
  g.fillStyle = '#cfae5c'; g.lineWidth = 9; g.beginPath(); g.roundRect(-84, -40, 168, 78, 32); g.fill(); g.stroke();
  g.strokeStyle = '#8a6a30'; g.lineWidth = 6; [-58, 58].forEach((x) => { g.beginPath(); g.moveTo(x, -34); g.lineTo(x, 32); g.stroke(); });
  g.strokeStyle = '#2b1c12'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-38, 0); g.lineTo(38, 0); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-8, -24, 44, 6, 0, 0, 7); g.fill(); g.restore(); }
const dui = (g, ink, h, dir) => { const ex = h.x + dir * 96, ey = h.y - 128; ink([[h.x - dir * 18, h.y + 24], [ex, ey]], 13, 11, '#a9733f', 0.5); g.fillStyle = '#7a4a21'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(ex, ey, 22, 19, 0, 0, 7); g.fill(); g.stroke(); };
// o: { lamp: 'L'|'R', mo: 'L'|'R', dui: 'L'|'R' } — tay nào cầm món nào
export const kit = (o) => (g, { hands, ink, dot, bx }) => { const H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1);
  const m = H(o.mo), d = H(o.dui), l = H(o.lamp); if (m) moTre(g, m); if (d) dui(g, ink, d, out(d)); if (l) lantern(g, l, ink, out(l));
  [m, d, l].forEach((h) => h && dot(h.x, h.y, 12.5)); };

// ---------- ông mõ ----------
export const MO = { seed: 211, hair: { style: 'bun', color: '#c9c6bf' }, outfit: { type: 'baba', color: '#5d4a3a', sash: '#8a2c22', accent: '#3d3027' }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'flat', brow: -3, mustache: '#c9c6bf', stubble: true } };
export const MOVAR = {
  walk: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'lid', mouth: 'flat', brow: -3 }, prop: kit({ lamp: 'R', mo: 'L' }) },
  knock: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'lid', mouth: 'flat', brow: -3 }, prop: kit({ mo: 'L', dui: 'R' }) },
  count: { pose: { armL: 'hold', armR: 'point' }, face: { eyes: 'dot', mouth: 'o', brow: 0 }, prop: kit({ lamp: 'L' }) },
  ok: { pose: { armL: 'hold', armR: 'hip' }, face: { eyes: 'happy', mouth: 'smile', brow: 0 }, prop: kit({ lamp: 'L' }) },
  puzzle: { pose: { armL: 'hold', armR: 'chin' }, face: { eyes: 'lid', mouth: 'frown', brow: -9 }, prop: kit({ lamp: 'L' }) },
  shock: { pose: { armL: 'hold', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', brow: 0, browUp: 10, sweat: true }, prop: kit({ lamp: 'L' }) },
  door: { pose: { armL: 'hold', armR: 'up' }, face: { eyes: 'lid', mouth: 'shout', brow: -6 }, prop: kit({ lamp: 'L' }) },
  fear: { pose: { armL: 'down', armR: 'up' }, face: { eyes: 'wide', mouth: 'frown', brow: 0, browUp: 8, sweat: true }, prop: kit({ lamp: 'R' }) },
  stare: { pose: { armL: 'down', armR: 'hold' }, face: { eyes: 'wide', mouth: 'flat', brow: 0, browUp: 4 }, prop: kit({ lamp: 'R' }) },
};
// ---------- dân làng ban đêm (cùng người với tập 3, bỏ nón) ----------
export const DAN = VS.map((v) => ({ ...v, hat: undefined }));
export const DANVAR = {
  sleepy: { pose: { armL: 'down', armR: 'chin' }, face: { eyes: 'lid', mouth: 'flat', lidSlant: -8 } },
  no: { pose: { armL: 'down', armR: 'down', tilt: 0.04 }, face: { eyes: 'lid', mouth: 'frown', brow: 0 } },
  peek: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'wide', mouth: 'flat', browUp: 8 } },
  scared: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true } },
  hush: { pose: { armL: 'down', armR: 'chin' }, face: { eyes: 'wide', mouth: 'frown', browUp: 8, sweat: true } },
};
