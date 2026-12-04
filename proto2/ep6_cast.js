// Dàn nhân vật tập 6 "Tuyến tàu lạch cạch": kỹ sư trẻ (đeo kính, tạp dề da, cầm cưa sắt) và ông chủ (áo khoác đỏ mận, ria, cầm cuộn bản vẽ).
const INK = '#17171c';
const hand = (hands, s) => hands.find((x) => x.side === s);
// cưa sắt: khung chữ U + lưỡi răng cưa, chĩa xuống phía ngoài
function saw(g, h, dir, ang = 0.75) { g.save(); g.translate(h.x, h.y); g.scale(dir, 1); g.rotate(-ang); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-70, 0); g.stroke(); g.strokeStyle = '#a8572a'; g.lineWidth = 13; g.stroke();          // cán gỗ
  g.strokeStyle = INK; g.lineWidth = 17; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-70, 74); g.lineTo(-330, 74); g.lineTo(-330, 0); g.stroke(); g.strokeStyle = '#4f86c6'; g.lineWidth = 9; g.stroke();   // khung
  g.fillStyle = '#d9dee6'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -9); g.lineTo(-330, -9); for (let i = 0; i <= 20; i++) { g.lineTo(-330 + i * 13, 5); g.lineTo(-323.5 + i * 13, -3); } g.lineTo(-70, -9); g.closePath(); g.fill(); g.stroke(); g.restore(); }
// cuộn bản vẽ
function roll(g, h, dir) { g.save(); g.translate(h.x, h.y); g.scale(dir, 1); g.rotate(-0.5); g.lineJoin = 'round'; g.fillStyle = '#e9f0f7'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-40, -150, 80, 250, 18); g.fill(); g.stroke();
  g.fillStyle = '#9fc0e6'; g.beginPath(); g.ellipse(0, -150, 40, 15, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#c0392b'; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, -12); g.lineTo(40, -12); g.stroke(); g.restore(); }
// tờ báo cầm hai tay: tít lớn "TUYẾN LẠCH CẠCH"
function news(g, a, b) { const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 70; g.save(); g.translate(cx, cy); g.rotate(-0.04); g.lineJoin = 'round'; g.fillStyle = '#f6f1e2'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-280, -220, 560, 430, 8); g.fill(); g.stroke();
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px Georgia, serif'; g.fillText('TIN HẺM NÚI', 0, -176); g.fillRect(-250, -146, 500, 6); g.font = '900 78px "Segoe UI", sans-serif'; g.fillText('TUYẾN', 0, -86); g.fillStyle = '#c0392b'; g.fillText('LẠCH CẠCH!', 0, -6);
  g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#9aa7b8'; g.beginPath(); g.roundRect(-150, 60, 210, 70, 12); g.fill(); g.stroke(); g.beginPath(); g.roundRect(60, 30, 80, 100, 8); g.fill(); g.stroke(); g.beginPath(); g.rect(-130, 22, 34, 40); g.fill(); g.stroke(); [-110, -40, 30, 100].forEach((x) => { g.fillStyle = INK; g.beginPath(); g.arc(x, 140, 26, 0, 7); g.fill(); });
  g.fillStyle = 'rgba(23,23,28,.55)'; for (let i = 0; i < 3; i++) g.fillRect(170, 50 + i * 34, 90, 12); g.restore(); }
// o: { saw: 'L'|'R', roll: 'L'|'R', ang, news: true }
export const kit = (o) => (g, { hands, dot, bx }) => { const H = (s) => s && hand(hands, s), out = (h) => (h.x >= bx ? 1 : -1), s = H(o.saw), r = H(o.roll);
  if (o.news) { const a = hand(hands, 'L'), b = hand(hands, 'R'); if (a && b) { news(g, a, b); dot(a.x, a.y, 12.5); dot(b.x, b.y, 12.5); } }
  if (s) { saw(g, s, out(s), o.ang ?? 0.75); dot(s.x, s.y, 12.5); } if (r) { roll(g, r, out(r)); dot(r.x, r.y, 12.5); } };
export const KS = { seed: 517, hair: { style: 'messy', color: '#5a3a24' }, outfit: { type: 'apron', color: '#3f8a96', apron: '#9a6a3c', accent: '#2d3a4a' }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'dot', mouth: 'smile', glasses: true }, prop: kit({ saw: 'L' }) };
export const CHUM = { seed: 613, hair: { style: 'side', color: '#3a3836' }, outfit: { type: 'captain', color: '#7a2f3f', accent: '#2a1a20', wide: 1.3 }, pose: { armL: 'down', armR: 'down' }, face: { eyes: 'lid', mouth: 'frown', brow: -6, mustache: '#3a3836' }, prop: kit({ roll: 'L' }) };
export const NEWS = kit({ news: true });
