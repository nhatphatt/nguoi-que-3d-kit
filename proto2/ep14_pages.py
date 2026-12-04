"""Sinh 3 trang duyệt nhân vật tập 14 (dàn nhân vật / soi tóc / soi nắng) từ khung ep13_cast.html.
Chạy: python proto2/ep14_pages.py"""
import io
from pathlib import Path
D = Path(__file__).parent
b = io.open(D / 'ep13_cast.html', encoding='utf-8').read()
i0 = b.index("import { CHES"); i1 = b.index('\n', i0)
b = b[:i0] + "import { REED, SUE, JON, JONF, BEN, SKR, CHI, LINH, TUONG, DAN, QUAI, BO, BOT, kit14, medal, CHEER } from './ep14_cast.js';" + b[i1:]
b = b.replace('ep13', 'ep14').replace('tập 13', 'tập 14')
i, j = b.index('const rows = ['), b.index('const HEADH')
cast = """const COWV = (b, o) => ({ ...b, cow: { ...b.cow, ...o } });
const rows = [
  ['REED RICHARDS — tóc bạc hai bên  (hình 6: giơ mặt nạ giả Skrull, hình 7: thôi miên)', [0, 40, 90, 140, 180].map((d) => v(REED, {}, d)).concat([v(REED, { ...P('down', [[130, 60, 40], [270, -20, 60]], { eyes: 'bored', mouth: 'smirk' }), prop: kit14({ mask: 'R' }) }, 5), v(REED, { ...P('down', 'point', { eyes: 'bored', mouth: 'dash' }), prop: kit14({ watch: 'R' }) }, -10)])],
  ['SUE  +  JOHNNY (hình 6, 7: lúc bốc lửa)', [v(SUE), v(SUE, {}, 40), v(SUE, {}, 180), v(JON), v(JON, {}, 40), v(JONF, P(CHEER, 'down')), v(JONF, P('down', 'point', { eyes: 'wide', mouth: 'grin' }), 40)]],
  ['BEN — người đá', [0, 40, 90, 140, 180].map((d) => v(BEN, {}, d)).concat([v(BEN, P('hip', 'point', { eyes: 'wide', mouth: 'shout' }), -10), v(BEN, P(CHEER, CHEER, { eyes: 'happy', mouth: 'grin' }), 10)])],
  ['BA TÊN SKRULL  +  CHỈ HUY SKRULL', [v(SKR[0]), v(SKR[0], {}, 40), v(SKR[0], {}, 180), v(SKR[1], P('shrug', 'shrug', { eyes: 'wide', mouth: 'o', sweat: true }), 10), v(SKR[2]), v(CHI), v(CHI, { ...P('chin', 'down', { ...SHOCK, mouth: 'shout' }) }, -20)]],
  ['SKRULL GIẢ DẠNG  +  REED ĐEO HUÂN CHƯƠNG  +  ẢNH QUÁI VẬT', [v(SUE, { ...P('down', 'hold', { eyes: 'bored', mouth: 'smirk', brow: -8 }), prop: kit14({ gem: 'R' }) }, 20), v(JONF, P('point', 'down', { eyes: 'wide', mouth: 'grin', brow: -8, brows: true }), -20), v(SUE, { hat: SKR[0].hat, noEar: true, skin: '#9ccc72', face: SKR[0].face }, 0), v(REED, { ...P('down', [[130, 40, 40], [250, -40, 60]], { mouth: 'smirk' }), prop: kit14({ monster: 'R' }) }, 8), v(REED, { outfit: { draw: both(REED.outfit.draw, medal) }, face: { eyes: 'happy', mouth: 'smile' } }, 0), v(LINH), v(TUONG)]],
  ['DÂN THỊ TRẤN — trước khi uống sữa', [v(DAN[0]), v(DAN[0], {}, 40), v(DAN[1]), v(DAN[1], {}, 40), v(DAN[2]), v(DAN[3]), v(DAN[3], {}, 40)]],
  ['DÂN THỊ TRẤN — sau khi uống sữa', [v(QUAI[0]), v(QUAI[0], {}, 30), v(QUAI[1]), v(QUAI[2]), v(QUAI[2], {}, 30), v(QUAI[3]), v(QUAI[3], {}, -30)]],
  ['BA CON BÒ SKRULL (tai nhọn xanh, cằm gợn)  +  BÒ THƯỜNG', [COWV(BO[0], {}), COWV(BO[0], { graze: 1, eyes: 'closed' }), COWV(BO[0], { view: 'front', eyes: 'spiral' }), COWV(BO[1], { dir: -1, step: 1.2 }), COWV(BO[2], { view: 'front', eyes: 'wide' }), COWV(BOT[0], { step: 0.6 }), COWV(BOT[1], { view: 'front', chew: 1 })]],
];
"""
A = '[0, 30, 60, 90, 120, 150, 180]'
toc = "const rows = [\n" + ''.join(f"  ['{n} — 0° → 180°', {A}.map((d) => v({c}, {{ prop: null }}, d))],\n" for n, c in [('REED', 'REED'), ('SUE', 'SUE'), ('JOHNNY', 'JON'), ('BEN', 'BEN'), ('SKRULL', 'SKR[0]'), ('CHỈ HUY', 'CHI')]) + "];\n"
al = '[REED, SUE, JON, BEN, SKR[0], DAN[0], BO[0]]'
nang = f"const rows = [['NẮNG TỪ TRÁI', {al}.map((b) => v(b))], ['NẮNG TỪ PHẢI', {al}.map((b) => v(b))]];\n"
w = lambda n, t: io.open(D / n, 'w', encoding='utf-8', newline='\n').write(t)
w('ep14_cast.html', b[:i] + cast + b[j:])
w('ep14_toc.html', b[:i] + toc + b[j:])
w('ep14_nang.html', b[:i] + nang + b[j:].replace("rows.forEach(([name, r], j) => {", "rows.forEach(([name, r], j) => { setStyle({ lightX: j ? 1 : -1 });"))
