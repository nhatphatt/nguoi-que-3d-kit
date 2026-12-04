import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, s): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(s)

# ---- ep8_set.js = đầu + các hàm máy quay/ống kính lấy từ ep7_set.js + thân bối cảnh
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
hdr = '''// ====== tập 11 "Cái mũi cứu London" (1858) ======  (FILE SINH bởi asm_ep11_set.py: sửa ep11_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// hè 1858 nóng: nắng vàng gắt xiên từ sau-bên (bóng đổ về phía máy), vùng tối tím xanh; trong nhà: nắng xuyên cửa sổ + đèn chùm
MOOD.song = { ...MOOD.day, sky: 'day', skyK: [1.05, 1.0, 0.9], sun: ['#ffe2b0', 3.6, [12, -10]], hemi: 0.45, hemiC: '#a8b4ff', hemiG: '#7a6a5a', fog: 0.004, env: 0.55, tint: '#fff4e0', lamp: 0, rain: 0, glare: 0.6 }; SUN_EL.song = 0.7;
MOOD.hop = { ...MOOD.song, sky: null, sun: ['#ffe8c0', 2.2, [-7, 10]], hemi: 0.95, hemiC: '#e0ccff', hemiG: '#8a6a4a', fog: 0, env: 0.6, tint: '#fff2e0', glare: 0 }; SUN_EL.hop = 0.9;
MOOD.pho = { ...MOOD.song, sun: ['#ffe6b8', 3.3, [10, -9]], hemi: 0.5, fog: 0.006 }; SUN_EL.pho = 0.75;
MOOD.cong = { ...MOOD.song, sun: ['#fff0d0', 3.0, [-11, -9]], hemi: 0.5, fog: 0.005 }; SUN_EL.cong = 0.8;
MOOD.sach = { ...MOOD.pho, sun: ['#fff8ea', 3.0, [10, -9]], hemi: 0.55, tint: '#ffffff', fog: 0.002 }; SUN_EL.sach = 0.8;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
wr('ep11_set.js', hdr + core + rd('ep11_setbody.js'))

print('ok set')
