import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
exec(open(__P2__ + 'ep15_va3.py',encoding='utf-8').read().split("ed('ep15_setbody.js'")[0])
ed('ep15_setbody2.js',[
 ("br = BUMP('medieval_red_brick', [16, 24], '#93a488'); br.emissive = new THREE.Color('#1d2e26'); br.emissiveIntensity = 1; for (let k = 0; k < 4; k++) PL(CG, '#8fe0bc', 9, 0, 4.6, 8 - k * 14, 26, 1.1);","br = P('medieval_red_brick', [11, 20], { color: '#e8ffe0' }); br.emissive = new THREE.Color('#0c1612'); br.emissiveIntensity = 1; br.color.multiplyScalar(1.5);"),
 ("WATERM('#3f5f3a', 0.92)","Object.assign(WATERM('#3f5f3a', 0.92), { roughness: 0.3 })"),
 ("// lá cỏ bản to","grassField(CV, 5200, () => { const x = RNG(-10, 10), z = RNG(-2, 14); if (z < shore(x) + 0.4) return null; return [x, z, RNG(0.4, 1.0) * (z < 5 && Math.abs(x) < 6 ? 0.7 : 1), hgt(x, z) - 0.05]; }, { cols: ['#86b040', '#9cc24e', '#6f9c38', '#b4cc5c'] });\n  // lá cỏ bản to"),
 ("NAVY = paint('#33407a'","NAVY = paint('#5b5378'"),
])
ed('ep15_shots_duyet.js',[("[-1.0, 2.2, 11.8], [-3.6, 2.2, 0], 52","[0.2, 2.2, 11.8], [-3.4, 2.3, 0], 52")])
