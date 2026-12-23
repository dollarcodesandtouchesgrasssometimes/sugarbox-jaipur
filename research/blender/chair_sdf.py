import sys,numpy as np
from sdf import *
vx=.011; ax,P=grid((-.36,-.36,.30),(.36,.40,.95),vx); X,Y,Z=P; r=np.hypot(X,Y); a=np.abs(np.arctan2(X,-Y)) # back at -y
seat=smax((r-.245),np.abs(Z-.455)-.045,.05)
h=.90-.52*np.clip(a/2.0,0,1)**2.2; R=.255+.05*(Z-.45); shell=smax(np.abs(r-R)-.024,Z-h,.045); shell=smax(shell,.40-Z,.03); shell=smax(shell,a*.25-.52,.03)
gap=np.sqrt((X/.15)**2+((Z-.545)/.045)**2)-1; shell=smax(shell,-np.where(Y<0,gap*.05,1),.02)
v,f=mesh(smin(seat,shell,.018),ax,vx); np.savez(sys.argv[1],v=v,f=f); print(len(f))
