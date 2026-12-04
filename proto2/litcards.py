"""Vá engine (chuỗi ep1.js đã ghép) cho nhân vật nhận ánh sáng + bóng tiếp đất — theo skill nguoi-que-3d-short:
"Thẻ nhân vật phải nhận bóng và ánh sáng của cảnh (không tự phát sáng), có bóng tiếp đất hình bầu dục ngay dưới chân."
Dùng trong build_epN.py:  from litcards import litcards; out = litcards(out)
"""

def litcards(out, emis=0.58, blob=0.62):
    def rep(a, b):
        nonlocal out
        assert out.count(a) == 1, ('litcards: khong thay', a[:70], out.count(a))
        out = out.replace(a, b)
    # 1) thẻ nhân vật: Lambert nhận đèn + nhận bóng; phần "tự sáng" giữ mặt không tối quá (sàn ~0.6 + đèn cảnh cộng thêm)
    rep("const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4 }));",
        "const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: %s })); m.receiveShadow = true;" % emis)
    # 1b) tô bóng trên thẻ theo hướng nguồn sáng chính (cardshade): phía xa nắng tối đi, phía trên sáng hơn chút
    rep("const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), new THREE.MeshLambertMaterial(",
        "const m = new THREE.Mesh(new THREE.PlaneGeometry(Hc * CW / BASE_H, Hc * CH / BASE_H), cardShade(new THREE.MeshLambertMaterial(")
    rep("emissiveIntensity: %s })); m.receiveShadow = true;" % emis, "emissiveIntensity: %s }))); m.receiveShadow = true;" % emis)
    rep("function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {",
        "const KEYU = { value: new THREE.Vector2(0, 0.28) };\n"
        "function cardShade(mat) { mat.onBeforeCompile = (sh) => { sh.uniforms.uKey = KEYU; sh.fragmentShader = 'uniform vec2 uKey;\\n' + sh.fragmentShader"
        ".replace('#include <map_fragment>', '#include <map_fragment>\\n float cardK = mix(1.0, 1.0 - uKey.y, smoothstep(-0.25, 0.7, -(vMapUv.x * 2.0 - 1.0) * 3.6 * uKey.x)) * (0.94 + 0.1 * vMapUv.y); diffuseColor.rgb *= cardK;')"
        ".replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\\n totalEmissiveRadiance *= cardK;'); }; return mat; }\n"
        "function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {")
    rep("  camera.updateMatrixWorld(); const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);",
        "  camera.updateMatrixWorld(); const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);\n"
        "  { const sd = sun.position.clone().sub(sun.target.position); sd.y = 0; sd.normalize(); KEYU.value.set(Math.max(-1, Math.min(1, sd.dot(camR) * 2.6)), sun.intensity > 1.2 ? 0.18 : 0.1); setStyle({ lightX: KEYU.value.x, celK: Math.min(1.3, 0.35 + sun.intensity / 3.2) }); }")
    # 2) bóng tiếp đất: vệt bầu dục xanh tím mờ dưới chân (không vẽ nét mực)
    rep("  m.castShadow = true; parent.add(m);",
        "  m.castShadow = true; parent.add(m);\n  const blobM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: BLOBTEX, color: '#241a4a', transparent: true, opacity: %s, depthWrite: false })); blobM.rotation.x = -Math.PI / 2; blobM.userData.noInk = true; blobM.renderOrder = 1; parent.add(blobM);" % blob)
    rep("  const c = { m, tex, ctx, specs,", "  const c = { m, blobM, tex, ctx, specs,")
    rep("function makeChar(parent, base, variants, Hc = 2.9, seatY = null) {",
        "const BLOBTEX = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t; })();\nfunction makeChar(parent, base, variants, Hc = 2.9, seatY = null) {")
    # 3) mỗi khung: màu tự sáng theo tông cảnh; đặt bóng tiếp đất dưới chân
    rep("    c.m.visible = c.on; if (!c.on) return;", "    c.m.visible = c.on; c.blobM.visible = c.on && !c.seated; if (!c.on) return;")
    rep("    c.m.material.color.copy(tint);", "    c.m.material.color.copy(tint); c.m.material.emissive.copy(tint);")
    rep("    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);",
        "    c.m.position.set(c.x, c.y + c.off + (sy - 1) * (c.seated ? 0.15 * c.Hc : c.footD) + hp * c.hop, c.z);\n    c.blobM.position.set(c.x, c.y + 0.02, c.z + 0.05); c.blobM.scale.set(c.Hc * 0.3 * (1 - hp * c.hop * 0.4), c.Hc * 0.13, 1);")
    return out
