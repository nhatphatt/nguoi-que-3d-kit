import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D=__P2__ + ''
def ed(p, reps):
    s=io.open(D+p,encoding='utf-8').read()
    for a,b in reps:
        assert a in s,(p,a[:90]); s=s.replace(a,b)
    io.open(D+p,'w',encoding='utf-8',newline='\n').write(s)
ed('ep15_setbody.js',[
 ("const RNG = (a, b)", """// chùm sáng mềm (tấm luôn quay về máy) thay hình nón cạnh cứng
const SOFTT = canvasTex(256, 512, (g) => { g.clearRect(0, 0, 256, 512); const im = g.createImageData(256, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) { const v = y / 511, hw = 0.06 + 0.42 * v, d = Math.abs(x / 255 - 0.5) / hw, a = Math.max(0, 1 - d * d) ** 2 * (1 - v) ** 0.8 * (v < 0.03 ? v / 0.03 : 1) * (1 - 0.25 * v), k = (y * 256 + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * a; } g.putImageData(im, 0, 0); });
const SOFTS = []; const softCone = (p, x, yTop, z, h, r, col, op) => { const m = plane(p, r * 2.4, h, new THREE.MeshBasicMaterial({ map: SOFTT, color: col, transparent: true, opacity: op * 2.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), x, yTop - h / 2, z); m.userData.noInk = true; m.renderOrder = 4; m.castShadow = false; SOFTS.push(m); return m; };
const RNG = (a, b)"""),
 ("lightCone(", "softCone("),
 ("const st = P('metal_plate', [1, 1], { color: '#c2c9d6' }), dk = paint('#8e97a8', { roughness: 0.5 })", "const st = BUMP('metal_plate_02', [0.5, 0.5], '#b4bfd2'), dk = paint('#8793aa', { roughness: 0.5 })"),
 ("rubble(NY, 240, 0, -3, 8, 9, 0.1, 1.1,", "rubble(NY, 260, 0, -4, 7.6, 7, 0.06, 0.5,"),
 ("rubble(NY, 90, 9.6, -9, 4, 9, 0.1, 0.9,", "rubble(NY, 90, 10, -10, 3.4, 8, 0.1, 0.8,"),
 ("BUMP('asphalt_02', [8, 40], '#57536a')", "BUMP('asphalt_02', [8, 40], '#746c74')"),
 ("for (let k = 0; k < 12; k++) kn(NY, 'low-detail-building-' + 'abcdefg'[k % 7], -70 + k * 13,", "for (let k = 0; k < 12; k++) if (k < 4 || k > 6) kn(NY, 'low-detail-building-' + 'abcdefg'[k % 7], -70 + k * 13,"),
 ("new THREE.CircleGeometry(12, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd890').multiplyScalar(1.45), fog: false }), 1, 24, -262)", "new THREE.CircleGeometry(11, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(1.5), fog: false }), 0, 17, -262)"),
 ("flare(NY, 1, 24, -258, 44,", "flare(NY, 0, 17, -258, 50,"),
 ("kn(BP, ['whisk', 'utensil-spoon', 'rollingPin', 'utensil-fork'][k], -13 + k * 1.5, 11, -16.6, 2.4, 0)", "kn(BP, ['whisk', 'utensil-spoon', 'rollingPin', 'utensil-fork'][k], -24 + k * 2.6, 6.2, -12, 2.2, k, true)"),
 ("['honey', -13.4, 1.4]", "['honey', -13.4, 1.6]"),
 ("-12.6 + (k % 2) * 0.5, 0.7, k, true)", "-12.6 + (k % 2) * 0.5, 0.7, k, true)"),
])
ed('ep15_setbody2.js',[
 ("lightCone(", "softCone("),
 (" kn(CV, 'soda-can-crushed', -14, hgt(-14, 3.4), 3.4, 4.4, 0.6);", ""),
 ("const k = spot(x, z); if (k < 1) return R13() < 0.1 ? [x, z, 1.0] : null; if (Math.abs(x) < 5 && z > 8) return R13() < 0.16 ? [x, z, 0.9] : null;", "const k = spot(x, z); if (k < 1) return R13() < 0.5 ? [x, z, RNG(0.5, 1.1)] : null; if (Math.abs(x) < 4.2 && z > 7) return R13() < 0.7 ? [x, z, RNG(0.5, 1.0)] : null;"),
 ("grassField(CV, 9000,", "grassField(CV, 16000,"),
 ("const s = k % 2 ? 1 : -1, x = s * RNG(7, 22), z = RNG(-3, 14);", "const s = k % 2 ? 1 : -1, z = RNG(-3, 14), x = s * (k < 26 ? RNG(4.4, 7) : RNG(7, 20)); if (k < 26 && (z < 5 || z > 11)) continue;"),
 ("const h = RNG(4, 9.5); BL.push", "const h = k < 26 ? RNG(2.4, 4.6) : RNG(4, 9.5); BL.push"),
 ("for (let k = 0; k < 24; k++) kn(CV, ['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e', 'low-detail-building-a', 'low-detail-building-c', 'low-detail-building-g'][k % 8], -190 + k * 16.5, -4, -190 - (k % 3) * 22, 62 + (k * 53) % 70, k * 0.8);",
  """{ const skl = (nt) => canvasTex(2048, 700, (g) => { g.clearRect(0, 0, 2048, 700); for (let l = 0; l < 3; l++) { let x = -20, k = l * 40 + 3; while (x < 2060) { k++; const bw = 44 + hash(k) * 70, c = Math.exp(-(((x - 1024) / 620) ** 2)), bh = 120 + (2 - l) * 70 + hash(k, 4) * (190 + 150 * c), y = 700 - bh; g.fillStyle = (nt ? ['#16204f', '#1d2a63', '#263478'] : ['#8a9ab0', '#a4b0bc', '#bcc4c4'])[2 - l]; g.fillRect(x, y, bw, bh); const q = k % 5; if (q === 0) { g.beginPath(); g.moveTo(x + bw * 0.1, y); g.lineTo(x + bw / 2, y - 70); g.lineTo(x + bw * 0.9, y); g.fill(); g.fillRect(x + bw / 2 - 3, y - 120, 6, 60); } else if (q === 1) { g.fillRect(x + bw * 0.2, y - 26, bw * 0.6, 30); g.fillRect(x + bw * 0.35, y - 50, bw * 0.3, 30); } else if (q === 2) g.fillRect(x + bw * 0.45, y - 46, 6, 50); g.fillStyle = nt ? 'rgba(8,12,50,.35)' : 'rgba(60,80,120,.18)'; g.fillRect(x + bw * 0.66, y, bw * 0.34, bh); for (let yy = y + 12; yy < 690; yy += 15) for (let xx = x + 7; xx < x + bw - 8; xx += 12) { const h = hash(xx * 3 + yy, l); if (nt ? h < 0.42 : h < 0.75) { g.fillStyle = nt ? (h < 0.2 ? '#ffd88a' : '#ffb86a') : 'rgba(80,100,140,.28)'; g.fillRect(xx, yy, 6, 8); } } x += bw + 4; } } }); CVX.skyD = plane(CV, 330, 112, new THREE.MeshBasicMaterial({ map: skl(0), transparent: true, fog: false, color: '#e8e0cc' }), 0, 48, -200); CVX.skyN = plane(CV, 330, 112, new THREE.MeshBasicMaterial({ map: skl(1), transparent: true, fog: false }), 0, 48, -200); [CVX.skyD, CVX.skyN].forEach((m) => { m.userData.noInk = true; m.castShadow = false; m.renderOrder = -1; }); }"""),
 ("26, 64, -172, false)", "26, 74, -230, false)"), ("CVX.moon.position.set(26, 64, -170)", "CVX.moon.position.set(26, 74, -228)"),
 ("m = P('metal_plate', [1, 1], { color: '#c8d2e0' }); const r = mesh(g, ROCKG[1], m, 0, 0.5, 0); r.scale.set(1.0, 0.9, 0.7);", "m = paint('#b8c6dc', { roughness: 0.4, emissive: '#3a6a9a', emissiveIntensity: 0.5 }); const r = mesh(g, ROCKG[1], m, 0, 0.55, 0); r.scale.set(1.25, 1.1, 0.9);"),
 ("['planks', 1.6, -4, 3]", "['planks', 1.6, -4, 2.4]"), ("h, i, i === 1); if (m) m.rotation.z = 0.3;", "h, i, i < 2); if (m) m.rotation.z = 0.12;"),
 ("const GOLD = metal('#e8b84a', { roughness: 0.32 }), GOLDD = metal('#b8862e', { roughness: 0.45 }), STO", "const GOLD = paint('#f0bd4a', { roughness: 0.35, emissive: '#7a4c10', emissiveIntensity: 0.55 }), GOLDD = paint('#c08c34', { roughness: 0.45, emissive: '#5a3610', emissiveIntensity: 0.5 }), STO"),
 ("for (let i = 2; i < 11; i += 2) { const c = plane(HM,", "for (let i = 3; i < 10; i += 3) { const c = plane(HM,"),
])
ed('ep15_moods.js',[("hemiC: '#8f86e8', hemiG: '#a8705a'","hemiC: '#a49ad8', hemiG: '#b0805f'"),("hemi: 0.4, hemiC: '#5a9a94', hemiG: '#2a3a2a'","hemi: 0.62, hemiC: '#5a9a94', hemiG: '#7aa088'")])
ed('ep15_update.js',[("{ const U = ST; WN","{ const U = ST; SOFTS.forEach((m) => { m.parent.getWorldPosition(_v); m.rotation.y = Math.atan2(camera.position.x - _v.x - m.position.x, camera.position.z - _v.z - m.position.z); }); if (globalThis.CVX === undefined) globalThis.CVX = CVX; WN"),
 ("CVX.moon.visible = CVX.moonD.visible = !!n;","CVX.moon.visible = CVX.moonD.visible = CVX.skyN.visible = !!n; CVX.skyD.visible = !n; CVX.skyD.material.color.set(sh.mood === 'cvc' ? '#e8c0c8' : '#efe6cc');")])
