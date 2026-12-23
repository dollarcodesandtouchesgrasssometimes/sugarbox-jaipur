"""cutout.py <originals dir> <out dir>: transparent product cutouts of the listing photos (rembg isnet)."""
import sys,pathlib
from PIL import Image
from rembg import remove,new_session
s=new_session('isnet-general-use'); src,out=map(pathlib.Path,sys.argv[1:3]); out.mkdir(parents=True,exist_ok=True)
for f in sorted(src.iterdir()):
    if f.suffix=='.jpg' and f.stem!='cover': remove(Image.open(f).convert('RGB'),session=s,post_process_mask=True).save(out/(f.stem+'.png'))
