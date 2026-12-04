import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
HEAD = r'''<!doctype html><meta charset="utf-8"><body style="margin:0;background:#c9b79a"><canvas id="c"></canvas>
<script type="module">
import { drawChar, merge, CW, setStyle } from './chars3.js';
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.44, cel: 0.26, hair2: 1, face9: 1 });
import { THOR, THORB, ECHTS, ECHTSH, LOKI, phep, GAI, GAIP, QUAN, SAO, VOL, ASG, ECHTHOR, ECHPUD, ECHVUA, ECHLOI, ECHLINH, THROG, CHUOT, SAU, DE, giu } from './ep15_cast.js';
const D = (d) => d * Math.PI / 180, cv = document.getElementById('c');
const v = (b, o = {}, turn = 0) => merge(merge(b, o), { turn: D(turn) });
const P = (armL, armR, face = {}, x = {}) => ({ pose: { armL, armR, ...x }, face });
const C = (b, o) => ({ ...b, cow: { ...b.cow, ...o } });
'''
DRAW = r'''
const HEADH = 64, NC = Math.max(...rows.map((r) => r[1].length)); cv.width = NC * CW * S; cv.height = rows.reduce((a, r) => a + (r[2] || CROP) * S + HEADH, 0); const g = cv.getContext('2d');
g.fillStyle = '#c9b79a'; g.fillRect(0, 0, cv.width, cv.height); let y0 = 0;
rows.forEach(([name, r, crop, lx]) => { const H = (crop || CROP); if (lx) setStyle({ lightX: lx }); g.fillStyle = '#17171c'; g.fillRect(0, y0, cv.width, HEADH - 8); g.fillStyle = '#fff'; g.font = '800 34px "Segoe UI"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(name, 28, y0 + (HEADH - 8) / 2);
  r.forEach((sp, i) => { g.save(); g.beginPath(); g.rect(i * CW * S, y0 + HEADH, CW * S, H * S); g.clip(); g.translate(i * CW * S, y0 + HEADH); g.scale(S, S); g.translate(0, -(1660 - H)); drawChar(g, sp); g.restore(); }); y0 += H * S + HEADH; });
window.__ready = true;
</script>
'''
P1 = r'''const S = 0.44, CROP = 1560;
const rows = [
  ['THOR — áo choàng đỏ, mũ cánh, râu vàng', [0, 40, 90, 140, 180].map((d) => v(THOR, {}, d)).concat([v(THORB, {}, 10), v(THOR, { ...P('shrug', 'shrug', { eyes: 'wide', browUp: 10 }) }, -15)])],
  ['ẾCH THẦN SẤM — lúc nhấc được búa', [0, 40, 90, 140, 180].map((d) => v(ECHTS, {}, d)).concat([v(ECHTSH, {}, 8), v(ECHTS, { ...P('point', [[110, 110, 40], [190, 20, 70]], {}, { legs: 'walk', lean: 30 }) }, 35)])],
  ['LOKI — mũ sừng, áo xanh', [0, 40, 90, 140, 180].map((d) => v(LOKI, {}, d)).concat([v(LOKI, { ...P('down', 'reach', { eyes: 'wide', mouth: 'grin' }), prop: phep({ hands: 'R' }) }, 30), v(LOKI, P([[150, -50, 20], [210, -240, 30]], [[150, -50, 20], [210, -240, 30]], { eyes: 'wide', mouth: 'shout', brow: 6, sweat: true }), -10)])],
  ['CÔ GÁI (hình 3: trúng phép)  +  ÔNG QUẢN GIA  +  KẺ THỔI SÁO', [v(GAI), v(GAI, {}, 40), v(GAIP, {}, 15), v(QUAN), v(QUAN, {}, 40), v(SAO), v(SAO, {}, 35)]],
  ['VOLSTAGG (bạn Thor)  +  DÂN ASGARD', [v(VOL), v(VOL, {}, 40), v(VOL, P([[150, -50, 20], [210, -240, 30]], [[150, -50, 20], [210, -240, 30]]), -10), v(ASG[0]), v(ASG[1]), v(ASG[2]), v(ASG[1], {}, 180)]],
];'''
P2 = r'''const S = 0.44, CROP = 1000, F = (b, o) => C(b, o);
const rows = [
  ['THOR HOÁ ẾCH — lông mày vàng, khăn lá phong đỏ', [F(ECHTHOR, { view: 'front' }), F(ECHTHOR, {}), F(ECHTHOR, { hop: 1 }), F(ECHTHOR, { view: 'back' }), F(ECHTHOR, { view: 'front', eyes: 'wide', mouth: 'open', arms: ['up', 'up'] }), F(ECHTHOR, { view: 'front', eyes: 'angry', mouth: 'grit', arms: ['down', [250, -300]] })], 1060],
  ['PUDDLEGULP (đai sậy)  +  VUA ẾCH (mũ hoa súng)  +  ẾCH LÍNH', [F(ECHPUD, { view: 'front', mouth: 'smile' }), F(ECHPUD, {}), F(ECHVUA, { view: 'front', mouth: 'frown' }), F(ECHVUA, { eyes: 'closed', mouth: 'frown' }), F(ECHLINH[0], {}), F(ECHLINH[1], { eyes: 'angry' })]],
  ['ẾCH MẮT LỒI  +  CẢNH CUỐI: PUDDLEGULP HOÁ THROG', [F(ECHLOI, { view: 'front', mouth: 'line' }), F(ECHLOI, {}), F(ECHPUD, { view: 'front', eyes: 'wide', mouth: 'open' }), F(THROG, {}), F(ECHPUD, { helm: { s: 1 }, eyes: 'angry', arm: [330, -330], hammer: { s: 0.7, glow: 1, rot: 0.5 } }), F(ECHTHOR, { view: 'front', eyes: 'happy', mouth: 'smile' })], 1160],
  ['CHUỘT CỐNG (hình 4, 5: vác bao thuốc độc)', [F(CHUOT[0], {}), F(CHUOT[1], { view: 'front' }), F(CHUOT[2], { view: 'up', spear: 1 }), F(CHUOT[0], { view: 'up', bag: 1 }), F(CHUOT[1], { bag: 1, step: 1.2 }), F(CHUOT[2], { eyes: 'wide', dir: -1 })], 1060],
  ['CÁ SẤU', [F(SAU[0], {}), F(SAU[0], { jaw: 1, step: 1 }), F(SAU[0], { view: 'front' }), F(SAU[0], { view: 'front', jaw: 1 }), F(SAU[1], { dir: -1, jaw: 0.5 }), F(SAU[1], { eyes: 'glow', view: 'front' })], 760],
  ['HAI CON DÊ KÉO XE (hình 4: đá hậu, hình 5: nói chuyện)', [F(DE[0], {}), F(DE[0], { view: 'front' }), F(DE[1], { dir: -1 }), F(DE[1], { kick: 1 }), F(DE[1], { view: 'front', talk: 0.8 }), F(DE[0], { eyes: 'wide', talk: 1 })], 1160],
];'''
P3 = r'''const S = 0.36, CROP = 1560; const A = [v(THOR), v(ECHTS), v(LOKI), v(GAI), v(VOL), C(ECHTHOR, { view: 'front' }), C(CHUOT[0], {}), C(DE[0], {})];
const rows = [['NẮNG TỪ TRÁI', A, 1560, -1], ['NẮNG TỪ PHẢI', A, 1560, 1]];'''
for n, p in (('ep15_cast', P1), ('ep15_thu', P2), ('ep15_nang', P3)):
    io.open(__P2__ + f'{n}.html', 'w', encoding='utf-8', newline='\n').write(HEAD + p + DRAW)
