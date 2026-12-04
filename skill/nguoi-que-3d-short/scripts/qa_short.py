#!/usr/bin/env python3
"""Kiểm tra một video short người que 3D so với chỉ số đo từ kênh mẫu.

Dùng:  python qa_short.py <video.mp4> [--max-shot 90]

Chỉ cần ffmpeg/ffprobe trong PATH và Python chuẩn (không cần numpy).
In bảng ĐẠT / LỆCH cho từng mục và thoát mã 1 nếu có mục lệch.
"""
import re
import subprocess
import sys

# Ngưỡng hiệu chỉnh bằng CHÍNH công cụ này trên 38 khung mẫu của kho claude-animated-shorts
# (references/frames, đủ loại cảnh ngày/đêm/trong nhà), đo ngày 2026-11-29:
#   độ sáng    p10 / p50 / p90 = 0.20 / 0.36 / 0.68
#   vùng tối   p10 / p50 / p90 = 0.00 / 0.08 / 0.38
#   bão hoà    p10 / p50 / p90 = 14 / 32 / 43
# ĐẠT = nằm trong khoảng p10–p90 của kênh mẫu; con số p50 in kèm để biết mình ở đâu.
LUM = (0.20, 0.36, 0.68)
SAT = (14, 32, 43)


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    return p.stdout + p.stderr


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    video = sys.argv[1]
    max_shot = int(sys.argv[sys.argv.index('--max-shot') + 1]) if '--max-shot' in sys.argv else 90
    bad = []

    def row(name, value, ok, target):
        print(f"{'ĐẠT ' if ok else 'LỆCH'} | {name:<34} | {value:<22} | mục tiêu: {target}")
        if not ok:
            bad.append(name)

    # ---- thông số file
    info = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                'stream=width,height,r_frame_rate,nb_frames:format=duration', '-of', 'default=nw=1', video])
    g = lambda k: (re.search(k + r'=(\S+)', info) or [None, '0'])[1]
    w, h, dur = int(g('width')), int(g('height')), float(g('duration'))
    num, den = g('r_frame_rate').split('/')
    fps = float(num) / float(den)
    row('Khung hình', f'{w}x{h} @ {fps:.0f}', (w, h) == (1080, 1920) and round(fps) == 30, '1080x1920 @ 30')
    row('Thời lượng', f'{dur:.1f} s', dur >= 60, '>= 60 s (quy định của user)')

    # ---- từng khung: độ sáng, độ bão hoà, độ chênh giữa hai khung liền nhau, phát hiện đổi cảnh
    out = run(['ffmpeg', '-v', 'error', '-i', video, '-vf',
               "scale=180:320,signalstats,metadata=print:file=-", '-an', '-f', 'null', '-'])
    yavg = [float(x) for x in re.findall(r'YAVG=([\d.]+)', out)]
    ylow = [float(x) for x in re.findall(r'YLOW=([\d.]+)', out)]
    sat = [float(x) for x in re.findall(r'SATAVG=([\d.]+)', out)]
    ydif = [float(x) for x in re.findall(r'YDIF=([\d.]+)', out)]
    n = len(yavg)
    if not n:
        print('Không đọc được khung hình nào.')
        sys.exit(2)
    norm = lambda v: max(0.0, (v - 16) / 219)
    med = lambda a: sorted(a)[len(a) // 2]
    lum = norm(med(yavg))
    row('Độ sáng trung vị', f'{lum:.2f}', LUM[0] <= lum <= LUM[2], f'{LUM[0]:.2f}–{LUM[2]:.2f}, kênh mẫu giữa {LUM[1]:.2f}')
    dark = norm(med(ylow))
    row('Vùng tối (10 % tối nhất)', f'{dark:.2f}', True, 'kênh mẫu giữa 0.08 (chỉ để tham khảo)')
    row('Độ bão hoà (SATAVG)', f'{med(sat):.0f}', SAT[0] <= med(sat), f'>= {SAT[0]}, kênh mẫu giữa {SAT[1]}')

    black = [i for i, v in enumerate(yavg) if norm(v) < 0.04]
    row('Khung đen', str(len(black)), not black, '0')
    white = [i for i, v in enumerate(yavg) if norm(v) > 0.93]
    row('Khung trắng xoá', str(len(white)), len(white) <= 8, '<= 8 (chỉ cho phép chớp trắng 4 khung có chủ đích)')

    # đứng hình: chênh lệch trung bình < 0.02 suốt >= 12 khung liên tiếp
    spans, s = [], None
    for i, d in enumerate(ydif):
        if d < 0.02:
            s = i if s is None else s
        else:
            if s is not None and i - s >= 12:
                spans.append((s, i))
            s = None
    if s is not None and len(ydif) - s >= 12:
        spans.append((s, len(ydif)))
    row('Đoạn đứng hình (>= 12 khung)', ', '.join(f'{a}-{b}' for a, b in spans[:5]) or '0', not spans,
        '0 — mọi cảnh giữ máy phải có đẩy máy chậm')
    held = sum(1 for d in ydif if d < 0.3) / max(1, len(ydif))
    row('Tỉ lệ khung gần như tĩnh', f'{held * 100:.0f} %', held <= 0.35, '<= 35 % (kênh mẫu: máy chuyển động ~65 % số khung)')

    # đổi cảnh: chênh lệch vọt lên so với trung vị lân cận
    cuts = [0]
    for i in range(1, len(ydif)):
        nb = sorted(ydif[max(0, i - 8):i + 9])
        if ydif[i] > 12 and ydif[i] > 4 * nb[len(nb) // 2] and i - cuts[-1] > 4:
            cuts.append(i)
    cuts.append(n)
    longest = max(b - a for a, b in zip(cuts, cuts[1:]))
    row('Cảnh dài nhất (ước lượng)', f'{longest} khung / {len(cuts) - 1} cảnh', longest <= max_shot * 1.5,
        f'<= {max_shot} khung; cú máy liền mạch có chuyển động thì được dài hơn')

    # ---- tiếng
    a = run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'])
    tail = a[a.rfind('Summary:'):] if 'Summary:' in a else ''
    m_i = re.search(r'I:\s+(-?[\d.]+) LUFS', tail)
    m_p = re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail)
    m_r = re.search(r'LRA:\s+(-?[\d.]+) LU', tail)
    if m_i:
        I = float(m_i.group(1))
        row('Độ lớn tổng', f'{I:.1f} LUFS', -16 <= I <= -13, '-14 đến -15 LUFS')
        if m_p:
            P = float(m_p.group(1))
            row('Đỉnh thật', f'{P:.1f} dBTP', P <= -1.0, '<= -1.0 dBTP')
        if m_r:
            R = float(m_r.group(1))
            row('Biên độ động (LRA)', f'{R:.1f} LU', R <= 6, '~2.5 LU (nén đều), tối đa 6')
    else:
        row('Tiếng', 'không có', False, 'phải có giọng + nhạc + tiếng động')
    sil = re.findall(r'silence_duration: ([\d.]+)', run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-af', 'silencedetect=noise=-45dB:d=0.6', '-vn', '-f', 'null', '-']))
    row('Khoảng lặng > 0.6 s', str(len(sil)), not sil, '0 — giọng đọc gần như không nghỉ')

    print(f"\n{'TẤT CẢ ĐẠT' if not bad else 'CÒN LỆCH: ' + '; '.join(bad)}")
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
