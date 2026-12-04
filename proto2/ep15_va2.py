import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
def ed(p, reps):
    s = io.open(p, encoding='utf-8').read()
    for a, b in reps:
        assert s.count(a) >= 1, a[:80]
        s = s.replace(a, b)
    io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
D = __P2__ + ''
LEAF = "    if (o.leaf && bk) leafCape([[-170, -370], [-250, -240], [-330, -190], [-250, -130], [-290, -30], [-150, -70], [0, 0], [150, -70], [290, -30], [250, -130], [330, -190], [250, -240], [170, -370]]);\n"
s = io.open(D + 'ep15_thu.js', encoding='utf-8').read(); assert LEAF in s
s = s.replace(LEAF, ''); k = "if (A[1] === 'down') arm(1, A[1]);\n"; assert s.count(k) == 1; s = s.replace(k, k + LEAF); io.open(D + 'ep15_thu.js', 'w', encoding='utf-8', newline='\n').write(s)
ed(D + 'ep15_thu.js', [
 # mũ Throg: cánh dày, mũ gọn giữa hai mắt
 ("[[d * 110, -10], [d * 190, -70], [d * 300, -210], [d * 250, -190], [d * 262, -140], [d * 214, -130], [d * 220, -80], [d * 140, 10]], '#fbfdff', 11)", "[[d * 60, 10], [d * 130, 0], [d * 210, -50], [d * 270, -190], [d * 180, -150], [d * 110, -110], [d * 66, -70]], '#fbfdff', 11)"),
 ("B.shp([[-130, 26], [-128, -50], [-70, -110], [0, -124], [70, -110], [128, -50], [130, 26], [60, 4], [0, 40], [-60, 4]], '#c3ccda', 13);", "B.shp([[-84, 30], [-92, -40], [-54, -96], [0, -112], [54, -96], [92, -40], [84, 30], [40, 8], [0, 46], [-40, 8]], '#c3ccda', 13);"),
 ("if (o.helm) helmF(g, B, 0, -596, o.helm);", "if (o.helm) helmF(g, B, 0, -606, o.helm);"),
 ("helmF(g, B, 200, -560, { ...o.helm, s: 0.8 });", "helmF(g, B, 190, -586, { ...o.helm, s: 0.8 });"),
 # vương miện gọn, không che mắt
 ("shp([[-110, -600], [-140, -700], [-70, -660], [-40, -750], [0, -676], [40, -750], [70, -660], [140, -700], [110, -600], [0, -576]], '#f6d6e6', 12, () => dots([[-40, -690, 20], [40, -690, 20], [0, -640, 20]], '#f49ac0')); ell(0, -634, 26, 24, 0, '#f4c542', 8);", "shp([[-62, -604], [-104, -690], [-50, -676], [-36, -760], [0, -700], [36, -760], [50, -676], [104, -690], [62, -604], [0, -588]], '#f6d6e6', 12, () => dots([[-34, -690, 15], [34, -690, 15], [0, -650, 16]], '#f49ac0')); ell(0, -628, 22, 20, 0, '#f4c542', 8);"),
 # cá sấu: thu nhỏ để không cụt đuôi, há miệng thì nâng đầu
 ("g.translate(CW / 2 - (o.view === 'front' ? 0 : 60 * dir), GY); g.scale(dir, 1);", "g.translate(CW / 2 - (o.view === 'front' ? 0 : 20 * dir), GY); g.scale(dir * (o.view === 'front' ? 1 : 0.95), o.view === 'front' ? 1 : 0.95);"),
 ("    const j = 60 + jaw * 150;", "    g.translate(0, -jaw * 130); const j = 60 + jaw * 150;"),
 # dê đá hậu: thân nghiêng ít, chân trước đứng yên, hai chân sau tách nhau
 ("g.rotate(kick * 0.34); g.translate(-230, 60); }", "g.rotate(kick * 0.22); g.translate(-230, 60); }"),
 ("[x - 330 * kick, -420 + 10 * ph]]", "[x - 330 * kick - 24 * ph, -420 + 74 * (ph - 1)]]"),
 ("leg(-200, 2.2, dk, 1); leg(200, 0.5, dk);", "leg(-200, 2.2, dk, 1); if (!kick) leg(200, 0.5, dk);"),
 ("leg(-250, 0.2, col, 1); leg(150, 3.2, col); g.restore();", "leg(-250, 0.2, col, 1); if (!kick) leg(150, 3.2, col); g.restore(); if (kick) { leg(220, 0.5, dk); leg(170, 3.2, col); }"),
])
ed(D + 'ep15_cast.js', [
 ("const rim = (H, col) => H.faceD(() => { const { hx, hy } = H;", "const rim = (H, col) => { const gg = H.g; gg.save(); gg.beginPath(); gg.ellipse(H.hx, H.hy - 60, 256, 226, 0, 0, 7); gg.clip(); rim0(H, col); gg.restore(); };\nconst rim0 = (H, col) => H.faceD(() => { const { hx, hy } = H;"),
 ("(x, d, w) => { const y = H.hy - 110, W = (40 + 120 * w) * k;", "(x, d0, w0) => { const pf = w0 < 0.55, w = pf ? 0.75 : w0, d = pf ? -Math.sign(H.sH || 1) : d0, y = H.hy - 110, W = (40 + 120 * w) * k;"),
 ("pose: { armL: 'hip', armR: 'hold' } };\n// ---- ẾCH", "pose: { armL: 'hip', armR: [[100, 110, 40], [170, 20, 70]] } };\n// ---- ẾCH"),
 ("pose: { armL: 'hip', armR: 'hold', legs: 'wide' }", "pose: { armL: 'hip', armR: [[110, 110, 40], [190, 20, 70]], legs: 'wide' }"),
 ("pose: { armL: 'down', armR: 'up', legs: 'wide' }", "pose: { armL: 'down', armR: [[170, -50, 20], [230, -230, 30]], legs: 'wide' }"),
])
p = io.open(D + 'ep15_pages.py', encoding='utf-8').read()
UP = "[[150, -50, 20], [210, -240, 30]]"
p = p.replace("P('up', 'up', { eyes: 'wide', mouth: 'shout', brow: 6, sweat: true })", f"P({UP}, {UP}, {{ eyes: 'wide', mouth: 'shout', brow: 6, sweat: true }})").replace("v(VOL, P('up', 'up'), -10)", f"v(VOL, P({UP}, {UP}), -10)").replace("P('point', 'hold', {}, { legs: 'walk', lean: 30 })", "P('point', [[110, 110, 40], [190, 20, 70]], {}, { legs: 'walk', lean: 30 })")
p = p.replace("'up'] })]],\n", "'up'] })]],\n").replace("mouth: 'grit', arms: ['down', [250, -300]] })]],", "mouth: 'grit', arms: ['down', [250, -300]] })], 1060],")
io.open(D + 'ep15_pages.py', 'w', encoding='utf-8', newline='\n').write(p)
