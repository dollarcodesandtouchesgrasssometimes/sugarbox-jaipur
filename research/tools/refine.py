"""refine.py <cut dir> <out dir>: keep the product only, repair masks, trim. Round tubs are closed with a convex hull."""
import sys,pathlib,cv2,numpy as np
from PIL import Image
src,out=map(pathlib.Path,sys.argv[1:3]); out.mkdir(parents=True,exist_ok=True)
orig=pathlib.Path('research/originals')
J={'z01':('biscoff-baked-cheesecake','hull'),'z02':('nutella-cookie-lava-bomb','hull'),'z03':('death-by-truffle-pot','main'),'z05':('kinder-triple-chocolate-brownie','hull'),
'z07':('nutella-baked-cheesecake','hull'),'z08':('nutella-bombolini','open'),'z09':('kunafa-brownie','main'),'z10':('kitkat-brownie-tub','hull'),'z11':('oreo-crunch-brownie-tub','hull'),'z12':('nutella-cookie-tin','hull'),
'z13':('strawberry-triple-chocolate-brownie','hull'),'z14':('nutella-strawberry-cheesecake','hull'),'z15':('nutella-strawberry-brownie','hull'),'z16':('cafe-frappe','main'),'z17':('chameleon-beverage','main'),'z18':('chocolate-shake','main'),
'iced-latte':('iced-latte','main'),'nutella-rocher-brownie-tub':('nutella-rocher-brownie-tub','hull')}
for k,(slug,mode) in J.items():
    f=src/f'{k}.png'
    if not f.exists(): print('missing',k); continue
    o=np.array(Image.open(orig/('zomato' if k[0]=='z' else 'swiggy')/f'{k}.jpg').convert('RGB')); a=np.array(Image.open(f))[:,:,3]; b=(a>128).astype('u1')
    if mode=='open': b=cv2.morphologyEx(b,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(261,261)))
    n,l,s,_=cv2.connectedComponentsWithStats(b); m=(l==1+s[1:,4].argmax()).astype('u1')
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(21,21)))
    if mode=='hull':
        p=np.vstack(cv2.findContours(m,0,2)[0]); h=cv2.fillConvexPoly(np.zeros_like(m),cv2.convexHull(p),1); i=o.astype(int)
        red=((i[:,:,0]>75)&(i[:,:,1]<38)&(i[:,:,2]<48)&(h>0)&(m==0)).astype('u1'); q=cv2.dilate((h==0).astype('u1'),np.ones((9,9),'u1')); _,rl=cv2.connectedComponents(red); red=(np.isin(rl,np.unique(rl[q>0]))&(red>0)).astype('u1')
        red=cv2.dilate(red,np.ones((5,5),'u1')); m=((h>0)&~((red>0)&(m==0))).astype('u1')
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(25,25)))
    m=cv2.erode(m,np.ones((3,3),'u1')); al=cv2.GaussianBlur(m.astype('f4'),(0,0),1.1); y,x=np.where(m); q=8
    y0,y1,x0,x1=max(y.min()-q,0),y.max()+q,max(x.min()-q,0),x.max()+q
    Image.fromarray(np.dstack([o,(al*255).astype('u1')])[y0:y1,x0:x1]).save(out/f'{slug}.png')

# tiramisu tub: traced by hand, which also leaves the delivery platform's branded box out of frame
o=np.array(Image.open(orig/'zomato/z04.jpg').convert('RGB')); m=np.zeros(o.shape[:2],'u1')
P=np.array([(238,228),(250,205),(390,70),(415,56),(445,57),(700,158),(726,180),(731,200),(720,230),(672,285),(642,348),(590,440),(570,464),(545,478),(520,475),(300,388),(302,374),(282,300),(244,252)],'f4')*2
cv2.fillPoly(m,[P.astype('i4')],1); al=cv2.GaussianBlur(cv2.GaussianBlur(m.astype('f4'),(0,0),7).__gt__(.5).astype('f4'),(0,0),1.2); y,x=np.where(m)
Image.fromarray(np.dstack([o,(al*255).astype('u1')])[y.min():y.max(),x.min():x.max()]).save(out/'biscoff-tiramisu-cheesecake-tub.png')
