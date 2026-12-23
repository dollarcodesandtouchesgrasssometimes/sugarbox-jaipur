"""One chocolate-hazelnut centre per frame, as a single smooth volume. argv: outdir frames [first step]"""
import sys,numpy as np
from sdf import *
from cookie_pose import sep_at,lift_at
out,N=sys.argv[1],int(sys.argv[2]); n1=Noise3(48,1); vx=.0135
R=np.random.default_rng(3); st=[(R.uniform(-.42,.42),R.uniform(.12,.29),R.uniform(-.42,.42),R.uniform(.10,.27),R.uniform(.028,.07),R.uniform(.22,.62)) for _ in range(9)]
ax,P=grid((-1.3,-.95,-.012),(1.3,.95,.42),vx); X,Y,Z=P; nz=n1(P,3.2)
for i in range(*(int(x) for x in sys.argv[3:4] or ['0']),N,*(int(x) for x in sys.argv[4:5])):
    s=sep_at(i/(N-1)); d=np.full(X.shape,9.,'f4')
    for g in(-1,1):
        c=(np.sqrt(((X-g*s)/.60)**2+(Y/.62)**2+((Z-.19)/.135)**2)-1+.07*nz)*.13
        face=g*s-g*(.03+.10*min(s*3,1)*np.exp(-((Z-.17)/.10)**2-(Y/.42)**2)); d=np.minimum(d,smax(c,(face-X)*g,.04))
        if s>.02:
            for y,w in((-.2,.075),(.14,.06),(.33,.045)): 
                q=min(1,s*5); d=smin(d,capsule(P,(g*s-g*.03,y,.13),(g*(s-.09*q),y*1.05,.13-.13*q),w*q+.004),.06)
    if s>.02:
        for ya,za,yb,zb,r0,life in st:
            t=1-s/life
            if t<=0: continue
            u=np.linspace(-1,1,9); sag=s*s*1.1*(1-u*u); q=[(x*s,ya+(yb-ya)*(x+1)/2,max(za+(zb-za)*(x+1)/2-h,.01)) for x,h in zip(u,sag)]; rr=r0*(.25+.75*t)*(.45+.55*np.abs(u)**1.5)
            for a,b,ra,rb in zip(q,q[1:],rr,rr[1:]): d=smin(d,capsule(P,a,b,(ra+rb)/2),.035)
        g=min(1,s/.40); a=np.arctan2(Y,X); rad=1+.10*np.sin(a*3+1)+.07*np.sin(a*5); pr=np.hypot(X/((s+.05)*1.05+.02),Y/(.62*g+.01))/rad; d=smin(d,smax((pr-1)*.25*g+.0,(Z-.045*g*np.sqrt(np.clip(1.05-pr*pr,0,1))),.02),.05)
    v,f=mesh(d,ax,vx); np.savez(f'{out}/m{i:02d}.npz',v=v,f=f)
print('ok')
