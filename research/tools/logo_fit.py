"""Takes the sharp cup print of the logo and un-bends it to match the flat profile logo. argv: out.png"""
import sys,cv2,numpy as np
from scipy.optimize import least_squares
W,H=1420,560
f=cv2.imread('research/originals/instagram/profile-logo.jpg').astype('f4').min(2)[46:102,4:146]; T=np.clip((cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)-60)/150,0,1)
c=cv2.imread('research/originals/zomato/z16.jpg').astype('f4')[600:830,600:1200]; g=cv2.GaussianBlur(cv2.resize(c[:,:,1],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),(0,0),3.2); M=np.clip((118-g)/70,0,1)
n,l,s,cc=cv2.connectedComponentsWithStats((M>.5).astype('u1')); keep=[i for i in range(1,n) if s[i,4]>2500 and s[i,1]<(265-0)/230*920*.98 and s[i,1]+s[i,3]<225*4]
keep=[i for i in keep if s[i,1]<200*4 and not (s[i,1]>215*4*.98)]
hh=max(s[i,1]+s[i,3] for i in keep if s[i,4]>20000); keep=[i for i in keep if s[i,1]<hh-60]; M=M*cv2.dilate(np.isin(l,keep).astype('u1'),np.ones((9,9),'u1'))
def box(m): y,x=np.where(m>.5); return x.min(),x.max(),y.min(),y.max()
a,b=box(T),box(M); gx,gy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H)); 
sx=(b[1]-b[0])/(a[1]-a[0]); sy=(b[3]-b[2])/(a[3]-a[2]); X0,Y0=b[0]+(gx*W-a[0])*sx,b[2]+(gy*H-a[2])*sy
u,v=gx*2-1,gy*2-1; Bs=np.stack([np.ones_like(u),u,v,u*u,u*v,v*v,u**3,u*u*v]); k=Bs.shape[0]
def warp(p,m,st=1): q=p.reshape(2,k)*60; b=Bs[:,::st,::st]; return cv2.remap(m,(X0[::st,::st]+np.tensordot(q[0],b,1)).astype('f4'),(Y0[::st,::st]+np.tensordot(q[1],b,1)).astype('f4'),1)
p=np.zeros(2*k)
for sg in(40,18,8):
    Tb,Mb=cv2.GaussianBlur(T,(0,0),sg),cv2.GaussianBlur(M.astype('f4'),(0,0),sg); p=least_squares(lambda q:(warp(q,Mb,8)-Tb[::8,::8]).ravel(),p,diff_step=1e-2,max_nfev=40).x
R=warp(p,M.astype('f4')); R[:,:130]=np.maximum(R[:,:130],T[:,:130]); print('overlap',((R>.5)&(T>.5)).sum()/((R>.5)|(T>.5)).sum()); cv2.imwrite(sys.argv[1],(255*np.clip(1-R,0,1)).astype('u1'))
