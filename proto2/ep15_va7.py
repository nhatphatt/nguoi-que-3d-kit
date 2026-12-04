import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D=__P2__ + ''
def ed(p, reps):
    s=io.open(D+p,encoding='utf-8').read()
    for a,b in reps:
        assert a in s,(p,a[:90]); s=s.replace(a,b)
    io.open(D+p,'w',encoding='utf-8',newline='\n').write(s)
ed('ep15_setbody.js',[
 ("Array.from({ length: 70 }, () => [RNG(-10, 10), 0.05 + (R13() < 0.3 ? RNG(0.5, 6) : 0), RNG(-30, 7),","Array.from({ length: 70 }, (_, i) => [RNG(-10, 10), 0.05 + (i < 18 ? RNG(2, 9) : 0), i < 18 ? RNG(-34, -12) : RNG(-30, 7),"),
 ("[['#8a2f34', 128], ['#e8c890', 112], ['#8a2f34', 100], ['#3a4a6a', 70], ['#e8c890', 48], ['#8a2f34', 38]]","[['#4a6a4a', 128], ['#d8c088', 114], ['#5f8258', 104], ['#d8b27a', 60], ['#4a6a4a', 52], ['#e0cc9a', 20]]"),
])
ed('ep15_fx.js',[
 ("bolt3D(NY, 0, 46, 5.0, 4.4, 4, 0.12), bolt3D(NY, 0, 46, 5.0, 4.4, 11, 0.1)","bolt3D(NY, 1.22, 40, 3.45, 5.7, 4, 0.05), bolt3D(NY, 1.22, 40, 3.45, 5.7, 11, 0.045)"),
 ("c.scale.setScalar(s * 6 * (0.4 + k)); c.material.opacity = k; L.intensity = 26 * k;","c.scale.setScalar(s * 3.4 * (0.4 + k)); c.material.opacity = 0.6 * k; L.intensity = 9 * k;"),
 ("q.material.opacity = 0.5 * Math.max(0, 1 - u / 1.1);","q.material.opacity = 0.34 * Math.max(0, 1 - u / 1.0);"),
 ("const ST0 = [[[150, 200], [310, 190]], [[232, 196], [226, 350]], [[370, 190], [364, 350]], [[370, 270], [470, 262]], [[470, 186], [466, 352]], [[610, 196], [550, 230], [548, 310], [600, 350], [660, 310], [662, 236], [610, 196]], [[740, 352], [736, 192], [826, 204], [828, 262], [740, 278], [840, 352]], [[170, 430], [420, 440], [700, 440], [830, 424]]];",
  "const ST0 = [[[230, 120], [228, 280]], [[230, 200], [320, 196]], [[322, 118], [320, 280]], [[470, 122], [392, 124], [390, 278], [474, 276]], [[392, 200], [452, 198]], [[540, 120], [538, 278], [618, 274]], [[690, 282], [688, 122], [770, 132], [772, 190], [690, 206]], [[850, 118], [846, 220]], [[845, 276], [847, 280]], [[200, 370], [350, 362]], [[274, 368], [270, 530]], [[412, 366], [408, 530]], [[410, 448], [506, 442]], [[508, 362], [506, 530]], [[640, 372], [584, 404], [582, 486], [632, 528], [692, 490], [694, 412], [640, 372]], [[768, 530], [766, 368], [852, 380], [854, 438], [768, 452], [866, 530]]];"),
 ("[['rgba(150,110,70,.55)', 52, 0, 0], ['#b07a48', 38, 0, 0], ['rgba(90,56,30,.5)', 10, -10, -9]]","[['rgba(150,110,70,.55)', 46, 0, 0], ['#b07a48', 34, 0, 0], ['rgba(90,56,30,.5)', 9, -9, -8]]"),
 ("[['❤️', 0.9], ['💋', 0.7]]","[['❤️', 0.8], ['💋', 0.42]]"),
])
ed('ep15_shots_v.js',[
 ("[null, [-0.1, 1.15 + 0.3 * rmp(t, Wq(0, 11), S0(1)), 6.3, 0.9 * k, 1]]","[null, [0.27, 0.5 + j, 6.4, 0.62 * k, 0.95]]"),
 ("stand(lkA, -0.35, -8.6","stand(lkA, 0.25, -8.6"),
 ("stand(lkP, -1.0, 0.6, { look: [-6, 1.4],","stand(lkP, -1.0, 0.6, { look: [-3.2, 4.4],"),
 ("q = p * 9, hh = Math.abs(Math.sin(q * Math.PI)); beast(eB, x + 0.25, z - 0.1,","q = p * 9, hh = Math.abs(Math.sin(q * Math.PI)), en = ease(t, We(5) + 0.2, We(5) + 0.4); beast(eB, x + 0.25 + 0.95 * en, z - 0.1 + 0.5 * en,"),
])
ed('ep15_cuts_v.js',[
 ("[0.4, 0.55, 9.4], [0.36, 0.6, 6], 42], [S0(1), [0.1, 0.5, 8.6], [0.16, 0.66, 6.1], 42]","[0.4, 0.55, 9.8], [0.3, 0.6, 6], 42], [S0(1), [0.15, 0.5, 9.0], [0.12, 0.62, 6.1], 42]"),
])
s=io.open(D+'render_par.mjs',encoding='utf-8').read()
if 'process.env.END' not in s:
    s=s.replace("n = Math.round(D * FPS), miss","n = Math.min(Math.round(D * FPS), Math.round(Number(process.env.END || 1e9) * FPS)), miss").replace("const n = Math.round((await page.evaluate(() => window.DURATION)) * FPS);","const n = Math.min(Math.round((await page.evaluate(() => window.DURATION)) * FPS), Math.round(Number(process.env.END || 1e9) * FPS));")
    io.open(D+'render_par.mjs','w',encoding='utf-8',newline='\n').write(s)
