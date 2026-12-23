"""Builds the lava cookie as real separable volumes. argv: out.npz voxel"""
import sys,numpy as np
from sdf import *
out,vx=sys.argv[1],float(sys.argv[2])
n1,n2=Noise3(48,1),Noise3(48,2)
ax,P=grid((-1.2,-1.2,-.06),(1.2,1.2,.66),vx); X,Y,Z=P
x2,y2=X[:,:,0],Y[:,:,0]; z0=np.zeros_like(x2)
th=np.arctan2(y2,x2); r=np.hypot(x2,y2)/(1+.035*fbm(n1,(np.cos(th)*2,np.sin(th)*2,z0),1.3,3))
wx,wy=x2+.10*fbm(n1,(x2,y2,z0+3),3,2),y2+.10*fbm(n2,(x2,y2,z0+5),3,2)
pts=rng.uniform(-1.3,1.3,(85,2)); d,_=cKDTree(pts).query(np.stack([wx,wy],-1).reshape(-1,2),k=2); e=(d[:,1]-d[:,0]).reshape(x2.shape); cell=d[:,0].reshape(x2.shape)
mask=ss(-.9,.5,fbm(n2,(x2,y2,z0+9),2.0,2))
crack=(1-ss(0,.11,e))*mask
dome=.44*np.clip(1-np.clip(r,0,1)**3.0,0,1)**.55
lump=.034*fbm(n1,(x2,y2,z0),4.5,3)+.035*(1-cell/.25)*mask
H=dome+(lump-.105*crack)*ss(1.0,.72,r)
Hs=nd.gaussian_filter(H,.03/vx)
micro=.009*fbm(n2,P,24,3,.65)+.017*fbm(n1,P,7,2)
side=(np.hypot(X,Y)/(1+.035*fbm(n1,(np.cos(th)*2,np.sin(th)*2,z0),1.3,3))[:,:,None]-1.0)*.9
dough=smax(smax((Z-H[:,:,None])*.72,side,.05),-Z,.05)+micro
# jagged break line shared by both halves
cut=X-(.055*n1((Y*0+1,Y,Z*.6),2.6)+.03*fbm(n2,P,8,2)+.016*fbm(n1,P,30,2))
core=np.sqrt((X/.60)**2+(Y/.62)**2+((Z-.19)/.135)**2)-1+.07*fbm(n1,P,3.2,2); core*=.13
air=rng.uniform((-.12,-1,.03),(.12,1,.42),(900,3)); da,_=cKDTree(air).query(np.stack([X,Y,Z],-1)[np.abs(X)<.16].reshape(-1,3)); A=np.full(X.shape,1.,'f4'); A[np.abs(X)<.16]=da-.017
skin=dough.copy() # the unbroken outside: no air, no core
dough=np.where(skin<-.03,smax(dough,-A,.012),dough) # air shows in the break, and never opens the crust
dough_h=smax(dough,-core,.02)
# chocolate chunks pushed into the top, and melted pools lying on it
chunks=np.full(X.shape,9.,'f4'); k=0; placed=[]
while k<24:
    q=rng.uniform(-.88,.88,2); 
    if np.hypot(*q)>.88 or any(np.hypot(*(q-p))<.17 for p in placed): continue
    placed.append(q); k+=1; s=rng.uniform(.04,.1); i,j=[int((q[a]+1.2)/vx) for a in(0,1)]; c=np.array([*q,Hs[i,j]-s*.34]); M=np.linalg.qr(rng.standard_normal((3,3)))[0]
    w=int(.2/vx); kz=int((c[2]+.06)/vx); sl=(slice(max(i-w,0),i+w),slice(max(j-w,0),j+w),slice(max(kz-w,0),kz+w))
    L=np.einsum('ab,b...->a...',M,np.stack([X[sl]-c[0],Y[sl]-c[1],Z[sl]-c[2]])); b=np.abs(L)-s*np.array([1.05,.8,.72])[:,None,None,None]*.5
    bx=np.sqrt((np.maximum(b,0)**2).sum(0))+np.minimum(b.max(0),0)-s*.6; chunks[sl]=np.minimum(chunks[sl],bx+.2*s*n2((X[sl],Y[sl],Z[sl]),9)+.05*s*n1((X[sl],Y[sl],Z[sl]),24))
