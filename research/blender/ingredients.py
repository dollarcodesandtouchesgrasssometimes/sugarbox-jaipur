"""Original ingredient models as volumes with painted vertex colour (rgb + roughness). argv: outdir"""
import sys,numpy as np
from sdf import *
out=sys.argv[1]; n1,n2=Noise3(48,1),Noise3(48,2)
def C(h): return np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5)])
def mixc(a,b,t): return a*(1-t[:,None])+b*t[:,None]
def save(n,d,ax,vx,col):
    v,f=mesh(d,ax,vx); c=col(v); np.savez(f'{out}/{n}.npz',v=v,f=f,c=c.astype('f4')); print(n,len(f))
def V(v): return tuple(v.T)
# chocolate: snapped shards with a moulded face
for k,sd in((0,3),(1,11)):
    vx=.012; ax,P=grid((-.95,-.95,-.45),(.95,.95,.45),vx); R=np.random.default_rng(sd); d=np.full(P[0].shape,-9.,'f4')
    for i in range(9):
        nrm=R.standard_normal(3)*[.8,1,1.3]; nrm/=np.linalg.norm(nrm); d=smax(d,sum(P[j]*nrm[j] for j in range(3))-R.uniform(.24,.42),.03)
    d=smax(d,np.abs(P[2])-.2,.04)+.018*fbm(n1,P,3,3); save(f'choc{k}',d,ax,vx,lambda v:np.c_[mixc(C('#3a190e'),C('#1f0c07'),ss(-1,1,fbm(n1,V(v),4,3))),.30+.12*ss(-1,1,n2(V(v),9))])
# hazelnut
vx=.011; ax,P=grid((-.55,-.55,-.62),(.55,.55,.68),vx); X,Y,Z=P; r=np.sqrt(X*X+Y*Y); a=np.arctan2(Y,X)
d=(np.sqrt((r/(.46-.05*Z))**2+(Z/.5)**2)-1)*.45; d=smin(d,np.sqrt(r*r+(Z-.5)**2)-.055,.12)+.005*np.sin(a*22+3*n1(P,2))*ss(-.3,.2,Z)+.006*fbm(n2,P,9,2)
def col(v):
    x,y,z=v.T; th=np.arctan2(y,x); st=ss(-.6,1.,np.sin(th*22+3*n1(V(v),2))+.6*n2(V(v),14)); c=mixc(C('#8d4f22'),C('#b9793e'),st); c=mixc(c,C('#5b2d12'),ss(.32,.55,z)); return np.c_[mixc(c,C('#d9b98d'),ss(-.27,-.36,z+.03*n1(V(v),6))),np.full(len(v),.5)]
save('hazelnut',d,ax,vx,col)
# caramelised biscuit (own pattern, no third-party branding) and a snapped piece
vx=.0095; ax,P=grid((-1.0,-.56,-.14),(1.0,.56,.14),vx); X,Y,Z=P
def rr(x,y,w,h,r): qx,qy=np.abs(x)-w+r,np.abs(y)-h+r; return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
sc=.028*np.maximum(np.cos(X*2*np.pi/.125),np.cos(Y*2*np.pi/.125)); e=rr(X,Y,.88,.45,.1)-sc*.9
top=.085-.022*ss(.0,.02,np.abs(rr(X,Y,.74,.32,.08))-.012)*0-.02*ss(.022,.006,np.abs(rr(X,Y,.74,.32,.08)))-.016*ss(.03,.012,np.abs(np.abs(X)-.24+.12*np.cos(Y*7)))*(rr(X,Y,.68,.26,.05)<0)
dots=np.hypot(((X+.06)%.12)-.06,((Y+.06)%.12)-.06); top=top-.014*ss(.022,.012,dots)*(rr(X,Y,.70,.28,.05)<0)*(np.abs(X)>.36)
bis=smax(smax(e,Z-top,.03),-Z-.085,.03)+.0045*fbm(n1,P,18,3)
bc=lambda v:np.c_[mixc(mixc(C('#b9682a'),C('#cf8640'),ss(-1,1,fbm(n1,V(v),6,4))),C('#7f3d14'),np.clip(ss(-.08,.0,rr(v[:,0],v[:,1],.88,.45,.1))*.75+ss(.4,1.6,fbm(n2,V(v),22,2))*.5,0,1)),np.full(len(v),.72)]
save('biscuit',bis,ax,vx,bc)
cut=X*.9+Y*.35-.12+.06*fbm(n1,P,3,2)+.022*fbm(n2,P,16,3)
def bc2(v):
    x,y,z=v.T; c=bc(v); q=nd.map_coordinates(cut,((v-[a[0] for a in ax])/vx).T,order=1); t=ss(.02,.006,np.abs(q)); c[:,:3]=mixc(c[:,:3],mixc(C('#c98a4a'),C('#a5652c'),ss(-1,1,fbm(n2,V(v),24,2))),t); return c
