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
EXTRA = []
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
elif tag == 'ep8':   # tập 8: bi sắt rơi "choang" xuống đĩa (nảy 3 lần), bút viết sột soạt, vút khi đổi cảnh lớn, chai nhựa rơi, thìa rơi, chuông nhỏ, đồng hồ tích tắc lúc ngủ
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
fl.append(f'[1:a]volume={gv:.2f}dB[v]'); fl.append(f'[2:a]volume={gm:.2f}dB,afade=t=in:d=0.5,afade=t=out:st={D - 1.2:.2f}:d=1.2[m]'); mixin += ['[v]', '[m]']
add(f'anoisesrc=d={D:.2f}:c=brown:a=0.6', f'lowpass=f=520,tremolo=f=0.18:d=0.7,volume=0.16,afade=t=in:d=0.6,afade=t=out:st={D - 1:.2f}:d=1', 'sea')
for i, (a, b) in enumerate(rains):
    add(f'anoisesrc=d={b - a:.2f}:c=pink:a=0.7', f'highpass=f=1500,volume=0.2,afade=t=in:d=0.4,afade=t=out:st={b - a - 0.5:.2f}:d=0.5,adelay={int(a * 1000)}:all=1', f'rn{i}')
for i, t in enumerate(thunder):
    add('anoisesrc=d=2.2:c=brown:a=1', f'lowpass=f=170,volume=1.7,afade=t=in:d=0.03,afade=t=out:st=0.25:d=1.9,adelay={int(max(0, t) * 1000)}:all=1', f'th{i}')
for i, t in enumerate(whips):
    add('anoisesrc=d=0.3:c=white:a=0.8', f'bandpass=f=1400:w=1200,volume=0.3,afade=t=in:d=0.14,afade=t=out:st=0.15:d=0.15,adelay={int(max(0, t - 0.15) * 1000)}:all=1', f'wh{i}')
for i, t in enumerate(drips):
    add("aevalsrc='0.5*sin(2*PI*(1500-4000*t)*t)*exp(-28*t)':d=0.14:s=48000", f'adelay={int(t * 1000)}:all=1', f'dr{i}')
for i, (expr, chain) in enumerate(EXTRA):
    add(expr, chain, f'ex{i}')
fl.append(''.join(mixin) + f'amix={len(mixin)}:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{D:.3f}[a]')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{D:.3f}', str(out / name)]
subprocess.run(cmd, check=True)
print('ok', out / name, 'voice gain', round(gv, 1), 'music gain', round(gm, 1))
