import sys
from pathlib import Path
from PIL import Image, ImageDraw
D=Path(__file__).parent/'out'/'ep14'; ts=(D/'mid.txt').read_text().split(); n=int(sys.argv[1]) if len(sys.argv)>1 else 16
def find(t):
    for f in (f'at_{t}.jpg', f'at_{float(t):g}.jpg'):
        if (D/f).exists(): return D/f
w,h=300,533
for p in range(0,len(ts),n):
    part=ts[p:p+n]; cols=8; o=Image.new('RGB',(cols*w,-(-len(part)//cols)*h))
    for i,t in enumerate(part):
        im=Image.open(find(t)).resize((w,h)); ImageDraw.Draw(im).text((6,6),f'{p+i} @{t}',fill='white',stroke_width=2,stroke_fill='black'); o.paste(im,(i%cols*w,i//cols*h))
    o.save(D/f'soat_{p//n}.jpg',quality=88)
