import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
"""Bản điện ảnh tập 14: ghép ep14b_set.js / ep14b_shots.js / ep14b_update.js + build_ep14b.py từ các tệp tập 14.
Chạy: python proto2/asm_ep14b.py"""
import io, re, subprocess, sys
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, t): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(t)
subprocess.run([sys.executable, D + 'asm_ep14_set.py'], check=True, stdout=subprocess.DEVNULL)
s = rd('ep14_set.js')
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)
STRETCH = """const SLV = paint('#2f78c8', { roughness: 0.6 }), GLV = paint('#eef2fb', { roughness: 0.6, emissive: '#8088a0', emissiveIntensity: 0.5 }), INKB = new THREE.MeshBasicMaterial({ color: '#1c1428', side: THREE.BackSide });
function stretchArm(set) { const g = group(set); const mk9 = (mat) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.castShadow = true; m.frustumCulled = false; m.userData.noInk = true; g.add(m); return m; }; const a = mk9(SLV), ao = mk9(INKB), h = group(g), hb = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = sph(h, r, GLV, x, y, z); m.scale.set(sx, sy, sz); m.userData.noInk = true; const o = sph(h, r * 1.16, INKB, x, y, z); o.scale.set(sx, sy, sz); o.userData.noInk = true; o.castShadow = false; }; hb(0.17, 0, 0, 0.05, 1, 1, 0.8); [-0.1, -0.03, 0.04, 0.11].forEach((x, i) => hb(0.052, x, 0.13 - Math.abs(i - 1.5) * 0.012, 0.13, 1, 2.1, 1)); hb(0.055, -0.17, 0.0, 0.1, 1.9, 1, 1); const cf = cyl(h, 0.15, 0.17, 0.16, GLV, 0, 0, -0.12, 18); cf.rotation.x = Math.PI / 2; cf.userData.noInk = true; g.visible = false;
  return { g, set(pts, r = 0.085) { g.visible = true; r = Math.max(r, 0.085); const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); a.geometry.dispose(); ao.geometry.dispose(); a.geometry = new THREE.TubeGeometry(c, 120, r, 12); ao.geometry = new THREE.TubeGeometry(c, 120, r * 1.28, 12); const e = pts[pts.length - 1], tg = c.getTangent(1); h.position.set(...e); h.lookAt(h.getWorldPosition(new THREE.Vector3()).add(tg)); h.scale.setScalar(r / 0.085); }, off() { g.visible = false; } }; }
"""
# kiểu vẽ nhân vật v9
rep("bodyGrad: 0.38, cel: 0.2, hair2: 1 });", "bodyGrad: 0.44, cel: 0.26, hair2: 1, face9: 1 });")
# không khí từng cảnh: hoàng hôn – xưởng tối – đêm trăng – bão – đêm laser – hoàng hôn đỏ
moods = """
MOOD.tt = { ...MOOD.nt, sky: 'dusk', skyK: [1.12, 1.0, 0.98], sun: ['#ffa44e', 2.2, [13, -3]], hemi: 0.42, hemiC: '#9a8cff', hemiG: '#b07a5a', env: 0.5, fog: 0.005, tint: '#ffe9cc', cardK: 0.5, dust: 0.55, dustC: '#ffd89a', glare: 0.5, grade: { sh: [0.86, 0.88, 1.16], hi: [1.06, 0.99, 0.88], vig: 0.46, sat: 1.22, con: 1.2, bloom: 0.14, bth: 1.25, lift: [0.015, 0.008, 0.05] } }; SUN_EL.tt = 0.3;
MOOD.lab = { ...MOOD.lab, sun: ['#ffd2a0', 1.1, [8, -9]], hemi: 0.5, hemiC: '#8a98d8', hemiG: '#4a3a5a', env: 0.25, tint: '#e6e8ff', cardK: 0.5, dust: 0.45, dustC: '#9fdcff', rim: ['#8fe8ff', 0.8, 0.7], grade: { sh: [0.88, 0.94, 1.14], hi: [1.03, 1.0, 0.97], vig: 0.42, sat: 1.1, con: 1.12, bloom: 0.16, bth: 1.2, lift: [0.015, 0.02, 0.06] } }; SUN_EL.lab = 0.6;
MOOD.dem = { ...MOOD.nt, sky: 'night', skyK: [0.5, 0.66, 1.15], sun: ['#9fbcff', 1.9, [-8, -11]], hemi: 0.5, hemiC: '#4a6ae0', hemiG: '#1e3a4a', env: 0.45, fog: 0.008, tint: '#c4ccf4', cardK: 0.82, night: 1, dust: 0.4, dustC: '#c8ffb0', glare: 0, grade: { sh: [0.78, 0.9, 1.22], hi: [1.0, 1.03, 0.98], vig: 0.5, sat: 1.22, con: 1.1, bloom: 0.16, bth: 1.2, lift: [0.012, 0.02, 0.06] } }; SUN_EL.dem = 0.5;
MOOD.bao = { ...MOOD.gk, sky: 'storm', skyK: [0.28, 0.35, 0.52], sun: ['#b8ccff', 1.2, [-11, -9]], hemi: 0.5, hemiC: '#7a90c8', hemiG: '#2a3a52', env: 0.5, fog: 0.009, tint: '#c4d0ee', cardK: 0.5, rain: 800, dust: 0, grade: { sh: [0.8, 0.94, 1.14], hi: [1.04, 1.0, 0.94], vig: 0.52, sat: 1.1, con: 1.16, bloom: 0.16, bth: 1.2, lift: [0.01, 0.018, 0.035] } }; SUN_EL.bao = 0.7;
MOOD.jw = { ...MOOD.jw, sun: ['#8fa8ff', 0.8, [-12, 5]], hemi: 0.34, hemiC: '#6a6aff', hemiG: '#3a1a4a', env: 0.2, tint: '#b4b8f4', cardK: 0.5, dust: 0.6, dustC: '#c8d4ff', grade: { sh: [0.84, 0.82, 1.22], hi: [1.02, 1.0, 1.04], vig: 0.55, sat: 1.22, con: 1.14, bloom: 0.16, bth: 1.2, lift: [0.015, 0.008, 0.06] } };
MOOD.hh = { ...MOOD.qt, sky: 'dusk', skyK: [1.2, 0.64, 0.46], sun: ['#ff9a4a', 3.2, [-9, -11]], hemi: 0.5, hemiC: '#8a78e8', hemiG: '#a86a4a', env: 0.5, fog: 0.006, tint: '#ffd9b0', cardK: 0.5, dust: 0.55, dustC: '#ffc27a', glare: 0.8, grade: { sh: [0.82, 0.82, 1.18], hi: [1.08, 0.98, 0.86], vig: 0.46, sat: 1.24, con: 1.12, bloom: 0.16, bth: 1.2, lift: [0.03, 0.015, 0.06] } }; SUN_EL.hh = 0.24;
MOOD.vay = { ...MOOD.dem, skyK: [0.36, 0.46, 0.9], sun: ['#a8c0ff', 1.2, [-9, -8]], hemi: 0.42, rim: ['#eaf2ff', 0.7, 0.5], dustC: '#dfe8ff', dust: 0.5, tint: '#ccd4f0', grade: { ...MOOD.dem.grade, sh: [0.8, 0.86, 1.2], hi: [1.04, 1.02, 0.98] } }; SUN_EL.vay = 0.6;
MOOD.tu = { ...MOOD.tu, sun: ['#a8bcff', 0.7, [8, -9]], hemi: 0.42, hemiC: '#7a8cc8', hemiG: '#3a3448', env: 0.2, tint: '#d4dcf4', cardK: 0.5, dust: 0.5, dustC: '#cfdcff', grade: { sh: [0.84, 0.92, 1.16], hi: [1.04, 1.0, 0.94], vig: 0.5, sat: 1.12, con: 1.14, bloom: 0.15, bth: 1.2, lift: [0.015, 0.02, 0.05] } }; SUN_EL.tu = 0.7;
MOOD.bd = { ...MOOD.tu, hemi: 0.34, hemiC: '#c86a6a', hemiG: '#3a1a2a', tint: '#f0c8c4', cardK: 0.55, dustC: '#ff9a8a', grade: { ...MOOD.tu.grade, sh: [0.98, 0.8, 1.02], hi: [1.06, 0.97, 0.94], lift: [0.04, 0.008, 0.03] } }; SUN_EL.bd = 0.7;
MOOD.bm = { ...MOOD.nt, sky: 'dusk', skyK: [0.96, 0.74, 0.82], sun: ['#ffc89a', 2.8, [10, -8]], hemi: 0.5, hemiC: '#b89ae8', hemiG: '#7a8a5a', env: 0.5, fog: 0.007, tint: '#ffe6dc', cardK: 0.5, dust: 0.5, dustC: '#ffe0c0', glare: 0.6, grade: { sh: [0.86, 0.86, 1.16], hi: [1.06, 0.99, 0.95], vig: 0.44, sat: 1.2, con: 1.12, bloom: 0.15, bth: 1.2, lift: [0.025, 0.012, 0.05] } }; SUN_EL.bm = 0.26;
MOOD.kg = { ...MOOD.kg, sun: ['#fff0d8', 3.0, [12, -6]], hemi: 0.34, hemiC: '#6a5aff', hemiG: '#2a3a8a', env: 0.4, grade: { sh: [0.84, 0.84, 1.22], hi: [1.04, 1.0, 1.0], vig: 0.5, sat: 1.22, con: 1.12, bloom: 0.2, bth: 1.15, lift: [0.012, 0.006, 0.05] } }; SUN_EL.kg = 0.5;
MOOD.tm = { ...MOOD.tm, sun: ['#c8a8ff', 0.9, [8, -9]], hemi: 0.42, hemiC: '#8a6ae0', hemiG: '#2a3a3a', env: 0.22, tint: '#d8d0f4', cardK: 0.52, dust: 0.5, dustC: '#b8ff9a', rim: ['#a8ff8a', 0.7, 0.6], grade: { sh: [0.88, 0.84, 1.2], hi: [1.0, 1.04, 0.98], vig: 0.5, sat: 1.18, con: 1.14, bloom: 0.16, bth: 1.2, lift: [0.015, 0.01, 0.06] } }; SUN_EL.tm = 0.7;
MOOD.ch = { ...MOOD.ch, sky: 'day', skyK: [1.5, 1.26, 0.96], sun: ['#ffcf8a', 3.8, [-11, -7]], hemi: 0.62, hemiC: '#a89ae8', hemiG: '#8a9a4a', env: 0.5, fog: 0.005, tint: '#fff0d8', cardK: 0.5, dust: 0.5, dustC: '#ffe6a8', glare: 0.6, grade: { sh: [0.88, 0.92, 1.1], hi: [1.06, 1.0, 0.9], vig: 0.34, sat: 1.32, con: 1.12, bloom: 0.15, bth: 1.2, lift: [0.02, 0.015, 0.04] } }; SUN_EL.ch = 0.36;
MOOD.ht = { ...MOOD.hh, skyK: [1.05, 0.56, 0.42], sun: ['#ff9a4a', 3.4, [3, -13]], hemi: 0.46, hemiG: '#7a7a3a', fog: 0.004 }; SUN_EL.ht = 0.2;
MOOD.sm = { ...MOOD.nt, skyK: [1.04, 1.04, 1.06], sun: ['#fff0c8', 3.6, [11, -5]], hemi: 0.58, env: 0.55, fog: 0.004, tint: '#fffaea', cardK: 0.52, dust: 0.45, dustC: '#fff6d0', glare: 0.5, grade: { sh: [0.9, 0.96, 1.08], hi: [1.04, 1.0, 0.94], vig: 0.36, sat: 1.22, con: 1.1, bloom: 0.15, bth: 1.2, lift: [0.015, 0.015, 0.035] } }; SUN_EL.sm = 0.55;
MOOD.tts = { ...MOOD.tt, sky: 'day', skyK: [1.04, 1.02, 1.0], sun: ['#ffe8c0', 3.2, [12, 4]], hemi: 0.55, hemiC: '#a8bcff', tint: '#fff4e2', glare: 0.4, grade: { ...MOOD.tt.grade, sh: [0.9, 0.95, 1.08], vig: 0.38, con: 1.12 } }; SUN_EL.tts = 0.6;
MOOD.cc = { ...MOOD.cc, sky: 'dusk', skyK: [0.98, 0.5, 0.42], sun: ['#ff8a4a', 2.6, [-10, -9]], hemi: 0.4, hemiC: '#7a68d8', hemiG: '#7a4a44', env: 0.3, fog: 0.004, tint: '#ffd8b4', cardK: 0.55, dust: 0.6, dustC: '#ffb878', glare: 0.5, grade: { sh: [0.84, 0.82, 1.14], hi: [1.07, 0.98, 0.88], vig: 0.5, sat: 1.22, con: 1.14, bloom: 0.16, bth: 1.2, lift: [0.03, 0.012, 0.05] } }; SUN_EL.cc = 0.26;
"""
i = s.index('const DUM = new THREE.Object3D();'); s = s[:i] + moods + s[i:]
# cây khối -> cây có tán lá
rep("function kn(p, n, x, y, z, h, ry0 = 0, byMax = false) {", "const TREESET = /^tree/; function kn(p, n, x, y, z, h, ry0 = 0, byMax = false) { if (TREESET.test(n)) return treeHD(p, x, y, z, h * 1.12, /pine|tall|cone/.test(n));")
# đồ dùng chung cho thiên nhiên đặt sau khi có BUMP/P/R13/WATERM
j = s.index('// ---------------- một căn nhà phố 3 tầng'); s = s[:j] + rd('ep14b_nature.js') + '\n' + s[j:]
# phòng thí nghiệm: vật liệu tối, sàn bóng
rep("flat(LB, 60, 50, TILEF, 0, 0, 0); box(LB, 36, 16, 0.6, BUMP('metal_plate', [8, 4], '#cfd8ea'), 0, 8, -12);", "{ const fl9 = new THREE.MeshPhysicalMaterial({ color: '#2c3558', roughness: 0.22, metalness: 0.25, normalMap: TILEF.normalMap, normalScale: new THREE.Vector2(0.5, 0.5) }); flat(LB, 60, 70, fl9, 0, 0, 0); } box(LB, 36, 16, 0.6, BUMP('metal_plate', [8, 4], '#3c4a78'), 0, 8, -12);")
rep("box(LB, 0.6, 16, 34, BUMP('metal_plate', [8, 4], '#c2cce2'), s * 17, 8, 3)", "box(LB, 0.6, 17, 36, BUMP('metal_plate', [8, 4], '#35426e'), s * 17, 8.5, 4)")
rep("box(LB, 36, 0.6, 34, paint('#aab6d2'), 0, 15.6, 3);", "box(LB, 36, 0.6, 34, paint('#252e50'), 0, 16.6, 3);")
rep("box(LB, 5, 0.2, 1.2, GLOW('#ffffff', 1.2), x, 15.1, 0).castShadow = false;", "box(LB, 5, 0.2, 1.2, GLOW('#8fc4ff', 0.9), x, 15.6, -3).castShadow = false;")
rep("const L = new THREE.PointLight('#cfe8ff', 60, 40, 1.2); L.position.set(2, 12, 4); LB.add(L);", "const L = new THREE.PointLight('#ffd8a8', 46, 30, 1.3); L.position.set(-4, 8, 6); LB.add(L);")
# giàn khoan: thép xám xanh, mặt sàn lưới ướt
rep("box(GK, 30, 1.2, 22, BUMP('metal_plate', [10, 7], '#9aa4b4'), 0, -0.6, 0);", "box(GK, 30, 1.2, 22, BUMP('metal_plate', [10, 7], '#6a7486'), 0, -0.6, 0);")
# tiệm ngọc: bỏ đèn chùm mạnh
rep("new THREE.PointLight('#ffdca0', 22, 34, 1.3)", "new THREE.PointLight('#8f9aff', 8, 34, 1.3)")
rep("flat(TU, 70, 50, BUMP('concrete', [14, 10], '#a8acb8'), 0, 0, 0);", "{ const f9 = BUMP('concrete', [14, 10], '#5a6078'); f9.roughness = 0.3; f9.metalness = 0.15; flat(TU, 70, 50, f9, 0, 0, 0); }")
rep("box(TU, 46, 12, 0.6, CONC, 0, 6, -7.4);", "const CONCD = BUMP('concrete_wall_006', [6, 2], '#6a7288'); box(TU, 46, 12, 0.6, CONCD, 0, 6, -7.4);")
rep("box(TU, 0.6, 12, 30, CONC, s * 21.4, 6, 4)", "box(TU, 0.6, 12, 30, CONCD, s * 21.4, 6, 4)")
rep("box(TU, 46, 0.6, 30, paint('#8f96a8'), 0, 11.6, 4)", "box(TU, 46, 0.6, 30, paint('#2c3348'), 0, 11.6, 4)")
rep("box(g, 0.6, 9, 6, CONC, -4.3, 4.5, -2.8)", "box(g, 0.6, 9, 6, CONCD, -4.3, 4.5, -2.8)")
rep("new THREE.PointLight('#ffe9c8', 14, 12, 1.4); L.position.set(0, 7.2, -2.2);", "new THREE.PointLight('#ffd8a0', 13, 13, 1.3); L.position.set(0, 7.0, -2.2);")
rep("flat(TM, 60, 60, BUMP('metal_plate', [12, 12], '#5a4a86'), 0, 0, 0);", "{ const f9 = BUMP('metal_plate', [12, 12], '#2c2250'); f9.roughness = 0.22; f9.metalness = 0.4; flat(TM, 60, 60, f9, 0, 0, 0); }")
rep("new THREE.PointLight('#e0c8ff', 90, 50, 1.2); L.position.set(0, 13, 4);", "new THREE.PointLight('#c8a8ff', 22, 44, 1.2); L.position.set(-5, 10, 8);")
rep("new THREE.PointLight('#9cff8a', 22, 18, 1.4)", "new THREE.PointLight('#9cff8a', 16, 20, 1.3)")
rep("flat(CC, 160, 14, ASPH, 0, 0.02, 2);", "{ const r9 = BUMP('asphalt_02', [30, 3], '#584e5c'); r9.roughness = 0.45; flat(CC, 160, 14, r9, 0, 0.02, 2); }")
rep("const rm = cyl(g, 0.45, 0.45, 0.64, metal('#e0e6ec'), 0, 0, 0, 18);", "const rm = cyl(g, 0.45, 0.45, 0.64, paint('#8a90a4', { roughness: 0.6 }), 0, 0, 0, 18);")
# bố cục đường phố: mặt đường sẫm, vỉa hè ấm
rep("ASPH = BUMP('asphalt_02', [40, 6], '#6e7488')", "ASPH = BUMP('asphalt_02', [40, 6], '#5a5870')")
a0 = s.index('const LIMBM ='); a1 = s.index('const ARMS ='); s = s[:a0] + STRETCH + s[a1:]
k = s.index('// ============================== HIỆU ỨNG SỨC MẠNH'); s = s[:k] + rd('ep14b_extra.js') + '\n' + rd('ep14b_extra2.js') + '\n' + s[k:]
rep("signBoard(CC, 'U.S. ARMY BASE', 4.5, 7.2, -8.9, 11, 1.8, '#4f6a3a', '#ffe9b0'); [-0.6, 9.6]", "signBoard(CC, 'ARMY BASE', 1.8, 6.5, -8.9, 5.6, 1.5, '#4f6a3a', '#ffe9b0'); [-0.8, 4.4]")
wr('ep14b_set.js', s)
# cập nhật mỗi khung (phần dưới)
u = rd('ep14_update.js')
def repu(a, b):
    global u
    assert a in u, a[:80]
    u = u.replace(a, b, 1)
