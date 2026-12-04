"""Ghép ep6t.js (đoạn thử tập 6) = lõi dùng chung lấy từ ep1.js + ep6_set.js + ep6t_shots.js + ep6t_update.js.
Khác các tập trước: máy quay nhiều mốc có thời điểm riêng (kt/kfov/kap/kfd), gộp nhiều khung con cho nhoè chuyển động + độ sâu trường ảnh.
Chạy: python proto2/build_ep14.py   (ep1.js không bị sửa)"""
import io, re, sys
from pathlib import Path
D = Path(__file__).parent
s = io.open(D / 'ep1.js', encoding='utf-8').read()
FAST = '--fast' in sys.argv   # --fast: mỗi khung chỉ 1 khung con (không nhoè, không mờ nét) để xem thử nhanh
body = io.open(D / 'ep14b_set.js', encoding='utf-8').read() + io.open(D / (sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'ep14b_shots.js'), encoding='utf-8').read()
O3D = '--o3d' in sys.argv   # --o3d: thử cách làm của bộ open-3d-skills (threejs-scene): bóng tiếp xúc GTAO, ACES, đèn suy giảm vật lý, nẹp tường dạng sweep
body = ('const O3D = true;\n' if O3D else 'const O3D = false;\n') + body
if FAST: body = body.replace("get('n') || 16)", "get('n') || 1)")
upd = io.open(D / 'ep14b_update.js', encoding='utf-8').read()
def cut(a, b): i = s.index(a); j = s.index(b, i); return s[i:j]
def rep(t, a, b, n=1):
    assert t.count(a) >= 1, a[:80]
    return t.replace(a, b, n)
