"""Ghép tiếng cho tập người que: giọng (đã chèn nghỉ) + nhạc gốc tự tổng hợp + sóng, mưa, sấm, giọt nước, tiếng lia máy.
Chạy: python proto2/mix_ep.py ep1 <nhạc.wav> <tên-ra.mp4>   (đọc out/<tag>/silent.mp4, voice_tl.wav, timeline.json)"""
import json, re, subprocess, sys
from pathlib import Path
tag, music, name = sys.argv[1], sys.argv[2], sys.argv[3]
out = Path(__file__).parent / 'out' / tag
tl = json.loads((out / 'timeline.json').read_text(encoding='utf-8')); D = tl['duration']
SW = [[w for w in tl['words'] if w['s'] == s['i']] for s in tl['sents']]
Wt = lambda s, n=0: SW[s][min(n, len(SW[s]) - 1)]['start'] - 0.06
def mean_db(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='ignore')
    return float(re.search(r'mean_volume: ([-\d.]+)', r.stderr).group(1))
VOICE_DB, MUSIC_DB = -16.0, -25.0
gv, gm = VOICE_DB - mean_db(out / 'voice_tl.wav'), MUSIC_DB - mean_db(music)
EXTRA = []; GATE = []; POST_DB = 0.0; LIMIT = 0.8   # GATE: các khoảng (a, b) nhạc lặng hẳn (cú lật), vào lại êm sau b
if tag == 'ep2':   # tập 2: bão ở câu 8-11, sóng đập ở câu 9, lia máy vào/ra bảng mặt cắt
    thunder = [Wt(8) - 0.1, Wt(8) + 1.0, Wt(8, 6) + 0.35, Wt(9) + 0.35, Wt(9) + 0.75, Wt(9) + 1.75, Wt(10) + 0.4]
    whips = [Wt(12) - 0.4, Wt(15) - 0.5]; drips = []; rains = [(Wt(8) - 0.6, Wt(12) - 0.4)]
elif tag == 'ep3':   # tập 3: gõ nồi chảo trống (câu 4-6), châu chấu rào rào (câu 11-14), chim hót đầu và cuối
    thunder = []; drips = []; rains = []; whips = [Wt(4) - 0.15, Wt(12) - 0.15, Wt(14) - 0.15]
    t = Wt(4) + 0.5; k = 0
    while t < Wt(7) - 0.2:
        f = [1150, 820, 1480][k % 3]
        if k % 4 == 3: EXTRA.append((f"aevalsrc='0.9*sin(2*PI*(115-190*t)*t)*exp(-13*t)':d=0.28:s=48000", f'volume=0.9,adelay={int(t * 1000)}:all=1'))
        else: EXTRA.append((f"aevalsrc='0.4*(sin(2*PI*{f}*t)+0.6*sin(2*PI*{f * 2.76:.0f}*t))*exp(-24*t)':d=0.2:s=48000", f'volume=0.5,adelay={int(t * 1000)}:all=1'))
        t += 0.155 + 0.03 * (k % 2); k += 1
    a, b2 = Wt(11), Wt(14) + 0.5
    EXTRA.append((f'anoisesrc=d={b2 - a:.2f}:c=white:a=0.8', f'bandpass=f=4200:w=2600,tremolo=f=31:d=0.85,volume=0.3,afade=t=in:d=1.6,afade=t=out:st={b2 - a - 0.6:.2f}:d=0.6,adelay={int(a * 1000)}:all=1'))
    for i, t in enumerate([0.35, 0.8, 1.5, 2.45, 2.9, 3.4, Wt(16) + 0.6, Wt(16) + 1.1, Wt(16) + 1.5, Wt(17) + 0.5, Wt(17) + 1.2, Wt(17) + 2.1, D - 2.0, D - 1.3]):
        f = 3000 + (i * 370) % 900
        EXTRA.append((f"aevalsrc='0.3*sin(2*PI*({f}+1700*sin(2*PI*11*t))*t)*exp(-10*t)':d=0.22:s=48000", f'volume=0.35,adelay={int(t * 1000)}:all=1'))
elif tag == 'ep4':   # tập 4 (kinh dị): tiếng mõ tre, gõ cửa, dế kêu rồi im bặt khi "chỉ còn một đốm", tiếng ầm trầm lúc đèn tắt và lúc kết
    drips = []; rains = []; whips = []; thunder = [Wt(13) + 0.45, D - 1.0]
    mo = [Wt(1) + 0.25, Wt(1) + 0.6, Wt(1) + 0.95, Wt(16) + 0.95, Wt(16) + 1.3, Wt(16) + 1.65]
    t = Wt(18) + 0.4
    while t < D - 2.7: mo.append(t); t += 0.95
    for t in mo: EXTRA.append(("aevalsrc='0.5*(sin(2*PI*830*t)+0.5*sin(2*PI*1710*t)+0.3*sin(2*PI*2650*t))*exp(-34*t)':d=0.22:s=48000", f'aecho=0.8:0.5:90:0.25,volume=0.75,adelay={int(t * 1000)}:all=1'))
    for k in range(3): EXTRA.append(("aevalsrc='0.9*sin(2*PI*(170-260*t)*t)*exp(-26*t)':d=0.2:s=48000", f'volume=0.8,adelay={int((Wt(5) + 0.1 + k * 0.24) * 1000)}:all=1'))
    for a, b2 in [(0.0, Wt(13) + 0.3), (Wt(16) - 0.4, Wt(17) + 0.4)]:
        EXTRA.append((f"aevalsrc='0.1*sin(2*PI*4350*t)*(0.5+0.5*sin(2*PI*41*t))*gt(sin(2*PI*1.9*t),0.1)+0.06*sin(2*PI*5100*t)*(0.5+0.5*sin(2*PI*33*t))*gt(sin(2*PI*1.3*t+2),0.4)':d={b2 - a:.2f}:s=48000", f'volume=0.5,afade=t=in:d=0.5,afade=t=out:st={b2 - a - 0.25:.2f}:d=0.25,adelay={int(a * 1000)}:all=1'))
    for i, t in enumerate([Wt(15) - 0.3, Wt(15) + 0.3, Wt(15) + 1.0]):
        f = 3000 + (i * 370) % 900
        EXTRA.append((f"aevalsrc='0.3*sin(2*PI*({f}+1700*sin(2*PI*11*t))*t)*exp(-10*t)':d=0.22:s=48000", f'volume=0.25,adelay={int(t * 1000)}:all=1'))
elif tag == 'ep5':   # tập 5 (kiến thức): xèo lúc đổ nước sôi, tiếng "sai" cho dấu X, tiếng "đúng" cho dấu tích, nước chảy ở các cảnh vòi
    drips = []; rains = []; whips = []; thunder = []
    EXTRA.append(("anoisesrc=color=white:d=0.9:r=48000", f'highpass=f=3000,volume=0.22,afade=t=out:st=0.15:d=0.75,adelay={int((Wt(0, 3) + 0.05) * 1000)}:all=1'))
    for t in [Wt(4, 4), Wt(4, 4) + 0.14, Wt(4, 4) + 0.28, Wt(12, 3) + 0.15, Wt(20, 5), Wt(22, 2) + 0.1, Wt(27, 10)]:
        EXTRA.append(("aevalsrc='0.3*(lt(mod(t*150,1),0.5)*2-1)*exp(-7*t)':d=0.3:s=48000", f'lowpass=f=2400,volume=0.5,adelay={int(t * 1000)}:all=1'))
    for t in [Wt(9, 3), Wt(12, 1), Wt(17, 0), Wt(17, 4), Wt(17, 7), Wt(21, 6), Wt(27, 2), Wt(29, 7) - 0.1, Wt(30, 8)]:
        EXTRA.append(("aevalsrc='0.5*sin(2*PI*1320*t)*exp(-9*t)+0.3*sin(2*PI*1980*t)*exp(-11*t)':d=0.5:s=48000", f'volume=0.4,adelay={int(t * 1000)}:all=1'))
    for a, b2 in [(Wt(9) - 0.15, Wt(13) - 0.15), (Wt(14) - 0.15, Wt(21) - 0.15), (Wt(27) - 0.15, Wt(27, 5) - 0.08), (Wt(29) - 0.15, Wt(29, 8) - 0.05)]:
        EXTRA.append((f"anoisesrc=color=pink:d={b2 - a:.2f}:r=48000", f'highpass=f=1500,lowpass=f=7000,volume=0.3,afade=t=in:d=0.2,afade=t=out:st={b2 - a - 0.2:.2f}:d=0.2,adelay={int(a * 1000)}:all=1'))
elif tag == 'ep6t':   # đoạn thử tập 6: tiếng cưa sắt lúc mở đầu và lúc kết, tiếng vút khi máy lia
    drips = []; rains = []; thunder = []; whips = [Wt(0, 9) + 0.2, Wt(1) - 0.1, Wt(2) - 0.4, Wt(2) + 0.3, Wt(3) - 0.2, Wt(4) - 0.1, Wt(6) + 0.1]
    for a, b2 in [(0.15, Wt(0, 9) - 0.2), (Wt(6) + 1.5, D - 0.2)]:
        EXTRA.append((f"anoisesrc=color=white:d={b2 - a:.2f}:r=48000", f"highpass=f=1800,lowpass=f=5200,tremolo=f=7.5:d=0.95,volume=0.16,afade=t=in:d=0.1,afade=t=out:st={b2 - a - 0.15:.2f}:d=0.15,adelay={int(a * 1000)}:all=1"))
    EXTRA.append(("aevalsrc='0.9*sin(2*PI*(90-70*t)*t)*exp(-9*t)':d=0.5:s=48000", f'volume=0.7,adelay={int((Wt(5) - 0.05) * 1000)}:all=1'))
