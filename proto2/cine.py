"""Vá engine cho hình "điện ảnh" (từ tập 14 bản nâng cấp): viền sáng sau lưng nhân vật, bóng kẽ, chuyển sáng mềm,
chỉnh màu theo từng không khí (vùng tối / vùng sáng riêng), bụi bay, cỏ cây trong gió.
Dùng trong build: from cine import cine; out = cine(out)"""

def cine(out):
    def rep(a, b, n=1):
        nonlocal out
        assert out.count(a) == n, ('cine: khong thay', a[:80], out.count(a))
        out = out.replace(a, b)
    # 1) viền sáng: dải mảnh nằm BÊN TRONG nét mực, phía có đèn sau lưng
    rep("sh.uniforms.uKey = KEYU; sh.fragmentShader = 'uniform vec2 uKey;\\n' + sh.fragmentShader",
        "sh.uniforms.uKey = KEYU; sh.uniforms.uRimC = RIMC; sh.uniforms.uRimD = RIMD; sh.fragmentShader = 'uniform vec2 uKey; uniform vec3 uRimC; uniform vec2 uRimD;\\n' + sh.fragmentShader")
    rep("totalEmissiveRadiance *= cardK;'); }; return mat; }",
        "totalEmissiveRadiance *= cardK; { float rA = texture2D(map, vMapUv + uRimD * 0.0085).a, rB = texture2D(map, vMapUv + uRimD * 0.0165).a, rC = texture2D(map, vMapUv + uRimD * 0.028).a; float rim = clamp(rA - rB, 0.0, 1.0) + 0.4 * clamp(rB - rC, 0.0, 1.0); totalEmissiveRadiance += uRimC * rim; }'); }; return mat; }")
    rep("const KEYU = { value: new THREE.Vector2(0, 0.28) };", "const KEYU = { value: new THREE.Vector2(0, 0.28) }, RIMC = { value: new THREE.Vector3(0, 0, 0) }, RIMD = { value: new THREE.Vector2(1, 0.4) };")
    rep("setStyle({ lightX: KEYU.value.x, celK: Math.min(1.3, 0.35 + sun.intensity / 3.2) }); }",
        "setStyle({ lightX: KEYU.value.x, celK: Math.min(1.3, 0.35 + sun.intensity / 3.2) });\n"
        "    const cf = camera.getWorldDirection(new THREE.Vector3()); cf.y = 0; cf.normalize(); const back = Math.max(0, sd.dot(cf)); const R0 = (ST && ST.rim) || M.rim; const rc = new THREE.Color(R0 ? R0[0] : M.sun[0]), rk = R0 ? R0[1] : (0.12 + 0.75 * back) * Math.min(1, sun.intensity / 3); RIMC.value.set(rc.r * rk, rc.g * rk, rc.b * rk); const sx = R0 && R0[2] !== undefined ? R0[2] : (Math.abs(KEYU.value.x) < 0.15 ? 0.7 : Math.sign(KEYU.value.x)); RIMD.value.set(sx, 0.55).normalize(); }")
    # 2) chuyển sáng–tối mềm có ba tầng thay cho hai nấc cứng
    i = out.index("const gm = new THREE.DataTexture("); j = out.index("const done = new Map();", i)
    out = out[:i] + "const gmA = new Uint8Array(128 * 4); for (let i = 0; i < 128; i++) { const x = i / 127, ss = (a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; const v = Math.round(58 + 62 * ss(0.22, 0.5) + 135 * ss(0.44, 0.66)); gmA.set([v, v, v, 255], i * 4); } const gm = new THREE.DataTexture(gmA, 128, 1); gm.minFilter = gm.magFilter = THREE.LinearFilter; gm.needsUpdate = true; " + out[j:]
    # 3) bóng kẽ (AO) ngay trong lượt nét mực: so trung bình 1/độ sâu của cặp điểm đối xứng
    rep("float e = max(smoothstep(0.035, 0.09, ed), smoothstep(0.45, 0.8, en) * step(d0, 220.0)) * (1.0 - smoothstep(260.0, 700.0, d0)); gl_FragColor = vec4(mix(c.rgb, vec3(0.06, 0.06, 0.09), e * amt), c.a); }'",
        "float e = max(smoothstep(0.035, 0.09, ed), smoothstep(0.45, 0.8, en) * step(d0, 220.0)) * (1.0 - smoothstep(120.0, 420.0, d0)); "
        "float ao = 0.0, w0 = 1.0 / d0; if (d0 < 160.0) { for (int k = 0; k < 14; k++) { float fk = float(k), a = fk * 2.399, r = (0.16 + 0.075 * fk) * 1.07 / d0; r = min(r, 0.06); vec2 o2 = vec2(cos(a) * r * 1.78, sin(a) * r); float wv = 0.5 * (1.0 / lin(vUv + o2) + 1.0 / lin(vUv - o2)); float df = (wv - w0) / w0; ao += smoothstep(0.003, 0.04, df) * (1.0 - smoothstep(0.09, 0.24, df)); } ao = min(1.0, ao / 14.0 * 1.9); } "
        "vec3 cc = c.rgb * mix(vec3(1.0), vec3(0.40, 0.38, 0.58), ao * aoK); gl_FragColor = vec4(mix(cc, inkC, e * amt), c.a); }'")
    rep("uniform sampler2D tDiffuse, tN, tD; uniform float near, far, amt;", "uniform sampler2D tDiffuse, tN, tD; uniform float near, far, amt, aoK; uniform vec3 inkC;")
    rep("amt: { value: 0.9 } }", "amt: { value: 0.82 }, aoK: { value: 0.85 }, inkC: { value: new THREE.Vector3(0.07, 0.045, 0.1) } }")
    # 4) chỉnh màu theo không khí
    rep("sat: { value: 1.25 }, con: { value: 1.06 }, vig: { value: 0.3 } }", "sat: { value: 1.25 }, con: { value: 1.06 }, vig: { value: 0.3 }, uLift: { value: new THREE.Vector3(0.03, 0.03, 0.085) }, uSh: { value: new THREE.Vector3(1, 1, 1) }, uHi: { value: new THREE.Vector3(1, 1, 1) }, uT: { value: 0 } }")
    rep("uniform float sat, con, vig; varying vec2 vUv;", "uniform float sat, con, vig, uT; uniform vec3 uLift, uSh, uHi; varying vec2 vUv;")
    rep("vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat);", "vec2 cd = vUv - 0.5; float r2 = dot(cd, cd); vec3 c = vec3(texture2D(tDiffuse, vUv + cd * r2 * 0.006).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - cd * r2 * 0.006).b); float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat);")
    rep("c += vec3(0.03, 0.03, 0.085) * (1.0 - smoothstep(0.0, 0.4, l));", "c = mix(c * uSh, c, smoothstep(0.02, 0.5, l)); c *= mix(vec3(1.0), uHi, smoothstep(0.4, 0.95, l)); c += uLift * (1.0 - smoothstep(0.0, 0.4, l));")
    rep("bloom.strength = M.lamp ? 0.3 : 0.2; bloom.threshold = 1.3; grade.uniforms.vig.value = 0.22;",
        "{ const G = M.grade || {}; bloom.strength = G.bloom ?? 0.26; bloom.threshold = G.bth ?? 1.1; bloom.radius = 0.7; const gu = grade.uniforms; gu.vig.value = G.vig ?? 0.3; gu.sat.value = G.sat ?? 1.2; gu.con.value = G.con ?? 1.08; gu.uLift.value.set(...(G.lift || [0.03, 0.03, 0.085])); gu.uSh.value.set(...(G.sh || [0.92, 0.95, 1.08])); gu.uHi.value.set(...(G.hi || [1.03, 1.0, 0.95])); inkPass.uniforms.aoK.value = G.ao ?? 0.85; }")
    return out
