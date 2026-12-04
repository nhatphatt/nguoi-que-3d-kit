import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
"""Ghép ep13_set.js = đầu (mood) + lõi máy quay (ep7_set.js) + phần chung (ep12_setbody.js dòng 1–38) + ep13_setbody.js.
Chạy: python proto2/asm_ep13_set.py"""
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
s12 = rd('ep12_setbody.js'); common = s12[:s12.index('// =====================================================================\n// TẬP 12')]
hdr = '''// ====== tập 13 "Thành phố tự nhấc mình lên" ======  (FILE SINH bởi asm_ep13_set.py: sửa ep13_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// ban ngày: nắng xiên từ bên phải, hơi từ trước để mặt tiền nhà sáng và gờ nổi khối; vùng tối tím xanh
MOOD.pho = { ...MOOD.day, sky: 'day', skyK: [1.04, 1.02, 1.0], sun: ['#fff0d6', 3.5, [14, 5]], hemi: 0.5, hemiC: '#a8b4ff', hemiG: '#9a7a5a', fog: 0.003, env: 0.55, tint: '#fff8ea', lamp: 0, rain: 0, glare: 0.3 }; SUN_EL.pho = 0.72;
MOOD.bun = { ...MOOD.pho, skyK: [1.02, 0.97, 0.88], sun: ['#ffe4b8', 3.2, [14, 5]], tint: '#fff0d8', fog: 0.005 }; SUN_EL.bun = 0.66;
MOOD.jk = { ...MOOD.pho, sun: ['#ffe8c0', 3.4, [10, 12]], hemi: 0.6, hemiC: '#b0a8e8', hemiG: '#8a6444', fog: 0.006, env: 0.4, glare: 0 }; SUN_EL.jk = 0.42;
MOOD.cat = { ...MOOD.pho, sun: ['#fff4e0', 2.8, [7, 12]], hemi: 0.8, hemiG: '#8a6a4a', fog: 0, glare: 0 }; SUN_EL.cat = 0.8;
MOOD.bi = { ...MOOD.pho, sun: ['#ffecc8', 3.4, [12, 7]], hemi: 0.55, glare: 0 }; SUN_EL.bi = 0.75;
MOOD.song = { ...MOOD.pho, sun: ['#fff2d8', 3.3, [12, 8]], hemi: 0.6, fog: 0.0016, glare: 0 }; SUN_EL.song = 0.7;
MOOD.xa = { ...MOOD.pho, sun: ['#fff0d0', 3.4, [12, 6]], fog: 0.0035 }; SUN_EL.xa = 0.66;
MOOD.mis = { ...MOOD.pho, skyK: [1.08, 1.0, 0.9], sun: ['#ffe6bc', 3.4, [12, 6]], tint: '#fff0d8', fog: 0.0035 }; SUN_EL.mis = 0.6;
MOOD.toa = { ...MOOD.pho, sun: ['#ffeccc', 2.2, [9, 12]], hemi: 0.95, hemiC: '#d8ccff', hemiG: '#b08a60', fog: 0, env: 0.5, glare: 0 }; SUN_EL.toa = 0.75;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
io.open(D + 'ep13_set.js', 'w', encoding='utf-8', newline='\n').write(hdr + core + common + rd('ep13_setbody.js'))
# build_ep13.py sinh từ build_ep12.py (chỉ đổi tên file, dàn nhân vật, danh sách bối cảnh, chữ phụ đề)
t = rd('build_ep12.py').replace('ep12', 'ep13')
def rep(x, y):
    global t
    assert x in t, x[:60]
    t = t.replace(x, y)
rep("import { KS, THO, KTS, CN34, CHUQ, DK, DK2, kit12, BORED, CHEER } from './ep11_cast.js';", "import { CHES, CHU, CO, TK, KHT, BUN, MIS, TP, PHO, kit13, BORED, CHEER } from './ep13_cast.js';")
rep('const SETS = { pz: new THREE.Group(), cat: new THREE.Group() };', 'const SETS = {}; [\\"pho\\", \\"jk\\", \\"tre\\", \\"cat\\", \\"bi\\", \\"song\\", \\"xa\\", \\"mis\\", \\"toa\\"].forEach((k) => { SETS[k] = new THREE.Group(); });')
rep("out = litcards(out)", "out = litcards(out, emis=0.5); out = rep(out, 'c.m.material.color.copy(tint); c.m.material.emissive.copy(tint);', 'c.m.material.color.copy(tint).multiplyScalar(M.cardK ?? 0.5); c.m.material.emissive.copy(tint);')")
rep("io.open(D / 'ep13.js', 'w'", "out = rep(out, 'let WORDS = TL.words;', 'let WORDS = (' + io.open(D / 'ep13_words.js', encoding='utf-8').read().strip() + ')(TL.words);')\nio.open(D / 'ep13.js', 'w'")
io.open(D + 'build_ep13.py', 'w', encoding='utf-8', newline='\n').write(t)
print('ok set + build')
