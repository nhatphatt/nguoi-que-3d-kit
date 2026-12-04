import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
"""Tập 15 (Góc khuất Marvel tập 2 "Thần Sấm hoá ếch"): ghép ep15_set.js (phần chung lấy từ ep14b_set.js + ep15_setbody.js + ep15_setbody2.js)
và build_ep15.py (từ build_ep14b.py).  Chạy: python proto2/asm_ep15.py   (cần ep14b_set.js đã có)"""
import io, re
D = __P2__ + ''
rd = lambda p: io.open(D + p, encoding='utf-8').read()
def wr(p, t): io.open(D + p, 'w', encoding='utf-8', newline='\n').write(t)
s = rd('ep14b_set.js')
i = s.index('// =====================================================================\n// TẬP 14 "Ba con bò'); j = s.index('// đĩa bay do thám của Skrull')
common, tail = s[:i], s[s.index("const GLOW = (c, k = 1)", i):j]
k0, k1 = common.index('// ban ngày rực'), common.index('const DUM = new THREE.Object3D();')
common = common[:k0] + '/*MOODS*/\n' + common[k1:]
a, b = common.index("await Promise.all([['pirate-kit'"), common.index('.flatMap(([kit, ns])')
common = common[:a] + r"""await Promise.all([['pirate-kit', ['barrel', 'crate', 'crate-bottles']], ['retro-urban-kit', ['pallet', 'detail-bricks-type-a', 'detail-bricks-type-b', 'planks', 'detail-bench', 'detail-dumpster-closed', 'detail-dumpster-open', 'detail-light-single', 'detail-light-traffic', 'detail-barrier-strong-damaged', 'detail-cables-type-a', 'wall-broken-type-a']],
  ['nature-kit', ['tree_default', 'tree_oak', 'tree_detailed', 'tree_fat', 'tree_tall', 'plant_bush', 'plant_bushLarge', 'plant_bushDetailed', 'grass_large', 'grass_leafsLarge', 'rock_smallA', 'rock_smallB', 'rock_smallC', 'rock_smallFlatA', 'rock_largeA', 'rock_largeB', 'rock_largeC', 'stone_largeA', 'stone_largeB', 'stone_tallA', 'log', 'log_large', 'stump_old', 'lily_large', 'lily_small', 'mushroom_red', 'mushroom_redGroup', 'mushroom_redTall', 'mushroom_tan', 'mushroom_tanGroup', 'flower_purpleA', 'flower_purpleB', 'flower_redA', 'flower_redB', 'flower_yellowA', 'flower_yellowB', 'plant_flatTall', 'plant_flatShort']],
  ['food-kit', ['bread', 'loaf', 'apple', 'orange', 'lemon', 'banana', 'carrot', 'cabbage', 'cup-saucer', 'cup-tea', 'cookie', 'cookie-chocolate', 'donut-sprinkles', 'plate-dinner', 'utensil-fork', 'utensil-spoon', 'utensil-knife', 'bottle-oil', 'bottle-ketchup', 'honey', 'peanut-butter', 'knife-block', 'cutting-board', 'mortar-pestle', 'pan-stew', 'pot-stew', 'frying-pan', 'rollingPin', 'shaker-salt', 'shaker-pepper', 'bowl', 'egg', 'cheese', 'cake', 'pizza-box', 'soda-can', 'soda-can-crushed', 'bag', 'carton', 'glass', 'whisk', 'fish-bones', 'can-open', 'mug', 'muffin', 'pear', 'grapes']],
  ['furniture-kit', ['kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenCabinetUpper', 'kitchenCabinetUpperDouble', 'kitchenFridgeLarge', 'kitchenStove', 'kitchenSink', 'kitchenCoffeeMachine', 'kitchenMicrowave', 'kitchenBlender', 'hoodLarge', 'toaster', 'chair', 'chairCushion', 'stoolBar', 'pottedPlant', 'plantSmall1', 'plantSmall2', 'trashcan', 'books', 'radio', 'cardboardBoxClosed', 'cardboardBoxOpen', 'loungeSofaLong', 'televisionVintage']],
  ['car-kit', ['taxi', 'sedan', 'van', 'police', 'debris-tire', 'debris-door', 'debris-bumper', 'debris-plate-a', 'debris-plate-b', 'debris-spoiler-a', 'cone', 'cone-flat']], ['survival-kit', ['box-large', 'bucket', 'chest', 'bottle-large', 'metal-panel']], ['city-kit-roads', ['dumpster', 'traffic-light', 'light-curved', 'construction-barrier', 'electricity-wires']], ['castle-kit', ['flag-banner-long', 'flag-pennant', 'rocks-large']],
  ['city-kit-commercial', ['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e', 'building-a', 'building-c', 'building-e', 'building-g', 'building-k', 'low-detail-building-a', 'low-detail-building-b', 'low-detail-building-c', 'low-detail-building-d', 'low-detail-building-e', 'low-detail-building-f', 'low-detail-building-g', 'low-detail-building-wide-a', 'low-detail-building-wide-b']]]
  """ + common[b:]