ed('ep15_shots_duyet.js',[
 ("[-1.6, 1.5, 12.5], [0.2, 5.4, -10], 54, {}, () => { N0(C15.thor, 0.6, 1.8, [-2, 9]); }","[-0.6, 2.2, 13.0], [-0.1, 4.6, -10], 54, {}, () => { N0(C15.thor, 0.9, 5.2, [-2, 13]); }"),
 ("[3.4, 2.2, 10.0], [-0.6, 3.2, -6], 50, { beam: 1, beamX: -1.6, beamZ: 0.4 }, () => { N0(C15.thor2, 1.4, 2.4, [-3, 4], 'down', 'shrug', W_); N0(C15.gai, -1.5, 1.4, [3, 4]); }","[1.6, 2.2, 13.5], [0.2, 4.0, -6], 52, { beam: 1, beamX: -1.5, beamZ: 4 }, () => { N0(C15.thor2, 1.5, 5.4, [-3, 6], 'down', 'shrug', W_); N0(C15.gai, -1.2, 4.6, [3, 5]); }"),
 ("[1.0, 0.75, 4.4], [-0.2, 1.4, -8], 50, { ham: [1.6, 0, 0.8] }, () => { cw(C15.echN, -0.1, 1.6,","[0.5, 0.7, 11.0], [0.2, 1.7, -2], 50, { ham: [1.0, 0, 7.4] }, () => { cw(C15.echN, -0.1, 8.0,"),
 ("[1.6, 9.6, 16.5], [-0.8, 7.6, -4], 52","[0.2, 10.4, 17.5], [-0.8, 7.6, -4], 52"),
 ("[-6, 9.4, 18], [0.6, 8.6, -6], 56","[-2.6, 8.6, 20], [0.4, 8.8, -6], 56"),
 ("C15.echB, -2.4, 5.4, { view: 'back' }","C15.echB, -2.2, 6.4, { view: 'back' }"), ("N0(C15.quan, 6.4, -4.6, [-2, 6]","N0(C15.quan, 3.6, -5.2, [-2, 6]"),
 ("[0.4, 2.6, 15.5], [0, 2.6, -8], 54, {}, () => { cC(C15.echC, 0.2, 5.4,","[0.4, 2.4, 15.0], [0, 3.2, -8], 56, {}, () => { cC(C15.echC, 0.1, 6.6,"),
 ("[0.8, 2.2, 9.8], [-3.2, 1.9, 0], 50","[-1.0, 2.2, 11.8], [-3.6, 2.2, 0], 52"), ("cC(C15.vua, -4.0, 2.9,","cC(C15.vua, -4.3, 3.2,"), ("cC(C15.echC, -1.8, 3.6, { dir: -1 }); cC(C15.pud, -6.0, 3.4, {});","cC(C15.echC, -1.9, 4.6, { dir: -1 }); cC(C15.pud, -6.0, 4.6, {});"),
 ("[-1.6, 2.2, 10.2], [2.4, 2.4, -6], 52","[1.2, 2.2, 12.0], [2.0, 2.8, -6], 54"), ("cC(C15.c1, 5.0, 2.0, { bag: 1, dir: -1 }); cC(C15.c0, 0.2, 2.4,","cC(C15.c1, 4.6, 3.0, { bag: 1, dir: -1 }); cC(C15.c0, 0.2, 2.6,"),
 ("cw(C15.s0, -2.4, -4.5, { dir: 1, jaw: 0.6 }, -1.0); cw(C15.s1, 3.0, -8.4, { view: 'front' }, -1.2); cw(C15.echG, 6.6, 7.0, { dir: -1 }, 0);","cw(C15.s0, -2.6, -2.5, { view: 'front', jaw: 0.3 }, -1.0); cw(C15.s1, 3.2, -6.4, { view: 'front' }, -1.2); cw(C15.echG, 5.9, 6.4, { dir: -1 }, 0);"),
 ("[-5.0, 1.7, 13], [0.5, 2.4, -6], 54, {}, () => { cw(C15.s0, 1.2, 0.4, { view: 'front', jaw: 1 }, -0.9); cw(C15.cg0, -7.2, 5.6, {}, 0); cw(C15.s1, -2.6, -5.4, { dir: 1, jaw: 1 }, -1.0);","[-4.4, 2.2, 15], [0.2, 3.0, -6], 56, {}, () => { cw(C15.s0, 0.4, 1.4, { view: 'front', jaw: 1 }, -0.9); cw(C15.cg0, -6.1, 5.6, {}, 0); cw(C15.s1, 2.6, -5.4, { view: 'front', jaw: 0.6 }, -1.0);"),
 ("[8.2, 2.6, 15.4], [11.4, 3.4, -6], 52, { ham: [8.2, 0, 4.4] }, () => { cw(C15.d0, 14.6, 2.4, {}, 0); cw(C15.d1, 12.0, 5.4, { view: 'front' }, 0); N0(C15.thA, 9.6, 2.0, [12, 8], 'shrug', 'shrug', W_); N0(C15.vol, 7.4, -0.4, [10, 6]);","[9.4, 2.4, 17.5], [11.0, 4.2, -6], 54, { ham: [9.6, 0, 8.4] }, () => { cw(C15.d0, 13.2, 6.4, {}, 0); cw(C15.d1, 15, 3.2, { view: 'front' }, 0); N0(C15.thA, 8.4, 7.2, [12, 9], 'shrug', 'down', W_, {}); N0(C15.vol, 7.0, 4.6, [10, 8]);"),
 ("[1.6, 1.7, 8.6], [-0.2, 2.4, -6], 50, { shard: 1 }, () => { cC(C15.pud, -1.2, 2.6,","[0.2, 1.9, 10.4], [0, 3.0, -6], 52, { shard: 1 }, () => { cC(C15.pud, -1.3, 3.4,"),
 ("mk('thA', AG, THORB, 3.5)","mk('thA', AG, THOR, 3.5)"),
])
