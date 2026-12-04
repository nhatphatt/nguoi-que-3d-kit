import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
"""Ghép ep14_set.js = đầu (mood) + lõi máy quay (ep7_set.js) + phần chung (ep12_setbody.js) + đồ dùng chung ep13_setbody.js + ep14_setbody.js; sinh build_ep14.py.
Chạy: python proto2/asm_ep14_set.py"""
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
s12 = rd('ep12_setbody.js'); common = s12[:s12.index('// =====================================================================\n// TẬP 12')]
s13 = rd('ep13_setbody.js'); g0 = s13.index("const P = (name, rep, o = {})"); g1 = s13.index('// ============================== PHỐ LAKE STREET')
gen = s13[g0:g1]
i = gen.index('globalThis.SUNC'); j = gen.index('\n', i); gen = gen[:i] + gen[j + 1:]
def repg(x, y):
    global gen
    assert x in gen, x[:50]
    gen = gen.replace(x, y, 1)
repg("'detail-bricks-type-a', 'planks']]", "'detail-bricks-type-a', 'planks', 'detail-bench', 'tree-park-large', 'truck-green-cargo', 'truck-green']]")
repg("'plant_bush', 'plant_bushLarge'", "'tree_detailed', 'tree_fat', 'tree_pineTallA', 'tree_pineRoundB', 'tree_pineDefaultA', 'crops_cornStageC', 'crops_cornStageD', 'plant_bush', 'plant_bushLarge'")
repg("['chair', 'bookcaseOpen', 'desk']]", "['chair', 'bookcaseOpen', 'desk', 'chairDesk', 'bench', 'pottedPlant']], ['space-kit', ['satelliteDish', 'barrels', 'machine_generator', 'machine_generatorLarge', 'machine_barrel', 'machine_wireless']], ['car-kit', ['tractor', 'tractor-shovel', 'sedan', 'suv', 'taxi']], ['survival-kit', ['box-large']], ['city-kit-suburban', ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-g', 'building-type-k', 'building-type-n', 'building-type-o', 'building-type-s', 'building-type-u', 'tree-large']]")
repg("['low-detail-building-a'", "['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-a', 'building-c', 'building-e', 'low-detail-building-a'")
hdr = '''// ====== tập 14 "Ba con bò ngoài hành tinh" ======  (FILE SINH bởi asm_ep14_set.py: sửa ep14_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// ban ngày rực: nắng xiên phải, vùng tối xanh tím
MOOD.nt = { ...MOOD.day, sky: 'day', skyK: [1.02, 1.04, 1.06], sun: ['#fff0d0', 3.5, [13, 6]], hemi: 0.55, hemiC: '#a8bcff', hemiG: '#8a9a5a', fog: 0.0022, env: 0.55, tint: '#fffaee', lamp: 0, rain: 0, glare: 0.3 }; SUN_EL.nt = 0.75;
MOOD.ch = { ...MOOD.nt, skyK: [1.12, 0.98, 0.86], sun: ['#ffd9a0', 3.5, [-13, 6]], tint: '#fff0d6', hemiC: '#b8a8f0' }; SUN_EL.ch = 0.5;
MOOD.tt = { ...MOOD.nt, hemiG: '#9a8a70', sun: ['#fff0d6', 3.4, [12, 7]] }; SUN_EL.tt = 0.75;
MOOD.lab = { ...MOOD.nt, sun: ['#fff6ee', 2.0, [8, 12]], hemi: 1.0, hemiC: '#d8e4ff', hemiG: '#8a96b8', fog: 0, env: 0.5, glare: 0, tint: '#f6faff' }; SUN_EL.lab = 0.8;
MOOD.gk = { ...MOOD.nt, sun: ['#fff2da', 3.5, [12, 8]], fog: 0.0026, hemiG: '#5a8aa8' }; SUN_EL.gk = 0.7;
MOOD.qt = { ...MOOD.nt, hemiG: '#a8947a', sun: ['#ffecc8', 3.4, [11, 9]] }; SUN_EL.qt = 0.75;
MOOD.jw = { ...MOOD.lab, sun: ['#ffe2c0', 1.8, [7, 12]], hemi: 0.85, hemiC: '#ffd8e4', hemiG: '#7a4a5a', tint: '#fff0ea' }; SUN_EL.jw = 0.8;
MOOD.tu = { ...MOOD.lab, sun: ['#f4f0ff', 1.9, [9, 12]], hemi: 0.85, hemiC: '#c8d2f0', hemiG: '#7a7a90', tint: '#f2f2ff' }; SUN_EL.tu = 0.8;
MOOD.kg = { ...MOOD.cut, sky: null, sun: ['#fff4e0', 3.4, [12, 8]], hemi: 0.55, hemiC: '#8a7aff', hemiG: '#3a2a6a', env: 0.4, fog: 0 }; SUN_EL.kg = 0.6;
MOOD.tm = { ...MOOD.lab, sun: ['#f0dcff', 1.9, [8, 12]], hemi: 0.85, hemiC: '#c8b0ff', hemiG: '#4a3a7a', tint: '#f6eeff' }; SUN_EL.tm = 0.8;
MOOD.cc = { ...MOOD.nt, skyK: [1.06, 1.0, 0.92], sun: ['#ffe8c0', 3.5, [12, 7]], hemiG: '#b89a6a', tint: '#fff6e4' }; SUN_EL.cc = 0.7;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 12 : v > 0.05 ? 7 : 5; }" + core[i1:]
io.open(D + 'ep14_set.js', 'w', encoding='utf-8', newline='\n').write(hdr + core + common + gen + rd('ep14_setbody.js'))
t = rd('build_ep13.py').replace('ep13', 'ep14')
def rep(x, y):
    global t
    assert x in t, x[:60]
    t = t.replace(x, y)
i0 = t.index("import { CHES"); i1 = t.index("from './ep14_cast.js';", i0)
t = t[:i0] + "import { REED, SUE, JON, JONF, BEN, SKR, CHI, LINH, TUONG, DAN, QUAI, BO, BOT, CONG, CHUOT, TUONGQ, kit14, medal, BORED, CHEER } " + t[i1:].replace("from './ep14_cast.js';", "from './ep14_cast.js'; import { ghost, morph, xray, gadget } from './ep14_power.js';", 1)
rep('[\\"pho\\", \\"jk\\", \\"tre\\", \\"cat\\", \\"bi\\", \\"song\\", \\"xa\\", \\"mis\\", \\"toa\\"]', '[\\"nt\\", \\"tt\\", \\"lab\\", \\"gk\\", \\"qt\\", \\"tu\\", \\"kg\\", \\"tm\\", \\"cc\\"]')
rep('renderCore(Math.max(0, t - SHUT * (1 - (i + 1) / N)))', 'renderCore(Math.max(SHOTT0(t), t - SHUT * (1 - (i + 1) / N)))')
rep('window.renderAt = (t) => { const N', 'const SHOTT0 = (t) => { let a = 0; for (const s of SHOTS) if (t >= s.t - 1e-6) a = s.t; return a; };\nwindow.renderAt = (t) => { const N')
io.open(D + 'build_ep14.py', 'w', encoding='utf-8', newline='\n').write(t)
print('ok set + build')
