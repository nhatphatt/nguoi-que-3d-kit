import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, s): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(s)

# ---- ep8_set.js = đầu + các hàm máy quay/ống kính lấy từ ep7_set.js + thân bối cảnh
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
hdr = '''// ====== tập 12 "Cưa chân cao của tháp Pisa" ======  (FILE SINH bởi asm_ep12_set.py: sửa ep12_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 });
// Pisa ban ngày: nắng xiên từ sau-bên phải (bóng tháp đổ về phía máy), vùng tối tím xanh
MOOD.pz = { ...MOOD.day, sky: 'day', skyK: [1.04, 1.02, 1.0], sun: ['#fff0d6', 3.5, [14, -12]], hemi: 0.48, hemiC: '#a8b4ff', hemiG: '#7a8a5a', fog: 0.0022, env: 0.55, tint: '#fff8ea', lamp: 0, rain: 0, glare: 0.5 }; SUN_EL.pz = 0.72;
MOOD.xua = { ...MOOD.pz, skyK: [1.08, 1.0, 0.88], sun: ['#ffe0b0', 3.3, [14, -12]], tint: '#ffe8c8', fog: 0.003 }; SUN_EL.xua = 0.62;
MOOD.cat = { ...MOOD.pz, sun: ['#fff4e0', 2.6, [-6, 12]], hemi: 0.9, hemiG: '#8a6a4a', fog: 0, glare: 0 }; SUN_EL.cat = 0.85;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
wr('ep12_set.js', hdr + core + rd('ep12_setbody.js'))

print('ok set')
