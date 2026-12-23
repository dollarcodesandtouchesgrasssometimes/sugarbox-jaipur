"""Renders the opening sequence. argv: cookie.npz moltendir outdir N frames(a:b:step) samples width"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from common import *; from cookie_pose import *
npz,md,out,N,fr,sm,w=sys.argv[sys.argv.index('--')+1:]; N=int(N); w=int(w); D=np.load(npz); reset(int(sm),(w,int(w*.72))); studio(); dm,cm=dough_mat(),choc_mat(c='#3d1b0f'); nm=choc_mat('Nutella','#3a170b',.15)
root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root); H=[]
for h,s in(('L',-1),('R',1)):
    for p,m in(('dough',dm),('choc',cm)): o=obj(p+h,D[p+h+'_v'],D[p+h+'_f'],D[p+h+'_a'] if p=='dough' else None,m); o.parent=root; H.append((o,s))
r=np.random.default_rng(5); cr=[]
v0,f0=D['doughL_v'],D['doughL_f']
for i in range(26):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object; me=o.data; k=r.uniform(.012,.04)
    c=np.array([v.co for v in me.vertices]); c*=1+.30*np.sin(c@r.normal(0,4,3))[:,None]+.18*np.sin(c@r.normal(0,8,3))[:,None]; me.vertices.foreach_set('co',(c*k).astype('f4').ravel()); 
    a=me.color_attributes.new('A','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.tile([1,0,0,0],len(c)).astype('f4')); me.materials.append(dm if i%4 else cm); o.parent=root; o.rotation_euler=r.uniform(0,6,3); an=r.uniform(0,6.28); o.location=(r.uniform(-.30,.30),math.copysign(r.uniform(.55,1.15),r.uniform(-1,.35)),k*.6); cr.append((o,k,o.location.copy()))
bpy.ops.mesh.primitive_plane_add(size=12,location=(0,0,-.004)); bpy.context.object.is_shadow_catcher=True
camera((0,-4.7,2.75),(.02,0,.10),61)
P=[int(x) for x in fr.split(':')]; mol=None
for i in (range(*P) if len(P)>1 else P):
    u=i/(N-1); s=sep_at(u); root.rotation_euler.z=turn_at(u)
    for o,g in H: o.location.x=g*s; o.rotation_euler.y=g*lift_at(u)*.6; 
    for o,k,l in cr: t=max(0,min(1,s/.2)); o.scale=(t,)*3; o.location=l*(.6+.4*t)
    if mol: bpy.data.objects.remove(mol)
    m=np.load(f'{md}/m{i:02d}.npz'); mol=obj('mol',m['v'],m['f'],None,nm); mol.parent=root
    render(f'{out}/f{i:02d}.png')
