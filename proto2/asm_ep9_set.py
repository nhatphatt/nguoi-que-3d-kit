import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, s): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(s)

# ---- ep8_set.js = đầu + các hàm máy quay/ống kính lấy từ ep7_set.js + thân bối cảnh
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
hdr = '''// ====== tập 9 "Căn phòng đuổi việc": phố Tokyo sáng + văn phòng mở + phòng đuổi việc ======  (FILE SINH bởi asm_ep9_set.py: sửa ep9_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// ánh sáng theo số đo kênh mẫu: nắng ấm xiên, vùng tối xanh tím (ánh sáng môi trường màu oải hương), không đen
MOOD.pho = { ...MOOD.day, sky: 'day', sun: ['#fff1d8', 3.0, [-9, 12]], hemi: 0.75, hemiC: '#9fb0ff', hemiG: '#6a5a8a', fog: 0.004, env: 0.6, tint: '#ffffff', lamp: 0, rain: 0, glare: 0 }; SUN_EL.pho = 0.75;
MOOD.vp = { ...MOOD.pho, sun: ['#fff4e2', 2.4, [-6, 14]], hemi: 0.95, hemiC: '#b4b0ff', hemiG: '#7a6a8a', fog: 0, env: 0.5 }; SUN_EL.vp = 0.95;
MOOD.phong = { ...MOOD.vp, sun: ['#f6f1ff', 2.0, [-8, 14]], hemi: 0.85, hemiC: '#a3b4e8', hemiG: '#6a6a80', tint: '#f4f6ff' }; SUN_EL.phong = 0.9;
MOOD.phong2 = { ...MOOD.phong, sun: ['#d9e2ff', 1.2, [-8, 14]], hemi: 0.7, hemiC: '#8f9cd8', tint: '#dfe6ff' }; SUN_EL.phong2 = 0.9;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
wr('ep9_set.js', hdr + core + rd('ep9_setbody.js'))

print('ok set')
