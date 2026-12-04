"""Ghép ep3.js = lõi dùng chung lấy từ ep1.js + ep3_body.js + ep3_update.js.
Chạy: python proto2/build_ep5.py [ep4_shots_duyet.js]   (ep1.js không bị sửa)"""
import io, re, sys
from pathlib import Path
D = Path(__file__).parent
s = io.open(D / 'ep1.js', encoding='utf-8').read()
body = io.open(D / 'ep3_body.js', encoding='utf-8').read() + io.open(D / 'ep5_extra.js', encoding='utf-8').read() + io.open(D / (sys.argv[1] if len(sys.argv) > 1 else 'ep5_shots.js'), encoding='utf-8').read()
upd = io.open(D / 'ep5_update.js', encoding='utf-8').read()
def cut(a, b): i = s.index(a); j = s.index(b, i); return s[i:j]
def rep(t, a, b, n=1):
    assert t.count(a) >= 1, a[:80]
    return t.replace(a, b, n)
head = s[:s.index('const THO = {')]
sky = cut('// ---------- bầu trời, biển, mưa, chớp (dùng chung) ----------', '// =====================================================================\n// BỐI CẢNH 1')
eng1 = cut('let WORDS = TL.words;', '  // --- bến cá ---')
eng2 = s[s.index('  // --- mưa, chớp ---'):]
head = rep(head, "// Tập 1 (người que + cảnh 3D): \"Cái bình biết trước bão\" — ~60 giây.", "// Tập 5 (người que + cảnh 3D): \"Ngôi làng thắng trận với chim sẻ\". FILE SINH TỰ ĐỘNG bởi build_ep5.py — sửa ep5_extra.js / ep5_shots.js / ep5_update.js.")
head = rep(head, "import * as Wd from './world.js';", "import * as Wd from './world.js';\nimport * as BGU from 'three/addons/utils/BufferGeometryUtils.js';\nimport { TRUONG, TRUONGVAR, BE, BEVAR, VS, VVAR } from './ep3_cast.js';\nimport { NA, NAVAR, BA, BAVAR, BAC, CHU, HXVAR } from './ep5_cast.js';\nimport { fxX, fxOK, fxTimer, fxSkin, fxDim, fxCard, fxPop, fxJewel, fxFinger, fxBlister, fxHand, fxBlob, fxBody } from './ep5_fx.js';")
head = rep(head, './out/ep1/timeline.json', './out/ep5/timeline.json')
head = re.sub(r"await Wd\.loadModels\(\[[^\]]*\]\);", "await Wd.loadModels(['wicker_basket_01']);", head, count=1)
head = re.sub(r"const SETS = \{[^\n]*\n", "const SETS = { lang: new THREE.Group() };\n", head, count=1)
head = rep(head, 'W / H, 0.08, 900)', 'W / H, 0.08, 1400)')   # mặt cắt xa rộng hơn vòm trời (tránh đĩa đen khi máy quay nhảy xa giữa hai cảnh)
head = rep(head, 'const CHARS = [];', 'const CHARS = []; let GY = () => 0;')
head = rep(head, 'this.y = o.y ?? this.y0;', 'this.y = o.y ?? GY(x, z);')
eng1 = re.sub(r"  LV = 0;.*?D\.userData\.eye = 0;\n", "  RICE = sh.rice || 0; EAT = sh.eat || 0; GRAIN = sh.grain ?? 0.6; FEAST = sh.feast || 0; BM = sh.birds || 'none'; BK = 0; LM = sh.loc || 'none'; LK = 0; HB = null; HL = null; FE = null; AB = 0; KET = 0; FX = null; TAPON = 0;\n", eng1, count=1, flags=re.S)
eng1 = rep(eng1, "sea.position.y = sh.set === 'da' ? SEA_D : 0;", "sea.position.y = 0;")
eng1 = rep(eng1, "spec = merge(spec, ext);", "spec = merge(merge(spec, ext), o.over || {});")
eng2 = re.sub(r"const dir = sh\.set === 'ben' \? \[[^\]]*\] : \[[^\]]*\]; b\.position\.set\(\.\.\.dir\);", "const fz = camera.getWorldDirection(new THREE.Vector3()).z > 0 ? 1 : -1; b.position.set(camera.position.x - 70 + i * 60, 62, camera.position.z + fz * 290);", eng2, count=1)
eng1 = rep(eng1, 'smooth(lt / 0.55)', 'smooth(lt / 0.9)')
assert 'RICE = sh.rice' in eng1
out = head + '\n' + sky + '\n' + body + '\n' + eng1 + upd + eng2
io.open(D / 'ep5.js', 'w', encoding='utf-8', newline='\n').write(out)
html = io.open(D / 'ep1.html', encoding='utf-8').read().replace('./ep1.js', './ep5.js')
io.open(D / 'ep5.html', 'w', encoding='utf-8', newline='\n').write(html)
for bad in ['bottle', 'FLEET', 'THOVAR', 'SETS.ben', 'SETS.da', 'LVD', 'DRIP', 'SAIL']:
    if re.search(r'\b' + re.escape(bad) + r'\b', out): print('CON SOT:', bad)
print('ok', len(out))
io.open(D / 'ep5.js', 'a', encoding='utf-8', newline='\n').write('\nwindow.__dbg = { scene, camera, THREE };\n')
