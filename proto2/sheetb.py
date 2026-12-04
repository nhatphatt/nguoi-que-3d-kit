import sys
from pathlib import Path
from PIL import Image, ImageDraw
D=Path(__file__).parent/'out'/'ep14b'; out=sys.argv[1]; cols=int(sys.argv[2]); ts=sys.argv[3:]; w,h=400,711
o=Image.new('RGB',(cols*w,-(-len(ts)//cols)*h))
for i,t in enumerate(ts):
    im=Image.open(D/f'at_{t}.jpg').resize((w,h)); ImageDraw.Draw(im).text((6,6),t,fill='white',stroke_width=2,stroke_fill='black'); o.paste(im,(i%cols*w,i//cols*h))
o.save(D/out,quality=90)
