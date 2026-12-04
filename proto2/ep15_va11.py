import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D=__P2__ + ''
def ed(p, reps):
    s=io.open(D+p,encoding='utf-8').read()
    for a,b in reps:
        assert a in s,(p,a[:90]); s=s.replace(a,b,1)
    io.open(D+p,'w',encoding='utf-8',newline='\n').write(s)
ed('ep15_setbody2.js',[("return [s * RNG(5.4, 10), RNG(0, 0.3) + (R13() < 0.4 ? RNG(0, 3) : 0), RNG(-46, 16),","const hi = R13() < 0.4; return [s * (hi ? RNG(9.5, 9.9) : RNG(5.4, 10)), hi ? RNG(0.4, 2.6) : RNG(0, 0.14), RNG(-46, 16),")])
ed('ep15_shots_v2.js',[("stand(eA, -0.95, lerp(9, -5.2,","stand(eA, -0.4, lerp(9, -5.2,"),("6.1 + (i % 2) * 1.5 - 0.6 * (i === 2 ? 1 : 0)","5.9 + (i % 2) * 2.0 + 0.4 * (i === 2 ? 1 : 0)")])
ed('ep15_cuts_v2.js',[
 ("[-0.8, 0.4, 10.6], [-2.3, 7.4, 2.4], 58], [Wq(11, 3), [-1.4, 0.9, 10.4], [-2.2, 3.2, 2.4], 56]","[-0.8, 0.4, 10.6], [-2.3, 8.0, 2.4], 58], [Wq(11, 4) - 0.6, [-1.2, 0.7, 10.5], [-2.2, 4.4, 2.4], 57], [Wq(11, 4) - 0.42, [-1.4, 0.9, 10.4], [-2.2, 1.6, 2.4], 56]"),
 ("[5.6, 1.9, 2.6], [6.7, 1.3, -10], 54], [S0(13), [5.8, 1.9, 14.2], [6.7, 1.2, 2], 54]","[5.6, 3.0, 2.8], [6.8, 0.6, -10], 54], [S0(13), [5.8, 3.0, 14.4], [6.8, 0.6, 2], 54]"),
 ("[0.9, 1.0, 10.0], [-0.4, 1.9, 4], 48], [S0(15), [0.4, 1.0, 8.6]","[0.9, 1.9, 10.0], [-0.4, 1.8, 4], 48], [S0(15), [0.4, 1.9, 8.8]"),
 ("[1.6, 0.9, 9.6], [0.6, 2.2, 2.4], 50], [DURATION - 0.9, [0.5, 1.2, 7.0], [0.6, 1.9, 2.5], 44], [DURATION, [0.5, 1.2, 6.7], [0.6, 1.9, 2.5], 43]","[1.6, 1.8, 10.0], [0.6, 2.1, 2.4], 50], [DURATION - 0.9, [0.5, 1.9, 7.8], [0.6, 1.8, 2.5], 44], [DURATION, [0.5, 1.9, 7.5], [0.6, 1.8, 2.5], 43]"),
])
# ---- tiếng
s=io.open(D+'mix_ep.py',encoding='utf-8').read()
a="elif tag in ('ep15', 'ep15t'):"; i=s.index(a); j=s.index("elif tag == 'ep13':",i); br=s[i:j]
if "if tag == 'ep15':" not in br:
    br=br.replace("    GATE = [];","    GATE = [] if tag == 'ep15t' else [(Wt(9) - 0.2, Wt(10) - 0.1), (Wt(17) - 0.35, Wt(17) + 0.1), (Wt(18) - 0.2, Wt(18, 3) - 0.1)];",1)
    br+='''    if tag == 'ep15':
        E = lambda k: SW[k][-1]['end']
        whips += [Wt(k) - 0.1 for k in range(6, 24)] + [Wt(6, 5) - 0.05, Wt(7, 4) - 0.05, Wt(8, 7) - 0.05, Wt(10, 8) - 0.05, Wt(11, 4) - 0.05, Wt(14, 8) - 0.05, Wt(17, 3) - 0.05, Wt(18, 9) - 0.05, Wt(19, 7) - 0.05, Wt(20, 6) - 0.05, Wt(21, 9) - 0.05, Wt(22, 5) - 0.05, Wt(23, 3) - 0.05]
        thunder += [Wt(17, 1), Wt(17, 8), Wt(18, 13), Wt(19, 7) + 0.1, E(23) + 0.34]; rains += [(Wt(15) - 0.1, Wt(19) - 0.1)]
        def squeak(t0, v=0.2, f=2100): ev(f'0.4*sin(2*PI*({f}+900*sin(2*PI*13*t))*t)*exp(-10*t)', 0.25, t0, v)
        def splash(t0, v=0.4): EXTRA.append(("anoisesrc=color=white:d=0.9:r=48000", f"lowpass=f=2600,highpass=f=300,volume={v},afade=t=in:d=0.02,afade=t=out:st=0.08:d=0.8,adelay={int(t0 * 1000)}:all=1")); thud(t0, 0.2)
        def flute(t0, d, v=0.16): ev('(0.4*sin(2*PI*880*t+3*sin(2*PI*5*t))*lt(mod(t,0.6),0.3)+0.4*sin(2*PI*1047*t+3*sin(2*PI*5*t))*gte(mod(t,0.6),0.3))*(0.6+0.4*sin(2*PI*1.7*t))', round(d, 2), t0, v)
        def roar(t0, v=0.5): ev('0.6*sin(2*PI*(72+30*sin(2*PI*3*t))*t)*(0.5+0.5*sin(2*PI*29*t))*min(1,8*t)*exp(-2.2*t)', 1.1, t0, v)
        def boom(t0, v=0.8): ev('1.0*sin(2*PI*(64-26*t)*t)*exp(-4*t)', 0.9, t0, v); EXTRA.append(("anoisesrc=color=brown:d=1.2:r=48000", f"lowpass=f=900,volume={v},afade=t=out:st=0.05:d=1.1,adelay={int(t0 * 1000)}:all=1"))
        def cheer(a, b, v=0.22): bed(a, b, 'bandpass=f=1000:w=900,tremolo=f=6:d=0.5', 'pink', v)
        # 6 quét đường, đuổi ếch
        bed(Wt(6, 2), Wt(6, 5), 'highpass=f=1800,lowpass=f=6000,tremolo=f=4.4:d=0.95', 'white', 0.16); croak(Wt(6, 4) + 0.1, 0.22)
        for k in range(3): hop(Wt(6, 5) + 0.02 + k * 0.36, 0.24)
        # 7–8 công viên
        bed(Wt(7) - 0.1, Wt(11) - 0.1, 'lowpass=f=900,highpass=f=200,tremolo=f=0.6:d=0.5', 'pink', 0.12)
        for k in range(7): ev('0.3*sin(2*PI*(3200+1500*sin(2*PI*11*t))*t)*exp(-10*t)', 0.22, Wt(7) + 0.3 + k * 1.9, 0.1)
        hop(Wt(7) + 0.0, 0.2); hop(Wt(7) + 0.42, 0.2); croak(Wt(7, 6), 0.26)
        for k in range(5): croak(Wt(7, 7) + k * 0.23, 0.12); squeak(Wt(7, 7) + 0.1 + k * 0.23, 0.12, 1800 + 160 * k)
        boom(Wt(7, 10), 0.3)
        for k in range(4): clang(Wt(7, 10) + k * 0.2, 0.08)
        croak(Wt(8, 1) - 0.3, 0.14); ev('0.2*sin(2*PI*180*t)*(0.6+0.4*sin(2*PI*5*t))', 1.5, Wt(8, 7), 0.16)
        for k in range(3): squeak(Wt(8, 8) + k * 0.4, 0.12)
        for k in range(5): ev('0.5*sin(2*PI*(500+900*t)*t)*exp(-20*t)', 0.16, Wt(8, 11) + k * 0.2, 0.18)
        # 9–10
        for k in range(2): croak(Wt(9, 7) + 0.25 + k * 0.4, 0.2)
        ev('0.3*sin(2*PI*(700-260*t)*t)*exp(-2*t)', 1.0, Wt(10, 2), 0.16); bed(Wt(10, 8), E(10) + 0.1, 'highpass=f=1600,lowpass=f=5200,tremolo=f=8:d=0.9', 'white', 0.08); ev('0.4*sin(2*PI*1568*t)*exp(-6*t)', 0.5, E(10) + 0.05, 0.16)
        # 11–13 cống
        bed(Wt(11) - 0.1, Wt(14) - 0.1, 'lowpass=f=800,highpass=f=120,tremolo=f=0.9:d=0.5', 'brown', 0.34)
        for k in range(9): ev('0.5*sin(2*PI*(1500-4000*t)*t)*exp(-28*t)', 0.14, Wt(11) + 0.2 + k * 0.71, 0.14)
        ev('0.4*sin(2*PI*(1100-900*t)*t)*exp(-1.6*t)', 0.6, Wt(11) - 0.05, 0.16); splash(Wt(11, 4) - 0.47, 0.34); flute(Wt(11, 3) + 0.1, 0.5, 0.12); hop(Wt(11, 4), 0.26); ev('0.6*sin(2*PI*(400+2600*t)*t)*exp(-9*t)', 0.3, Wt(11, 5), 0.24); croak(Wt(11, 8), 0.14)
        for k in range(6): hop(Wt(12) + k * 0.3, 0.14); squeak(Wt(12) + 0.15 + k * 0.3, 0.1, 1900 + 90 * k)
        splash(Wt(13) + 0.2, 0.4); roar(Wt(13, 3) - 0.1, 0.5); flute(Wt(13) + 0.3, 1.4, 0.08)
        for k in range(4): squeak(Wt(13, 2) + k * 0.28, 0.14, 2600)
        # 14
        cheer(Wt(14) - 0.1, Wt(14, 8), 0.14)
        for k in range(7): croak(Wt(14) + k * 0.2, 0.12)
        hop(Wt(14, 8), 0.24); croak(Wt(14, 13), 0.2)
        # 15–18 hẻm
        ev('0.2*sin(2*PI*96*t)+0.12*sin(2*PI*192*t)*(0.6+0.4*sin(2*PI*2*t))', round(Wt(17) - Wt(15), 2), Wt(15) - 0.1, 0.22)
        for k in range(3): hop(Wt(15) + 0.0 + k * 0.4, 0.16)
        ev('0.5*sin(2*PI*(70+40*t)*t)*(0.6+0.4*sin(2*PI*19*t))', 1.1, Wt(16, 1), 0.2)
        ev('0.6*sin(2*PI*52*t)*(0.5+0.5*sin(2*PI*27*t))', 0.5, Wt(16, 7), 0.5); zap(Wt(16, 7), 0.5, 0.14)
        zap(Wt(17, 1), 0.5, 0.26); boom(Wt(17, 1), 0.7); magic(Wt(17, 2), 0.2); boom(Wt(17, 3), 0.3); zap(Wt(17, 8), 0.3, 0.16); clang(Wt(17, 8), 0.2)
        for k in range(3): ev('0.4*sin(2*PI*(130-30*t)*t)*exp(-9*t)', 0.3, Wt(18) + k * 0.2, 0.2)
        magic(Wt(18, 7), 0.16); croak(Wt(18, 8), 0.14); zap(Wt(18, 13), 0.25, 0.14); clang(Wt(18, 13), 0.14)
        # 19 Loki
        bed(Wt(19) - 0.1, Wt(20) - 0.1, 'bandpass=f=420:w=500,tremolo=f=11:d=0.5', 'brown', 0.45)
        for k in range(4): ev('0.4*sin(2*PI*(340-160*t)*t)*exp(-14*t)', 0.16, Wt(19) + 0.1 + k * 0.17, 0.2)
        ev('0.4*sin(2*PI*(200+700*t*t)*t)', 0.8, Wt(19, 7), 0.14)
        # 20 lao vào
        cheer(Wt(20) - 0.1, Wt(20, 8), 0.16)
        for k in range(7): step(Wt(20) + k * 0.16, 0.34)
        boom(Wt(20, 8), 0.75); clang(Wt(20, 8), 0.24); cheer(Wt(20, 8), Wt(21) - 0.1, 0.2)
        # 21
        for k in range(3): step(Wt(21) - 0.05 + k * 0.13, 0.3)
        boom(Wt(21, 3) + 0.04, 0.9); clang(Wt(21, 3) + 0.04, 0.26)
        for k in range(5): clang(Wt(21, 3) + 0.35 + k * 0.16, 0.08); thud(Wt(21, 3) + 0.5 + k * 0.17, 0.2)
        magic(Wt(21, 11), 0.3); cheer(Wt(21, 11) + 0.2, Wt(22) - 0.1, 0.22)
        # 22
        bed(Wt(22) - 0.1, Wt(23) - 0.1, 'bandpass=f=700:w=700,tremolo=f=4:d=0.4', 'pink', 0.1); ev('(0.5*sin(2*PI*(330+40*sin(2*PI*9*t))*t)+0.25*sin(2*PI*(660+80*sin(2*PI*9*t))*t))*min(1,9*t)*exp(-2*t)', 0.8, Wt(22, 6), 0.2)
        thud(Wt(22, 11) + 0.02, 0.4); clang(Wt(22, 11) + 0.02, 0.36); ev('0.4*sin(2*PI*(2300-1300*t)*t)*exp(-3*t)', 0.7, Wt(22, 11) + 0.08, 0.14)
        # 23
        ev('0.14*sin(2*PI*4200*t)*(0.5+0.5*sin(2*PI*38*t))*gt(sin(2*PI*1.6*t),0.2)', round(D - Wt(23), 2), Wt(23) - 0.1, 0.16)
        ev('0.4*sin(2*PI*(1500-1500*t)*t)', 0.5, Wt(23) - 0.05, 0.12); boom(Wt(23, 3) - 0.2, 0.4); hop(Wt(23, 3), 0.18); hop(Wt(23, 4) + 0.15, 0.16); ev('0.3*sin(2*PI*1047*t)*exp(-3*t)+0.25*sin(2*PI*1568*t)*exp(-3*t)', 1.0, Wt(23, 8), 0.2); zap(E(23) + 0.3, 0.45, 0.28); boom(E(23) + 0.36, 0.7); croak(E(23) + 1.35, 0.4)
'''
    s=s[:i]+br+s[j:]; io.open(D+'mix_ep.py','w',encoding='utf-8',newline='\n').write(s)
