"""Tạo ảnh nền bằng FLUX.1-schnell (Apache-2.0) qua máy chủ suy luận của Hugging Face — máy này chỉ có 4 GB VRAM nên không chạy nội bộ.
Cần biến môi trường HF_TOKEN (token đọc của tài khoản đã bấm đồng ý điều khoản mô hình).
Chạy: python proto2/gen_bg.py [id ...] [--seed 7] [--n 2]  -> proto2/assets/bg/<id>_s<seed>.jpg"""
import json, os, sys, urllib.request, urllib.error
from pathlib import Path
HERE = Path(__file__).parent; OUT = HERE / 'assets' / 'bg'; OUT.mkdir(parents=True, exist_ok=True)
URL = 'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell'
tok = os.environ.get('HF_TOKEN')
if not tok: sys.exit('Thieu HF_TOKEN')
cfg = json.loads((HERE / 'bg_prompts.json').read_text(encoding='utf-8'))
args = sys.argv[1:]; seed = int(args[args.index('--seed') + 1]) if '--seed' in args else 7; n = int(args[args.index('--n') + 1]) if '--n' in args else 1
ids = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in ('--seed', '--n'))] or list(cfg['shots'])
for sid in ids:
    for k in range(n):
        dst = OUT / f'{sid}_s{seed + k}.jpg'
        if dst.exists(): continue
        body = json.dumps({'inputs': cfg['shots'][sid] + ', ' + cfg['style'], 'parameters': {'width': cfg['width'], 'height': cfg['height'], 'num_inference_steps': cfg['steps'], 'seed': seed + k}}).encode()
        req = urllib.request.Request(URL, data=body, headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json', 'Accept': 'image/jpeg'})
        try:
            dst.write_bytes(urllib.request.urlopen(req, timeout=180).read()); print('ok', dst.name, flush=True)
        except urllib.error.HTTPError as e:
            print('LOI', sid, e.code, e.read()[:200].decode('utf-8', 'ignore'), flush=True)
