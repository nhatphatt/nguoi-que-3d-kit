"""Căn phụ đề chuẩn theo giọng thật (forced alignment) — thay mốc ước lượng của tts_vieneu.py.

build/<slug>/voice.wav + words.json (mốc câu đúng, mốc từ ước lượng)
  -> words.json (mốc từng từ căn theo âm thanh) ; bản cũ lưu words_est.json

Cách làm: mỗi câu cắt đúng đoạn âm của nó, cho qua wav2vec2 tiếng Việt (CTC, giấy phép Apache-2.0:
dragonSwing/wav2vec2-base-vietnamese), rồi căn Viterbi chuỗi ký tự đã biết vào xác suất từng khung 20 ms.
Từ không có chữ cái trong bảng (số, ký hiệu: "26.663", "38°C") được nội suy vào khoảng trống giữa hai từ kề.

Chạy bằng venv riêng: vendor/align-venv/Scripts/python.exe pipeline/align.py <slug>
"""
import json, os, sys, unicodedata, wave
from pathlib import Path

import numpy as np
import torch
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

os.environ.setdefault('HF_HOME', os.environ.get('HF_HOME', str(Path.home() / '.cache/huggingface')))
MODEL = 'dragonSwing/wav2vec2-base-vietnamese'
SR = 16000
STRIDE = 0.02          # 1 khung CTC = 20 ms


def load_wav(path):
    with wave.open(str(path)) as w:
        sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1:
        a = a.reshape(-1, ch).mean(1)
    if sr != SR:                                  # đổi tần số mẫu đơn giản bằng nội suy tuyến tính
        t = np.arange(0, len(a) / sr, 1 / SR)
        a = np.interp(t, np.arange(len(a)) / sr, a).astype(np.float32)
    return a


def clean(word, vocab):
    w = unicodedata.normalize('NFC', word.lower())
    return ''.join(c for c in w if c in vocab)


def ctc_align(logp, tokens, blank):
    """Viterbi CTC: trả về khung bắt đầu/kết thúc của từng token (đã căn)."""
    T = logp.shape[0]
    ext = [blank]
    for t in tokens:
        ext += [t, blank]
    S = len(ext)
    NEG = -1e9
    dp = np.full((T, S), NEG, dtype=np.float32)
    bp = np.zeros((T, S), dtype=np.int8)
    dp[0, 0] = logp[0, ext[0]]
    if S > 1:
        dp[0, 1] = logp[0, ext[1]]
    for t in range(1, T):
        prev = dp[t - 1]
        stay = prev
        step1 = np.concatenate(([NEG], prev[:-1]))
        step2 = np.concatenate(([NEG, NEG], prev[:-2]))
        allow2 = np.array([s >= 2 and ext[s] != blank and ext[s] != ext[s - 2] for s in range(S)])
        step2 = np.where(allow2, step2, NEG)
        cand = np.stack([stay, step1, step2])
        bp[t] = cand.argmax(0)
        dp[t] = cand.max(0) + logp[t, ext]
    s = S - 1 if S == 1 or dp[T - 1, S - 1] >= dp[T - 1, S - 2] else S - 2
    path = [0] * T
    for t in range(T - 1, -1, -1):
        path[t] = s
        s -= int(bp[t, s])
    spans = {}
    for t, s in enumerate(path):
        if s % 2 == 1:                            # vị trí token (không phải blank)
            k = s // 2
            a, b = spans.get(k, (t, t))
            spans[k] = (min(a, t), max(b, t))
    return spans


def main(slug):
    b = Path('build') / slug
    words = json.loads((b / 'words.json').read_text(encoding='utf-8'))
    est = b / 'words_est.json'
    if est.exists():                              # luôn căn lại từ bản ước lượng gốc
        words = json.loads(est.read_text(encoding='utf-8'))
    else:
        est.write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8')
    audio = load_wav(b / 'voice.wav')
    proc = Wav2Vec2Processor.from_pretrained(MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
    vocab = proc.tokenizer.get_vocab()
    blank = proc.tokenizer.pad_token_id
    letters = {c for c in vocab if len(c) == 1 and c.isalpha()}
    out, shifts = [], []
    for sid in sorted({w['sent'] for w in words}):
        ws = [w for w in words if w['sent'] == sid]
        t0, t1 = ws[0]['start'], ws[-1]['end']
        seg = audio[int(t0 * SR):int(t1 * SR) + 1]
        with torch.no_grad():
            x = proc(seg, sampling_rate=SR, return_tensors='pt').input_values
            logp = torch.log_softmax(model(x).logits[0], -1).numpy()
        toks, owner = [], []                      # owner[k] = chỉ số từ của token k
        for i, w in enumerate(ws):
            c = clean(w['w'], letters)
            if not c:
                continue
            if toks:
                toks.append(vocab['|']); owner.append(None)
            for ch in c:
                toks.append(vocab[ch]); owner.append(i)
        spans = ctc_align(logp, toks, blank) if toks else {}
        T = logp.shape[0]; dur = t1 - t0; k = dur / T   # quy khung -> giây theo đúng độ dài đoạn
        times = [None] * len(ws)
        for ti, i in enumerate(owner):
            if i is None or ti not in spans:
                continue
            a, e = spans[ti]
            if times[i] is None:
                times[i] = [a * k, (e + 1) * k]
            else:
                times[i][0] = min(times[i][0], a * k); times[i][1] = max(times[i][1], (e + 1) * k)
        # từ không căn được (số/ký hiệu): nội suy giữa hai từ kề
        for i in range(len(ws)):
            if times[i] is None:
                prev_end = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
                nxt = [j for j in range(i + 1, len(ws)) if times[j]]
                next_start = times[nxt[0]][0] if nxt else dur
                n_gap = (nxt[0] if nxt else len(ws)) - i
                span = (next_start - prev_end) / max(1, n_gap)
                times[i] = [prev_end, prev_end + span]
        for w, (a, e) in zip(ws, times):
            a, e = round(t0 + a, 3), round(t0 + e, 3)
            shifts.append(abs(a - w['start']))
            out.append({**w, 'start': a, 'end': max(e, a + 0.06)})
    # đảm bảo tăng dần, không chồng
    for i in range(1, len(out)):
        if out[i]['start'] < out[i - 1]['start']:
            out[i]['start'] = out[i - 1]['start']
    (b / 'words.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    sh = np.array(shifts)
    print(f'căn {len(out)} từ: lệch so với ước lượng cũ trung bình {sh.mean() * 1000:.0f} ms, '
          f'95% {np.percentile(sh, 95) * 1000:.0f} ms, lớn nhất {sh.max() * 1000:.0f} ms -> {b / "words.json"}')


if __name__ == '__main__':
    main(sys.argv[1])
