import os as _os2
"""Giọng đều giữa các câu: mỗi câu tạo K bản (hạt giống khác nhau), chọn bản có cao độ + tốc độ gần mức chung nhất,
nhịp đọc chỉnh sau bằng tts_even.py. Ghi đè out/<tag>/tts/r###.wav để tts_ep_align.py dùng tiếp.
Chạy: vendor/omni-gpu-venv/Scripts/python.exe proto2/tts_pick.py proto2/<script>.json <tag> [K] [số câu…]
(env PYTHONUTF8=1 HF_HOME=D:\\hf-cache HF_HUB_OFFLINE=1; không sửa gì trong D:/omnivoice)"""
import json, subprocess, sys, wave, shutil
from pathlib import Path
import numpy as np, torch
sys.path.insert(0, _os2.environ.get('OMNIVOICE_DIR', 'D:/omnivoice'))
from omnivoice_tts import Synth

def load(p):
    w = wave.open(str(p), 'rb'); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close(); return y, sr

def measure(p, n_syl):
    y, sr = load(p); fr = int(0.02 * sr); e = np.array([np.sqrt(np.mean(y[k:k + fr] ** 2)) for k in range(0, len(y) - fr, fr)])
    on = np.where(e > 0.02)[0]
    if not len(on): return 0, 99, 0
    a, b = on[0] * fr, (on[-1] + 1) * fr; seg = y[a:b]; dur = (b - a) / sr
    W = int(0.04 * sr); ps = []
    for k in range(0, len(seg) - W, W):
        x = seg[k:k + W]
        if np.sqrt(np.mean(x * x)) < 0.03: continue
        x = x - x.mean(); c = np.correlate(x, x, 'full')[W - 1:]; lo, hi = int(sr / 400), int(sr / 70); j = lo + int(np.argmax(c[lo:hi]))
        if c[j] > 0.3 * c[0]: ps.append(sr / j)
    return (float(np.median(ps)) if ps else 0.0), n_syl / dur, dur

def main():
    script, tag = sys.argv[1], sys.argv[2]; K = int(sys.argv[3]) if len(sys.argv) > 3 else 4; only = {int(x) for x in sys.argv[4:]}
    s = json.loads(Path(script).read_text(encoding='utf-8')); tmp = Path(__file__).parent / 'out' / tag / 'tts'; tmp.mkdir(parents=True, exist_ok=True)
    tts = Synth(device='cuda:0', dtype='float16', num_step=32); M = {}
    for i, sent in enumerate(s['sentences']):
        if only and i not in only: continue
        n = len(sent.split()); M[i] = []
        for k in range(K):
            p = tmp / f'c{i:03d}_{k}.wav'
            if not p.exists(): torch.manual_seed(1000 + 97 * k + i); tts.say(sent, str(p), language='vi', speed=s.get('speed', {}).get(str(i)))
            M[i].append((k, *measure(p, n)))
        print(i, ' '.join(f'[{k}] f0 {f:.0f} {r:.2f}/s' for k, f, r, d in M[i]), flush=True)
    allf = [f for v in M.values() for _, f, _, _ in v if f]; allr = [r for v in M.values() for _, _, r, _ in v]
    F0, RT = float(np.median(allf)), float(np.median(allr)); print(f'muc chung: f0 {F0:.0f} Hz, toc do {RT:.2f} am tiet/s')
    for i, v in M.items():
        k, f, r, d = min(v, key=lambda c: abs(c[1] - F0) / 20 + abs(c[2] - RT) / 1.2)
        shutil.copy(tmp / f'c{i:03d}_{k}.wav', tmp / f'r{i:03d}.wav')   # tốc độ đo lúc này còn lẫn tiếng thừa đầu câu -> chỉnh nhịp sau khi cắt (tts_even.py)
        print(f'cau {i:2d}: chon ban {k} (f0 {f:.0f}, {r:.2f}/s)', flush=True)

if __name__ == '__main__': main()
