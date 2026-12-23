"""Shared volume helpers: smooth noise, smooth booleans, marching cubes."""
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
rng=np.random.default_rng(7)
class Noise3:
    """Tileable value noise, sampled anywhere; about unit variance."""
    def __init__(s,n=48,seed=0):
        a=nd.gaussian_filter(np.random.default_rng(seed).standard_normal((n,)*3),.8,mode='wrap'); s.a=(a/a.std()).astype('f4'); s.n=n
    def __call__(s,p,f=1.):
        q=np.stack([np.asarray(c,'f4')*f for c in p]); sh=q.shape[1:]
        return nd.map_coordinates(s.a,q.reshape(3,-1),order=1,mode='grid-wrap').reshape(sh)
def fbm(n,p,f,o=4,g=.5): return sum(n(tuple(c+17.3*i for c in p),f*2**i)*g**i for i in range(o))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grid(lo,hi,vx):
    ax=[np.arange(l,h,vx,dtype='f4') for l,h in zip(lo,hi)]; return ax,np.meshgrid(*ax,indexing='ij',sparse=False)
def mesh(d,ax,vx):
    v,f,_,_=marching_cubes(d.astype('f4'),0.); return (v*vx+np.array([a[0] for a in ax])).astype('f4'),f[:,::-1].astype('i4')
def capsule(P,a,b,r): 
    a,b=np.array(a,'f4'),np.array(b,'f4'); ab=b-a; t=np.clip(sum((P[i]-a[i])*ab[i] for i in range(3))/(ab@ab),0,1)
    return np.sqrt(sum((P[i]-a[i]-t*ab[i])**2 for i in range(3)))-r