elif tag == 'ep6':   # tập 6: cưa sắt, vút khi bay qua vực, lạch cạch khi bánh tàu qua khe, tàu rầm rì, ray rên, tiếng oằn, phanh rít, keng đồng xu, hàn xèo xèo
    drips = []; rains = []; thunder = []
    whips = [Wt(0, 9) + 0.2, Wt(1) - 0.1, Wt(2) - 0.4, Wt(2) + 0.3, Wt(3) - 0.2, Wt(4) - 0.1, Wt(6) + 0.1, Wt(7) - 0.3, Wt(10) - 0.2, Wt(11) - 0.2, Wt(12) + 0.6, Wt(13) + 0.3, Wt(17) - 0.3, Wt(18) - 0.3, Wt(19) - 0.3, Wt(20) - 0.2, Wt(22) - 0.3, Wt(23) - 0.1, Wt(24) - 0.1, Wt(25) - 0.1, Wt(26) - 0.1, Wt(29) - 0.1, Wt(30) - 0.3]
    for a, b2 in [(0.15, Wt(0, 9) - 0.2), (Wt(6) + 1.4, Wt(7) - 0.3)]:
        if b2 - a < 0.5: continue
        EXTRA.append((f"anoisesrc=color=white:d={b2 - a:.2f}:r=48000", f"highpass=f=1800,lowpass=f=5200,tremolo=f=7.5:d=0.95,volume=0.16,afade=t=in:d=0.1,afade=t=out:st={b2 - a - 0.15:.2f}:d=0.15,adelay={int(a * 1000)}:all=1"))
    EXTRA.append(("aevalsrc='0.9*sin(2*PI*(90-70*t)*t)*exp(-9*t)':d=0.5:s=48000", f'volume=0.7,adelay={int((Wt(5) - 0.05) * 1000)}:all=1'))
    TSC = 0.95 / 1.3; WJ = [z * TSC for z in [-4.3, -3.2, -0.9, 1.25, 3.4, 7.6, 10.2] + [16.6 + n * 10.6 + d for n in range(3) for d in (-3.6, -2.2, 2.2, 3.6)]]
    clack = []
    for t0, z0, v in [(Wt(10), -8, 20), (Wt(27) + 0.05, -6, 30), (Wt(30) + 0.4, -44, 24)]:
        clack += [t0 + (a2 - z0) / v for a2 in WJ]
    for t in clack:
        if 0 < t < D - 0.2: EXTRA.append(("aevalsrc='0.6*sin(2*PI*1900*t)*exp(-70*t)+0.5*sin(2*PI*240*t)*exp(-28*t)':d=0.16:s=48000", f'volume=0.55,adelay={int(t * 1000)}:all=1'))
    for a, b2, vol in [(18.9, 21.6, 0.2), (Wt(10) - 0.3, Wt(11) + 0.4, 0.14), (Wt(21) - 0.6, Wt(21, 4) + 0.3, 0.2), (Wt(27) - 0.2, Wt(28) + 0.2, 0.14), (Wt(30) + 0.3, D - 0.1, 0.12)]:   # tàu rầm rì
        EXTRA.append((f"anoisesrc=color=brown:d={b2 - a:.2f}:r=48000", f"lowpass=f=420,tremolo=f=9:d=0.6,volume={vol * 6:.2f},afade=t=in:d=0.4,afade=t=out:st={b2 - a - 0.5:.2f}:d=0.5,adelay={int(a * 1000)}:all=1"))
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(74+9*sin(2*PI*3.1*t))*t)*(0.6+0.4*sin(2*PI*0.9*t))':d=1.9:s=48000", f"lowpass=f=500,volume=0.5,afade=t=in:d=0.3,afade=t=out:st=1.5:d=0.4,adelay={int((Wt(18) + 0.5) * 1000)}:all=1"))   # ray rên
    EXTRA.append(("aevalsrc='0.8*sin(2*PI*(300-200*t)*t)*exp(-3.5*t)+0.3*sin(2*PI*1400*t)*exp(-9*t)':d=1.1:s=48000", f"volume=0.6,adelay={int((Wt(20, 6)) * 1000)}:all=1"))   # tiếng oằn
    EXTRA.append((f"aevalsrc='0.22*sin(2*PI*(2600-500*t)*t)*(0.7+0.3*sin(2*PI*31*t))':d=1.3:s=48000", f"afade=t=in:d=0.1,afade=t=out:st=0.9:d=0.4,volume=0.5,adelay={int((Wt(21) - 0.1) * 1000)}:all=1"))   # phanh rít
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*2640*t)*exp(-8*t)+0.3*sin(2*PI*3960*t)*exp(-10*t)':d=0.6:s=48000", f'volume=0.5,adelay={int((Wt(15, 3) + 0.15) * 1000)}:all=1'))   # keng đồng xu
    EXTRA.append(("anoisesrc=color=white:d=1.1:r=48000", f"highpass=f=4000,tremolo=f=23:d=0.8,volume=0.2,afade=t=out:st=0.7:d=0.4,adelay={int((Wt(28, 4)) * 1000)}:all=1"))   # hàn
    for t in [Wt(24, 2), Wt(24, 8) + 0.1, Wt(24, 13)]:
        EXTRA.append(("aevalsrc='0.5*sin(2*PI*1320*t)*exp(-9*t)+0.3*sin(2*PI*1980*t)*exp(-11*t)':d=0.5:s=48000", f'volume=0.35,adelay={int(t * 1000)}:all=1'))
elif tag == 'ep7':   # tập 7: sóng vỗ suốt phim, mưa + sấm khi vào bão, cười của bọn cướp bằng tiếng vút, móc sắt "keng", sóng lớn ầm ầm
    drips = []; TA2, TB2, TC2, TD2 = Wt(10) + 0.25, Wt(14) - 0.35, Wt(22) - 0.3, Wt(27) - 0.3
    rains = [(TA2, TC2), (TD2, D - 2.0)]
    thunder = [Wt(7, 2), Wt(12, 2), Wt(15) + 0.4, Wt(19, 10), Wt(30) + 0.2]
    whips = [Wt(1) + 0.1, Wt(2) + 0.2, Wt(3), Wt(6) + 0.1, Wt(8), Wt(10), Wt(12) + 0.1, Wt(14), Wt(15), Wt(17) + 0.1, Wt(18) + 0.1, Wt(19) + 0.1, Wt(20) + 0.1, TC2, Wt(25) + 0.1, TD2, Wt(29) + 0.1, Wt(30) + 0.2, Wt(31) + 1.3]
    EXTRA.append(("aevalsrc='0.6*sin(2*PI*2300*t)*exp(-16*t)+0.4*sin(2*PI*3450*t)*exp(-20*t)':d=0.4:s=48000", f'volume=0.5,adelay={int(Wt(10, 5) * 1000)}:all=1'))
    for a2, b2, vol in [(Wt(19), TC2, 0.5), (TD2, Wt(31) + 0.6, 0.8)]:
        EXTRA.append((f"anoisesrc=color=brown:d={b2 - a2:.2f}:r=48000", f"lowpass=f=260,volume={vol * 3:.2f},afade=t=in:d=1.2,afade=t=out:st={b2 - a2 - 0.5:.2f}:d=0.5,adelay={int(a2 * 1000)}:all=1"))
    EXTRA.append(("anoisesrc=color=white:d=2.2:r=48000", f"lowpass=f=3500,volume=0.9,afade=t=in:d=0.15,afade=t=out:st=0.6:d=1.6,adelay={int((Wt(31) + 0.45) * 1000)}:all=1"))
    EXTRA.append((f"anoisesrc=color=pink:d={TD2 - TC2:.2f}:r=48000", f"highpass=f=2500,volume=0.05,adelay={int(TC2 * 1000)}:all=1"))
