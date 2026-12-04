"""Sinh 3 trang duyệt nhân vật tập 13 (dàn nhân vật / soi tóc / soi nắng) từ khung ep12_cast.html.
Chạy: python proto2/ep13_pages.py"""
import io
from pathlib import Path
D = Path(__file__).parent
b = io.open(D / 'ep12_cast.html', encoding='utf-8').read()
b = b.replace("import { KS, THO, KTS, CN34, CHUQ, DK, DK2, kit12, BORED, CHEER } from './ep11_cast.js';", "import { CHES, CHU, CO, TK, KHT, BUN, MIS, TP, PHO, kit13, BORED, CHEER } from './ep13_cast.js';").replace('ep12', 'ep13').replace('tập 12', 'tập 13')
i, j = b.index('const rows = ['), b.index('const HEADH')
cast = """const rows = [
  ['KỸ SƯ CHESBROUGH — mũ nỉ, râu cằm, cuộn bản vẽ', [0, 40, 90, 140, 180].map((d) => v(CHES, {}, d)).concat([v(CHES, P('point', 'hold', { eyes: 'wide', browUp: 6 }), -15), v(CHES, { ...P(CHEER, CHEER, { eyes: 'happy', mouth: 'smile' }), prop: null }, 10)])],
  ['CHỦ TIỆM  +  QUÝ CÔ MUA HÀNG', [v(CHU), v(CHU, {}, 40), v(CHU, { ...P('down', 'hold', SHOCK), prop: kit13({ glass: 'R' }) }, 10), v(CHU, {}, 180), v(CO), v(CO, {}, 40), v(CO, P('chin', 'hold', SHOCK), -10)]],
  ['HAI THỢ QUAY KÍCH  (hình 6: ôm ống cống)', [v(TK[0]), v(TK[0], {}, 40), v(TK[0], P('hold', 'hold', { sweat: true, mouth: 'frown' }), -20), v(TK[1]), v(TK[1], {}, 40), v(TK[1], { ...P('hold', 'hold', { eyes: 'wide', mouth: 'o' }), prop: kit13({ pipe: 'L' }) }, 0), v(TK[1], {}, 180)]],
  ['KHÁCH TRỌ TREMONT  +  NGƯỜI CƯỠI NGỰA LÚN BÙN', [v(KHT), v(KHT, {}, 40), v(KHT, P('chin', 'down', { eyes: 'wide', browUp: 8 }), -10), v(KHT, {}, 180), v(BUN), v(BUN, {}, 40), v(BUN, P('point', 'down', { eyes: 'happy' }), -10)]],
  ['NGƯỜI MISSOURI ĐI KIỆN  +  THẨM PHÁN', [v(MIS), v(MIS, {}, 40), v(MIS, P('point', 'hold', { eyes: 'wide', brow: -10, mouth: 'laugh' }), -10), v(TP), v(TP, {}, 40), v(TP, P('point', 'hold', { eyes: 'wide', browUp: 6 }), 10), v(TP, {}, 180)]],
  ['NGƯỜI PHỐ', [v(PHO[0]), v(PHO[0], {}, 40), v(PHO[1]), v(PHO[1], {}, 40), v(PHO[2]), v(PHO[2], {}, 40), v(PHO[2], P(CHEER, CHEER, { eyes: 'happy', brows: false, mouth: 'laugh' }), 0)]],
];
"""
A = '[0, 30, 60, 90, 120, 150, 180]'
toc = "const NH = (b) => ({ ...b, hat: null, prop: null, pose: { armL: 'down', armR: 'down' } });\nconst rows = [\n" + ''.join(f"  ['{n} — 0° → 180°', {A}.map((d) => v(NH({c}), {{}}, d))],\n" for n, c in [('KỸ SƯ (bỏ mũ)', 'CHES'), ('CHỦ TIỆM', 'CHU'), ('QUÝ CÔ (bỏ mũ)', 'CO'), ('THẨM PHÁN', 'TP')]) + "];\n"
al = '[CHES, CO, TK[0], KHT, BUN, MIS, TP]'
nang = f"const rows = [['NẮNG TỪ TRÁI', {al}.map((b) => v(b))], ['NẮNG TỪ PHẢI', {al}.map((b) => v(b))]];\n"
w = lambda n, t: io.open(D / n, 'w', encoding='utf-8', newline='\n').write(t)
w('ep13_cast.html', b[:i] + cast + b[j:])
w('ep13_toc.html', b[:i] + toc + b[j:])
w('ep13_nang.html', b[:i] + nang + b[j:].replace("rows.forEach(([name, r], j) => {", "rows.forEach(([name, r], j) => { setStyle({ lightX: j ? 1 : -1 });"))
