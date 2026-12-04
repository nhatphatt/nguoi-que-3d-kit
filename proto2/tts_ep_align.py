"""Bước 2 của giọng OmniVoice: căn chữ - tiếng (CTC wav2vec2) để CẮT TIẾNG THỪA ("ủa", "ố"...) ở đầu/cuối mỗi câu
và lấy mốc thời gian thật của từng từ.
  vendor/align-venv/Scripts/python.exe proto2/tts_ep_align.py proto2/ep2_script.json ep2 [check]
Đọc out/<tag>/tts/rNNN.wav (do tts_ep_omni.py tạo) -> out/<tag>/voice.wav + words.json.
Thêm "check": chỉ in bảng kiểm (chữ máy nghe được, khoảng thừa đầu/cuối), không ghi file."""
import json, sys, wave
from pathlib import Path
import numpy as np, soundfile as sf, torch
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'pipeline'))
from align import MODEL, SR, clean, ctc_align
SR_OUT, GAP = 48000, 0.10
script, tag = sys.argv[1], sys.argv[2]; CHECK = len(sys.argv) > 3
s = json.loads(Path(script).read_text(encoding='utf-8'))
out = Path(__file__).parent / 'out' / tag; tmp = out / 'tts'
proc = Wav2Vec2Processor.from_pretrained(MODEL); model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
vocab = proc.tokenizer.get_vocab(); blank = proc.tokenizer.pad_token_id
letters = {c for c in vocab if len(c) == 1 and c.isalpha()}

def load(path):
    y, sr = sf.read(str(path), dtype='float32')
    if y.ndim > 1: y = y.mean(1)
    if sr != SR_OUT: y = np.interp(np.arange(0, len(y) / sr, 1 / SR_OUT), np.arange(len(y)) / sr, y).astype(np.float32)
    return y

def analyse(y48, toks):
    y16 = np.interp(np.arange(0, len(y48) / SR_OUT, 1 / SR), np.arange(len(y48)) / SR_OUT, y48).astype(np.float32)
    tk, owner = [], []
    for i, w in enumerate(toks):
        c = clean(w, letters)
        if not c: continue
        if tk: tk.append(vocab['|']); owner.append(None)
        for ch in c: tk.append(vocab[ch]); owner.append(i)
    with torch.no_grad():
        logits = model(proc(y16, sampling_rate=SR, return_tensors='pt').input_values).logits[0]
    logp = torch.log_softmax(logits, -1).numpy(); heard = proc.decode(logits.argmax(-1))
    sp = ctc_align(logp, tk, blank); k = (len(y48) / SR_OUT) / logp.shape[0]
    tt = [None] * len(toks)
    for ti, i in enumerate(owner):
        if i is None or ti not in sp: continue
        a, e = sp[ti]
        tt[i] = [a * k, (e + 1) * k] if tt[i] is None else [min(tt[i][0], a * k), max(tt[i][1], (e + 1) * k)]
    for i in range(len(toks)):
        if tt[i] is None: tt[i] = list(tt[i - 1]) if i else [0.0, 0.1]
    return tt, heard

def loud(y): return float(np.sqrt(np.mean(y ** 2))) if len(y) else 0.0
norm = lambda t: ' '.join(clean(w, letters) for w in t.split() if clean(w, letters))
chunks, words, sents, t, bad, still = [], [], [], 0.0, 0, 0
for i, sent in enumerate(s['sentences']):
    y = load(tmp / f'r{i:03d}.wav'); toks = sent.split(); tt, heard = analyse(y, toks)
    a0 = max(0.0, tt[0][0] - 0.04); a1 = min(len(y) / SR_OUT, tt[-1][1] + 0.08)
    head, tail = y[:int(a0 * SR_OUT)], y[int(a1 * SR_OUT):]
    extra_h = a0 > 0.12 and loud(head) > 0.02; extra_t = (len(y) / SR_OUT - a1) > 0.15 and loud(tail) > 0.02
    want, got = norm(sent).split(), norm(heard).split()
    odd = [w for w in got if w not in want]
    flag = ('THUA-DAU ' if extra_h else '') + ('THUA-CUOI ' if extra_t else '') + (f'LA:{odd} ' if len(odd) > 1 or (odd and len(got) > len(want)) else '')
    bad += bool(flag)
    print(f'[{i:2d}] cat dau {a0:4.2f}s cuoi {len(y) / SR_OUT - a1:4.2f}s | {flag}| nghe: {heard}', flush=True)
    seg = y[int(a0 * SR_OUT):int(a1 * SR_OUT)].copy(); n = min(int(0.012 * SR_OUT), len(seg) // 4); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    _, heard2 = analyse(np.concatenate([np.zeros(int(0.15 * SR_OUT), np.float32), seg, np.zeros(int(0.15 * SR_OUT), np.float32)]), toks); got2 = norm(heard2).split()
    ok2 = bool(got2) and bool(want) and (got2[0] == want[0] or (len(got2) > 1 and len(want) > 1 and got2[1] == want[1] and len(got2) <= len(want)))
    print(f'     sau cat ({len(seg) / SR_OUT:4.2f}s) {"OK " if ok2 else "CON LA"}: {heard2}', flush=True); still += (not ok2)
    for w, (wa, we) in zip(toks, tt): words.append({'w': w, 'start': round(t + wa - a0, 3), 'end': round(t + we - a0, 3), 's': i})
    sents.append({'i': i, 'start': round(t, 3), 'end': round(t + len(seg) / SR_OUT, 3), 'text': sent})
    chunks += [seg, np.zeros(int(GAP * SR_OUT), np.float32)]; t += len(seg) / SR_OUT + GAP
print('cau co tieng thua truoc khi cat:', bad, '/', len(s['sentences']), '| sau khi cat con la:', still, '| tong', round(t, 2), 's')
if not CHECK:
    pcm = np.clip(np.concatenate(chunks), -1, 1)
    with wave.open(str(out / 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR_OUT); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
    (out / 'words.json').write_text(json.dumps({'duration': round(t, 3), 'sents': sents, 'words': words}, ensure_ascii=False, indent=0), encoding='utf-8')
    print('DA GHI voice.wav + words.json')
