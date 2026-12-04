"""Ghép ep6t.js (đoạn thử tập 6) = lõi dùng chung lấy từ ep1.js + ep6_set.js + ep6t_shots.js + ep6t_update.js.
Khác các tập trước: máy quay nhiều mốc có thời điểm riêng (kt/kfov/kap/kfd), gộp nhiều khung con cho nhoè chuyển động + độ sâu trường ảnh.
Chạy: python proto2/build_ep6.py   (ep1.js không bị sửa)"""
import io, re, sys
from pathlib import Path
D = Path(__file__).parent
s = io.open(D / 'ep1.js', encoding='utf-8').read()
FAST = '--fast' in sys.argv   # --fast: mỗi khung chỉ 1 khung con (không nhoè, không mờ nét) để xem thử nhanh
body = io.open(D / 'ep6_set.js', encoding='utf-8').read() + io.open(D / 'ep6_shots.js', encoding='utf-8').read()
if FAST: body = body.replace("get('n') || 16)", "get('n') || 1)")
upd = io.open(D / 'ep6_update.js', encoding='utf-8').read()
def cut(a, b): i = s.index(a); j = s.index(b, i); return s[i:j]
def rep(t, a, b, n=1):
    assert t.count(a) >= 1, a[:80]
    return t.replace(a, b, n)
head = s[:s.index('const THO = {')]
sky = cut('// ---------- bầu trời, biển, mưa, chớp (dùng chung) ----------', '// =====================================================================\n// BỐI CẢNH 1')
eng1 = cut('let WORDS = TL.words;', '  // --- bến cá ---')
eng2 = s[s.index('  // --- mưa, chớp ---'):]
head = rep(head, "// Tập 1 (người que + cảnh 3D): \"Cái bình biết trước bão\" — ~60 giây.", "// Tập 6 \"Tuyến tàu lạch cạch\". FILE SINH TỰ ĐỘNG bởi build_ep6.py — sửa ep6_set.js / ep6_shots.js / ep6_update.js.")
head = rep(head, "import * as Wd from './world.js';", "import * as Wd from './world.js';\nimport * as BGU from 'three/addons/utils/BufferGeometryUtils.js';\nimport { KS, CHUM, NEWS } from './ep6_cast.js';\nimport { VS } from './ep3_cast.js';")
head = rep(head, 'LEGSET, CW', 'LEGSET, ARMSET, CW')
head = rep(head, './out/ep1/timeline.json', './out/ep6/timeline.json')
head = re.sub(r"await Wd\.loadModels\(\[[^\]]*\]\);", "await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);", head, count=1)
head = re.sub(r"const SETS = \{[^\n]*\n", "const SETS = { ray: new THREE.Group() };\n", head, count=1)
head = rep(head, 'W / H, 0.08, 900)', 'W / H, 0.06, 2400)')
head = rep(head, 'const CHARS = [];', 'const CHARS = []; let GY = () => 0;')
head = rep(head, 'this.y = o.y ?? this.y0;', 'this.y = o.y ?? GY(x, z);')
sky = rep(sky, 'new THREE.SphereGeometry(900,', 'new THREE.SphereGeometry(1900,')
eng1 = re.sub(r"  LV = 0;.*?D\.userData\.eye = 0;\n", "  ANG = null; SAWK = 0; GAPW = GAP; BUCK = 0; HEAT = 0; DEM = null; RTZ = -400; OTZ = -400; RTV = 0; OTV = 0; ST = {}; FLASH = 0;\n", eng1, count=1, flags=re.S)
eng1 = rep(eng1, "sea.position.y = sh.set === 'da' ? SEA_D : 0;", "sea.position.y = 0;")
eng1 = rep(eng1, "spec = merge(spec, ext);", "spec = merge(merge(spec, ext), o.over || {});")
eng2 = re.sub(r"const dir = sh\.set === 'ben' \? \[[^\]]*\] : \[[^\]]*\]; b\.position\.set\(\.\.\.dir\);", "b.position.set(0, -999, 0);", eng2, count=1)
# --- máy quay nhiều mốc + ống kính ---
eng1 = rep(eng1, "const k = sh.ease === 'lin' ? u :", "const k = sh.kt ? ktK(sh, u) : sh.ease === 'lin' ? u :")
eng1 = rep(eng1, "camera.fov = sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50;", "camera.fov = sh.kfov ? arrAt(sh.kfov, k) : sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50;")
eng1 = rep(eng1, "camera.up.set(0, 1, 0); camera.lookAt(cl);", "camera.up.set(0, 1, 0); camera.lookAt(cl); lensJit(sh, k, cl);")
eng1 = rep(eng1, "glare.position.copy(camera.position).addScaledVector(sdir, 700);", "glare.position.copy(camera.position).addScaledVector(sdir, 1500); glare.scale.setScalar(glare.scale.x > 700 ? glare.scale.x : glare.scale.x * 2.1);")
eng1 = rep(eng1, "function camAt(sh, u) {", "function camAt(sh, u) { if (sh.kt) return camKT(sh, u);")
# --- gộp khung con: nhoè chuyển động + độ sâu trường ảnh ---
eng1 = rep(eng1, "window.renderAt = (t) => {", "const renderCore = (t) => {")
assert eng2.count("  composer.render();\n};") == 1
eng2 = eng2.replace("  composer.render();\n};", """  composer.render();
};
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; accC.style.cssText = 'position:absolute;left:0;top:0'; stage.insertBefore(accC, renderer.domElement.nextSibling); const accG = accC.getContext('2d');
renderer.shadowMap.autoUpdate = false;
window.renderAt = (t) => { for (let i = 0; i < NSUB; i++) { SUB = NSUB > 1 ? LENSP[i] : null; renderer.shadowMap.needsUpdate = i === 0; renderCore(Math.max(0, t - SHUT * (1 - (i + 1) / NSUB))); accG.globalAlpha = 1 / (i + 1); accG.drawImage(renderer.domElement, 0, 0); } accG.globalAlpha = 1; };""")
out = head + '\n' + sky + '\n' + body + '\n' + eng1 + upd + eng2
io.open(D / 'ep6.js', 'w', encoding='utf-8', newline='\n').write(out + '\nwindow.__dbg = { scene, camera, THREE };\n')
html = io.open(D / 'ep1.html', encoding='utf-8').read().replace('./ep1.js', './ep6.js')
io.open(D / 'ep6.html', 'w', encoding='utf-8', newline='\n').write(html)
for bad in ['bottle', 'FLEET', 'THOVAR', 'SETS.ben', 'SETS.da', 'LVD', 'DRIP', 'SAIL']:
    if re.search(r'\b' + re.escape(bad) + r'\b', out): print('CON SOT:', bad)
print('ok', len(out))