head = s[:s.index('const THO = {')]
sky = cut('// ---------- bầu trời, biển, mưa, chớp (dùng chung) ----------', '// =====================================================================\n// BỐI CẢNH 1')
eng1 = cut('let WORDS = TL.words;', '  // --- bến cá ---')
eng2 = s[s.index('  // --- mưa, chớp ---'):]
head = rep(head, "// Tập 1 (người que + cảnh 3D): \"Cái bình biết trước bão\" — ~60 giây.", "// Tập 8 \"Ngủ gật cầm bi\". FILE SINH TỰ ĐỘNG bởi build_ep8.py — sửa ep8_setbody.js / ep8_shots.js / ep14_update.js.")
head = rep(head, "import * as Wd from './world.js';", "import * as Wd from './world.js';\nimport * as BGU from 'three/addons/utils/BufferGeometryUtils.js';\nimport { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';\nimport { REED, SUE, JON, JONF, BEN, SKR, CHI, LINH, TUONG, DAN, QUAI, BO, BOT, CONG, CHUOT, TUONGQ, kit14, medal, BORED, CHEER } from './ep14b_cast.js'; import { ghost, morph, xray, gadget } from './ep14b_power.js';")
head = rep(head, 'LEGSET, CW', 'LEGSET, ARMSET, setStyle, CW')
head = rep(head, './out/ep1/timeline.json', './out/ep14b/timeline.json')
head = re.sub(r"await Wd\.loadModels\(\[[^\]]*\]\);", "await Wd.loadModels(['wooden_crate_01', 'wooden_crate_02', 'wooden_barrels_01']);", head, count=1)
head = re.sub(r"const SETS = \{[^\n]*\n", "const SETS = {}; [\"nt\", \"tt\", \"lab\", \"gk\", \"qt\", \"tu\", \"kg\", \"tm\", \"cc\"].forEach((k) => { SETS[k] = new THREE.Group(); });\n", head, count=1)
head = rep(head, 'W / H, 0.08, 900)', 'W / H, 0.06, 2400)')
head = rep(head, 'const CHARS = [];', 'const CHARS = []; let GY = () => 0;')
head = rep(head, 'this.y = o.y ?? this.y0;', 'this.y = o.y ?? GY(x, z);')
sky = rep(sky, 'new THREE.SphereGeometry(900,', 'new THREE.SphereGeometry(1900,')
eng1 = re.sub(r"  LV = 0;.*?D\.userData\.eye = 0;\n", "  ST = {}; FLASH = 0;\n", eng1, count=1, flags=re.S)
eng1 = rep(eng1, "sea.position.y = sh.set === 'da' ? SEA_D : 0;", "sea.position.y = 0;")
eng1 = rep(eng1, "spec = merge(spec, ext);", "spec = merge(merge(spec, ext), o.over || {});")
eng2 = re.sub(r"const dir = sh\.set === 'ben' \? \[[^\]]*\] : \[[^\]]*\]; b\.position\.set\(\.\.\.dir\);", "b.position.set(0, -999, 0);", eng2, count=1)
eng1 = rep(eng1, "c.m.lookAt(camera.position.x, c.m.position.y, camera.position.z);", "c.m.lookAt(camera.position.x, c.m.getWorldPosition(new THREE.Vector3()).y, camera.position.z);")   # nhân vật đứng trên thuyền (nhóm cha lắc lư)
# --- máy quay nhiều mốc + ống kính ---
eng1 = rep(eng1, "const k = sh.ease === 'lin' ? u :", "const k = sh.kt ? ktK(sh, u) : sh.ease === 'lin' ? u :")
eng1 = rep(eng1, "camera.fov = sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50;", "camera.fov = sh.kfov ? arrAt(sh.kfov, k) : sh.fov ? lerp(sh.fov[0], sh.fov[1], k) : 50;")
eng1 = rep(eng1, "camera.up.set(0, 1, 0); camera.lookAt(cl);", "camera.up.set(0, 1, 0); camera.lookAt(cl); lensJit(sh, k, cl);")
eng1 = rep(eng1, "glare.position.copy(camera.position).addScaledVector(sdir, 700);", "glare.position.copy(camera.position).addScaledVector(sdir, 1500); glare.scale.setScalar(glare.scale.x > 700 ? glare.scale.x : glare.scale.x * 2.1);")
eng1 = rep(eng1, "function camAt(sh, u) {", "function camAt(sh, u) { if (sh.kt) return camKT(sh, u);")
eng1 = rep(eng1, "composer.addPass(grade);", """composer.addPass(grade);
// nét viền mực: vẽ trước cảnh bằng vật liệu pháp tuyến (ẩn nhân vật 2D, hạt, mưa) vào NDRT rồi dò mép
const NDRT = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), NMAT = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }), INKHIDE = [], INKALL = [];
const inkPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: NDRT.texture }, tD: { value: NDRT.depthTexture }, near: { value: 0.06 }, far: { value: 2400 }, px: { value: new THREE.Vector2(1.6 / W, 1.6 / H) }, amt: { value: 0.9 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tN, tD; uniform float near, far, amt; uniform vec2 px; varying vec2 vUv; float lin(vec2 u){ float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); } void main(){ vec4 c = texture2D(tDiffuse, vUv); float d0 = lin(vUv); vec3 n0 = texture2D(tN, vUv).xyz * 2.0 - 1.0; float ed = 0.0, en = 0.0; for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * px; float d = lin(vUv + o); ed = max(ed, abs(d - d0) / min(d, d0)); en = max(en, 1.0 - dot(n0, texture2D(tN, vUv + o).xyz * 2.0 - 1.0)); } float e = max(smoothstep(0.035, 0.09, ed), smoothstep(0.45, 0.8, en) * step(d0, 220.0)) * (1.0 - smoothstep(260.0, 700.0, d0)); gl_FragColor = vec4(mix(c.rgb, vec3(0.06, 0.06, 0.09), e * amt), c.a); }' });
composer.passes.splice(1, 0, inkPass); inkPass.uniforms.tN.value = NDRT.texture; inkPass.uniforms.tD.value = NDRT.depthTexture;
function inkPrepass() { if (!INKHIDE.length) { scene.traverse((o) => { if (o.isSprite || o.isLine || o.isLineSegments || o.isPoints || o.userData.noInk) INKHIDE.push(o); else if (o.isMesh && !CHARS.some((c) => c.m === o)) INKALL.push([o, o.material]); }); CHARS.forEach((c) => { c.nd = new THREE.MeshBasicMaterial({ map: c.tex, alphaTest: 0.4, color: '#8080ff' }); }); }
  const vis = INKHIDE.map((o) => o.visible); INKHIDE.forEach((o) => { o.visible = false; }); INKALL.forEach(([o]) => { o.material = NMAT; }); CHARS.forEach((c) => { c.om = c.m.material; c.m.material = c.nd; });
  renderer.setRenderTarget(NDRT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
  INKHIDE.forEach((o, i) => { o.visible = vis[i]; }); INKALL.forEach(([o, m]) => { o.material = m; }); CHARS.forEach((c) => { c.m.material = c.om; }); }""")
