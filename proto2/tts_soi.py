"""Nghe bằng máy mọi bản thử của vài câu, in tỉ lệ sai chữ -> chọn bản đọc rõ nhất.
vendor/align-venv/Scripts/python.exe proto2/tts_soi.py proto2/epN_script.json epN <câu…> [--ghi]"""
import json, sys, shutil, unicodedata
from pathlib import Path
import numpy as np, soundfile as sf, torch
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
ROOT = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(ROOT / 'pipeline'))
from align import MODEL, SR
proc = Wav2Vec2Processor.from_pretrained(MODEL); model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
s = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); tmp = Path(__file__).parent / 'out' / sys.argv[2] / 'tts'
ghi = '--ghi' in sys.argv
def lev(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
cl = lambda t: ''.join(c for c in unicodedata.normalize('NFC', t.lower()) if c.isalpha() or c == ' ').strip()
for i in [int(x) for x in sys.argv[3:] if x.isdigit()]:
    best = None
    for p in sorted(tmp.glob(f'c{i:03d}_*.wav')):
        y, sr = sf.read(str(p), dtype='float32'); y = y.mean(1) if y.ndim > 1 else y
        y16 = np.interp(np.arange(0, len(y) / sr, 1 / SR), np.arange(len(y)) / sr, y).astype(np.float32)
        with torch.no_grad(): h = proc.decode(model(proc(y16, sampling_rate=SR, return_tensors='pt').input_values).logits[0].argmax(-1))
        want, got = cl(s['sentences'][i]), cl(h); e = min(lev(want, got[k:]) for k in range(0, min(8, len(got)))) / len(want)
        print(i, p.name, f'{e:.2f}', h, flush=True)
        if best is None or e < best[0]: best = (e, p)
    if ghi: shutil.copy(best[1], tmp / f'r{i:03d}.wav'); print('->', best[1].name)
