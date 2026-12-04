"""Nhạc GỐC (tự tổng hợp, không lấy mẫu bài nào -> không có bản quyền của ai): đoạn buồn / căng theo cốt truyện.
Thay cho 'The Caretaker - It's just a burning memory' (có bản quyền; tập 7 bị dính khi dùng 43s từ giây 0).

  vendor/vieneu-venv/Scripts/python.exe assets/music/gen_goc_cang_buon.py <các đoạn> [tên file ra] [seed]
     <các đoạn> = "loại:giây,loại:giây,..."   loại = sad | tense | warm (vui, ấm — thêm tập 14)
     vd tập 7:  "sad:22.1,tense:8.1,sad:13.3" -> assets/music/goc_ep07.wav

  tense: trống trầm A (55 Hz) + quãng 5 rung chậm, nhịp tim trầm mạnh dần, tiếng rít nửa cung vọng lên
  sad  : hợp âm pad Am - F - C - E, giai điệu kiểu hộp nhạc gõ nhẹ
  các đoạn nối nhau bằng chồng mờ ~1.5 s; cuối bài có vang nhẹ, chuẩn hoá đỉnh -1 dB
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 48000
spec = sys.argv[1] if len(sys.argv) > 1 else "tense:18,sad:25"
name = sys.argv[2] if len(sys.argv) > 2 else "goc_cang_buon.wav"
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
parts = [(k, float(v)) for k, v in (p.split(':') for p in spec.split(','))]
DUR = sum(d for _, d in parts)
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
XF = 1.5


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, start, pan=0.0):
    i = int(start * SR)
    if i < 0:
        sig = sig[-i:]; i = 0
    j = min(N, i + len(sig))
    if j <= i:
        return
    L[i:j] += sig[:j - i] * np.sqrt(0.5 * (1 - pan)); R[i:j] += sig[:j - i] * np.sqrt(0.5 * (1 + pan))


def env(n, a, r):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def pad(freq, dur, amp, detune=0.004):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for k, a in ((1, 1.0), (2, 0.35), (3, 0.15), (4, 0.06)):
        for d in (-detune, detune):
            s += a * np.sin(2 * np.pi * freq * k * (1 + d) * tt + rng.uniform(0, 6.28))
    return s * amp * env(n, min(1.5, dur / 3), min(2.0, dur / 2.5)) / 3


def bell(freq, amp, dur=2.6):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 2.2) + 0.4 * np.sin(2 * np.pi * freq * 2 * tt) * np.exp(-tt * 4)
         + 0.15 * np.sin(2 * np.pi * freq * 3.01 * tt) * np.exp(-tt * 7))
    return s * env(n, 0.004, 0.3) * amp


def thump(amp):
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 62 * np.exp(-tt * 6) + 38
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * env(n, 0.003, 0.12) * amp


def tense(x0, x1):
    d = x1 - x0 + XF; n = int(d * SR); tt = np.arange(n) / SR
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * tt)
    drone = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt) + 0.25 * np.sin(2 * np.pi * 110.3 * tt)) * trem
    add(drone * env(n, XF if x0 > 0 else 2.5, XF) * 0.11, x0 - (XF / 2 if x0 > 0 else 0))
    beat, x = 1.1, x0 + 0.6
    while x < x1 - 0.3:
        k = 0.5 + 0.5 * min(1, (x - x0) / max(1, x1 - x0))
        add(thump(0.3 * k), x); add(thump(0.18 * k), x + 0.26)   # hạ ~6 dB: bản đầu lấn giọng đọc (đo tập 7)
        x += beat; beat = max(0.8, beat * 0.975)
    for st in ([x0 + 1.0] + ([x0 + (x1 - x0) * 0.55] if x1 - x0 > 10 else [])):
        ln = min(6.5, x1 - st + 0.5)
        add(pad(hz(81), ln, 0.05, 0.002), st, -0.4); add(pad(hz(82), ln, 0.045, 0.002), st + 0.3, 0.4)


CHORDS = [(57, 60, 64), (53, 57, 60), (48, 55, 64), (52, 56, 59)]          # Am F C E
MELODY = [[76, 72, 71, 69], [69, 72, 77, 76], [76, 74, 72, 67], [68, 71, 74, 76]]


def sad(x0, x1, bar=4.0):
    x, b = x0, 0
    while x < x1 - 0.5:
        c = CHORDS[b % 4]; ln = min(bar, x1 - x) + XF
        for m in c:
            add(pad(hz(m), ln, 0.07), x, rng.uniform(-0.3, 0.3))
        add(pad(hz(c[0] - 12), ln, 0.09), x)
        for q, m in enumerate(MELODY[b % 4]):
            if (b == 0 and q == 0) or x + q * bar / 4 > x1 - 0.8:
                continue
            add(bell(hz(m), 0.16 * (0.85 if q % 2 else 1.0)), x + q * bar / 4 + rng.uniform(0, 0.03), 0.25 if q % 2 else -0.25)
        x += bar; b += 1


WCHORDS = [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)]          # C G Am F (trưởng, ấm/vui)
WMELODY = [[72, 76, 79, 76], [74, 71, 74, 79], [72, 76, 81, 79], [77, 76, 74, 72]]


def warm(x0, x1, bar=3.2):
    """vui/ấm: pad trưởng mỏng + hộp nhạc nhịp nảy (8 nốt/ô nhịp, nốt lẻ nhẹ hơn)"""
    x, b = x0, 0
    while x < x1 - 0.5:
        c = WCHORDS[b % 4]; ln = min(bar, x1 - x) + XF
        for m in c:
            add(pad(hz(m), ln, 0.05), x, rng.uniform(-0.3, 0.3))
        add(pad(hz(c[0] - 12), ln, 0.07), x)
        mel = WMELODY[b % 4]
        for q in range(8):
            t = x + q * bar / 8
            if t > x1 - 0.6:
                break
            m = mel[q // 2] if q % 2 == 0 else c[(q // 2) % 3] + 12
            add(bell(hz(m), 0.13 if q % 2 == 0 else 0.07, 1.6), t + rng.uniform(0, 0.02), 0.25 if q % 2 else -0.25)
        x += bar; b += 1


x = 0.0
for kind, d in parts:
    {'tense': tense, 'warm': warm}.get(kind, sad)(x, x + d)
    x += d
for dl, g in ((0.113, 0.35), (0.197, 0.27), (0.311, 0.2), (0.467, 0.14)):       # vang: tiếng vọng chéo trái/phải
    k = int(dl * SR)
    L2 = np.concatenate([np.zeros(k), R[:-k]]) * g; R2 = np.concatenate([np.zeros(k), L[:-k]]) * g
    L += L2; R += R2
st = np.stack([L, R], 1) * env(N, 0.05, 1.5)[:, None]
st /= np.max(np.abs(st)) / 0.89
out = Path(__file__).with_name(name)
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print(out, f'{DUR:.1f}s', parts)
