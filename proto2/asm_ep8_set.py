import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, s): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(s)

# ---- ep8_set.js = đầu + các hàm máy quay/ống kính lấy từ ep7_set.js + thân bối cảnh
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
hdr = '''// ====== tập 8 "Ngủ gật cầm bi": xưởng phát minh ban đêm + phòng nghiên cứu giấc ngủ ======  (FILE SINH bởi p97: sửa ep8_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });   // kiểu RicksClips: đầu nhỏ hơn, thân dài, viền nâu sẫm
MOOD.xuong = { ...MOOD.dusk, sky: 'night', skyK: [0.3, 0.4, 0.8], sun: ['#8fa6ff', 0.3, [8, 14]], hemi: 0.55, hemiC: '#8d84e6', hemiG: '#4b3f6e', fog: 0, env: 0.12, tint: '#fff3e2', lamp: 1, rain: 0, glare: 0 }; SUN_EL.xuong = 0.95;
MOOD.mo = { ...MOOD.xuong, sun: ['#9a86ff', 0.5, [8, 14]], hemi: 0.6, hemiC: '#a58cff', env: 0.16, tint: '#cfc2ff' }; SUN_EL.mo = 0.95;
MOOD.sang = { ...MOOD.xuong, sun: ['#fff0d2', 2.4, [8, 14]], hemi: 0.6, env: 0.55, tint: '#fff6e6' }; SUN_EL.sang = 0.8;
MOOD.lab = { ...MOOD.day, sun: ['#9fb4ff', 0.35, [-6, 14]], hemi: 0.5, hemiC: '#8f9cff', hemiG: '#3c3f78', fog: 0, env: 0.2, tint: '#f1f4ff', lamp: 1, glare: 0, lamp: 0 }; SUN_EL.lab = 1.0;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
wr('ep8_set.js', hdr + core + rd('ep8_setbody.js'))

print('ok set')