repu("  { const U = ST; WN.offset.set(t * 0.03, t * 0.021);", """  { const U = ST; WN.offset.set(t * 0.03, t * 0.021); cineTick(t, M, sh); if (sh.mood !== 'tt') TTC.x = 0;
    if (sh.set === 'tt') { const p = U.pour; TTC.tb.visible = U.tbl === 1; TTC.pour.visible = TTC.stream.visible = p !== undefined && p < 1; if (p !== undefined) { TTC.fill.scale.y = 0.15 + 0.85 * p; TTC.fill.position.y = 0.04 + 0.4 * (0.15 + 0.85 * p); TTC.stream.scale.x = TTC.stream.scale.z = 1 + 0.14 * Math.sin(t * 31); const top = 4.05, bot = 2.34 + 0.8 * p; TTC.stream.scale.y = (top - bot) / 1.5; TTC.stream.position.y = (top + bot) / 2; } TTC.gl = TTC.gl || (() => { const L = new THREE.PointLight('#8cff6a', 0, 16, 1.2); L.position.set(-5.2, 2.6, 3.4); TT.add(L); return L; })(); TTC.gl.intensity = 11 * (U.grn || 0) * (0.75 + 0.25 * Math.sin(t * 37)); }
    if (sh.set === 'lab') { LBC.sw.rotation.z = -t * 0.9; LBC.dna.rotation.y = t * 1.2; LBC.pt.children[1].rotation.z = t * 0.6; }
    if (sh.set === 'nt') { const N = M.night ? 1 : 0; NTC.moon.visible = !!N; NTC.warm.intensity = 14 * N; NTC.warmG.forEach((g) => { g.material.opacity = 0.9 * N; }); NTC.lantern.visible = !!N; NTC.lf.a.visible = NTC.lf.b.visible = NTC.lp.visible = !!N; NTC.ff.forEach((s, i) => { const [x, y, z, ph] = s.userData.b; s.position.set(x + Math.sin(t * 0.7 + ph) * 0.8, y + Math.sin(t * 1.1 + ph * 2) * 0.4, z + Math.cos(t * 0.6 + ph) * 0.8); s.material.opacity = N * 0.85 * Math.max(0, Math.sin(t * 2.2 + ph * 5)); }); const b = U.ufo ? U.beam || 0 : 0, uy = 2.9 + (U.ufoY ?? 0); NTC.beam.visible = b > 0; NTC.beam.scale.set(1, Math.max(0.2, uy / 14), 1); NTC.beam.position.y = uy / 2 - 0.2; NTC.beam.material.opacity = (0.055 + 0.17 * Math.min(1, (U.ufoY ?? 0) / 4)) * b * (0.85 + 0.15 * Math.sin(t * 23)); NTC.bp.material.opacity = 0.34 * b; NTC.bp.visible = b > 0; NTC.gl.intensity = 18 * b; NTC.gl.position.y = Math.max(1.8, uy - 1.2); const fg = (U.fogG || 0) * b; NTC.gl2.intensity = 12 * fg; NTC.fl.k = 0.4 * fg; NTC.smk.forEach((s, i) => { const v = ((t * 0.35 + i / 16) % 1); s.position.set(1.6 + (hash(i, 3) - 0.5) * (2 + v * 7), 0.4 + v * 1.8, 4.4 + v * 4 * hash(i, 5)); s.scale.setScalar(1.6 + v * 3.6); s.material.opacity = 0.085 * fg * Math.sin(v * Math.PI); }); if ((U.ufoY ?? 0) > 0.5) NTX.ramp.visible = false; NTX.ramp.rotation.x = 0.62 * (U.ramp ?? 1) - 1.2 * (1 - (U.ramp ?? 1)); if (U.ramp !== undefined) NTX.ramp.position.y = 1.0 + 1.2 * (1 - U.ramp); }
    if (sh.set === 'gk') { GKC.fire.intensity = 34 * (0.8 + 0.2 * Math.sin(t * 13) * Math.sin(t * 7)); GKC.bolt.intensity = 120 * (U.bolt || 0) ; const h2 = U.hit ?? -1, hp = U.hitP || [0, 2, 0]; GKC.hitL.position.set(hp[0], hp[1], hp[2] + 1); GKC.hitL.intensity = h2 >= 0 ? 26 * Math.exp(-9 * h2) : 0; GKC.spark.forEach((s) => { const [vx, vy, vz] = s.userData.v; if (h2 < 0) { s.material.opacity = 0; return; } s.position.set(hp[0] + vx * h2, hp[1] + vy * h2 - 7 * h2 * h2, hp[2] + vz * h2); s.material.opacity = Math.max(0, 1 - h2 * 2.2); }); GKC.spray.forEach((s, i) => { const v = ((t * 0.8 + i / 20) % 1); s.position.set(-16 + (i * 37 % 30), -2 + v * 6 - v * v * 5, -11.5 - (i % 3)); s.scale.setScalar(1 + v * 4); s.material.opacity = 0.3 * Math.sin(v * Math.PI); }); FLASH = Math.max(FLASH, 0); }
    if (sh.set === 'qt') { const m2 = U.lava || 0; QTC.ml.intensity = 13 * m2 * (0.85 + 0.15 * Math.sin(t * 19)); QTC.mf.k = 0.5 * m2; QTC.em.forEach((s, i) => { const v = ((t * 0.7 + i / 30) % 1); s.position.set(Math.sin(i * 7) * (1 + v * 2.4), 6.2 + v * 6, -3.4 + Math.cos(i * 5) * 1.6); s.material.opacity = m2 * Math.sin(v * Math.PI); }); const gu2 = U.gemUp || 0; QTC.gem.position.y = 3.0 + gu2 * 0.9; QTC.gem.position.x = 1.15 - gu2 * 0.35; QTC.gem.rotation.y = t * 1.6; QTC.gem.children[1].visible = true; QTC.gem.children[1].position.y = -0.7 - gu2 * 0.9; QTC.laser.forEach((l, i) => { l.position.y = 0.7 + (i * 37 % 5) * 0.6 + 0.25 * Math.sin(t * 1.6 + i); }); }""")