# --- gộp khung con: nhoè chuyển động + độ sâu trường ảnh ---
eng1 = rep(eng1, "window.renderAt = (t) => {", "const renderCore = (t) => {")
assert eng2.count("  composer.render();\n};") == 1
eng2 = eng2.replace("  composer.render();\n};", """  inkPrepass(); composer.render();
};
const accC = document.createElement('canvas'); accC.width = W; accC.height = H; accC.style.cssText = 'position:absolute;left:0;top:0'; stage.insertBefore(accC, renderer.domElement.nextSibling); const accG = accC.getContext('2d');
renderer.shadowMap.autoUpdate = false;
const SHOTT0 = (t) => { let a = 0; for (const s of SHOTS) if (t >= s.t - 1e-6) a = s.t; return a; };
window.renderAt = (t) => { const N = NSUB > 1 ? subN(t) : 1; for (let i = 0; i < N; i++) { SUBI = i; SUB = N > 1 ? lensP(N, i) : null; renderer.shadowMap.needsUpdate = i === 0; renderCore(Math.max(SHOTT0(t), t - SHUT * (1 - (i + 1) / N))); accG.globalAlpha = 1 / (i + 1); accG.drawImage(renderer.domElement, 0, 0); } accG.globalAlpha = 1; };""")
if O3D:
    head = rep(head, "import * as Wd from './world.js';", "import * as Wd from './world.js';\nimport { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';\nimport * as O3 from '../vendor/open-3d-skills/skills/threejs-scene/assets/starter/kit.js';")
    head = rep(head, "renderer.toneMapping = THREE.NeutralToneMapping;", "renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;")
    eng1 = rep(eng1, "function inkPrepass() {", """class SelGTAO extends GTAOPass { overrideVisibility() { super.overrideVisibility(); this.scene.traverse((o) => { if (o.userData.noAO || o.userData.noInk || o.isSprite || o.isLine || o.isLineSegments || o.isPoints || (o.material && o.material.transparent) || CHARS.some((c) => c.m === o)) o.visible = false; }); } }
const gtao = new SelGTAO(scene, camera, W, H); gtao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.5, thickness: 1.2, scale: 1.0, samples: 16 }); gtao.updatePdMaterial({ radius: 6, rings: 2, samples: 16 }); gtao.blendIntensity = 0.95; composer.passes.splice(1, 0, gtao);
function inkPrepass() {""")
if O3D:
    head = head.replace('W / H, 0.06, 2400)', 'W / H, 0.1, 90)'); eng1 = eng1.replace('near: { value: 0.06 }, far: { value: 2400 }', 'near: { value: 0.1 }, far: { value: 90 }')