pool=np.full(x2.shape,-1.,'f4')
for q,s in [((.16,.12),.21),((-.42,.36),.17),((.5,-.32),.18),((-.22,-.5),.19),((-.62,-.1),.12),((.36,.6),.13),((.72,.18),.1)]:
    a=np.arctan2(y2-q[1],x2-q[0]); pool=np.maximum(pool,1-np.hypot(x2-q[0],y2-q[1])/(s*(1+.22*np.sin(a*3+q[0]*9)+.14*np.sin(a*5+q[1]*7))))
T=np.maximum(Hs,nd.gaussian_filter(H,.012/vx))+.044*ss(-.02,.35,pool)-.035*(1-ss(-.12,.06,pool))
melt=smax((Z-T[:,:,None])*.8,-(Z-Hs[:,:,None]+.07),.01); melt=np.maximum(melt,-(pool[:,:,None]+.12)*.2)
choc=smin(chunks,melt,.035)
low=Z<Hs[:,:,None]-.06; fill=np.minimum.accumulate(choc[:,:,::-1],axis=2)[:,:,::-1]; choc=np.where(low,choc,fill)
# the whole cookie as one closed skin: the shape the browser model is made from
whole=smin(skin,choc,.012); solid=nd.binary_fill_holes(whole<0); lb,_=nd.label(solid); solid=lb==np.bincount(lb.ravel())[1:].argmax()+1
whole=np.where(solid,np.minimum(whole,-vx*.2),np.maximum(whole,vx*.2)); whole=nd.gaussian_filter(whole,.7)
from skimage.measure import euler_number; print('whole cookie, 1 means no tunnels or cavities:',euler_number(whole<0,connectivity=1)); D={}
Ni=lambda v:tuple(((v-[a[0] for a in ax])/vx).T)
samp=lambda F,v:nd.map_coordinates(F,Ni(v),order=1,mode='nearest')
s2=lambda F,v:nd.map_coordinates(F,Ni(v)[:2],order=1,mode='nearest')
for nm,s in(('L',1),('R',-1)):
    half=cut*s
    v,f=mesh(np.maximum(dough_h,half),ax,vx); D['dough'+nm+'_v'],D['dough'+nm+'_f']=v,f
    inn=ss(.022,.004,np.abs(samp(cut,v)))*ss(-.004,-.02,samp(dough,v)); D['dough'+nm+'_a']=np.stack([inn,s2(crack,v)*(v[:,2]>.05),np.clip(-samp(dough,v)/.12,0,1),s2(ss(-.15,.02,pool),v)*(v[:,2]>.08)],1).astype('f4')
    v,f=mesh(np.maximum(choc,half),ax,vx); D['choc'+nm+'_v'],D['choc'+nm+'_f']=v,f
v,f=mesh(whole,ax,vx); D['whole_v'],D['whole_f']=v,f
v,f=mesh(skin,ax,vx); D['dough_v'],D['dough_f']=v,f; D['dough_a']=np.stack([v[:,0]*0,s2(crack,v)*(v[:,2]>.05),np.clip(-samp(skin,v)/.12,0,1),s2(ss(-.15,.02,pool),v)*(v[:,2]>.08)],1).astype('f4')
v,f=mesh(choc,ax,vx); D['choc_v'],D['choc_f']=v,f
v,f=mesh(core,ax,vx); D['core_v'],D['core_f']=v,f
np.savez(out,**D); print({k:v.shape for k,v in D.items() if k.endswith('_f')})
# two broken pieces of the same cookie, used as floating ingredients
for nm,cx,cy,an in(('fragA',.55,.30,.5),('fragB',-.5,-.45,3.6)):
    ca,sa=np.cos(an),np.sin(an); U=(X-cx)*ca+(Y-cy)*sa; V=-(X-cx)*sa+(Y-cy)*ca; j=.05*fbm(n1,P,5,2)+.016*fbm(n2,P,30,2)
    c=smax(smax(-U-.12+j,V-.26+j,.02),-V-.24-j+U*.35,.02)
    v,f=mesh(smax(np.maximum(dough,c),-(Z-.02),.03),ax,vx); inn=ss(.02,.004,np.abs(samp(c,v)))
    np.savez(out.replace('.npz',f'_{nm}.npz'),v=v,f=f,a=np.stack([inn,s2(crack,v)*(v[:,2]>.05),inn*0,inn*0],1).astype('f4'),cv=(q:=mesh(np.maximum(choc,c),ax,vx))[0],cf=q[1])