elif tag in ('ep14', 'ep14b'):   # tập 14: bò ngoài hành tinh — phố, đĩa bay, biến hình, đập giàn khoan, chuông báo trộm, lửa, vượt ngục, tên lửa, thôi miên, bò kêu, xe tải
    We5 = SW[5][-1]['end']; ESC = [We5 + 0.1, We5 + 0.75, We5 + 1.35, We5 + 1.95]; E23 = SW[23][-1]['end']
    GATE = [(Wt(8) - 0.2, Wt(10) - 0.1), (Wt(18) - 0.2, Wt(18, 3) - 0.1), (Wt(23) - 0.15, E23 + 0.4)]; POST_DB = 0.6; LIMIT = 0.68
    drips = []; rains = []; thunder = []
    whips = [Wt(i) - 0.1 for i in (1, 2, 3, 4, 5, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23)] + ESC[1:] + [Wt(1, 8) - 0.1, Wt(4, 9) - 0.1, Wt(4, 12) - 0.1, Wt(4, 15) - 0.1, Wt(6, 3) - 0.1, Wt(12, 4) - 0.1, Wt(12, 9) - 0.1, Wt(14, 5) - 0.1]
    def bed(a, b, chain, color='brown', v=0.3):
        EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.2,afade=t=out:st={max(0.05, b - a - 0.25):.2f}:d=0.25,adelay={int(a * 1000)}:all=1"))
    def ev(expr, d, t0, v): EXTRA.append((f"aevalsrc='{expr}':d={d}:s=48000", f"volume={v},adelay={int(max(0, t0) * 1000)}:all=1"))
    def thud(t0, v=0.6): ev('1.0*sin(2*PI*(90-40*t)*t)*exp(-22*t)+0.4*sin(2*PI*500*t)*exp(-50*t)', 0.3, t0, v)
    def ding(t0, f=1760, v=0.28): ev(f'0.4*sin(2*PI*{f}*t)*exp(-6*t)+0.2*sin(2*PI*{f * 1.5:.0f}*t)*exp(-7*t)', 0.7, t0, v)
    def morphS(t0, v=0.34, d=0.55): ev('0.4*sin(2*PI*(240+700*t+60*sin(2*PI*17*t))*t)*exp(-3*t)+0.25*sin(2*PI*(480+1200*t)*t)*exp(-5*t)', d, t0, v)      # biến hình: tiếng uốn méo
    def unmorph(t0, v=0.3): ev('0.4*sin(2*PI*(900-700*t+40*sin(2*PI*15*t))*t)*exp(-3*t)', 0.5, t0, v)
    def boing(t0, v=0.4): ev('0.6*sin(2*PI*(160+90*sin(2*PI*9*t)+260*t)*t)*exp(-4*t)', 0.5, t0, v)                                                    # co giãn
    def moo(t0, v=0.4, f=125): ev(f'(0.5*sin(2*PI*({f}+26*sin(2*PI*0.55*t))*t)+0.3*sin(2*PI*({2 * f}+52*sin(2*PI*0.55*t))*t)+0.15*sin(2*PI*({3 * f}+78*sin(2*PI*0.55*t))*t))*min(1\,7*t)*exp(-1.1*t)', 1.1, t0, v)
    def bell(t0, v=0.16): ev('0.5*sin(2*PI*880*t)*exp(-8*t)+0.4*sin(2*PI*2390*t)*exp(-11*t)', 0.4, t0, v)                                               # lục lạc
    # nền từng nơi
    for a, b in [(0, Wt(1) - 0.1), (Wt(17, 10) - 0.1, Wt(18) - 0.1), (Wt(20) - 0.1, Wt(21) - 0.1), (Wt(21, 4) - 0.1, Wt(23) - 0.1)]: bed(a, b, 'bandpass=f=500:w=600,tremolo=f=3:d=0.4', 'pink', 0.12)
    for a, b in [(Wt(1) - 0.1, Wt(2) - 0.1), (Wt(18) - 0.1, Wt(20) - 0.1), (Wt(21) - 0.1, Wt(21, 4) - 0.1)]: ev('0.12*sin(2*PI*120*t)+0.06*sin(2*PI*240*t)+0.03*sin(2*PI*1800*t)*gt(sin(2*PI*5*t)\,0.9)', b - a, a, 0.25)
    for a, b in [(Wt(7, 2) - 0.1, Wt(12, 4) - 0.1), (Wt(12, 9) - 0.1, Wt(13) - 0.1)]: ev('0.2*sin(2*PI*58*t)*(0.7+0.3*sin(2*PI*0.7*t))+0.06*sin(2*PI*174*t)', b - a, a, 0.3)
    for a, b in [(Wt(2) - 0.1, Wt(4, 9) - 0.1), (Wt(13) - 0.1, Wt(14, 5) - 0.1), (Wt(15) - 0.1, Wt(17, 10) - 0.1)]: bed(a, b, 'lowpass=f=500,tremolo=f=0.4:d=0.6', 'brown', 0.3)
    for i, (t0, f) in enumerate(([(Wt(6, 3) + 0.1, 3100), (Wt(6, 3) + 0.55, 3400)] if tag == 'ep14b' else [(Wt(3) + 0.1, 3100)]) + [(Wt(13) + 0.5, 3500), (Wt(16) + 0.2, 2900), (Wt(16) + 1.5, 3600), (Wt(17) + 0.5, 3200), (Wt(17) + 1.3, 3000)]): ev(f'0.3*sin(2*PI*({f}+1700*sin(2*PI*11*t))*t)*exp(-10*t)', 0.22, t0, 0.22)
    # 0: uống -> biến dạng
    for k in range(3): ev('0.4*sin(2*PI*(260+160*sin(2*PI*7*t))*t)*exp(-9*t)', 0.2, 0.25 + k * 0.28, 0.3)
    morphS(Wt(0, 4), 0.5, 0.7); morphS(Wt(0, 5), 0.35); thud(Wt(0, 6), 0.6); moo(Wt(0, 12), 0.4, 150)
    # 1: Reed vươn tay, Bộ Tứ
    boing(Wt(1) + 0.15, 0.4); boing(Wt(1, 2), 0.3); ding(Wt(1, 5), 1320, 0.25); ev('0.3*sin(2*PI*(1400-600*t)*t)*exp(-4*t)', 0.5, Wt(1, 8) + 0.5, 0.3)
    bed(Wt(1, 8) + 0.75, Wt(2) - 0.1, 'highpass=f=300,lowpass=f=2600,tremolo=f=13:d=0.7', 'pink', 0.24); thud(Wt(1, 8) + 1.2, 0.6)
    # 2: đĩa bay hạ cánh
    ev('0.3*sin(2*PI*(520-150*t+40*sin(2*PI*6*t))*t)*min(1\,3*t)', max(0.8, Wt(2, 10) - Wt(2)), Wt(2), 0.28); thud(Wt(2, 10) + 0.05, 0.9); bed(Wt(2, 10), Wt(2, 12), 'lowpass=f=1200', 'white', 0.2)
    for k in range(5): ev('0.6*sin(2*PI*300*t)*exp(-45*t)', 0.1, Wt(2, 13) + k * 0.36, 0.3)
    morphS(Wt(3, 1) - 0.1, 0.42); morphS(Wt(3, 3) - 0.05, 0.42)
    for i in range(4): morphS(Wt(4, 2) + i * 0.12, 0.26, 0.4)
    # 4: phá giàn khoan, trộm, nung tượng
    t0 = Wt(4, 10); thud(t0, 1.2); thud(t0 + 0.07, 0.8); ev('0.5*sin(2*PI*310*t)*exp(-7*t)+0.4*sin(2*PI*743*t)*exp(-9*t)', 0.6, t0, 0.5); bed(t0, t0 + 0.6, 'highpass=f=800,lowpass=f=5000', 'white', 0.2)
    for k in range(5): ev('0.5*sin(2*PI*2100*t)*exp(-20*t)', 0.14, Wt(4, 13) + k * 0.13, 0.22)
    ding(Wt(4, 13), 2637, 0.24); bed(Wt(4, 15) - 0.05, Wt(5) - 0.15, 'highpass=f=300,lowpass=f=3000,tremolo=f=15:d=0.6', 'pink', 0.36); ev('0.4*sin(2*PI*(300-160*t)*t)*exp(-2*t)', 1.0, Wt(4, 16), 0.35)
    # 5: bị vây, tống tù
    for k in range(6): ev('0.6*sin(2*PI*180*t)*exp(-45*t)+0.3*sin(2*PI*900*t)*exp(-80*t)', 0.12, Wt(5) + k * 0.17, 0.35)
    thud(Wt(5, 8), 1.0); ev('0.6*sin(2*PI*420*t)*exp(-6*t)+0.4*sin(2*PI*1130*t)*exp(-8*t)', 0.7, Wt(5, 8), 0.5)
    # vượt ngục: còi báo động + từng sức mạnh
    a, b = ESC[0], Wt(6, 3) - 0.1; n9 = int((b - a) / 0.42)
    for k in range(n9): ev('0.3*(lt(mod(t*(620+260*gt(sin(2*PI*2.4*t)\,0))\,1)\,0.5)*2-1)*exp(-5*t)', 0.22, a + k * 0.42, 0.07)
    boing(ESC[0] + 0.1, 0.55); boing(ESC[0] + 0.35, 0.4); ev('0.35*sin(2*PI*(1600-900*t)*t)*exp(-3*t)+0.2*sin(2*PI*(2400-1300*t)*t)*exp(-4*t)', 0.5, ESC[1] + 0.08, 0.42)
    bed(ESC[2], ESC[3], 'highpass=f=250,lowpass=f=3200,tremolo=f=16:d=0.6', 'pink', 0.55); thud(ESC[2] + 0.25, 0.6)
    t0 = ESC[3] + 0.28; thud(t0, 1.4); thud(t0 + 0.05, 1.0); bed(t0, t0 + 0.8, 'lowpass=f=1600', 'white', 0.45)
    for k in range(6): thud(t0 + 0.25 + k * 0.13, 0.3)
    boing(Wt(6, 3), 0.45); boing(Wt(6, 4), 0.35); unmorph(Wt(6, 5), 0.42)
    bed(Wt(6, 8) - 0.05, Wt(7, 2) - 0.1, 'lowpass=f=900,tremolo=f=11:d=0.5', 'brown', 0.8)
    # 7–9
    for k in range(4): thud(Wt(7, 5) + k * 0.3, 0.45)
    ev('0.5*sin(2*PI*700*t)*exp(-30*t)', 0.2, Wt(8), 0.4); ev('0.4*sin(2*PI*(420-260*t)*t)*exp(-5*t)', 0.4, Wt(9, 1), 0.3)
    # 10–12
    for k in range(3): ev('0.6*sin(2*PI*180*t)*exp(-45*t)', 0.12, Wt(10) + 0.1 + k * 0.32, 0.3)
    ev('0.5*sin(2*PI*(700-300*t)*t)*exp(-9*t)', 0.3, Wt(10, 4), 0.35); thud(Wt(10, 9), 0.7)
    for k in range(3): ev('0.5*sin(2*PI*3400*t)*exp(-70*t)+0.4*sin(2*PI*2300*t)*exp(-50*t)', 0.1, Wt(11, 6) + k * 0.14, 0.4)          # kéo cắt giấy
    ding(Wt(11, 8), 1568, 0.26); ev('0.5*sin(2*PI*(520+160*sin(2*PI*8*t))*t)*exp(-1.6*t)', 0.9, Wt(12, 2), 0.35)
    ev('0.4*sin(2*PI*(160+900*t*t)*t)*min(1\,6*t)*exp(-0.8*t)', 1.0, Wt(12, 4), 0.4); bed(Wt(12, 4) - 0.05, Wt(12, 9) - 0.1, 'lowpass=f=1400', 'white', 0.22)
    for i in range(4): ding(Wt(12, 13) + i * 0.09, [1047, 1319, 1568, 2093][i], 0.22)
    # 13–16
    for k in range(3): thud(Wt(13, 4) + k * 0.16, 0.4); ding(Wt(13, 4) + k * 0.16, [523, 494, 440][k], 0.14)
    B = tag == 'ep14b'; morphS(Wt(14, 1 if B else 2) - (0.1 if B else 0), 0.42); thud(Wt(14, 3 if B else 4), 0.6); unmorph(Wt(14, 7 if B else 8), 0.45)
    for k in range(7): ev('0.5*sin(2*PI*(1900+300*sin(2*PI*20*t))*t)*exp(-30*t)', 0.1, Wt(14, 9 if B else 10) + 0.05 + k * 0.12, 0.22)                      # chuột chạy
    for i in range(3): morphS(Wt(15, 3) + i * 0.15, 0.34, 0.5)
    for k in range(6): ev('0.6*sin(2*PI*1900*t)*exp(-80*t)', 0.08, Wt(15, 6) + k * 0.6, 0.3)
    ev('0.25*sin(2*PI*(330+20*sin(2*PI*4*t))*t)*(0.6+0.4*sin(2*PI*3*t))', max(0.8, Wt(16) - Wt(15, 7)), Wt(15, 7), 0.22); moo(Wt(15, 14), 0.5)
    for t0 in (Wt(16) + 0.3, Wt(16, 3), Wt(16, 5), Wt(16, 8), Wt(17) + 0.2, Wt(17, 5)): bell(t0)
    moo(Wt(16, 5), 0.36, 110); moo(Wt(17, 3), 0.34, 135)
    for k in range(4): ev('0.4*sin(2*PI*(260+160*sin(2*PI*7*t))*t)*exp(-9*t)', 0.2, Wt(17, 13) + k * 0.3, 0.28)
    # 18–21
    ding(Wt(18, 8), 1175, 0.28); moo(Wt(19, 3), 0.34); ev('0.3*sin(2*PI*(500+500*t)*t)*exp(-1.5*t)', 0.7, Wt(19, 6), 0.34); ding(Wt(19, 10), 784, 0.22)
    for k in range(3): ev('0.4*sin(2*PI*(260+160*sin(2*PI*7*t))*t)*exp(-9*t)', 0.2, Wt(20) + 0.2 + k * 0.5, 0.28)
    morphS(Wt(20, 8), 0.5, 0.7); morphS(Wt(20, 9), 0.4); thud(Wt(20, 10), 0.6)
    for k in range(6): ev('0.4*sin(2*PI*(900+700*t)*t)*exp(-30*t)', 0.12, Wt(21) + 0.15 + k * 0.13, 0.26)
    for i in range(4): unmorph(Wt(21, 5) + i * 0.1, 0.26)
    for i in range(3): ding(Wt(21, 7) + i * 0.09, [1047, 1319, 1568][i], 0.2)
    # 22–23: xe sữa, cú lật
    bed(Wt(22) - 0.1, Wt(23, 5) - 0.1, 'lowpass=f=260,tremolo=f=19:d=0.7', 'brown', 0.75); ev('0.3*sin(2*PI*392*t)+0.25*sin(2*PI*494*t)', 0.28, Wt(22, 3), 0.28); ev('0.5*sin(2*PI*(420-260*t)*t)*exp(-5*t)', 0.5, Wt(22, 7), 0.4)
    ev('0.4*sin(2*PI*(300+160*sin(2*PI*0.8*t))*t)*exp(-1.2*t)', 0.8, Wt(23) + 0.1, 0.2)
    for k in range(2): ev('0.4*sin(2*PI*(230+150*sin(2*PI*7*t))*t)*exp(-9*t)', 0.2, Wt(23, 5) + 0.25 + k * 0.26, 0.34)
    morphS(E23 + 0.45, 0.6, 0.7); thud(E23 + 0.95, 0.8)
    for i, f in enumerate([1047, 1319, 1976]): ding(E23 + 1.0 + i * 0.1, f, 0.26)
    if tag == 'ep14b':   # va đập đúng chỗ có giọng: hạ bớt để chữ không bị che
        hard = [(Wt(0, 4), 0.6), (Wt(0, 6), 0.6), (Wt(4, 10), 0.4), (Wt(4, 10) + 0.07, 0.4), (Wt(5, 8), 0.4), (Wt(14, 3), 0.5), (Wt(14, 1) - 0.1, 0.6), (Wt(6, 8) - 0.05, 0.55), (Wt(6, 3), 0.65), (Wt(6, 4), 0.65)]
        EXTRA[:] = [(e, c + (f',volume={k}' if (k := next((k for t9, k in hard if f'adelay={int(t9 * 1000)}:' in c), None)) else '')) for e, c in EXTRA]
    if tag == 'ep14b':   # bản điện ảnh: thêm tiếng theo cảnh mới
        whips += [Wt(20, 5) - 0.1, Wt(15, 6) - 0.1, Wt(15, 11) - 0.1, Wt(16, 7) - 0.1, Wt(17, 10) - 0.1, Wt(22, 7) - 0.1, Wt(23, 5) - 0.1]
        def pour(a, d, v=0.3):   # sữa rót: nốt nước cao dần theo mực sữa
            bed(a, a + d, 'bandpass=f=1500:w=1600,tremolo=f=17:d=0.5', 'pink', v); ev(f'0.3*sin(2*PI*(330+{300 / d:.0f}*t+50*sin(2*PI*13*t))*t)*(0.5+0.5*sin(2*PI*9*t))', d, a, v * 0.5)
        def cricket(a, b, v=0.07): ev('0.4*sin(2*PI*4300*t)*gt(sin(2*PI*26*t),0)*gt(sin(2*PI*1.7*t),0.1)', b - a, a, v)
        def crowd(a, d, v=0.4): bed(a, a + d, 'bandpass=f=650:w=700,tremolo=f=7:d=0.5', 'pink', v)
        def riser(a, d, v=0.22): ev(f'0.4*sin(2*PI*(130+{420 / d:.0f}*t)*t)*(t/{d:.2f})', d, a, v)
        pour(0.0, 0.95, 0.22); pour(Wt(20) - 0.1, Wt(20, 5) - Wt(20), 0.24)
        for a, b in [(Wt(2) - 0.1, Wt(4, 9) - 0.1), (Wt(5) - 0.1, Wt(5, 8) - 0.1)]: cricket(a, b)
        bed(Wt(1, 8) - 0.05, Wt(2) - 0.1, 'lowpass=f=420,tremolo=f=6:d=0.5', 'brown', 0.6)                            # cổng năng lượng
        bed(Wt(4, 9) - 0.05, Wt(4, 12) - 0.1, 'highpass=f=1200,lowpass=f=7000', 'white', 0.09); thud(Wt(4, 10) + 0.02, 0.3)  # mưa bão
        bed(Wt(4, 10), Wt(4, 12) + 0.1, 'lowpass=f=170', 'brown', 0.55)                                                 # sấm
        ev('0.25*sin(2*PI*118*t)+0.12*sin(2*PI*354*t)', Wt(4, 15) - Wt(4, 12), Wt(4, 12), 0.16)                      # tia laser
        bed(Wt(5) - 0.1, Wt(5, 8) - 0.1, 'lowpass=f=220,tremolo=f=15:d=0.6', 'brown', 0.35); thud(Wt(5, 8) + 0.16, 0.5)   # xe quân sự, cửa tù sập
        crowd(Wt(7, 5) - 0.05, Wt(8) - Wt(7, 5), 0.3); crowd(Wt(12, 13), Wt(13) - Wt(12, 13) - 0.1, 0.2)
        riser(Wt(12) - 0.05, Wt(12, 4) - Wt(12), 0.2); riser(Wt(3) - 0.05, 0.6, 0.14); riser(Wt(8) + 0.9, 0.8, 0.14)
        bed(Wt(6, 8) - 0.05, Wt(6, 8) + 0.7, 'lowpass=f=1800', 'white', 0.1)                                           # tên lửa lướt qua máy
        bed(Wt(16) - 0.1, Wt(17) - 0.1, 'bandpass=f=600:w=500,tremolo=f=0.6:d=0.6', 'pink', 0.1)                        # gió chiều
        bed(Wt(23) - 0.1, D - 0.4, 'lowpass=f=500,tremolo=f=0.5:d=0.6', 'brown', 0.3)
