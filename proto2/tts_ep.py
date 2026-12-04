"""Giọng VieNeu (mặc định "Hải Đăng") cho tập người que: proto2/<script>.json -> proto2/out/<tag>/voice.wav + words.json
Chạy: D:\storyshorts2\vendor\vieneu-venv\Scripts\python.exe proto2/tts_ep.py proto2/ep1_script.json ep1
Dùng lại cách cắt lặng + chia mốc từng từ của pipeline/tts_vieneu.py (không sửa file đó)."""
import json, sys, wave
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'pipeline'))
from tts_vieneu import silences, time_words, SR, GAP, TRIM_PAD
from vieneu import Vieneu

def main(script, tag):
    s = json.loads(Path(script).read_text(encoding='utf-8'))
    out = Path(__file__).parent / 'out' / tag; tmp = out / 'tts'; tmp.mkdir(parents=True, exist_ok=True)
    tts = Vieneu(); words, chunks, t, sents = [], [], 0.0, []
    for i, sent in enumerate(s['sentences']):
        audio = np.asarray(tts.infer(sent, voice=s.get('voice', 'Hải Đăng')), dtype=np.float32)
        raw = tmp / f'v{i:03d}.wav'; tts.save(audio, str(raw))
        sil = silences(raw, 0.05); total = len(audio) / SR
        head = sil[0][1] - TRIM_PAD if sil and sil[0][0] <= 0.01 else 0.0
        tail = sil[-1][0] + TRIM_PAD if sil and sil[-1][1] >= total - 0.02 else total
        head, tail = max(0.0, head), min(total, tail)
        inner = [(a - head, b - head) for a, b in silences(raw, 0.12)]
        for w, a, b in time_words(sent, tail - head, inner):
            words.append({'w': w, 'start': round(t + a, 3), 'end': round(t + b, 3), 's': i})
        sents.append({'i': i, 'start': round(t, 3), 'end': round(t + tail - head, 3), 'text': sent})
        chunks += [audio[int(head * SR):int(tail * SR)], np.zeros(int(GAP * SR), dtype=np.float32)]
        t += (tail - head) + GAP
        print(f'[{i + 1}] {tail - head:5.2f}s', flush=True)
    pcm = np.clip(np.concatenate(chunks), -1, 1)
    with wave.open(str(out / 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
    (out / 'words.json').write_text(json.dumps({'duration': round(t, 3), 'sents': sents, 'words': words}, ensure_ascii=False, indent=0), encoding='utf-8')
    print('XONG', len(words), 'tu', round(t, 2), 's')

main(sys.argv[1], sys.argv[2])
