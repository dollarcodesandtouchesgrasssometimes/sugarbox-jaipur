"""contact.py <dir> <out.jpg>: labelled contact sheet."""
import sys,pathlib
from PIL import Image,ImageDraw,ImageOps
fs=sorted(p for p in pathlib.Path(sys.argv[1]).iterdir() if p.suffix.lower() in('.jpg','.png','.webp'))
W,H,C=300,360,6; s=Image.new('RGB',(W*C,H*-(-len(fs)//C)),'#111'); d=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    im=Image.open(f); sz=im.size; t=ImageOps.contain(im.convert('RGB'),(W-6,H-22)); x,y=i%C*W,i//C*H; s.paste(t,(x+3,y+18)); d.text((x+4,y+3),f'{f.stem[:30]} {sz[0]}x{sz[1]}',fill='white')
s.save(sys.argv[2])
