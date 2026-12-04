import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
exec(open(__P2__ + 'ep15_va3.py',encoding='utf-8').read().split("ed('ep15_setbody.js'")[0])
ed('asm_ep15.py',[("wr('ep15_set.js', common","assert 'DUM.position.set(x, o.y || 0, z)' in common; common = common.replace('DUM.position.set(x, o.y || 0, z)', 'DUM.position.set(x, q[3] ?? (o.y || 0), z)')\nwr('ep15_set.js', common")])
ed('ep15_setbody2.js',[
 ("['stone_largeA', -12, 8, 6], ['rock_largeB', 13, 7, 6], ['stump_old', 16, 12, 9], ['log_large', -17, 10, 7]]","['stone_largeA', -13, 3, 5], ['rock_largeB', 13, 2, 5], ['stump_old', 19, 8, 8], ['log_large', -20, 6, 12]]"),
 ("h, i * 1.3, i < 4));","h, i * 1.3, true));"),
 ("? [x, z, RNG(0.5, 1.1)] : null; if (Math.abs(x) < 4.2 && z > 7) return R13() < 0.7 ? [x, z, RNG(0.5, 1.0)] : null;","? [x, z, RNG(0.5, 1.2), hgt(x, z) - 0.05] : null; if (Math.abs(x) < 3.4 && z > 7) return R13() < 0.8 ? [x, z, RNG(0.5, 1.1), hgt(x, z) - 0.05] : null;"),
 ("Math.min(6.5, 1.4 + (k - 1) * 4.2) * RNG(0.7, 1.15)]; }","Math.min(6.5, 1.4 + (k - 1) * 4.2) * RNG(0.7, 1.15), hgt(x, z) - 0.1]; }"),
 ("Array.from({ length: 44 }, (_, i) => { const x = RNG(-13, 13), z = shore(x) + RNG(0.2, 12), s = RNG(0.7, 1.5);","Array.from({ length: 30 }, (_, i) => { const x = RNG(-13, 13), z = shore(x) + RNG(0.2, Math.abs(x) < 4.5 ? 7 : 12), s = RNG(0.45, 0.9);"),
 ("x = s * (k < 26 ? RNG(4.4, 7) : RNG(7, 20)); if (k < 26 && (z < 5 || z > 11)) continue;","x = s * (k < 44 ? (z > 8 ? RNG(2.7, 4.4) : RNG(5.2, 8)) : RNG(7, 20)); if (k < 44 && z > 12) continue;"),
 ("const h = k < 26 ? RNG(2.4, 4.6)","const h = k < 44 ? RNG(2.2, 4.8)"),
 ("P('weathered_planks', [4, 1], { color: '#8a6a4a' }), 0, 1.3, 0, 24)","BUMP('weathered_planks', [4, 1], '#c49a68'), 0, 1.3, 0, 24)"),
 ("br = P('medieval_red_brick', [16, 10], { color: '#8f9a84' })","br = BUMP('medieval_red_brick', [16, 24], '#93a488'); br.emissive = new THREE.Color('#1d2e26'); br.emissiveIntensity = 1; for (let k = 0; k < 4; k++) PL(CG, '#8fe0bc', 9, 0, 4.6, 8 - k * 14, 26, 1.1); const st0 = 0"),
 (", st = BUMP('stacked_stone_wall', [22, 1.4], '#6f7a6a'); const tn",", st = BUMP('stacked_stone_wall', [22, 1.4], '#6f7a6a'); const tn"),
 ("kn(HM, 'detail-dumpster-open', -8.6, 0, -8.6, 7.4, 0.3); kn(HM, 'dumpster', 8.8, 0, -15, 7.6, -1.5);","kn(HM, 'detail-dumpster-open', -10.0, 0, -8.6, 8.5, 1.5, true); kn(HM, 'dumpster', 10.2, 0, -14, 9, -1.5, true);"),
 ("paint('#f0bd4a', { roughness: 0.35, emissive: '#7a4c10', emissiveIntensity: 0.55 }), GOLDD = paint('#c08c34', { roughness: 0.45, emissive: '#5a3610', emissiveIntensity: 0.5 })","paint('#ffd46a', { roughness: 0.35, emissive: '#7a4c10', emissiveIntensity: 0.22 }), GOLDD = paint('#b07a34', { roughness: 0.45, emissive: '#5a3610', emissiveIntensity: 0.22 }), NAVY = paint('#33407a', { roughness: 0.9 })"),
 ("{ const t = group(th, 0, 4.2, -0.6);","box(th, 17, 15, 1.2, NAVY, 0, 7.5, -4.4); [-8.4, 8.4].forEach((x) => { cyl(th, 0.7, 0.8, 16, GOLD, x, 8, -4.2, 18); sph(th, 1.0, GOLD, x, 16.6, -4.2); }); box(th, 17.6, 0.9, 1.6, GOLD, 0, 15.2, -4.3); for (let k = 0; k < 16; k++) { const a = k / 15 * Math.PI, b = box(th, 0.3, 5.4, 0.2, GOLDD, Math.cos(a) * 5.0, 8.4 + Math.sin(a) * 4.6, -3.7); b.rotation.z = a - Math.PI / 2; } { const t = group(th, 0, 4.2, -0.6);"),
 ("cyl(g, 1.5, 1.7, h, GOLD, k * 3.1,","cyl(g, 1.5, 1.7, h, k % 2 ? STO : GOLD, k * 3.1,"),
])
s=io.open(D+'ep15_setbody2.js',encoding='utf-8').read()
s=s.replace("26, 1.1); const st0 = 0, st = BUMP","26, 1.1); const st = BUMP"); io.open(D+'ep15_setbody2.js','w',encoding='utf-8',newline='\n').write(s)
ed('ep15_setbody.js',[
 ("[-1, 1].forEach((s) => { const S = new THREE.Shape(); S.moveTo(0, 6.6); S.lineTo(s * 3.4, 6.6); S.quadraticCurveTo(s * 3.2, 0, s * 4.0, -5); S.lineTo(s * 2.2, -5.4); S.quadraticCurveTo(s * 1.4, 1, 0, 6.6); const c = mesh(w, new THREE.ExtrudeGeometry(S, { depth: 0.3, bevelEnabled: false }), paint('#b84a3a', { side: THREE.DoubleSide }), -s * 0 + s * 5.4, 0, 0.7); });","[-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) { const c = cyl(w, 0.42, 0.5 + k * 0.03, 12.6, paint(['#b84a3a', '#a03e32'][k % 2]), s * (6.2 + k * 0.62), 0.5, 1.0 + (k % 2) * 0.18, 12); c.rotation.z = s * (5 - k) * 0.012; } box(w, 3.8, 0.4, 1.0, paint('#e8c890'), s * 7.8, -2.4, 1.1); });"),
 ("crackLines(NY, 0, -3, 22,","pool(NY, 0, 4, 11, '#ff9a5a', 0.2, 0.03); pool(NY, 0, -16, 14, '#ffb070', 0.22, 0.03); crackLines(NY, 0, -3, 22,"),
])
ed('ep15_moods.js',[("hemiG: '#1e3a4a', fog: 0.012","hemiG: '#1e3a4a', fog: 0.006")])
ed('ep15_shots_duyet.js',[("[0.5, 0.7, 11.0], [0.2, 1.7, -2], 50","[0.3, 0.75, 12.4], [0.3, 1.1, 7.6], 50"),("cw(C15.d0, 13.2, 6.4, {}, 0); cw(C15.d1, 15, 3.2, { view: 'front' }, 0);","cw(C15.d0, 12.4, 7.4, {}, 0); cw(C15.d1, 13.0, 3.4, { view: 'front' }, 0);"),("N0(C15.thA, 8.4, 7.2, [12, 9], 'shrug', 'down', W_, {}); N0(C15.vol, 7.0, 4.6, [10, 8]);","N0(C15.thA, 7.9, 6.4, [9, 13], 'shrug', 'down', W_, {}); N0(C15.vol, 6.9, 3.6, [9, 12]);")])
