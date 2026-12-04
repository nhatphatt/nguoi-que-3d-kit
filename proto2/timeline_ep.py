"""Chèn quãng nghỉ kịch tính vào giọng đọc: out/<tag>/voice.wav + words.json -> voice_tl.wav + timeline.json
Chạy: python proto2/timeline_ep.py ep1   (GAPS: số giây chèn TRƯỚC câu i; TAIL: giữ hình cuối)"""
import json, sys, wave
from pathlib import Path
tag = sys.argv[1]; out = Path(__file__).parent / 'out' / tag
GAPS = {0: 0.35, 4: 0.25, 8: 0.45, 9: 0.6, 11: 0.2, 12: 0.5, 13: 0.2, 15: 0.25, 16: 1.5, 17: 0.9, 20: 0.5, 21: 0.45}
TAIL = 1.9
_sc = Path(__file__).parent / f'{tag}_script.json'
if _sc.exists():
    _j = json.loads(_sc.read_text(encoding='utf-8'))
    if 'gaps' in _j: GAPS = {int(k): v for k, v in _j['gaps'].items()}; TAIL = _j.get('tail', TAIL)
d = json.loads((out / 'words.json').read_text(encoding='utf-8'))
w = wave.open(str(out / 'voice.wav'), 'rb'); sr = w.getframerate(); pcm = w.readframes(w.getnframes()); w.close()
bps = 2; res = bytearray(); shift = 0.0; shifts = []
for i, s in enumerate(d['sents']):
    a = int(s['start'] * sr); b = int(d['sents'][i + 1]['start'] * sr) if i + 1 < len(d['sents']) else len(pcm) // bps
    g = GAPS.get(i, 0.0); res += bytes(int(g * sr) * bps); shift += g; shifts.append(shift); res += pcm[a * bps:b * bps]
res += bytes(int(TAIL * sr) * bps)
o = wave.open(str(out / 'voice_tl.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(bytes(res)); o.close()
for s in d['sents']: k = shifts[s['i']]; s['start'] = round(s['start'] + k, 3); s['end'] = round(s['end'] + k, 3)
for x in d['words']: k = shifts[x['s']]; x['start'] = round(x['start'] + k, 3); x['end'] = round(x['end'] + k, 3)
d['duration'] = round(len(res) / bps / sr, 3)
(out / 'timeline.json').write_text(json.dumps(d, ensure_ascii=False), encoding='utf-8')
print('duration', d['duration'])