save('biscuit_half',np.maximum(bis,cut),ax,vx,bc2)
# wafer: baked sheets, cream between, one end dipped in chocolate
vx=.0095; ax,P=grid((-.92,-.42,-.38),(.92,.42,.38),vx); X,Y,Z=P; lz=(Z+.23)/.46*4; fr=np.abs(lz-np.round(lz)); sheet=ss(.24,.17,fr); br=X-.62+.07*fbm(n1,P,4,2)+.025*fbm(n2,P,18,3)
d=smax(np.abs(Y)-.24-.012*sheet,np.abs(Z)-.24+.012*(np.maximum(np.cos(X*52),np.cos(Y*52))>.8),.015); d=np.maximum(smax(d,-X-.7,.02),br)+.004*fbm(n2,P,24,2)
dip=smax(smax(np.abs(Y)-.285,np.abs(Z)-.29,.09),np.maximum(-X-.76,X+.16+.09*n1(P,2.6)),.07)+.008*fbm(n1,P,5,2); choc=dip<d; w=np.minimum(d,dip)
def wc(v):
    g=((v-[a[0] for a in ax])/vx).T; s=lambda F:nd.map_coordinates(F.astype('f4'),g,order=1); ch=s(choc)>.5; c=mixc(C('#f0d9b0'),mixc(C('#c98a45'),C('#a8672c'),ss(-1,1,fbm(n2,V(v),14,3))),np.maximum(s(sheet),(np.abs(v[:,2])>.215)*1.)); c[ch]=C('#371709'); return np.c_[c,np.where(ch,.3,.75)]
save('wafer',w,ax,vx,wc)
# strawberry, whole with calyx, and a cut half
vx=.0105; ax,P=grid((-.62,-.62,-.72),(.62,.62,.82),vx); X,Y,Z=P; r=np.sqrt(X*X+Y*Y)+1e-6; a=np.arctan2(Y,X)
prof=.50*np.sqrt(np.clip((Z+.66)/1.16,0,1))*(1-.35*np.clip((Z+.66)/1.16-.62,0,1)**1.2)*(1+.035*np.cos(3*a+1)+.02*np.cos(5*a)); body=smax((r-prof)*.8,Z-.5+.09*np.exp(-(r/.18)**2),.12)+.010*fbm(n1,P,2.4,2)
k=np.arange(210)+.5; zz=.5-1.12*k/210; an=k*2.399963; pr=.50*np.sqrt(np.clip((zz+.66)/1.16,0,1))*(1-.35*np.clip((zz+.66)/1.16-.62,0,1)**1.2); sp=np.c_[pr*np.cos(an),pr*np.sin(an),zz]
near=np.abs(body)<.07; ds=np.full(X.shape,1.,'f4'); q=np.stack([X[near],Y[near],Z[near]*.72],-1); ds[near]=cKDTree(sp*[1,1,.72]).query(q)[0]
berry=body+.030*np.exp(-(ds/.032)**2); seed=ds-.0135+np.abs(body+.012)*.35; berry=np.minimum(berry,np.maximum(seed,body-.002))
leaf=np.full(X.shape,9.,'f4')
for i in range(9):
    t=i*2*np.pi/9+.2*np.sin(i*5); u=X*np.cos(t)+Y*np.sin(t); w_=-X*np.sin(t)+Y*np.cos(t); L=.40+.07*np.sin(i*3); s_=np.clip(u/L,0,1); wd=.085*np.sin(np.pi*np.clip(s_*.86+.12,0,1)); h=.50+.16*s_-.30*s_*s_+.05*np.sin(i*7)*s_; leaf=np.minimum(leaf,np.maximum(np.maximum(np.abs(w_)-wd,np.abs(Z-h-.5*np.abs(w_)**1.2)-.011),np.maximum(-u,u-L))*.7)