elif tag in ('ep15', 'ep15t'):   # tập 15: Thor hoá ếch
    GATE = [] if tag == 'ep15t' else [(Wt(9) - 0.2, Wt(10) - 0.1), (Wt(17) - 0.35, Wt(17) + 0.1), (Wt(18) - 0.2, Wt(18, 3) - 0.1)]; POST_DB = 1.2; LIMIT = 0.68; drips = []; rains = []; thunder = [0.42]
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
    zap(0.34, 0.28, 0.2); clang(0.34, 0.26); magic(TB - 0.06, 0.36); thud(TB + 0.34, 0.3); clang(TB + 0.34, 0.1); croak(Wt(0, 8) - 0.1, 0.3); kiss(Wt(0, 11), 0.4)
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
    if tag == 'ep15':
        E = lambda k: SW[k][-1]['end']
        whips += [Wt(k) - 0.1 for k in range(6, 24)] + [Wt(6, 5) - 0.05, Wt(7, 4) - 0.05, Wt(8, 7) - 0.05, Wt(10, 8) - 0.05, Wt(11, 4) - 0.05, Wt(14, 8) - 0.05, Wt(17, 3) - 0.05, Wt(18, 9) - 0.05, Wt(19, 7) - 0.05, Wt(20, 6) - 0.05, Wt(21, 9) - 0.05, Wt(22, 5) - 0.05, Wt(23, 3) - 0.05]
        thunder += [Wt(17, 8), Wt(18, 13), Wt(19, 7) + 0.1, E(23) + 0.34]; rains += [(Wt(15) - 0.1, Wt(19) - 0.1)]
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
        ev('0.6*sin(2*PI*52*t)*(0.5+0.5*sin(2*PI*27*t))', 0.5, Wt(16, 7), 0.22); zap(Wt(16, 7), 0.5, 0.07)
        zap(Wt(17, 1), 0.5, 0.1); boom(Wt(17, 1), 0.2); magic(Wt(17, 2), 0.2); boom(Wt(17, 3), 0.14); zap(Wt(17, 8), 0.3, 0.16); clang(Wt(17, 8), 0.2)
        for k in range(3): ev('0.4*sin(2*PI*(130-30*t)*t)*exp(-9*t)', 0.3, Wt(18) + k * 0.2, 0.2)
        magic(Wt(18, 7), 0.16); croak(Wt(18, 8), 0.14); zap(Wt(18, 13), 0.25, 0.14); clang(Wt(18, 13), 0.14)
        # 19 Loki
        bed(Wt(19) - 0.1, Wt(20) - 0.1, 'bandpass=f=420:w=500,tremolo=f=11:d=0.5', 'brown', 0.45)
        for k in range(4): ev('0.4*sin(2*PI*(340-160*t)*t)*exp(-14*t)', 0.16, Wt(19) + 0.1 + k * 0.17, 0.2)
        ev('0.4*sin(2*PI*(200+700*t*t)*t)', 0.8, Wt(19, 7), 0.14)
        # 20 lao vào
        cheer(Wt(20) - 0.1, Wt(20, 8), 0.16)
        for k in range(7): step(Wt(20) + k * 0.16, 0.34)
        boom(Wt(20, 8), 0.2); clang(Wt(20, 8), 0.08); cheer(Wt(20, 8), Wt(21) - 0.1, 0.1)
        # 21
        for k in range(3): step(Wt(21) - 0.05 + k * 0.13, 0.3)
        boom(Wt(21, 3) + 0.04, 0.17); clang(Wt(21, 3) + 0.04, 0.07)
        for k in range(5): clang(Wt(21, 3) + 0.35 + k * 0.16, 0.05); thud(Wt(21, 3) + 0.5 + k * 0.17, 0.1)
        magic(Wt(21, 11), 0.3); cheer(Wt(21, 11) + 0.2, Wt(22) - 0.1, 0.22)
        # 22
        bed(Wt(22) - 0.1, Wt(23) - 0.1, 'bandpass=f=700:w=700,tremolo=f=4:d=0.4', 'pink', 0.1); ev('(0.5*sin(2*PI*(330+40*sin(2*PI*9*t))*t)+0.25*sin(2*PI*(660+80*sin(2*PI*9*t))*t))*min(1,9*t)*exp(-2*t)', 0.8, Wt(22, 6), 0.2)
        thud(Wt(22, 11) + 0.02, 0.4); clang(Wt(22, 11) + 0.02, 0.36); ev('0.4*sin(2*PI*(2300-1300*t)*t)*exp(-3*t)', 0.7, Wt(22, 11) + 0.08, 0.14)
        # 23
        ev('0.14*sin(2*PI*4200*t)*(0.5+0.5*sin(2*PI*38*t))*gt(sin(2*PI*1.6*t),0.2)', round(D - Wt(23), 2), Wt(23) - 0.1, 0.16)
        ev('0.4*sin(2*PI*(1500-1500*t)*t)', 0.5, Wt(23) - 0.05, 0.12); boom(Wt(23, 3) - 0.3, 0.2); hop(Wt(23, 3), 0.18); hop(Wt(23, 4) + 0.15, 0.16); ev('0.3*sin(2*PI*1047*t)*exp(-3*t)+0.25*sin(2*PI*1568*t)*exp(-3*t)', 1.0, Wt(23, 8), 0.2); zap(E(23) + 0.3, 0.45, 0.28); boom(E(23) + 0.36, 0.7); croak(E(23) + 1.35, 0.4)
