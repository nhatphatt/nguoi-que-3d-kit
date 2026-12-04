"""Ghép out/ep13/at_<t>.jpg thành một bảng. Chạy: python proto2/sheet13.py <ra.jpg> <cột> <t...>"""
import sys
from pathlib import Path
from PIL import Image
D = Path(__file__).parent / 'out' / 'ep14'
out, cols, ts = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
w, h = 400, 711
o = Image.new('RGB', (cols * w, -(-len(ts) // cols) * h))
for i, t in enumerate(ts): o.paste(Image.open(D / f'at_{t}.jpg').resize((w, h)), (i % cols * w, i // cols * h))
o.save(D / out, quality=90)
