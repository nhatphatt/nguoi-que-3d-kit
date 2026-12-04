// Dàn nhân vật tập 3 "Ngôi làng thắng trận với chim sẻ" — dùng chung cho bảng duyệt (ep3_cast.html) và phim (ep3.js).
const INK = '#17171c';
const hand = (hands, s) => hands.find((x) => x.side === s);
// ---------- đạo cụ cầm tay ----------
export const abacus = (g, { hands, ink, dot }) => { const a = hand(hands, 'L'), b = hand(hands, 'R'); if (!a || !b) return; const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 20, w = 250, h = 150;
  g.save(); g.translate(cx, cy); g.rotate(-0.08); g.fillStyle = '#e9d8b0'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); g.fill(); g.stroke();
  g.strokeStyle = '#7a4a21'; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(-w / 2 + 12, -h / 2 + 52); g.lineTo(w / 2 - 12, -h / 2 + 52); g.stroke();
  for (let i = 0; i < 6; i++) { const x = -w / 2 + 38 + i * 35; g.strokeStyle = '#3b2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -h / 2 + 16); g.lineTo(x, h / 2 - 16); g.stroke();
    [-h / 2 + 32 + (i % 2) * 8, h / 2 - 30, h / 2 - 50 - (i % 3) * 9, h / 2 - 78 - (i % 3) * 9].forEach((y, j) => { g.fillStyle = j ? '#b3202c' : '#2a2622'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 14, 9, 0, 0, 7); g.fill(); g.stroke(); }); }
  g.restore(); dot(a.x, a.y, 12.5); dot(b.x, b.y, 12.5); };
const stick = (g, ink, h, len = 150, col = '#8a5a34', ang = -0.5) => ink([[h.x - Math.sin(ang) * 26, h.y + Math.cos(ang) * 26], [h.x + Math.sin(ang) * len, h.y - Math.cos(ang) * len]], 13, 11, col, 0.5);
export const potProp = (g, { hands, ink, dot }) => { const a = hand(hands, 'L'), b = hand(hands, 'R'); if (!a || !b) return;
  g.save(); g.translate(a.x - 16, a.y + 6); g.fillStyle = '#4a4e58'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-86, -40); g.lineTo(86, -40); g.quadraticCurveTo(92, 66, 0, 70); g.quadraticCurveTo(-92, 66, -86, -40); g.fill(); g.stroke();
  g.fillStyle = '#6b707c'; g.beginPath(); g.ellipse(0, -40, 92, 20, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-48, 4, 12, 34, 0.2, 0, 7); g.fill();
  [-1, 1].forEach((s) => { g.beginPath(); g.arc(s * 96, -22, 16, 0, 7); g.lineWidth = 8; g.stroke(); }); g.restore();
  stick(g, ink, b, 170, '#a9733f', -0.9); dot(a.x, a.y, 12.5); dot(b.x, b.y, 12.5); };
export const panProp = (g, { hands, ink, dot }) => { const a = hand(hands, 'L'), b = hand(hands, 'R'); if (!a || !b) return;
  ink([[a.x, a.y + 10], [a.x - 10, a.y - 70]], 16, 14, '#3b2a1a', 0.4);
  g.save(); g.translate(a.x - 14, a.y - 150); g.fillStyle = '#2f3138'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 98, 88, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#55585f'; g.beginPath(); g.ellipse(0, 0, 70, 62, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-28, -24, 14, 26, 0.6, 0, 7); g.fill(); g.restore();
  stick(g, ink, b, 150, '#a9733f', -1.1); dot(a.x, a.y, 12.5); dot(b.x, b.y, 12.5); };
export const drumProp = (g, { hands, ink, dot, bx, bTop }) => { const a = hand(hands, 'L'), b = hand(hands, 'R'); if (!a || !b) return; const cx = bx, cy = bTop + 250;
  ink([[cx - 80, bTop + 20], [cx - 96, cy - 40]], 8, 8, '#b3202c', 0.5); ink([[cx + 80, bTop + 20], [cx + 96, cy - 40]], 8, 8, '#b3202c', 0.5);
  g.save(); g.translate(cx, cy); g.fillStyle = '#b3202c'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-104, -40); g.quadraticCurveTo(-124, 30, -104, 96); g.lineTo(104, 96); g.quadraticCurveTo(124, 30, 104, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f0e2c0'; g.beginPath(); g.ellipse(0, -40, 104, 26, 0, 0, 7); g.fill(); g.stroke(); for (let i = -3; i <= 3; i++) { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(i * 31, -8 + Math.abs(i) * 1.5, 7, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }
  g.restore(); stick(g, ink, a, 120, '#a9733f', 0.9); stick(g, ink, b, 120, '#a9733f', -0.9); dot(a.x, a.y, 12.5); dot(b.x, b.y, 12.5); };
