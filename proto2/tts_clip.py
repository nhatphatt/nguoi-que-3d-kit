"""Giọng thử cho đoạn 10s: edge-tts từng câu + mốc từng từ -> out/voice.wav + out/words.json"""
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts

OUT = Path(__file__).parent / 'out'
VOICE = 'vi-VN-NamMinhNeural'
TEMPO = 1.22
GAP = 0.10
SENTS = [
    'Nếu bật đèn dưới đáy biển sâu, bạn sẽ không bao giờ nổi lên được nữa.',
    'Tàu mẹ luôn dặn: đêm nay, không bật đèn.',
    'Nhưng anh lính mới chỉ cười.',
]

async def speak(text, dst):
    words, audio = [], bytearray()
    com = edge_tts.Communicate(text, VOICE, boundary='WordBoundary')
    async for ch in com.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            st = ch['offset'] / 1e7
            words.append({'w': ch['text'], 'start': st, 'end': st + ch['duration'] / 1e7})
    dst.write_bytes(audio)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(dst)]))
    return words, dur

async def main():
    OUT.mkdir(exist_ok=True)
    t, allw, parts = 0.0, [], []
    for i, s in enumerate(SENTS):
        mp3 = OUT / f's{i}.mp3'
        words, dur = await speak(s, mp3)
        # edge-tts trả từ không kèm dấu câu -> lấy lại chữ gốc theo thứ tự
        toks = s.split()
        if len(toks) == len(words):
            for w, tk in zip(words, toks): w['w'] = tk
        last = max(w['end'] for w in words)
        dur = min(dur, last + 0.12)           # cắt đuôi im lặng
        for w in words:
            allw.append({'w': w['w'], 'start': round((t + w['start']) / TEMPO, 3), 'end': round((t + w['end']) / TEMPO, 3), 's': i})
        parts.append((mp3, dur))
        t += dur + GAP
    ins, fl = [], []
    for i, (mp3, dur) in enumerate(parts):
        ins += ['-i', str(mp3)]
        fl.append(f'[{i}:a]atrim=0:{dur:.3f},apad=pad_dur={GAP}[a{i}]')
    fl.append(''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1,atempo={TEMPO},aresample=48000[o]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fl), '-map', '[o]', str(OUT / 'voice.wav')], check=True)
    total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(OUT / 'voice.wav')]))
    json.dump({'duration': total, 'words': allw}, open(OUT / 'words.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('dur', total, 'words', len(allw))
    for w in allw: sys.stdout.buffer.write(f"{w['start']:.2f} {w['w']}\n".encode('utf-8'))

asyncio.run(main())
