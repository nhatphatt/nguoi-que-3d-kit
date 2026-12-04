"""Tạo mẫu giọng VieNeu để nghe chọn: vendor/vieneu-venv/Scripts/python.exe proto2/voice_samples.py
-> proto2/out/voice_samples/<stt>_<ten>.wav (cùng một đoạn đọc cho mọi giọng)"""
import sys, wave, unicodedata
from pathlib import Path
import numpy as np
from vieneu import Vieneu

TEXT = ['Ở một làng biển, có ông lão ngày nào cũng lội bùn ra bãi, cắm xuống từng cây con bé xíu.',
        'Cả làng gọi ông là lão điên trồng cây trên bùn.',
        'Ông chỉ đáp một câu: "Biển sẽ đòi lại chỗ này. Cây sẽ giữ giùm."']
VOICES = ['Hải Đăng', 'Thiện Minh', 'Thiền Tâm Đức', 'Thanh Bình', 'Thái Sơn', 'Đức Trí', 'Quang Sơn', 'Phạm Tuyên', 'Ngọc Linh', 'Thục Đoan', 'Quỳnh Anh', 'Mỹ Duyên']
START = 0
if len(sys.argv) > 1: START = int(sys.argv[1]); VOICES = sys.argv[2:]
out = Path(__file__).parent / 'out' / 'voice_samples'; out.mkdir(parents=True, exist_ok=True)
tts = Vieneu(); sr = getattr(tts, 'sample_rate', 24000)
ascii_name = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.replace('Đ', 'D').replace('đ', 'd')) if unicodedata.category(c) != 'Mn').replace(' ', '')
for i, v in enumerate(VOICES):
    try:
        parts = []
        for sent in TEXT:
            parts.append(np.asarray(tts.infer(sent, voice=v), dtype=np.float32)); parts.append(np.zeros(int(sr * 0.3), dtype=np.float32))
        a = np.concatenate(parts); f = out / f'{START + i + 1:02d}_{ascii_name(v)}.wav'
        with wave.open(str(f), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
        print('ok', f.name, round(len(a) / sr, 1), 's', flush=True)
    except Exception as e:
        print('LOI', ascii_name(v), repr(e)[:200], flush=True)