export const cageProp = (g, { hands, ink, dot }) => { const b = hand(hands, 'R'); if (!b) return; const x = b.x + 6, y = b.y + 26;
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(240,226,192,.35)'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-84, 150); g.lineTo(-84, 50); g.quadraticCurveTo(-84, 0, 0, -6); g.quadraticCurveTo(84, 0, 84, 50); g.lineTo(84, 150); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a5a34'; g.lineWidth = 6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 30, 150); g.lineTo(i * 30, 4 + Math.abs(i) * 14); g.stroke(); } g.fillStyle = '#8a5a34'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-92, 144, 184, 20, 6); g.fill(); g.stroke(); g.restore(); dot(b.x, b.y, 12.5); };

// ---------- nhân vật ----------
export const TRUONG = { seed: 131, hat: 'khanxep', hair: { style: 'buzz', color: '#77706a' }, outfit: { type: 'aothe', color: '#2b3766', wide: 1.5, trim: '#d6ad52' }, pose: { armL: 'back', armR: 'back' }, face: { eyes: 'lid', mouth: 'smirk', brow: -6, mustache: '#3a3836', stubble: true } };
export const TRUONGVAR = {
  calc: { pose: { armL: 'hold', armR: 'hold' }, face: { eyes: 'lid', mouth: 'flat', brow: -8 }, prop: abacus },
  order: { pose: { armL: 'hip', armR: 'point' }, face: { eyes: 'lid', mouth: 'shout', brow: -10 } },
  proud: { pose: { armL: 'hip', armR: 'hip', tilt: -0.05 }, face: { eyes: 'happy', mouth: 'grin', brow: 0 } },
  laugh: { pose: { armL: 'hip', armR: 'up', tilt: -0.06 }, face: { eyes: 'happy', mouth: 'laugh', brow: 0 } },
  shock: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', brow: 0, browUp: 10, sweat: true } },
  sad: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'frown', brow: 0, lidSlant: -10 } },
  free: { pose: { armL: 'down', armR: 'up' }, face: { eyes: 'happy', mouth: 'smile', brow: 0 } },
};
export const BE = { seed: 17, hair: { style: 'tuft', color: '#1e1e24' }, outfit: { type: 'baba', color: '#b5651d', sash: '#3b2f2a', accent: '#4a3a2c' }, face: { eyes: 'dot', mouth: 'smile', blush: true } };
export const BEVAR = {
  bang: { pose: { armL: 'hold', armR: 'up' }, face: { eyes: 'happy', mouth: 'laugh', blush: true }, prop: panProp },
  look: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'wide', mouth: 'flat', browUp: 6, blush: true } },
  scared: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true } },
  listen: { pose: { armL: 'down', armR: 'chin' }, face: { eyes: 'wide', mouth: 'o', browUp: 6, blush: true } },
  happy: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'happy', mouth: 'smile', blush: true } },
  cheer: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'happy', mouth: 'laugh', blush: true } },
};
export const VS = [
  { seed: 61, hat: 'nonla', hair: { style: 'buzz', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#3d5a80', sash: '#f2c230' }, face: { eyes: 'dot', mouth: 'smile', mustache: true } },
  { seed: 73, hair: { style: 'bun', color: '#2a2a2a' }, outfit: { type: 'baba', color: '#8c4a6b', sash: '#f5f0e1' }, face: { eyes: 'dot', mouth: 'smile', blush: true } },
  { seed: 79, hair: { style: 'messy', color: '#3a2a22' }, outfit: { type: 'baba', color: '#55704a', sash: '#3b2f2a' }, face: { eyes: 'dot', mouth: 'smile', stubble: true } },
  { seed: 67, hat: 'nonla', hair: { style: 'bob', color: '#8d8f99' }, outfit: { type: 'baba', color: '#7a4630', sash: '#e8d9b0' }, face: { eyes: 'dot', mouth: 'smile', blush: true } },
];
export const VPROP = [potProp, panProp, drumProp, potProp];
export const VVAR = (i) => ({
  bang: { pose: { armL: 'hold', armR: 'up' }, face: { eyes: 'happy', mouth: 'shout' }, prop: VPROP[i] },
  cheer: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'happy', mouth: 'laugh' } },
  laugh: { pose: { armL: 'hip', armR: 'hip', tilt: -0.05 }, face: { eyes: 'happy', mouth: 'laugh' } },
  shock: { pose: { armL: 'up', armR: 'up' }, face: { eyes: 'wide', mouth: 'o', browUp: 10, sweat: true } },
  sad: { pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'frown', lidSlant: -10 } },
  free: { pose: { armL: 'down', armR: 'up' }, face: { eyes: 'happy', mouth: 'smile' }, prop: cageProp },
});
