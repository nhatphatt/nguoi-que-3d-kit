"""Sau tts_ep_align.py: đo tốc độ từng câu (đã cắt tiếng thừa), kéo nhẹ về nhịp chung (atempo, ±10 %), ghép lại voice.wav + words.json.
Chạy: python proto2/tts_even.py <tag>   rồi python proto2/timeline_ep.py <tag>"""
import json, subprocess, sys, wave, tempfile, os
from pathlib import Path
import numpy as np
tag = sys.argv[1]; out = Path(__file__).parent / 'out' / tag
d = json.loads((out / 'words.json').read_text(encoding='utf-8'))
w = wave.open(str(out / 'voice.wav'), 'rb'); sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
GAP = 0.10; rates = [len(s['text'].split()) / (s['end'] - s['start']) for s in d['sents']]; RT = float(np.median(rates))
chunks, words, sents, t = [], [], [], 0.0
for s, r in zip(d['sents'], rates):
    seg = y[int(s['start'] * sr):int(s['end'] * sr)]; fac = float(np.clip(RT / r, 0.9, 1.1))
    if abs(fac - 1) > 0.025:
        a = tempfile.mktemp(suffix='.raw'); b = tempfile.mktemp(suffix='.raw'); seg.astype(np.float32).tofile(a)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', a, '-filter:a', f'atempo={fac:.4f}', '-f', 'f32le', b], check=True)
        seg = np.fromfile(b, np.float32); os.remove(a); os.remove(b)
    k = (len(seg) / sr) / (s['end'] - s['start'])
    for wd in d['words']:
        if wd['s'] == s['i']: words.append({**wd, 'start': round(t + (wd['start'] - s['start']) * k, 3), 'end': round(t + (wd['end'] - s['start']) * k, 3)})
    sents.append({**s, 'start': round(t, 3), 'end': round(t + len(seg) / sr, 3)}); print(f"cau {s['i']:2d}: {r:.2f} am tiet/s -> x{fac:.2f}")
    chunks += [seg, np.zeros(int(GAP * sr), np.float32)]; t += len(seg) / sr + GAP
pcm = np.clip(np.concatenate(chunks), -1, 1)
with wave.open(str(out / 'voice.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
(out / 'words.json').write_text(json.dumps({'duration': round(t, 3), 'sents': sents, 'words': words}, ensure_ascii=False, indent=0), encoding='utf-8')
print('nhip chung', round(RT, 2), 'am tiet/s | tong', round(t, 2), 's')
