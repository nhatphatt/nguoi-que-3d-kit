"""Giọng đọc bằng VieNeu-TTS v3 Turbo (chạy local) + mốc thời gian từng từ.

stories/<file>.json -> build/<slug>/voice.wav + words.json  (cùng định dạng với tts.py để plan.py dùng chung)
Chạy bằng venv riêng: vendor/vieneu-venv/Scripts/python.exe pipeline/tts_vieneu.py stories/ep01.json

VieNeu không trả mốc từng từ, nên:
  1. đọc TỪNG CÂU, cắt im lặng đầu/cuối câu;
  2. trong câu: dò các quãng ngắt hơi (silencedetect) và gán cho các dấu phẩy;
  3. trong mỗi đoạn giữa hai dấu phẩy: chia thời gian theo độ dài âm tiết.
"""
import json, re, subprocess, sys, wave
from pathlib import Path

import numpy as np
from vieneu import Vieneu

SR = 48000
GAP = 0.10          # nghỉ giữa hai câu (giây)
SIL_DB = -35        # ngưỡng im lặng
TRIM_PAD = 0.05


def story_text(s):
    return s.get('text') or ' '.join(b['text'] for b in s['beats'])


def split_sentences(text):
    return [x.strip() for x in re.split(r'(?<=[.!?…])\s+', text) if x.strip()]


def silences(wav_path, min_d=0.12):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(wav_path), '-af', f'silencedetect=n={SIL_DB}dB:d={min_d}', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='ignore')
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    return list(zip(st, en))


def time_words(sentence, dur, sils):
    """Trả về [(từ, start, end)] trong khoảng [0, dur] của câu đã cắt im lặng."""
    chunks = [c.strip() for c in re.split(r'(?<=[,;:])\s+', sentence) if c.strip()]
    inner = sorted([s for s in sils if 0.05 < s[0] and s[1] < dur - 0.05], key=lambda s: s[1] - s[0], reverse=True)
    cuts = sorted(inner[:len(chunks) - 1])
    if len(cuts) < len(chunks) - 1:          # không đủ quãng ngắt -> coi cả câu là 1 đoạn
        chunks, cuts = [sentence], []
    bounds, t = [], 0.0
    for c in cuts:
        bounds.append((t, c[0])); t = c[1]
    bounds.append((t, dur))
    out = []
    for chunk, (a, b) in zip(chunks, bounds):
        words = chunk.split()
        weights = [max(1, len(re.sub(r'[^\w]', '', w))) + 2 for w in words]   # âm tiết dài đọc lâu hơn chút
        tot = sum(weights); x = a
        for w, k in zip(words, weights):
            d = (b - a) * k / tot
            out.append((w, x, x + d)); x += d
    return out


def main(story_path):
    s = json.loads(Path(story_path).read_text(encoding='utf-8'))
    voice = s.get('vieneu_voice', 'Hải Đăng')
    out = Path('build') / s['slug']; tmp = out / 'tts'; tmp.mkdir(parents=True, exist_ok=True)
    tts = Vieneu()
    all_words, chunks, t = [], [], 0.0
    sentences = split_sentences(story_text(s))
    for i, sent in enumerate(sentences):
        audio = np.asarray(tts.infer(sent, voice=voice), dtype=np.float32)
        raw = tmp / f'v{i:03d}.wav'
        tts.save(audio, str(raw))
        # cắt im lặng đầu/cuối
        sil = silences(raw, 0.05)
        total = len(audio) / SR
        head = sil[0][1] - TRIM_PAD if sil and sil[0][0] <= 0.01 else 0.0
        tail = sil[-1][0] + TRIM_PAD if sil and sil[-1][1] >= total - 0.02 else total
        head, tail = max(0.0, head), min(total, tail)
        seg = audio[int(head * SR):int(tail * SR)]
        inner = [(a - head, b - head) for a, b in silences(raw, 0.12)]
        for w, a, b in time_words(sent, tail - head, inner):
            all_words.append({'w': w, 'start': round(t + a, 3), 'end': round(t + b, 3), 'sent': i})
        chunks.append(seg); chunks.append(np.zeros(int(GAP * SR), dtype=np.float32))
        t += (tail - head) + GAP
        print(f'[{i + 1}/{len(sentences)}] {tail - head:5.2f}s  {sent[:50]}')
    pcm = np.clip(np.concatenate(chunks), -1, 1)
    with wave.open(str(out / 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((pcm * 32767).astype(np.int16).tobytes())
    (out / 'words.json').write_text(json.dumps(all_words, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'XONG: {len(sentences)} câu, {len(all_words)} từ, {t:.2f}s, giọng "{voice}" -> {out}')


if __name__ == '__main__':
    main(sys.argv[1])
