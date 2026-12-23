import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from painted import *
d,out=sys.argv[sys.argv.index('--')+1:]; reset(16,(1500,800)); world((.55,.42,.36),.4); area((-5,-4,7),(0,0,0),4,900,(1,.93,.84)); area((6,4,5),(0,0,0),3,700,(1,.75,.6))
for i,n in enumerate(NAMES):
    x,y=(i%4-1.5)*2.1,(1-i//4)*1.7
    for o in load(n,d):
        c=np.array([v.co for v in o.data.vertices]).mean(0) if 'frag' in n else np.zeros(3)
        if 'frag' in n: c=np.load(f'{d}/{n}.npz')['v'].mean(0); o.scale=(1.6,)*3; c=c*1.6
        o.rotation_euler=(0,0,0) if 'frag' in n else (.5,.2,.35); o.location=(x-c[0],y-c[1],-c[2])
camera((0,-7,9),(0,0,0),50); render(out)
