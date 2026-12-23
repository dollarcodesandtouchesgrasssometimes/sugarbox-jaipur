import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from common import *
npz,out=sys.argv[sys.argv.index('--')+1:]; D=np.load(npz); reset(96,(1000,800)); studio(); dm,cm=dough_mat(),choc_mat(); nm=choc_mat('Nutella','#3a170b',.16)
for sep,name in((0,'whole'),(.42,'open')):
    os_=[]
    for h,s in(('L',-1),('R',1)):
        for p,m in(('dough',dm),('choc',cm)):
            o=obj(p+h,D[p+h+'_v'],D[p+h+'_f'],D[p+h+'_a'] if p=='dough' else None,m); o.location.x=s*sep; o.rotation_euler.y=s*sep*.3; os_.append(o)
    if sep: os_.append(obj('core',D['core_v'],D['core_f'],None,nm))
    camera((0,-4.6,2.9),(0,0,.16),75); render(f'{out}/{name}.png')
    for o in os_: bpy.data.objects.remove(o)
