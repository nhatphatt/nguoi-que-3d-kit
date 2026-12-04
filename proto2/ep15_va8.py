import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
exec(open(__P2__ + 'ep15_va7.py',encoding='utf-8').read().split("ed('ep15_setbody.js'")[0])
ed('ep15_fx.js',[("bolt3D(NY, 1.22, 40, 3.45, 5.7, 4, 0.05), bolt3D(NY, 1.22, 40, 3.45, 5.7, 11, 0.045)","bolt3D(NY, 1.02, 40, 3.2, 5.8, 4, 0.07), bolt3D(NY, 1.02, 40, 3.2, 5.8, 11, 0.06)")])
ed('ep15_shots_v.js',[("beam: t < T3a + 0.75 ? 1 : 1 - rmp(t, T3a + 0.75, T3a + 1.0), beamX: -3.4, beamZ: 5.2,","ray: t < T3a + 0.42 ? rmp(t, T3a - 0.06, T3a + 0.12) : 0, rayA: [-1.6, 15, 2], rayB: [-3.4, 2.3, 5.3],"),
 ("x + 0.25 + 0.95 * en, z - 0.1 + 0.5 * en","x + 0.25 - 0.3 * en, z - 0.1 + 1.5 * en")])
ed('ep15_cuts_v.js',[("[-2.2, 1.0, 11.4], [-3.2, 4.4, 4], 52]","[-2.2, 1.0, 12.0], [-3.2, 3.9, 4], 52]"),("[-2.2, 2.6, 7.0], [-2.2, 2.8, 0.2], 46]","[-1.6, 2.5, 7.6], [-1.95, 2.8, 0.2], 46]")])
s=io.open(D+'mix_ep.py',encoding='utf-8').read()
br='''elif tag in ('ep15', 'ep15t'):   # tập 15: Thor hoá ếch
    GATE = []; POST_DB = 0.6; LIMIT = 0.68; drips = []; rains = []; thunder = [0.42]
    TB = Wt(0, 5) + 0.02; T3a = Wt(3, 5) - 0.02
    whips = [Wt(1) - 0.1, Wt(1, 8) - 0.05, Wt(2) - 0.1, Wt(2, 10) - 0.05, Wt(3) - 0.1, Wt(3, 10) - 0.05, Wt(4, 2), Wt(4, 5) - 0.05, Wt(5) - 0.1, Wt(5, 6) - 0.05]
    def bed(a, b, chain, color='brown', v=0.3): EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.2,afade=t=out:st={max(0.05, b - a - 0.25):.2f}:d=0.25,adelay={int(a * 1000)}:all=1"))
    def ev(expr, d, t0, v): EXTRA.append((f"aevalsrc='{expr}':d={d}:s=48000", f"volume={v},adelay={int(max(0, t0) * 1000)}:all=1"))
    def thud(t0, v=0.6): ev('1.0*sin(2*PI*(84-40*t)*t)*exp(-16*t)+0.3*sin(2*PI*420*t)*exp(-40*t)', 0.4, t0, v)
    def clang(t0, v=0.3): ev('0.4*sin(2*PI*610*t)*exp(-5*t)+0.3*sin(2*PI*1470*t)*exp(-7*t)+0.2*sin(2*PI*2380*t)*exp(-10*t)', 0.9, t0, v)
    def magic(t0, v=0.34): ev('0.4*sin(2*PI*(300+900*t+70*sin(2*PI*15*t))*t)*exp(-3*t)+0.2*sin(2*PI*(1200+700*sin(2*PI*9*t))*t)*exp(-4*t)', 0.8, t0, v); EXTRA.append(("anoisesrc=color=white:d=0.6:r=48000", f"highpass=f=2500,volume=0.16,afade=t=out:st=0.05:d=0.5,adelay={int(t0 * 1000)}:all=1"))
    def zap(t0, d, v=0.22): ev('0.4*sin(2*PI*(520+260*sin(2*PI*31*t))*t)*(0.6+0.4*sin(2*PI*47*t))', d, t0, v)
    def croak(t0, v=0.4): ev('0.7*sin(2*PI*(190+60*t)*t)*(0.5+0.5*sin(2*PI*34*t))*min(1,20*t)*exp(-6*t)+0.3*sin(2*PI*(430+80*t)*t)*(0.5+0.5*sin(2*PI*34*t))*exp(-7*t)', 0.4, t0, v)
    def kiss(t0, v=0.45): ev('0.6*sin(2*PI*(700+3800*t)*t)*exp(-26*t)', 0.2, t0, v)
    def hop(t0, v=0.3): ev('0.6*sin(2*PI*(230+520*t)*t)*exp(-9*t)', 0.3, t0, v); thud(t0 + 0.34, 0.22)
    def step(t0, v=0.25): ev('0.8*sin(2*PI*(120-160*t)*t)*exp(-34*t)', 0.16, t0, v)
    bed(0, Wt(1) - 0.1, 'lowpass=f=600,tremolo=f=0.5:d=0.5', 'brown', 0.3); bed(Wt(2) - 0.1, Wt(3) - 0.1, 'lowpass=f=600,tremolo=f=0.5:d=0.5', 'brown', 0.34); bed(T3a, Wt(5) - 0.1, 'lowpass=f=600,tremolo=f=0.5:d=0.5', 'brown', 0.3)
    for a, b in [(Wt(1) - 0.1, Wt(1, 8) - 0.05), (Wt(3) - 0.1, T3a)]: bed(a, b, 'bandpass=f=420:w=500,tremolo=f=11:d=0.5', 'brown', 0.5); ev('0.2*sin(2*PI*62*t)+0.08*sin(2*PI*124*t)*(0.6+0.4*sin(2*PI*3*t))', round(b - a, 2), a, 0.35)
    bed(Wt(1, 8) - 0.05, Wt(2) - 0.1, 'bandpass=f=700:w=700,tremolo=f=4:d=0.4', 'pink', 0.14)
    ev('0.16*sin(2*PI*4200*t)*(0.5+0.5*sin(2*PI*38*t))*gt(sin(2*PI*1.6*t),0.2)', round(Wt(6) - Wt(5), 2), Wt(5) - 0.1, 0.16)
    zap(0.34, 0.28, 0.2); clang(0.34, 0.26); magic(TB - 0.06, 0.36); thud(TB + 0.34, 0.6); clang(TB + 0.34, 0.24); croak(Wt(0, 8) - 0.1, 0.3); kiss(Wt(0, 11), 0.4)
    for k in range(5): step(Wt(2) + 0.5 + k * 0.6, 0.18)
    for k in range(4): step(Wt(2, 10) + 0.1 + k * 0.32, 0.24)
    zap(Wt(3, 1), round(T3a - Wt(3, 1), 2), 0.2); zap(T3a, 0.4, 0.22); magic(T3a + 0.14, 0.3)
    for k in range(5): step(Wt(3, 10) + 0.04 + k * 0.13, 0.22)
    kiss(Wt(3, 12) + 0.04, 0.5); ev('0.3*sin(2*PI*1320*t)*exp(-6*t)+0.25*sin(2*PI*1980*t)*exp(-6*t)', 0.6, Wt(3, 12) + 0.1, 0.22)
    magic(Wt(4, 0), 0.36); thud(Wt(4, 0) + 0.4, 0.4); croak(Wt(4, 9) + 0.02, 0.36); croak(Wt(4, 9) + 0.5, 0.3)
    hd = (Wt(5, 6) - Wt(5) + 0.1) / 3
    for k in range(3): hop(Wt(5) - 0.02 + k * hd, 0.3)
    bed(Wt(5, 6), SW[5][-1]['end'] + 0.2, 'highpass=f=2600,lowpass=f=7000,tremolo=f=9:d=0.9', 'white', 0.1)
    for k in range(8): step(Wt(5, 6) + 0.06 + k * 0.15, 0.16)
    ev('0.4*sin(2*PI*1568*t)*exp(-6*t)+0.2*sin(2*PI*2349*t)*exp(-7*t)', 0.7, SW[5][-1]['end'] + 0.2, 0.22)
'''
if "'ep15t'" not in s:
    s=s.replace("elif tag == 'ep13':",br+"elif tag == 'ep13':",1); io.open(D+'mix_ep.py','w',encoding='utf-8',newline='\n').write(s)