repu("c.position.y = y * (1 - 0.72 * k)", "c.position.y = y * (1 - 0.5 * k)")
repu("c.scale.set(1 + 0.32 * k, 1 - 0.52 * k, 1 + 0.32 * k)", "c.scale.set(1 + 0.2 * k, 1 - 0.3 * k, 1 + 0.16 * k)")
repu("0.18 * Math.sin(i * 2)) * k", "0.34 * Math.sin(i * 2 + 1)) * k")
u = u.rstrip() + '\n' + rd('ep14b_update2.js')
wr('ep14b_update.js', u)
# diễn xuất + máy quay: thay phần câu 0–4
d = rd('ep14_shots.js')
a = d.index('  // 0: cả thị trấn uống sữa'); b = d.index('  // 5: Bộ Tứ thật bị vây')
d = d[:a] + rd('ep14b_direct.js') + d[b:]
a = d.index('  // 5: Bộ Tứ thật bị vây'); b = d.index('// ---------- bảng cảnh quay')
d = d[:a] + rd('ep14b_direct2.js') + '\n' + d[b:]
a = d.index('// 0\ncut(0,'); b = d.index('SH.forEach((s, i) => { if (i && s.t')
d = d[:a] + rd('ep14b_cuts.js') + rd('ep14b_cuts2.js') + d[b:]
d = d.replace("const pop = (u) =>", "const mixA = (a, b, k) => { const A = armOf(a), B = armOf(b); return A.map((p, i) => p.map((v, j) => (v || 0) + ((B[i][j] || 0) - (v || 0)) * k)); };\nconst pop = (u) =>", 1)
wr('ep14b_shots.js', d)
# build
t = rd('build_ep14.py').replace("'ep14_set.js'", "'ep14b_set.js'").replace("'ep14_shots.js'", "'ep14b_shots.js'").replace("'ep14_update.js'", "'ep14b_update.js'").replace("'ep14.js'", "'ep14b.js'").replace("'ep14.html'", "'ep14b.html'").replace("./ep14.js", "./ep14b.js").replace('./out/ep14/timeline.json', './out/ep14b/timeline.json').replace("from './ep14_cast.js'", "from './ep14b_cast.js'").replace("from './ep14_power.js'", "from './ep14b_power.js'")
t = t.replace("out = rep(out, 'let WORDS = TL.words;'", "from cine import cine; out = cine(out)\nout = rep(out, 'let WORDS = TL.words;'", 1)
wr('build_ep14b.py', t)
wr('ep14b_power.js', rd('ep14_power.js').replace("from './ep14_cast.js'", "from './ep14b_cast.js'"))
print('ok ep14b')
