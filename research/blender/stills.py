"""Hero cookie poster and ingredient sprites, without ground shadows. argv: cookie.npz ingdir outdir"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from painted import *
npz,d,out=map(os.path.abspath,sys.argv[sys.argv.index('--')+1:][:3]); reset(40,(480,480)); studio(); camera((0,-9,0),(0,0,0),170)
R=dict(cookie2_fragA=(.7,.3,.4),cookie2_fragB=(.6,-.3,-.5),choc0=(.4,.2,.8),choc1=(.2,.5,1.1),hazelnut=(.5,.6,.2),biscuit=(1.0,.5,.5),biscuit_half=(1.0,-.4,-.5),wafer=(.9,.4,.6),strawberry=(.5,2.7,.2),strawberry_half=(.35,.5,.3),shaving=(.6,1,0))
for n in NAMES:
    o=load(n,d); c=np.concatenate([np.array([v.co for v in x.data.vertices]) for x in o]); mid=(c.max(0)+c.min(0))/2; k=1.75/np.linalg.norm(c.max(0)-c.min(0))*1.15
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.rotation_euler=R[n]; e.scale=(k,)*3
    for x in o: x.parent=e; x.location=-Vector(mid)
    render(f'{out}/ing-{n}.png'); [bpy.data.objects.remove(x) for x in o]
if 'only-ingredients' in sys.argv: sys.exit()
bpy.data.objects.remove(bpy.context.scene.camera)
D=np.load(npz); s=bpy.context.scene; s.render.resolution_x,s.render.resolution_y=1500,1100; s.cycles.samples=90; e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.rotation_euler.z=-.5
for h in 'LR':
    for p,m in(('dough',dough_mat()),('choc',choc_mat())): obj(p+h,D[p+h+'_v'],D[p+h+'_f'],D[p+h+'_a'] if p=='dough' else None,m).parent=e
camera((0,-4.7,2.75),(0,0,.18),72); render(f'{out}/lava-cookie.png')