elif tag == 'ep13':   # tập 13: Chicago — phố, bùn lép nhép, kích vít cót két theo nhịp, gỗ kẽo kẹt, bi lăn, cống đổ, sông, còi tàu, búa toà; nhạc lặng ở "Khoan" và câu lật
    GATE = [(Wt(8) - 0.2, Wt(9) - 0.1), (Wt(17) - 0.2, Wt(18) - 0.1), (Wt(25) - 0.15, D - 1.9)]; POST_DB = 0.6; LIMIT = 0.68
    drips = []; rains = []; thunder = []
    whips = [Wt(i) - 0.1 for i in (1, 2, 3, 5, 6, 7, 9, 11, 13, 15, 16, 17, 19, 20, 21, 22, 24, 25)] + [Wt(0, 20) - 0.1, Wt(20, 11) - 0.1, Wt(22, 8) - 0.1, Wt(22, 16) - 0.1]
    def bed(a, b, chain, color='brown', v=0.3):
        EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.25,afade=t=out:st={b - a - 0.3:.2f}:d=0.3,adelay={int(a * 1000)}:all=1"))
    def ev(expr, d, t0, v): EXTRA.append((f"aevalsrc='{expr}':d={d}:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    def thud(t0, v=0.6): ev('1.0*sin(2*PI*(90-40*t)*t)*exp(-22*t)+0.4*sin(2*PI*500*t)*exp(-50*t)', 0.3, t0, v)
    def ding(t0, f=1760, v=0.28): ev(f'0.4*sin(2*PI*{f}*t)*exp(-6*t)+0.2*sin(2*PI*{f * 1.5:.0f}*t)*exp(-7*t)', 0.7, t0, v)
    def ratchet(t0, v=0.3): ev('0.6*sin(2*PI*1500*t)*exp(-60*t)+0.5*sin(2*PI*420*t)*exp(-35*t)', 0.12, t0, v)          # nấc kích vít
    def creak(t0, d=1.2, v=0.4): ev('0.5*sin(2*PI*(72+26*sin(2*PI*2.6*t))*t)*exp(-1.1*t)', d, t0, v)                    # gỗ, gạch kẽo kẹt
    def squelch(t0, v=0.3): EXTRA.append(("anoisesrc=color=pink:d=0.16:r=48000", f"bandpass=f=700:w=700,volume={v},afade=t=out:st=0.04:d=0.12,adelay={int(t0 * 1000)}:all=1"))   # bước trên bùn
    def step(t0, v=0.2): ev('0.6*sin(2*PI*180*t)*exp(-45*t)+0.3*sin(2*PI*900*t)*exp(-80*t)', 0.12, t0, v)
    for a, b in [(0, Wt(0, 20) - 0.1), (Wt(2) - 0.1, Wt(3)), (Wt(9) - 0.1, Wt(13) - 0.1), (Wt(15) - 0.1, Wt(17) - 0.2), (Wt(24) - 0.1, Wt(24, 6) - 0.1)]: bed(a, b, 'bandpass=f=500:w=600,tremolo=f=3:d=0.4', 'pink', 0.13)   # phố đông
    bed(Wt(0, 20) - 0.1, Wt(1) - 0.1, 'bandpass=f=900:w=500', 'pink', 0.07)                                              # trong tiệm
    bed(Wt(5) - 0.1, Wt(6) - 0.1, 'lowpass=f=350,tremolo=f=0.5:d=0.6', 'brown', 0.4)                                     # gió lạnh, phố vắng
    for a, b in [(Wt(1) - 0.1, Wt(1, 9) - 0.1), (Wt(20) - 0.1, Wt(20, 11) - 0.1), (Wt(22, 8) - 0.1, Wt(22, 16) - 0.1), (Wt(25) - 0.1, D)]: bed(a, b, 'lowpass=f=600,tremolo=f=0.7:d=0.6', 'brown', 0.36)   # nước vỗ
    for a, b in [(Wt(21) - 0.1, Wt(22, 8) - 0.1), (Wt(24, 6) - 0.1, Wt(25) - 0.1)]: bed(a, b, 'lowpass=f=900,tremolo=f=1.2:d=0.5', 'brown', 0.36)                                                        # sông chảy
    bed(Wt(19) - 0.1, Wt(20) - 0.1, 'highpass=f=250,lowpass=f=3500,tremolo=f=9:d=0.4', 'white', 0.26)                    # cống xối
    bed(Wt(23, 7) - 0.1, Wt(24) - 0.1, 'highpass=f=400,lowpass=f=2600,tremolo=f=8:d=0.6', 'white', 0.13)                 # ống St. Louis rỉ
    bed(Wt(22, 16) - 0.1, Wt(23, 7) - 0.1, 'bandpass=f=420:w=400,tremolo=f=4:d=0.5', 'pink', 0.1)                        # phòng xử rì rầm
    t = 0.3
    while t < Wt(0, 19): ratchet(t, 0.16); t += 0.42
    creak(0.4, 1.6, 0.4); creak(2.6, 1.6, 0.35)
    for k in range(4): squelch(Wt(1, 9) + 0.15 + k * 0.35, 0.34)
    thud(Wt(2, 12), 0.4); squelch(Wt(3) + 0.3, 0.4); squelch(Wt(3, 7), 0.4)
    ev('0.6*sin(2*PI*(180+520*t)*t)*exp(-7*t)', 0.4, Wt(4, 6), 0.5); ding(Wt(4, 7), 1568, 0.22)                           # tai ngựa bật lên
    for t0 in (Wt(5, 9), Wt(5, 11), Wt(5, 13)): ev('0.8*sin(2*PI*(62-12*t)*t)*exp(-3*t)', 1.2, t0, 0.5)                  # nhịp trầm
    for k in range(3): ev('0.5*sin(2*PI*(260-120*t)*t)*exp(-10*t)', 0.25, Wt(7, 9) + k * 0.2, 0.3)                       # nước không chảy
    ev('0.4*sin(2*PI*(900-600*t)*t)*exp(-3*t)', 0.35, Wt(9, 5), 0.25); thud(Wt(9, 5) + 0.35, 1.0); creak(Wt(9, 5) + 0.4, 0.9, 0.35)   # ống cống rơi xuống
    bed(Wt(10) + 0.1, Wt(10, 9), 'lowpass=f=420,tremolo=f=7:d=0.7', 'brown', 0.6)                                        # đất đá đổ
    for k in range(4): step(Wt(11) + 0.1 + k * 0.28, 0.3)
    thud(Wt(11, 5) + 0.08, 0.8)                                                                                           # đụng tường
    for i in range(3): ding(Wt(12, 2) + i * 0.09, [1047, 1319, 1568][i], 0.2)
    t = Wt(13)
    while t < Wt(14) - 0.2: ratchet(t, 0.14); t += 0.31
    t = Wt(14) - 0.1
    while t < Wt(15) - 0.15:
        for k in range(4): ratchet(t + k * 0.075, 0.34)
        creak(t + 0.05, 0.5, 0.3); t += 0.62
    t = Wt(15)
    while t < Wt(15, 13): ratchet(t, 0.2); t += 0.2
    creak(Wt(15), 2.2, 0.5); creak(Wt(15, 8), 2.0, 0.45); thud(Wt(15, 13), 0.7); ding(Wt(15, 14), 1760, 0.24)
    for n, f in ((11, 523), (13, 659), (15, 784)): thud(Wt(16, n), 0.5); ding(Wt(16, n), f, 0.26)                          # thềm cao thêm
    ev('0.5*sin(2*PI*700*t)*exp(-30*t)', 0.2, Wt(17, 8), 0.4); thud(Wt(18, 6) + 0.05, 0.5)
    a0, b0 = Wt(18, 7), Wt(18, 8) + 0.75; bed(a0, b0, 'bandpass=f=1300:w=900,tremolo=f=22:d=0.8', 'white', 0.3)          # bi lăn
    ding(b0, 2093, 0.34); ding(b0 + 0.09, 2637, 0.26)                                                                     # bi rơi vào cốc
    ev('0.5*sin(2*PI*(420-260*t)*t)*exp(-5*t)', 0.5, Wt(20, 13), 0.4)                                                    # nhận ra nước bẩn
    bed(Wt(21, 2), Wt(21, 7), 'lowpass=f=300,tremolo=f=6:d=0.8', 'brown', 0.5)                                           # đào kênh
    ev('0.5*sin(2*PI*(500-420*t)*t)*exp(-2.5*t)', 0.9, Wt(21, 10), 0.4); ev('0.5*sin(2*PI*(120+500*t)*t)*exp(-2.5*t)', 0.8, Wt(21, 12) - 0.05, 0.3)   # dòng đảo chiều
    ev('0.3*(sin(2*PI*220*t)+0.7*sin(2*PI*277*t)+0.5*sin(2*PI*330*t))*(1-exp(-6*t))*exp(-1.2*t)', 1.4, Wt(22, 9), 0.35)     # còi tàu hơi nước
    thud(Wt(23, 1) + 0.08, 1.0); ev('0.8*sin(2*PI*820*t)*exp(-40*t)+0.5*sin(2*PI*1640*t)*exp(-55*t)', 0.25, Wt(23, 1) + 0.08, 0.6); thud(Wt(23, 2), 0.7)   # búa toà
    ev('0.5*sin(2*PI*(420-260*t)*t)*exp(-5*t)', 0.5, Wt(23, 12), 0.4)
    for i in range(3): ding(Wt(24, 1) + i * 0.09, [1047, 1319, 1568][i], 0.18)
    ev('0.5*sin(2*PI*(330-60*t)*t)*exp(-2.2*t)', 0.9, Wt(25, 8), 0.4)
    for t0, f in [(Wt(25, 10) + 0.35, 1047), (Wt(25, 10) + 0.45, 1319), (Wt(25, 10) + 0.55, 1976)]: ding(t0, f, 0.28)     # cú lật
elif tag == 'ep12':   # tập 12: tháp Pisa — gió quảng trường + đám đông, đục đá, xẻng, nước tràn, máy trộn, kẽo kẹt tháp nghiêng, chì đặt xuống, cưa gỗ, khoan; nhạc lặng ở câu lật
    GATE = [(Wt(21) - 0.25, Wt(23) - 0.1)]; POST_DB = 0.6; LIMIT = 0.7
    drips = []; rains = []; thunder = []
    whips = [Wt(i) - 0.1 for i in (1, 2, 3, 5, 7, 12, 14, 15, 16, 17, 18, 19, 21, 23, 24)]
    def bed(a, b, chain, color='brown', v=0.3):
        EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.25,afade=t=out:st={b - a - 0.3:.2f}:d=0.3,adelay={int(a * 1000)}:all=1"))
    for a, b in [(0, Wt(1) - 0.1), (Wt(2) - 0.1, Wt(3) - 0.1), (Wt(7) - 0.1, Wt(11) - 0.1), (Wt(19) - 0.1, Wt(21) - 0.1), (Wt(22) - 0.1, D)]: bed(a, b, 'bandpass=f=500:w=600,tremolo=f=3:d=0.4', 'pink', 0.14)   # quảng trường: đám đông xa
    bed(0, D, 'lowpass=f=300', 'brown', 0.12)                                                                                                          # gió nền
    def clink(t0, f=2400, v=0.2):
        EXTRA.append((f"aevalsrc='0.6*sin(2*PI*{f}*t)*exp(-25*t)+0.4*sin(2*PI*{f * 1.37:.0f}*t)*exp(-30*t)':d=0.3:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    for k in range(int((Wt(2) - Wt(1)) / 0.45)): clink(Wt(1) - 0.1 + k * 0.45, [2600, 2100][k % 2], 0.16)    # đục đá thời trung cổ
    for k in range(int((Wt(1) - Wt(0, 6)) / 0.45)): clink(Wt(0, 6) + k * 0.45, 1500, 0.14)                       # xẻng (câu 0)
    def creak(t0, v=0.5, d=1.2):   # tháp kẽo kẹt khi nghiêng thêm
        EXTRA.append((f"aevalsrc='0.5*sin(2*PI*(70+30*sin(2*PI*3*t))*t)*exp(-1.2*t)':d={d}:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    creak(Wt(1, 12)); creak(Wt(4, 4)); creak(Wt(6, 2)); creak(Wt(16, 3), 0.35, 2.2)
    bed(Wt(4) - 0.1, Wt(4, 4), 'highpass=f=400,lowpass=f=3000,tremolo=f=8:d=0.6', 'white', 0.22)                  # nước ngầm tràn vào
    bed(Wt(5) - 0.1, Wt(7) - 0.1, 'lowpass=f=200,tremolo=f=4:d=0.9', 'brown', 0.45)                              # máy trộn bê tông
    def thud(t0, v=0.6):
        EXTRA.append(("aevalsrc='1.0*sin(2*PI*(90-40*t)*t)*exp(-22*t)+0.5*sin(2*PI*700*t)*exp(-50*t)':d=0.3:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    for k in range(6): thud(Wt(9, 1) + k * 0.32, 0.45)                                                              # thỏi chì đặt xuống
    thud(Wt(8, 2), 0.7)                                                                                              # biển đóng cửa
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(520-380*t)*t)*exp(-4*t)':d=0.7:s=48000", f"volume=0.4,adelay={int((Wt(10, 2)) * 1000)}:all=1"))   # chỉ nhúc nhích
    for k in range(5): EXTRA.append(("aevalsrc='0.5*sin(2*PI*(180+40*sin(2*PI*14*t))*t)*exp(-2*t)':d=0.25:s=48000", f"volume=0.35,adelay={int((Wt(12, 3) + k * 0.2) * 1000)}:all=1"))   # bàn lộc cộc
    bed(Wt(13, 6), Wt(14) - 0.2, 'bandpass=f=2500:w=1800,tremolo=f=7:d=0.95', 'white', 0.35)                     # tiếng cưa
    bed(Wt(14, 3), Wt(15) - 0.1, 'bandpass=f=900:w=500,tremolo=f=30:d=0.8', 'white', 0.25)                       # máy khoan
    def ding(t0, f=1760, v=0.3):
        EXTRA.append((f"aevalsrc='0.4*sin(2*PI*{f}*t)*exp(-5*t)+0.25*sin(2*PI*{f * 1.5:.0f}*t)*exp(-6*t)':d=0.8:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    for i in range(3): ding(Wt(19, 5) + i * 0.1, [1320, 1568, 1976][i], 0.25)                                     # mở cửa trở lại
    for t0, f in [(Wt(24, 9), 1320), (Wt(24, 9) + 0.1, 1760), (Wt(24, 9) + 0.2, 2637)]: ding(t0, f, 0.32)        # cú lật
elif tag == 'ep11':   # tập 11: London 1858 — nước sông vỗ, phòng họp xì xào, phố, công trường cuốc xẻng + máy hơi nước; nhạc lặng ở "Bạn thấy đấy"
    GATE = [(Wt(19) - 0.25, Wt(21) - 0.1)]; POST_DB = 0.6; LIMIT = 0.7
    drips = []; rains = []; thunder = []
    whips = [Wt(1) - 0.1, Wt(2) - 0.1, Wt(5) - 0.1, Wt(8) - 0.1, Wt(10) - 0.1, Wt(11) - 0.1, Wt(14) - 0.1, Wt(17) - 0.1, Wt(18) - 0.1, Wt(21) - 0.1, Wt(22) - 0.1, Wt(23) - 0.1, Wt(24) - 0.1]
    def bed(a, b, chain, color='brown', v=0.3):
        EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.25,afade=t=out:st={b - a - 0.3:.2f}:d=0.3,adelay={int(a * 1000)}:all=1"))
    SONG = [(0, Wt(1) - 0.1), (Wt(2) - 0.1, Wt(5) - 0.1), (Wt(8) - 0.1, Wt(10) - 0.1), (Wt(17) - 0.1, Wt(18) - 0.1), (Wt(22) - 0.1, Wt(23) - 0.1), (Wt(24) - 0.1, D)]
    HOP = [(Wt(5) - 0.1, Wt(8) - 0.1), (Wt(11) - 0.1, Wt(14) - 0.1), (Wt(21) - 0.1, Wt(22) - 0.1)]
    PHO = [(Wt(1) - 0.1, Wt(2) - 0.1), (Wt(10) - 0.1, Wt(11) - 0.1), (Wt(18) - 0.1, Wt(21) - 0.1), (Wt(23) - 0.1, Wt(24) - 0.1)]
    for a, b in SONG: bed(a, b, 'lowpass=f=500,tremolo=f=0.6:d=0.6', 'brown', 0.35)                       # nước sông vỗ kè
    for a, b in HOP: bed(a, b, 'bandpass=f=450:w=500,tremolo=f=4:d=0.5', 'pink', 0.16)                    # phòng họp xì xào
    for a, b in PHO: bed(a, b, 'lowpass=f=900', 'brown', 0.22)                                            # phố
    a, b = Wt(14) - 0.1, Wt(17) - 0.1; bed(a, b, 'lowpass=f=180,tremolo=f=3:d=0.9', 'brown', 0.5)       # máy hơi nước phì phò
    def clink(t0, f=2400, v=0.3):
        EXTRA.append((f"aevalsrc='0.6*sin(2*PI*{f}*t)*exp(-25*t)+0.4*sin(2*PI*{f * 1.37:.0f}*t)*exp(-30*t)':d=0.3:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    k = 0
    while a + k * 0.37 < b: clink(a + k * 0.37 + (0.11 if k % 3 == 1 else 0), [2400, 1900, 2800][k % 3], 0.18); k += 1   # cuốc xẻng, búa gạch
    def steps(a, b, gap=0.3, v=0.45):
        k = 0
        while a + k * gap < b:
            EXTRA.append(("aevalsrc='0.9*sin(2*PI*(110-60*t)*t)*exp(-30*t)+0.2*sin(2*PI*900*t)*exp(-60*t)':d=0.15:s=48000", f'volume={v:.2f},adelay={int((a + k * gap) * 1000)}:all=1')); k += 1
    steps(Wt(0, 8) - 0.2, Wt(1) - 0.2)                                                                    # nghị sĩ bỏ chạy
    steps(Wt(18), Wt(19) - 0.2, 0.42, 0.3); steps(Wt(10), Wt(11) - 0.2, 0.42, 0.3); steps(Wt(23), Wt(24) - 0.2, 0.42, 0.3)
    EXTRA.append(("anoisesrc=color=white:d=1.4:r=48000", f"lowpass=f=2500,volume=0.4,afade=t=in:d=0.1,afade=t=out:st=0.6:d=0.8,adelay={int((Wt(8, 2)) * 1000)}:all=1"))   # vôi đổ ào xuống sông
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(520-380*t)*t)*exp(-4*t)':d=0.7:s=48000", f"volume=0.4,adelay={int((Wt(7)) * 1000)}:all=1"))      # không ăn thua
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(520-380*t)*t)*exp(-4*t)':d=0.7:s=48000", f"volume=0.4,adelay={int((Wt(9)) * 1000)}:all=1"))      # vẫn không ăn thua
    EXTRA.append(("aevalsrc='1.0*sin(2*PI*(90-40*t)*t)*exp(-22*t)+0.5*sin(2*PI*700*t)*exp(-50*t)':d=0.3:s=48000", f"volume=0.8,adelay={int((Wt(13, 4) + 0.15) * 1000)}:all=1"))   # đóng dấu luật
    def ding(t0, f=1760, v=0.3):
        EXTRA.append((f"aevalsrc='0.4*sin(2*PI*{f}*t)*exp(-5*t)+0.25*sin(2*PI*{f * 1.5:.0f}*t)*exp(-6*t)':d=0.8:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    for i in range(3): ding(Wt(17) + i * 0.1, [1320, 1568, 1976][i], 0.25)                                 # mùi hôi biến mất
    for t0, f in [(Wt(24, 10), 1320), (Wt(24, 10) + 0.1, 1760), (Wt(24, 10) + 0.2, 2637)]: ding(t0, f, 0.32)   # cú lật
elif tag == 'ep10':   # tập 10: phố đêm, tiệm bi ồn ào (bi đổ, chuông trúng), bước chân, khe cửa, tiền sột soạt; nhạc lặng ở câu lật
    GATE = [(Wt(24) - 0.25, Wt(24, 8))]; POST_DB = 0.6; LIMIT = 0.66   # chuông chói: trần thấp hơn để AAC không vọt đỉnh
    drips = []; rains = []; thunder = []
    whips = [Wt(1) - 0.1, Wt(2) - 0.1, Wt(5) - 0.1, Wt(6) - 0.1, Wt(13) - 0.1, Wt(14) - 0.1, Wt(19) - 0.1, Wt(20) - 0.1]
    def bed(a, b, chain, color='brown', v=0.3):
        EXTRA.append((f"anoisesrc=color={color}:d={b - a:.2f}:r=48000", f"{chain},volume={v},afade=t=in:d=0.25,afade=t=out:st={b - a - 0.3:.2f}:d=0.3,adelay={int(a * 1000)}:all=1"))
    for a, b in [(0, Wt(1) - 0.1), (Wt(2) - 0.1, Wt(5) - 0.1), (Wt(13) - 0.1, Wt(14) - 0.1), (Wt(20) - 0.1, D)]: bed(a, b, 'lowpass=f=600', 'brown', 0.3)   # phố: xe cộ
    for a, b in [(Wt(1) - 0.1, Wt(2) - 0.1), (Wt(5) - 0.1, Wt(6) - 0.1)]:                                                                          # tiệm: bi lách cách
        bed(a, b, 'highpass=f=3000,tremolo=f=31:d=0.9', 'white', 0.18); bed(a, b, 'bandpass=f=900:w=700,tremolo=f=6:d=0.5', 'pink', 0.12)
    def ding(t0, f=1760, v=0.35):
        EXTRA.append((f"aevalsrc='0.4*sin(2*PI*{f}*t)*exp(-5*t)+0.25*sin(2*PI*{f * 1.5:.0f}*t)*exp(-6*t)':d=0.8:s=48000", f"volume={v},adelay={int(t0 * 1000)}:all=1"))
    for k in range(6): ding(Wt(1, 8) + k * 0.12, [1320, 1760, 2093, 1760, 2349, 2637][k], 0.3)        # chuông máy kêu inh ỏi
    a2 = Wt(5, 10) - 0.1; bed(a2, a2 + 2.0, 'highpass=f=2500,tremolo=f=40:d=0.95', 'white', 0.4)      # bi đổ ào ào
    for k in range(4): ding(a2 + k * 0.15, [2093, 2637, 3136, 2637][k], 0.32)
    def steps(a, b, gap=0.42, v=0.5):
        k = 0
        while a + k * gap < b:
            EXTRA.append(("aevalsrc='0.9*sin(2*PI*(110-60*t)*t)*exp(-30*t)+0.2*sin(2*PI*900*t)*exp(-60*t)':d=0.15:s=48000", f'volume={v:.2f},adelay={int((a + k * gap) * 1000)}:all=1')); k += 1
    steps(Wt(3) - 0.3, Wt(3) + 3.3, 0.5, 0.45); steps(Wt(6), Wt(6) + 1.6); steps(Wt(12, 9), Wt(12, 9) + 1.4); steps(Wt(13) - 0.1, Wt(13) + 1.9); steps(Wt(14) - 0.1, Wt(14) + 1.9, 0.45, 0.4); steps(Wt(22) - 0.4, Wt(22) + 3.8, 0.5, 0.4)
    EXTRA.append(("anoisesrc=color=pink:d=0.5:r=48000", f"bandpass=f=1200:w=900,volume=0.5,afade=t=in:d=0.05,afade=t=out:st=0.2:d=0.3,adelay={int((Wt(15, 5)) * 1000)}:all=1"))   # đẩy qua khe
    for t0 in [Wt(16, 3), Wt(23, 1)]:                                                                                                          # tiền sột soạt
        EXTRA.append(("anoisesrc=color=white:d=0.4:r=48000", f"highpass=f=3000,tremolo=f=25:d=0.9,volume=0.3,afade=t=out:st=0.2:d=0.2,adelay={int(t0 * 1000)}:all=1"))
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(520-380*t)*t)*exp(-4*t)':d=0.7:s=48000", f"volume=0.45,adelay={int((Wt(10) + 0.2) * 1000)}:all=1"))     # "không có một đồng yên nào"
    ding(Wt(19) + 0.1, 1568, 0.3)                                                                                                             # quà
    for i in range(3): ding(Wt(20) + 0.5 + i * 0.9, [988, 1175, 1319][i], 0.28)                                                               # ba ô sơ đồ hiện ra
    for t0, f in [(Wt(24, 8), 1320), (Wt(24, 8) + 0.1, 1760), (Wt(24, 8) + 0.2, 2637)]: ding(t0, f, 0.4)                                     # cú lật
elif tag == 'ep9':   # tập 9: xe ngoài phố, bước chân, đồng hồ tích tắc, ngáy, lật trang, hộp thư trống, con dấu, tờ báo, "tinh" cuối
    GATE = [(Wt(22) - 0.3, Wt(24) - 0.2)]; POST_DB = 0.8          # nhạc lặng khi phát hiện ông chú biến mất
    drips = []; rains = []; thunder = []
    vo = next(i for i, w in enumerate(SW[25]) if w['w'].lower().startswith('vô')); STAMP_T = Wt(25, vo)
    whips = [Wt(2) - 0.1, Wt(3, 7) - 0.15, Wt(11) - 0.1, Wt(13) - 0.1, Wt(14) - 0.1, Wt(15) - 0.1, Wt(24) - 0.1, Wt(26) - 0.1, Wt(27) - 0.1, Wt(28) - 0.1, Wt(21) - 0.1]
    EXTRA.append((f"anoisesrc=color=brown:d={Wt(2):.2f}:r=48000", f"lowpass=f=600,volume=0.35,afade=t=in:d=0.3,afade=t=out:st={Wt(2) - 0.6:.2f}:d=0.5"))   # phố: nền xe cộ
    for t0 in [1.2, 4.6]:                                                                  # xe chạy ngang
        EXTRA.append(("anoisesrc=color=pink:d=1.6:r=48000", f"bandpass=f=500:w=600,volume=0.45,afade=t=in:d=0.7,afade=t=out:st=0.8:d=0.8,adelay={int(t0 * 1000)}:all=1"))
    def steps(a, b, gap=0.42, v=0.5):
        k = 0
        while a + k * gap < b:
            EXTRA.append(("aevalsrc='0.9*sin(2*PI*(110-60*t)*t)*exp(-30*t)+0.2*sin(2*PI*900*t)*exp(-60*t)':d=0.15:s=48000", f'volume={v:.2f},adelay={int((a + k * gap) * 1000)}:all=1')); k += 1
    steps(0.3, Wt(2) - 0.3); steps(Wt(3), Wt(3) + 2.3); steps(Wt(3, 7) - 0.15, Wt(3, 7) + 1.6); steps(Wt(11), Wt(11) + 2.3); steps(Wt(12), Wt(12) + 2.4, 0.3, 0.35); steps(Wt(21), Wt(21) + 1.5); steps(Wt(30), Wt(30) + 1.6, 0.36)
    def ticks(a, b, gap=1.0, v=0.32):
        k = 0
        while a + k * gap < b:
            EXTRA.append((f"aevalsrc='0.6*sin(2*PI*{2100 if k % 2 else 1700}*t)*exp(-90*t)':d=0.08:s=48000", f'volume={v:.2f},adelay={int((a + k * gap) * 1000)}:all=1')); k += 1
    ticks(Wt(4), Wt(6)); ticks(Wt(7, 3), Wt(8) - 0.1, 0.07, 0.22); ticks(Wt(26), Wt(27) - 0.2, 1.0, 0.38); ticks(Wt(28), Wt(30) - 0.2, 0.8, 0.45); ticks(Wt(22), Wt(24) - 0.2, 1.0, 0.4)
    a2, b2 = Wt(10) - 0.05, Wt(10, 3) - 0.1                                              # ngáy
    EXTRA.append((f"anoisesrc=color=brown:d={b2 - a2:.2f}:r=48000", f"lowpass=f=300,tremolo=f=1.6:d=0.95,volume=0.6,afade=t=in:d=0.1,afade=t=out:st={b2 - a2 - 0.15:.2f}:d=0.15,adelay={int(a2 * 1000)}:all=1"))
    EXTRA.append(("anoisesrc=color=white:d=0.25:r=48000", f"highpass=f=2500,volume=0.25,afade=t=out:st=0.1:d=0.15,adelay={int((Wt(10, 3) - 0.05) * 1000)}:all=1"))   # lật trang
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*(520-380*t)*t)*exp(-4*t)':d=0.7:s=48000", f"volume=0.45,adelay={int((Wt(13) + 0.25) * 1000)}:all=1"))   # hộp thư trống: tiếng tụt buồn
    for t0, f in [(Wt(9) - 0.05, 1760), (Wt(9) + 0.12, 2350), (Wt(9) + 0.3, 2640)]:          # thiên đường: lấp lánh
        EXTRA.append((f"aevalsrc='0.4*sin(2*PI*{f}*t)*exp(-6*t)':d=0.6:s=48000", f"volume=0.3,adelay={int(t0 * 1000)}:all=1"))
    EXTRA.append(("aevalsrc='0.9*sin(2*PI*(90-50*t)*t)*exp(-14*t)+0.3*sin(2*PI*240*t)*exp(-25*t)':d=0.4:s=48000", f"volume=0.9,adelay={int(STAMP_T * 1000)}:all=1"))   # con dấu VÔ HIỆU
    EXTRA.append(("anoisesrc=color=pink:d=0.5:r=48000", f"bandpass=f=3000:w=2500,tremolo=f=22:d=0.8,volume=0.3,afade=t=out:st=0.3:d=0.2,adelay={int((Wt(27) - 0.05) * 1000)}:all=1"))   # tờ báo
    EXTRA.append(("aevalsrc='0.3*sin(2*PI*330*t)*exp(-3*t)+0.2*sin(2*PI*(660+200*t)*t)*exp(-4*t)':d=0.6:s=48000", f"volume=0.4,adelay={int((Wt(15) + 0.2) * 1000)}:all=1"))   # cửa mở kẹt
    for t0, f in [(Wt(31, 6), 1320), (Wt(31, 6) + 0.1, 1760), (Wt(31, 6) + 0.2, 2640)]:      # cú lật: "tinh"
        EXTRA.append((f"aevalsrc='0.45*sin(2*PI*{f}*t)*exp(-4*t)':d=1.0:s=48000", f"volume=0.42,adelay={int(t0 * 1000)}:all=1"))
elif tag == 'ep8':   # tập 8: bi sắt rơi "choang" xuống đĩa (nảy 3 lần), bút viết sột soạt, vút khi đổi cảnh lớn, chai nhựa rơi, thìa rơi, chuông nhỏ, đồng hồ tích tắc lúc ngủ
    GATE = [(Wt(30) - 0.35, Wt(30) + 0.85)]; POST_DB = 0.8   # nhạc lặng từ câu cuối tới tiếng thìa "choang", rồi vào lại
    drips = []; rains = []; thunder = []
    T10 = Wt(10); DROP2 = Wt(20) + 0.2; DROP3 = Wt(30) + 0.35; TBOT = Wt(25) + 0.2
    whips = [Wt(2) - 0.7, T10 - 0.05, Wt(14) - 0.2, Wt(18) - 0.15, Wt(21) - 0.2, Wt(24) + 0.9, Wt(25) + 0.9, Wt(26) + 1.0, Wt(28) - 0.2]
    def clang(t0, vol=1.0, hi=1.0):
        for k, (dt, v) in enumerate([(0, 1.0), (0.3, 0.5), (0.5, 0.3), (0.63, 0.16)]):
            EXTRA.append((f"aevalsrc='0.5*sin(2*PI*{1250 * hi:.0f}*t)*exp(-7*t)+0.35*sin(2*PI*{2040 * hi:.0f}*t)*exp(-9*t)+0.25*sin(2*PI*{3350 * hi:.0f}*t)*exp(-12*t)+0.2*sin(2*PI*{5200 * hi:.0f}*t)*exp(-18*t)':d=0.9:s=48000", f'volume={0.75 * vol * v:.2f},adelay={int((t0 + dt) * 1000)}:all=1'))
    clang(Wt(9) - 0.02); clang(Wt(9) + 0.03, 0.7, 1.12)                      # hai viên bi
    clang(DROP2 + 0.5, 0.9); clang(DROP2 + 0.55, 0.6, 1.12)
    clang(DROP3 + 0.5, 0.7, 1.7)                                              # cái thìa: tiếng cao, mảnh hơn
    for dt, v in [(0.45, 1.0), (0.72, 0.5), (0.9, 0.25)]:                     # chai nhựa rơi: tiếng "cộp" rỗng
        EXTRA.append(("aevalsrc='0.8*sin(2*PI*(420-300*t)*t)*exp(-22*t)':d=0.25:s=48000", f'volume={0.8 * v:.2f},adelay={int((TBOT + dt) * 1000)}:all=1'))
    a2, b2 = T10 + 0.6, Wt(12) - 0.2                                           # bút chì sột soạt
    EXTRA.append((f"anoisesrc=color=white:d={b2 - a2:.2f}:r=48000", f"highpass=f=2600,lowpass=f=7000,tremolo=f=13:d=0.9,volume=0.09,afade=t=in:d=0.1,afade=t=out:st={b2 - a2 - 0.2:.2f}:d=0.2,adelay={int(a2 * 1000)}:all=1"))
    for a2, b2 in [(0.2, Wt(9) - 0.5), (Wt(14), Wt(18) - 0.3), (Wt(29) + 0.9, DROP3 + 0.4)]:   # đồng hồ tích tắc khi ngủ
        n = int((b2 - a2) / 0.5)
        for k in range(n):
            EXTRA.append((f"aevalsrc='0.6*sin(2*PI*{2100 if k % 2 else 1700}*t)*exp(-90*t)':d=0.08:s=48000", f'volume=0.22,adelay={int((a2 + k * 0.5) * 1000)}:all=1'))
    EXTRA.append(("aevalsrc='0.5*sin(2*PI*2640*t)*exp(-5*t)+0.3*sin(2*PI*3960*t)*exp(-6*t)':d=0.8:s=48000", f'volume=0.4,adelay={int(Wt(19, 3) * 1000)}:all=1'))   # chuông báo thức
    for t0 in [T10 + 0.1, DROP2 + 0.62, TBOT + 0.5, DROP3 + 0.62]:                # "tinh" khi ý tưởng bật ra
        EXTRA.append(("aevalsrc='0.4*sin(2*PI*1760*t)*exp(-6*t)+0.3*sin(2*PI*2637*t)*exp(-7*t)':d=0.7:s=48000", f'volume=0.45,adelay={int((t0 + 0.12) * 1000)}:all=1'))
    for i2, t0 in enumerate([Wt(24) + 1.0, Wt(25) + 0.95, Wt(26) + 1.05]):        # cột biểu đồ vươn lên
        EXTRA.append((f"aevalsrc='0.5*sin(2*PI*({[330, 330, 330][i2]}+{[260, 900, 90][i2]}*t)*t)*exp(-2.5*t)':d=0.7:s=48000", f'volume=0.3,afade=t=out:st=0.5:d=0.2,adelay={int(t0 * 1000)}:all=1'))
else:
    storm1 = Wt(15, 2); e21 = tl['sents'][21]['end']
    thunder = [storm1 + 1.45, storm1 + 2.7, storm1 + 3.25, Wt(21, 5), Wt(21, 11), e21 + 0.25, e21 + 0.75, e21 + 1.25, Wt(9) - 0.3]
    whips = [Wt(0, 24), Wt(12) - 0.3, Wt(17) - 0.35, Wt(20) - 0.25, Wt(21) - 0.25]
    drips = [Wt(11) + 0.3 + k * 0.33 for k in range(6)]
    rains = [(storm1, Wt(16) - 0.5), (Wt(21) - 0.25, D)]
ins, fl, mixin = ['-i', str(out / 'silent.mp4'), '-i', str(out / 'voice_tl.wav'), '-i', str(music)], [], []
def src(expr): ins.extend(['-f', 'lavfi', '-i', expr]); return (len(ins) // 2 - 1) - 0  # chỉ số input
n = 3
def add(expr, chain, label):
    global n
    ins.extend(['-f', 'lavfi', '-i', expr]); fl.append(f'[{n}:a]{chain}[{label}]'); mixin.append(f'[{label}]'); n += 1
fl.append(f'[1:a]volume={gv:.2f}dB[v]'); fl.append(f'[2:a]volume={gm:.2f}dB,afade=t=in:d=0.5,afade=t=out:st={D - 1.2:.2f}:d=1.2' + ''.join(f",volume='1-0.96*clip((t-{a:.2f})/0.35,0,1)*(1-clip((t-{b:.2f})/0.6,0,1))':eval=frame" for a, b in GATE) + '[m]'); mixin += ['[v]', '[m]']
add(f'anoisesrc=d={D:.2f}:c=brown:a=0.6', f'lowpass=f=520,tremolo=f=0.18:d=0.7,volume=0.16,afade=t=in:d=0.6,afade=t=out:st={D - 1:.2f}:d=1', 'sea')
for i, (a, b) in enumerate(rains):
    add(f'anoisesrc=d={b - a:.2f}:c=pink:a=0.7', f'highpass=f=1500,volume=0.2,afade=t=in:d=0.4,afade=t=out:st={b - a - 0.5:.2f}:d=0.5,adelay={int(a * 1000)}:all=1', f'rn{i}')
for i, t in enumerate(thunder):
    add('anoisesrc=d=2.2:c=brown:a=1', f'lowpass=f=170,volume=1.7,afade=t=in:d=0.03,afade=t=out:st=0.25:d=1.9,adelay={int(max(0, t) * 1000)}:all=1', f'th{i}')
for i, t in enumerate(whips):
    add('anoisesrc=d=0.3:c=white:a=0.8', f'bandpass=f=1400:w=1200,volume=0.3,afade=t=in:d=0.14,afade=t=out:st=0.15:d=0.15,adelay={int(max(0, t - 0.15) * 1000)}:all=1', f'wh{i}')
for i, t in enumerate(drips):
    add("aevalsrc='0.5*sin(2*PI*(1500-4000*t)*t)*exp(-28*t)':d=0.14:s=48000", f'adelay={int(t * 1000)}:all=1', f'dr{i}')
DUCK = "volume='1-0.5*min(1," + '+'.join(f"clip((t-{x['start'] - 0.1:.2f})/0.1,0,1)*clip(({x['end'] + 0.1:.2f}-t)/0.1,0,1)" for x in tl['sents']) + ")':eval=frame"   # tiếng động tự nhỏ đi một nửa khi có giọng
if len(EXTRA) > 90 or tag.startswith('ep15'):   # quá nhiều tiếng động -> dòng lệnh dài quá giới hạn Windows: trộn trước từng mẻ 30 tiếng thành wav
    TMPX = []
    for q in range(0, len(EXTRA), 30):
        part, xi, xf = EXTRA[q:q + 30], [], []
        for k, (expr, chain) in enumerate(part): xi += ['-f', 'lavfi', '-i', expr]; xf.append(f'[{k}:a]{chain}[x{k}]')
        xf.append(''.join(f'[x{k}]' for k in range(len(part))) + f'amix={len(part)}:normalize=0:duration=longest[a]'); fx = out / f'_fx{q // 30}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *xi, '-filter_complex', ';'.join(xf), '-map', '[a]', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_f32le', '-t', f'{D:.3f}', str(fx)], check=True); TMPX.append(fx)
    EXTRA = [(f"amovie={fx.resolve().relative_to(Path.cwd()).as_posix()}", DUCK) for fx in TMPX]
for i, (expr, chain) in enumerate(EXTRA):
    add(expr, chain, f'ex{i}')
fl.append(''.join(mixin) + f'amix={len(mixin)}:normalize=0:duration=longest,volume={POST_DB}dB,alimiter=limit={LIMIT}:level=false,atrim=0:{D:.3f}[a]')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{D:.3f}', str(out / name)]
subprocess.run(cmd, check=True)
print('ok', out / name, 'voice gain', round(gv, 1), 'music gain', round(gm, 1))