common = common.replace('// ====== tập 14 "Ba con bò ngoài hành tinh" ======  (FILE SINH bởi asm_ep14_set.py: sửa ep14_setbody.js)', '// ====== tập 15 "Thần Sấm hoá ếch" ====== (FILE SINH bởi asm_ep15.py: sửa ep15_setbody*.js)')
common = common.replace('/*MOODS*/', rd('ep15_moods.js'))
B = "const bulbM = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });\nconst tubeP = (p, pts, r, mat, seg = 60) => mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, r, 8), mat, 0, 0, 0);\n"
assert 'DUM.position.set(x, o.y || 0, z)' in common; common = common.replace('DUM.position.set(x, o.y || 0, z)', 'DUM.position.set(x, q[3] ?? (o.y || 0), z)')
wr('ep15_set.js', common + tail + B + rd('ep15_setbody.js') + rd('ep15_setbody2.js') + rd('ep15_fx.js'))
# ---- build
t = rd('build_ep14b.py').replace('ep14b', 'ep15').replace('ep14_words.js', 'ep15_words.js')
def rep(a, b):
    global t
    assert a in t, a[:80]
    t = t.replace(a, b, 1)
rep("import { REED, SUE, JON, JONF, BEN, SKR, CHI, LINH, TUONG, DAN, QUAI, BO, BOT, CONG, CHUOT, TUONGQ, kit14, medal, BORED, CHEER } from './ep15_cast.js'; import { ghost, morph, xray, gadget } from './ep15_power.js';",
    "import { THOR, THORB, ECHTS, ECHTSH, LOKI, phep, GAI, GAIP, QUAN, SAO, VOL, ASG, ECHTHOR, ECHPUD, ECHVUA, ECHLOI, ECHLINH, THROG, CHUOT, SAU, DE, giu } from './ep15_cast.js';")
rep('[\\"nt\\", \\"tt\\", \\"lab\\", \\"gk\\", \\"qt\\", \\"tu\\", \\"kg\\", \\"tm\\", \\"cc\\"]', '[\\"ny\\", \\"bep\\", \\"cv\\", \\"cong\\", \\"hem\\", \\"as\\", \\"may\\"]')
wr('build_ep15.py', t)
print('ok', len(common) + len(tail))
# ---- bảng cảnh
x = rd('ep14b_shots.js'); L = x.split('\n')
def at(k): return next(i for i, l in enumerate(L) if l.startswith(k))
head = '\n'.join(L[:at('// --- dàn nhân vật')]).replace('ep14', 'ep15').replace('tập 14 "Ba con bò ngoài hành tinh"', 'tập 15')
mid = '\n'.join(l for l in L if l.startswith(('const stand =', 'const mixA =', 'const pop =', 'const mix3 =')))
tail = '\n'.join(L[at('SH.forEach('):])
tail = tail.replace("SH.forEach((s, i) => { if (i &&", "SH.forEach((s, i) => { if (i &&")
pre = "const CHEER = [[150, -50, 20], [210, -240, 30]], BORED = { eyes: 'bored' };\n"
shl = '\n'.join(L[at('const SH ='):at('// 0 — cận')])
wr('ep15_shots.js', head.replace('let FLASH', pre + 'let FLASH', 1) + '\n' + mid + '\n' + rd('ep15_shots_v.js') + rd('ep15_shots_v2.js') + shl + '\n' + rd('ep15_cuts_v.js') + rd('ep15_cuts_v2.js') + tail)
