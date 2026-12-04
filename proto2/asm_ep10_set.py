import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, s): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(s)

# ---- ep8_set.js = đầu + các hàm máy quay/ống kính lấy từ ep7_set.js + thân bối cảnh
s7 = rd('ep7_set.js'); a = s7.index('const DUM = new THREE.Object3D();'); b = s7.index('// =====================================================================', a)
hdr = '''// ====== tập 10 "Tiệm bi không ai đánh bạc": phố đêm neon + trong tiệm + quầy đổi thưởng + con hẻm ======  (FILE SINH bởi asm_ep10_set.py: sửa ep10_setbody.js)
Object.values(MOOD).forEach((m) => { m.sea = null; });
setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38 });
// đêm theo số đo kênh mẫu: nền xanh tím đậm, đèn neon tạo vũng màu, vật tối vẫn có màu
MOOD.pho = { ...MOOD.night, sky: 'night', sun: ['#8f9cff', 0.9, [-6, 12]], hemi: 0.55, hemiC: '#7f7ae8', hemiG: '#3a2f5e', fog: 0.006, env: 0.35, tint: '#e8e2ff', lamp: 1, rain: 0, glare: 0 }; SUN_EL.pho = 0.8;
MOOD.tiem = { ...MOOD.pho, sun: ['#ffe8d0', 1.4, [-6, 14]], hemi: 0.75, hemiC: '#c09cff', hemiG: '#5a3a6e', fog: 0, env: 0.5, tint: '#fff2ff' }; SUN_EL.tiem = 0.95;
MOOD.quay = { ...MOOD.tiem, sun: ['#fff2dc', 1.8, [-6, 14]], hemi: 0.8, hemiC: '#d8b4ff' }; SUN_EL.quay = 0.95;
MOOD.hem = { ...MOOD.pho, sun: ['#7f8cff', 0.6, [6, 10]], hemi: 0.45, hemiC: '#6f6ae0', hemiG: '#2a2348', fog: 0.01 }; SUN_EL.hem = 0.9;
'''
core = s7[a:b]
i0 = core.index('function subN(t) {'); i1 = core.index(chr(10), i0)
core = core[:i0] + "function subN(t) { let sh = SHOTS[0]; for (const s of SHOTS) if (t >= s.t) sh = s; const P = (tt) => camAt(sh, clamp01((tt - sh.t) / sh.dur)), a = P(t), b = P(Math.max(sh.t, t - 1 / 30)), v = a[0].distanceTo(b[0]) + a[1].distanceTo(b[1]) * 0.15; return v > 0.22 ? 14 : v > 0.05 ? 8 : 6; }" + core[i1:]
wr('ep10_set.js', hdr + core + rd('ep10_setbody.js'))

print('ok set')