leaf=smin(leaf,np.maximum(np.hypot(X-.06*np.clip(Z-.5,0,1)*2,Y)-.032,np.maximum(.46-Z,Z-.76)),.03)
def sc_(half):
    def f(v):
        g=((v-[a[0] for a in ax])/vx).T; s=lambda F:nd.map_coordinates(F,g,order=1); x,y,z=v.T; rr_=np.hypot(x,y); c=mixc(C('#c1101c'),C('#8f0a14'),ss(-1,1,fbm(n1,V(v),3,3))); c=mixc(c,C('#f0c9a4'),ss(.40,.53,z)*.7*ss(.40,.20,rr_)); sd=ss(.024,.012,s(ds))*(np.abs(s(body))<.05); c=mixc(c,C('#e0b458'),sd); ro=np.where(sd>.5,.5,.27)
        if half:
            t=(np.abs(y-.02)<.006)&(s(body)<-.006); pz=np.clip(s(body)/-.5,0,1); ray=.5+.5*np.sin(np.arctan2(z-.05,x)*34+2*n1(V(v),5)); k=mixc(C('#cf2530'),C('#ee7c74'),ss(.05,.30,pz)*(.55+.45*ray)); k=mixc(k,C('#fbe3d3'),ss(.12,.05,np.abs(x)+.1*np.abs(z-.05))*ss(-.42,.0,z)); c[t]=k[t]; ro=np.where(t,.33,ro)
        lf=s(leaf)<s(berry); c[lf]=mixc(C('#4d7a22'),C('#7fa53c'),ss(-1,1,fbm(n2,V(v),6,2)))[lf]; return np.c_[c,np.where(lf,.55,ro)]
    return f
save('strawberry',np.minimum(berry,leaf),ax,vx,sc_(False)); save('strawberry_half',smax(np.minimum(berry,leaf),.02-Y,.004),ax,vx,sc_(True))
# chocolate shaving: a rolled ribbon
U,W=np.meshgrid(np.linspace(0,1,260),np.linspace(-1,1,60),indexing='ij'); t=U*2*np.pi*2.1; rad=.10+.15*U+.012*np.sin(W*9+U*30); wd=.42*(1-.35*U)*(1+.05*np.sin(U*40)); 
S=lambda o:np.stack([(rad+o)*np.cos(t),W*wd+.10*U+.02*np.sin(U*25),(rad+o)*np.sin(t)],-1); A,B=S(.012),S(-.012); v=np.concatenate([A.reshape(-1,3),B.reshape(-1,3)]); n,m=U.shape; I=np.arange(n*m).reshape(n,m); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)
F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); F=np.concatenate([F,F[:,::-1]+n*m]); o=n*m
for e in(I[0],I[-1][::-1],I[:,0][::-1],I[:,-1]): F=np.concatenate([F,np.c_[e[:-1],e[1:],e[1:]+o],np.c_[e[:-1],e[1:]+o,e[:-1]+o]])
np.savez(f'{out}/shaving.npz',v=v.astype('f4'),f=F.astype('i4'),c=np.c_[np.tile(C('#3a190d'),(len(v),1)),np.full(len(v),.38)].astype('f4'))