out = head + '\n' + sky + '\n' + body + '\n' + eng1 + upd + eng2
# --- v2 (theo skill nguoi-que-3d-short): màu kiểu kênh mẫu ---
out = rep(out, "sat: { value: 1.12 }", "sat: { value: 1.25 }")   # tập 11
out = rep(out, "c += vec3(0.012, 0.0, 0.03) * (1.0 - smoothstep(0.0, 0.45, l));", "c = pow(max(c, 0.0), vec3(0.86)); c += vec3(0.03, 0.03, 0.085) * (1.0 - smoothstep(0.0, 0.4, l));")
out = rep(out, "hemi.color.set('#cfe0ff'); hemi.groundColor.set('#6b6258');", "hemi.color.set(M.hemiC || '#cfe0ff'); hemi.groundColor.set(M.hemiG || '#6b6258');")
out = rep(out, "camera.lookAt(cl); lensJit(sh, k, cl);", "camera.lookAt(cl); shotFX(sh, cl); lensJit(sh, k, cl);")
out = rep(out, "composer.passes.splice(1, 0, inkPass);", '''composer.passes.splice(1, 0, inkPass);
// nhoè hậu cảnh theo độ sâu (dùng chung độ sâu của nét mực; thẻ nhân vật có alphaTest nên viền người không bị loang)
const dofPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, near: { value: 0.06 }, far: { value: 2400 }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 6 }, cinf: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse, tD; uniform float near, far, focus, cinf; uniform vec2 px; varying vec2 vUv; float lin(vec2 u){ float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); } float coc(float d){ return min(24.0, cinf * abs(1.0 - focus / d) * (d < focus ? 1.2 : 1.0)); } void main(){ vec4 c0 = texture2D(tDiffuse, vUv); float d0 = lin(vUv), r0 = coc(d0); if (cinf < 0.5 || r0 < 0.6) { gl_FragColor = c0; return; } vec3 acc = c0.rgb; float wsum = 1.0; for (int i = 0; i < 40; i++) { float fi = float(i); float r = sqrt((fi + 0.5) / 40.0) * r0; float a = fi * 2.39996; vec2 o = vec2(cos(a), sin(a)) * r; vec2 u = vUv + o * px; float ds = lin(u); float w = (ds < d0 * 0.97 && coc(ds) < r) ? 0.0 : 1.0; acc += texture2D(tDiffuse, u).rgb * w; wsum += w; } gl_FragColor = vec4(acc / wsum, c0.a); }' });
composer.passes.splice(2, 0, dofPass); dofPass.uniforms.tD.value = NDRT.depthTexture;''')
out = rep(out, "bloom.strength = sh.set === 'cut' ? 0.22 : M.lamp ? 0.5 : 0.24; grade.uniforms.vig.value = sh.set === 'cut' ? 0.2 : 0.34;", "bloom.strength = M.lamp ? 0.3 : 0.2; bloom.threshold = 1.3; grade.uniforms.vig.value = 0.22;")
out = rep(out, "sun.position.copy(sdir).multiplyScalar(60).add(new THREE.Vector3(0, 0, sh.set === 'ben' ? 2 : 0)); sun.target.position.set(0, 0, sh.set === 'ben' ? 2 : 0);", "{ const c = (globalThis.SUNC && SUNC[sh.set]) || [0, 0, 0]; sun.position.copy(sdir).multiplyScalar(110).add(new THREE.Vector3(...c)); sun.target.position.set(...c); }")
out = rep(out, "left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }", "left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 }")
TOON = '--toon' in sys.argv   # --toon: tô bóng kiểu hoạt hình 3 nấc sáng
if TOON: out += """
{ const gm = new THREE.DataTexture(new Uint8Array([84, 84, 84, 255, 255, 255, 255, 255]), 2, 1); gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true; const done = new Map();
  scene.traverse((o) => { if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial || o.material.isMeshPhysicalMaterial) return; const m = o.material; if (!done.has(m)) done.set(m, new THREE.MeshToonMaterial({ color: m.color, map: m.map, normalMap: m.normalMap, normalScale: m.normalMap ? new THREE.Vector2(0.9, 0.9) : undefined, gradientMap: gm, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors })); o.material = done.get(m); }); }
"""
from litcards import litcards; out = litcards(out, emis=0.5); out = rep(out, 'c.m.material.color.copy(tint); c.m.material.emissive.copy(tint);', 'c.m.material.color.copy(tint).multiplyScalar(M.cardK ?? 0.5); c.m.material.emissive.copy(tint);')   # tập 11: nhân vật nhận ánh sáng + bóng theo hướng nắng + bóng tiếp đất
from cine import cine; out = cine(out)
out = rep(out, 'let WORDS = TL.words;', 'let WORDS = (' + io.open(D / 'ep14_words.js', encoding='utf-8').read().strip() + ')(TL.words);')
io.open(D / 'ep14b.js', 'w', encoding='utf-8', newline='\n').write(out + '\nwindow.__dbg = { scene, camera, THREE };\n')
html = io.open(D / 'ep1.html', encoding='utf-8').read().replace('./ep1.js', './ep14b.js')
io.open(D / 'ep14b.html', 'w', encoding='utf-8', newline='\n').write(html)
for bad in ['FLEET', 'THOVAR', 'SETS.ben', 'SETS.da', 'LVD', 'DRIP', 'SAIL']:
    if re.search(r'\b' + re.escape(bad) + r'\b', out): print('CON SOT:', bad)
print('ok', len(out))
