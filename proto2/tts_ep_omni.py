import os as _os2
"""Giọng nhân bản của chủ dự án (OmniVoice, chạy card đồ hoạ) cho tập người que.
proto2/<script>.json -> proto2/out/<tag>/voice.wav + words.json  (cùng định dạng tts_ep.py)
Chạy: vendor/omni-gpu-venv/Scripts/python.exe proto2/tts_ep_omni.py proto2/ep2_script.json ep2
(đặt PYTHONUTF8=1 HF_HOME=D:\\hf-cache HF_HUB_OFFLINE=1; không sửa gì trong D:/omnivoice)"""
import json, subprocess, sys, types, wave
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
sys.modules.setdefault('vieneu', types.SimpleNamespace(Vieneu=None))      # tts_vieneu chỉ cần cho 2 hàm chia mốc
sys.path.insert(0, str(ROOT / 'pipeline')); sys.path.insert(0, _os2.environ.get('OMNIVOICE_DIR', 'D:/omnivoice'))
from tts_vieneu import silences, time_words, SR, GAP, TRIM_PAD
from omnivoice_tts import Synth

def main(script, tag):
    s = json.loads(Path(script).read_text(encoding='utf-8'))
    out = Path(__file__).parent / 'out' / tag; tmp = out / 'tts'; tmp.mkdir(parents=True, exist_ok=True)
    tts = Synth(device='cuda:0', dtype='float16', num_step=32); words, chunks, t, sents = [], [], 0.0, []
    only = {int(x) for x in sys.argv[3:]}          # chỉ đọc lại các câu này (bỏ trống = tất cả)
    for i, sent in enumerate(s['sentences']):
        r24 = tmp / f'r{i:03d}.wav'; raw = tmp / f'v{i:03d}.wav'
        if not only or i in only: tts.say(sent, str(r24), language='vi', speed=s.get('speed', {}).get(str(i)))   # 'speed': {"6": 0.85} = đọc chậm riêng câu 6
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(r24), '-ar', str(SR), '-ac', '1', str(raw)], check=True)
        w = wave.open(str(raw), 'rb'); audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768; w.close()
        sil = silences(raw, 0.05); total = len(audio) / SR
        head = sil[0][1] - TRIM_PAD if sil and sil[0][0] <= 0.01 else 0.0
        tail = sil[-1][0] + TRIM_PAD if sil and sil[-1][1] >= total - 0.02 else total
        head, tail = max(0.0, head), min(total, tail)
        inner = [(a - head, b - head) for a, b in silences(raw, 0.12)]
        for wd, a, b in time_words(sent, tail - head, inner):
            words.append({'w': wd, 'start': round(t + a, 3), 'end': round(t + b, 3), 's': i})
        sents.append({'i': i, 'start': round(t, 3), 'end': round(t + tail - head, 3), 'text': sent})
        chunks += [audio[int(head * SR):int(tail * SR)], np.zeros(int(GAP * SR), dtype=np.float32)]
        t += (tail - head) + GAP
        print(f'[{i + 1}] {tail - head:5.2f}s  {len(sent.split())} tu  {(tail - head) / len(sent.split()):.2f} s/tu', flush=True)
    pcm = np.clip(np.concatenate(chunks), -1, 1)
    with wave.open(str(out / 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
    (out / 'words.json').write_text(json.dumps({'duration': round(t, 3), 'sents': sents, 'words': words}, ensure_ascii=False, indent=0), encoding='utf-8')
    print('XONG', len(words), 'tu', round(t, 2), 's')

main(sys.argv[1], sys.argv[2])
