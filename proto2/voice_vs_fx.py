"""Đo giọng so với tiếng động theo từng từ (tập 14 trở đi). Chạy từ out/<tag>: vendor/align-venv/Scripts/python.exe voice_vs_fx.py <tag> <gain giọng dB>"""
import subprocess, sys, json, glob
from pathlib import Path
import numpy as np
D = Path(__file__).parent / 'out' / sys.argv[1]; G = float(sys.argv[2])
def load(f, gain=0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32) * 10 ** (gain / 20)
v = load(D / 'voice_tl.wav', G); N = len(v); fx = np.zeros(N)
for f in glob.glob(str(D / '_fx*.wav')):
    x = load(f); n = min(N, len(x)); fx[:n] += x[:n]
tl = json.loads((D / 'timeline.json').read_text(encoding='utf-8'))
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x * x)) + 1e-9)
cut = lambda x, a, b: x[int(a * 16000):int(b * 16000)]
for s in tl['sents']:
    W = [w for w in tl['words'] if w['s'] == s['i']]; a, b = W[0]['start'], W[-1]['end']
    bad = [(w['w'], round(float(rms(cut(v, w['start'], w['end'])) - rms(cut(fx, w['start'], w['end']))), 1)) for w in W]
    print(s['i'], '%.1f dB' % (rms(cut(v, a, b)) - rms(cut(fx, a, b))), [x for x in bad if x[1] < 4])
