"""Ghép ep2.js = lõi dùng chung lấy từ ep1.js (máy quay, trời, biển, mưa, vòng lặp nhân vật) + ep2_body.js + ep2_update.js.
Chạy: python proto2/build_ep2.py   (ep1.js không bị sửa)"""
import io, re
from pathlib import Path
D = Path(__file__).parent
s = io.open(D / 'ep1.js', encoding='utf-8').read()
body = io.open(D / 'ep2_body.js', encoding='utf-8').read()
upd = io.open(D / 'ep2_update.js', encoding='utf-8').read()
def cut(a, b): i = s.index(a); j = s.index(b, i); return s[i:j]
def rep(t, a, b, n=1):
    assert t.count(a) >= 1, a[:80]
    return t.replace(a, b, n)
head = s[:s.index('const THO = {')]
sky = cut('// ---------- bầu trời, biển, mưa, chớp (dùng chung) ----------', '// =====================================================================\n// BỐI CẢNH 1')
eng1 = cut('let WORDS = TL.words;', '  // --- bến cá ---')
eng2 = s[s.index('  // --- mưa, chớp ---'):]
head = rep(head, "// Tập 1 (người que + cảnh 3D): \"Cái bình biết trước bão\" — ~60 giây.", "// Tập 2 (người que + cảnh 3D): \"Lão điên trồng cây trên bùn\". FILE SINH TỰ ĐỘNG bởi build_ep2.py — sửa ep2_body.js / ep2_update.js.")
head = rep(head, "import * as Wd from './world.js';", "import * as Wd from './world.js';\nimport * as BGU from 'three/addons/utils/BufferGeometryUtils.js';")
head = rep(head, './out/ep1/timeline.json', './out/ep2/timeline.json')
head = re.sub(r"await Wd\.loadModels\(\[[^\]]*\]\);", "await Wd.loadModels(['wooden_barrels_01', 'wooden_crate_01', 'wooden_crate_02', 'wicker_basket_01']);", head, count=1)
head = re.sub(r"const SETS = \{[^\n]*\n", "const SETS = { bai: new THREE.Group(), cut: new THREE.Group() };\n", head, count=1)
head = rep(head, 'const CHARS = [];', 'const CHARS = []; let GY = () => 0;')
head = rep(head, 'this.y = o.y ?? this.y0;', 'this.y = o.y ?? GY(x, z);')
body = re.sub(r'\bCH\b', 'PC', body); body = re.sub(r'\bLH\b', 'PL', body)
eng1 = re.sub(r"  LV = 0;.*?D\.userData\.eye = 0;\n", "  SEED = 0; HERO = -1; PULL = 0; REPL = 0; GROW = sh.grown ? 1 : 0; RSEED = 0; FLOOD = 0; WRECK = sh.wreck ? 1 : 0; FLASH = 0; HML = 0; RIP = 0; WR = []; WL = []; CWX = 12; CL = [0, 0, 0];\n", eng1, count=1, flags=re.S)
eng1 = rep(eng1, "sea.position.y = sh.set === 'da' ? SEA_D : 0;", "sea.position.y = 0;")
eng1 = rep(eng1, "spec = merge(spec, ext);", "spec = merge(merge(spec, ext), o.over || {});")
eng2 = re.sub(r"const dir = sh\.set === 'ben' \? \[[^\]]*\] : \[[^\]]*\]; b\.position\.set\(\.\.\.dir\);", "const fz = camera.getWorldDirection(new THREE.Vector3()).z > 0 ? 1 : -1; b.position.set(camera.position.x - 70 + i * 60, 62, camera.position.z + fz * 290);", eng2, count=1)
eng1 = rep(eng1, 'smooth(lt / 0.55)', 'smooth(lt / 0.9)')   # quay đầu vào cảnh chậm, mượt hơn
assert 'getWorldDirection' in eng2 and 'GROW = sh.grown' in eng1
out = head + '\n' + sky + '\n' + body + '\n' + eng1 + upd + eng2
io.open(D / 'ep2.js', 'w', encoding='utf-8', newline='\n').write(out)
html = io.open(D / 'ep1.html', encoding='utf-8').read().replace('./ep1.js', './ep2.js')
io.open(D / 'ep2.html', 'w', encoding='utf-8', newline='\n').write(html)
for bad in ['bottle', 'FLEET', 'THOVAR', 'SETS.ben', 'SETS.da', 'LVD', 'DRIP', 'SAIL']:
    if re.search(r'\b' + re.escape(bad) + r'\b', out): print('CON SOT:', bad)
print('ok', len(out))
