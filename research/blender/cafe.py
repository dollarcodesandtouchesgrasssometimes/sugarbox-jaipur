"""The café, rebuilt from public photographs, with light baked in. argv: chair.npz outdir mode(preview|bake) [samples]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from common import *
ch,out,mode,*sm=sys.argv[sys.argv.index('--')+1:]; sc=reset(48,(1200,900)); world((.02,.025,.05),.6); sc.view_settings.look='None'
def M(n,c,r=.6,e=0,**k):
    m=Mat(n,Roughness=r,**k); m.set('Base_Color',hexc(c)); 
    if e: m.set('Emission_Color',hexc(c)); m.set('Emission_Strength',float(e))
    return m
cream=M('cream','#ead9b4',.85); cream.bump(cream.noise(18,4),.12,.01); terra=M('terra','#a8481f',.7); x=terra.noise(5,6); terra.l(terra.ramp(x,[(.3,hexc('#94391a')),(.7,hexc('#b9582c'))]),terra.b.inputs['Base Color'])
red=M('red','#9c0c1a',.25); velvet=M('velvet','#7a0a18',.95); dark=M('dark','#161214',.4); gold=M('gold','#b98a3c',.35); white=M('white','#e9e2d6',.6); turf=M('turf','#1d4a22',1); plank=M('plank','#33231c',.8); wine=M('wine','#5e0c16',.5)
warm=M('warm','#ffd9a0',.5,9); warm2=M('warm2','#ffcf8e',.5,22); cool=M('cool','#fff0dc',.5,60); amber=M('amber','#f0962a',.4,1.6); sign=M('sign','#fff0cf',.5,5); sky=M('sky','#8fc0ea',.5,.8); pink=M('pink','#ffc9c4',.6,7); street=M('street','#0b0d18',1)
wood=M('wood','#7a4a2a',.5); c=wood.n('ShaderNodeTexCoord'); br=wood.n('ShaderNodeTexBrick',offset=.37); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.62; br.inputs['Row Height'].default_value=.105; br.inputs['Mortar Size'].default_value=.0022
for k,h in(('Color1','#8a5a34'),('Color2','#5a3621'),('Mortar','#22130c')): br.inputs[k].default_value=(*hexc(h),1)
mp=wood.n('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.pi/2); wood.l(c.outputs['Object'],mp.inputs[0]); wood.l(mp.outputs[0],br.inputs[0]); wood.l(wood.mix(.45,br.outputs[0],wood.ramp(wood.noise(9,6,.7),[(.3,(.5,.45,.4)),(.7,(1,1,1))]),'MULTIPLY'),wood.b.inputs['Base Color'])
SH,FU,MI,GL=[],[],[],[]
def add(o,m,g):
    o.data.materials.clear(); o.data.materials.append(m.m); g.append(o); return o
def box(c,s,m,g=FU,bev=.008,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=(0,0,rot)); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(s)*.4); b.segments=2; bpy.ops.object.modifier_apply(modifier='b')
    return add(o,m,g)
def cyl(c,r,h,m,g=FU,seg=28,r2=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=h,location=c,rotation=rot); o=bpy.context.object; bpy.ops.object.shade_auto_smooth(); bpy.ops.object.convert(target='MESH'); return add(bpy.context.object,m,g)
def ball(c,r,m,g=FU,s=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=r,location=c); o=bpy.context.object; o.scale=s; bpy.ops.object.shade_smooth(); return add(o,m,g)
def tube(P,r,m,g=FU,cyc=False,res=5):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=res//2; sp=cu.splines.new('POLY'); sp.points.add(len(P)-1); [setattr(q,'co',(*p,1)) for q,p in zip(sp.points,P)]; sp.use_cyclic_u=cyc
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return add(bpy.context.object,m,g)
def ngon(P,m,g): 
    me=bpy.data.meshes.new('n'); me.from_pydata(P,[],[list(range(len(P)))]); o=bpy.data.objects.new('n',me); bpy.context.collection.objects.link(o); return add(o,m,g)
def rnd(P,k=4):
    P=np.array(P,float)
    for _ in range(k): Q=np.roll(P,-1,0); P=np.stack([P*.75+Q*.25,P*.25+Q*.75],1).reshape(-1,P.shape[1])
    return P
def corners(P,c=.24,k=3):
    P=np.array(P,float); return rnd(np.stack([P*(1-c)+np.roll(P,1,0)*c,P*(1-c)+np.roll(P,-1,0)*c],1).reshape(-1,P.shape[1]),k)
def text(t,c,s,m,g,font,rot=(math.pi/2,0,0),ex=.02):
    cu=bpy.data.curves.new('x','FONT'); cu.body=t; cu.size=s; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=ex; cu.font=bpy.data.fonts.load(font); cu.resolution_u=3; o=bpy.data.objects.new('x',cu); bpy.context.collection.objects.link(o); o.location=c; o.rotation_euler=rot; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return add(bpy.context.object,m,g)
W,Ln,Ht=1.65,6.6,3.05
# --- shell
box((0,Ln/2,-.05),(2*W,Ln,.1),wood,SH,0); box((-W-.05,Ln/2,Ht/2),(.1,Ln,Ht),cream,SH,0); box((W+.05,Ln/2,Ht/2),(.1,Ln,Ht),cream,SH,0); box((0,Ln+.05,Ht/2),(2*W+.2,.1,Ht),cream,SH,0)
ty0,ty1,tx=.9,2.9,1.05
box((0,ty0/2,Ht+.05),(2*W,ty0,.1),terra,SH,0); box((0,(ty1+Ln)/2,Ht+.05),(2*W,Ln-ty1,.1),terra,SH,0)
for s in(-1,1): box((s*(W+tx)/2,(ty0+ty1)/2,Ht+.05),(W-tx,ty1-ty0,.1),terra,SH,0); box((s*(tx+.02),(ty0+ty1)/2,Ht+.2),(.04,ty1-ty0,.4),terra,SH,0)
for y in(ty0,ty1): box((0,y,Ht+.2),(2*tx,.04,.4),terra,SH,0)
box((0,(ty0+ty1)/2,Ht+.4),(2*tx,ty1-ty0,.04),M('tray','#d99a92',.8),SH,0)
for s in(-1,1): box((s*(tx-.05),(ty0+ty1)/2,Ht+.14),(.03,ty1-ty0-.1,.03),pink,FU,0)
for y in(ty0+.05,ty1-.05): box((0,y,Ht+.14),(2*tx-.1,.03,.03),pink,FU,0)
box((W-.16,Ln/2+1.4,Ht-.09),(.34,Ln-3.0,.18),terra,SH,0)
# back wall: door, frosted light above it, AC, posters
box((1.12,Ln-.03,1.02),(.86,.05,2.04),red); box((1.12,Ln-.05,1.02),(.72,.05,1.86),wine); ball((.80,Ln-.1,1.0),.03,gold); box((1.12,Ln-.03,2.42),(.86,.04,.62),red); box((1.12,Ln-.055,2.42),(.74,.03,.50),sky,FU,0)
box((-.45,Ln-.13,2.38),(.95,.24,.30),white,FU,.04); box((-.45,Ln-.26,2.27),(.85,.02,.03),dark,FU,0)
for i,(px,cl) in enumerate(((-1.22,'#7c0d18'),(-.62,'#d9a14a'),(-.02,'#7c0d18'))): box((px,Ln-.02,1.72),(.46,.03,.62),dark,FU,.004); box((px,Ln-.04,1.72),(.42,.02,.58),M('p%d'%i,cl,.5),FU,0)
P=rnd([(-.62+u*.17,Ln-.055,1.72+v*.2) for u,v in((0,-1),(1,.2),(.75,.8),(.2,.75),(0,.5),(-.2,.75),(-.75,.8),(-1,.2))],3); ngon([tuple(p) for p in P][::-1],wine,FU)
# counter with lit display
def prism(P,z0,z1,m,g):
    n=len(P); me=bpy.data.meshes.new('p'); me.from_pydata([(x,y,z0) for x,y in P]+[(x,y,z1) for x,y in P],[],[list(range(n))[::-1],list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); return add(o,m,g)
fp=[(-W,4.85),(.25,4.85),(.62,5.2),(.62,5.62),(-W,5.62)]; prism([(-W,4.93),(.22,4.93),(.54,5.23),(.54,5.62),(-W,5.62)],0,.09,dark,FU); prism(fp,.09,.50,red,FU)
tube([(-W+.02,4.90,.045),(.23,4.90,.045),(.58,5.22,.045),(.58,5.6,.045)],.012,warm2)
prism([(-W,4.85),(-1.0,4.85),(-1.0,5.62),(-W,5.62)],.50,1.10,red,FU); box((-.19,5.60,.80),(1.62,.04,.6),red,FU,0)
ds=[(-1.0,4.87),(.24,4.87),(.60,5.21),(.60,5.58),(-1.0,5.58)]
for z in(.50,.71,.91): 
    tube([(-.98,4.90,z+.015),(.22,4.90,z+.015),(.56,5.22,z+.015)],.006,warm2)
    if z>.5: prism(ds,z-.008,z,M('shelf%d'%int(z*100),'#c9b9a2',.2),FU)
prism([(-1.03,4.83),(.26,4.83),(.64,5.19),(.64,5.64),(-1.03,5.64)],1.09,1.115,white,FU); prism(ds,.50,1.09,M('gl','#ffffff',.05),GL)
R=np.random.default_rng(2)
for zi,z in enumerate((.505,.712,.912)):
    for i in range(7):
        x=-.86+i*.2; y=5.05+(.10 if x>.2 else 0)+.0; r=.062 if zi<2 else .042; h=.055 if zi<2 else .06; cyl((x,y,z+h/2),r*.85,h,white,FU,20,r); cyl((x,y,z+h+.004),r*1.04,.01,M('lid%d'%(zi*9+i),['#2b1610','#c48a4a','#4a1c10','#e7d3b0','#7d1220'][R.integers(5)],.4),FU,20)
        if zi<2: cyl((x,y+.2,z+h/2),r*.85,h,white,FU,16,r); cyl((x,y+.2,z+h+.004),r*1.04,.01,wine,FU,16)
box((-1.32,5.2,1.14),(.34,.24,.02),dark,FU,.004); box((-1.32,5.31,1.26),(.34,.02,.22),M('screen','#c9cdd2',.4),FU,.004)
# --- right wall: pipe lights, haloed mirrors, long table
X=W-.02
def wall(P): return [(X-.035,y,z) for y,z in P]
for P in ([(4.75,1.18),(4.60,1.18),(4.60,1.62),(4.72,1.62),(4.72,2.05),(3.05,2.55),(3.05,1.98),(2.72,1.98),(2.72,1.12),(3.05,1.12)],[(3.05,2.55),(.7,2.55),(.7,1.7)]): tube(wall(P),.017,dark)
for y,z in((4.72,1.60),(3.05,1.93),(.7,1.66)): ball((X-.05,y,z-.05),.035,warm2)
MR=[[(4.42,2.0),(3.55,1.38),(3.72,1.05),(4.5,1.05)],[(4.05,2.12),(3.62,2.32),(3.60,1.72)],[(3.50,2.10),(2.88,1.62),(3.42,1.02)],[(2.45,2.32),(1.75,2.36),(1.45,1.72),(1.72,1.02),(2.30,1.0),(2.55,1.5)],[(1.25,2.05),(.86,1.75),(.92,1.05),(1.30,1.15)]]
for P in MR:
    Q=corners(P); C=Q.mean(0); tube([(X-.03,y,z) for y,z in Q],.022,wine,FU,True); H=C+(Q-C)*1.0; tube([(X-.005,y,z) for y,z in H],.013,warm2,FU,True)
    pts=[(X-.035,y,z) for y,z in Q]; n=np.cross(np.subtract(pts[len(pts)//4],pts[0]),np.subtract(pts[len(pts)//2],pts[0])); ngon(pts if n[0]<0 else pts[::-1],M('mir','#ffffff',.02),MI)
box((W-.2,2.85,.745),(.40,3.7,.05),red,FU,.012); [box((W-.12,y,.37),(.05,.05,.72),dark) for y in(1.2,2.85,4.5)]
cyl((W-.16,2.95,.87),.045,.2,white,FU,20,.03)
for i in range(16): a=R.uniform(0,6.28); q=R.uniform(.05,.16); tube([(W-.16,2.95,.95),(W-.16+q*.4*math.cos(a)-.02,2.95+q*.6*math.sin(a),1.12),(W-.17+q*.8*math.cos(a)*.6,2.95+q*1.2*math.sin(a),1.24+R.uniform(0,.08))],.008,M('pam%d'%i,['#e6cf9c','#b08a5c','#7a5a3c'][i%3],1),FU)
box((W-.12,5.35,2.0),(.24,.75,.05),red); cyl((W-.03,5.55,2.38),.19,.05,gold,FU,36,rot=(0,math.pi/2,0)); cyl((W-.055,5.55,2.38),.165,.02,M('clock','#cdbf9e',.5),FU,36,rot=(0,math.pi/2,0)); ball((W-.12,5.2,2.12),.07,gold,FU,(1,.8,1.3))
# --- left wall: arches with globe lamps, red bird print, two tables
def arch(y,w,z1): 
    a=np.linspace(0,math.pi,20); P=[(-W+.012,y-w,.0),(-W+.012,y-w,z1)]+[(-W+.012,y-w*math.cos(t),z1+w*math.sin(t)) for t in a[1:-1]]+[(-W+.012,y+w,z1),(-W+.012,y+w,0)]; ngon(P[::-1],wine,FU); tube(P[1:-1],.008,warm)
arch(3.15,.36,1.75); arch(1.3,.36,1.75)
for y in(3.15,1.3): tube([(-W+.02,y,1.98),(-W+.12,y,2.02),(-W+.16,y+.12,1.98)],.01,gold); ball((-W+.15,y-.08,1.88),.065,warm2); ball((-W+.17,y+.13,1.88),.065,warm2); tube([(-W+.12,y,2.02),(-W+.15,y-.08,1.96)],.01,gold)
box((-W+.02,4.25,1.75),(.03,.42,.72),white,FU,.004); P=rnd([(-W+.04,4.25+u*.15,1.72+v*.28) for u,v in((-.9,-1),(.9,-1),(.8,.2),(.35,.95),(-.1,1.0),(-.45,.55),(-1.0,.3),(-.5,.1))],2); ngon([tuple(p) for p in P],M('bird','#c23a1e',.6),FU)
def table(y): 
    a=np.linspace(-math.pi/2,math.pi/2,24); prism([(-W,y-.36)]+[(-1.12+.42*math.cos(t),y+.36*math.sin(t)) for t in a]+[(-W,y+.36)],.72,.77,red,FU); cyl((-1.12,y,.36),.035,.72,dark); cyl((-1.12,y,.015),.2,.03,dark)
    box((-1.1,y,.775),(.21,.29,.006),white,FU,0,.3)
table(3.3); table(1.45); cyl((-W+.18,3.55,.87),.07,.2,white,FU,20,.085); 
for i in range(26): a=R.uniform(0,6.28); q=R.uniform(.02,.13); ball((-W+.18+q*math.cos(a),3.55+q*math.sin(a),1.12+R.uniform(-.05,.12)),.035,M('leaf%d'%i,'#2f5a24',.7),FU,(1,.5,.35))
D=np.load(ch); CH=[]
def chair(x,y,r):
    o=obj('ch',D['v'],D['f'],None,velvet.m); m=o.modifiers.new('d','DECIMATE'); m.ratio=2600/len(D['f']); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d'); o.data.flip_normals(); o.location=(x,y,0); o.rotation_euler=(0,0,r); FU.append(o)
    for i in range(4): a=math.pi/4+i*math.pi/2+r; p=(x+.15*math.cos(a),y+.15*math.sin(a),.42); q=(x+.25*math.cos(a),y+.25*math.sin(a),.09); e=(x+.27*math.cos(a),y+.27*math.sin(a),0); tube([p,q],.013,dark); tube([q,e],.011,gold)
for y,r in((1.5,.1),(2.4,-.12),(3.3,.08),(4.2,-.05)): chair(1.02,y,-math.pi/2+r)
for y in(3.3,1.45): chair(-1.08,y-.62,.15); chair(-1.05,y+.62,math.pi-.2)
chair(-.45,1.45,math.pi/2+.1)
# --- ceiling lights
for x,y in((-1.25,.5),(0,.5),(1.25,.5),(-1,3.35),(0,3.35),(1.0,3.35),(-.9,5.9),(.6,5.9)): cyl((x,y,Ht-.004),.075,.012,cool)
for x in(-.55,.55): tube([(x,3.9,Ht),(x,3.9,2.62)],.006,dark); cyl((x,3.9,Ht-.02),.05,.04,gold); cyl((x,3.9,2.60),.035,.08,gold); cyl((x,3.9,2.44),.10,.26,amber,FU,20,.06); ball((x,3.9,2.42),.04,warm2)
u=np.linspace(0,1,40)
for k in(0,1): tube([(-.75+1.1*t,4.7+.05*math.sin(t*12+k*3.14),2.52+.05*math.cos(t*12+k*3.14)) for t in u],.012,cool)
for x in(-.5,.1): tube([(x,4.7,Ht),(x,4.7,2.55)],.003,gold)
# --- storefront and outside
fz=2.75
for x in(-W,-.52,.52,W): box((x,0,fz/2),(.07,.09,fz),dark)
for z in(.03,.85,2.12,fz): 
    for a,b in((-W,-.52),(.52,W)): box(((a+b)/2,0,z),(b-a,.08,.055),dark)
for z in(2.12,fz): box((0,0,z),(1.04,.08,.055),dark)
door=[]; dx=-.50
for (a,b) in(((0,.03),(.98,.03)),((0,2.06),(.98,2.06)),((0,.85),(.98,.85))): t=math.radians(-86); mx=(a[0]+b[0])/2; box((dx+mx*math.cos(t),-mx*math.sin(t),a[1]),(.98,.05,.06),dark,FU,.006,-t)
for q in(.02,.96): box((dx+q*math.cos(t),-q*math.sin(t),1.05),(.055,.05,2.05),dark,FU,.006,-t)
box((0,.02,Ht/2+1.55),(2*W+.2,.3,.62),dark,FU,0)
for a,b in((-W,-.52),(.52,W)):
    for z0,z1 in((.06,.82),(.88,2.09),(2.15,2.72)): box(((a+b)/2,0,(z0+z1)/2),(b-a-.07,.008,z1-z0),M('glz','#ffffff',.05),GL,0)
box((0,0,2.43),(.97,.008,.57),M('glz2','#ffffff',.05),GL,0)
SGN=(0,-.62,3.75); box((0,-.45,3.75),(4.2,.25,1.35),M('fascia','#2a1016',.6),SH,0); box((0,-.32,3.02),(4.2,.65,.1),plank,SH,0)
for s in(-1,1): box((s*(W+.28),-.25,1.5),(.5,.55,3.2),plank,SH,0)
F='C:/Windows/Fonts/'; text('THE SUGAR BOX',(0,-.60,4.0),.42,sign,FU,F+'georgiab.ttf'); text('TREAT YOURSELF',(0,-.60,3.24),.09,sign,FU,F+'georgiab.ttf')
t=np.linspace(0,2*math.pi,60); PZ=[(.02,-.17),(-.10,-.13),(-.21,-.02),(-.23,.10),(-.14,.18),(-.03,.13),(.02,.02),(.10,-.12),(.17,-.19)]
for g_ in(-1,1): u_=np.linspace(0,1,60); q=np.stack([np.interp(u_,np.linspace(0,1,9),np.array(PZ)[:,k]) for k in(0,1)],1); q=rnd(np.r_[q],0); q=np.stack([np.convolve(np.pad(q[:,k],6,mode='edge'),np.ones(13)/13,'valid') for k in(0,1)],1); tube([(g_*x,-.62-.01*g_,3.60+z) for x,z in q],.024,sign,FU)
for j in range(3):
    P=[(-2+4*k/24,-.75-.12*j,3.25-.05*j-.34*abs(math.sin(k/24*math.pi*(2+j%2)+j))) for k in range(25)]; tube(P,.004,dark,FU,False,3); [ball((p[0],p[1],p[2]-.035),.022,warm2) for p in P[1:-1:2]]
for x in(-1,0,1): cyl((x,-.35,2.965),.075,.012,cool)
for i in range(3): box((0,-.55-.38*i,-.10-.16*i),(3.9,.42,.2),turf,SH,0)
box((0,-4.2,-.55),(9,6,.1),M('pave','#5b5450',.9),SH,0)
for s in(-1,1): cyl((s*1.72,-.72,.17),.13,.34,white,FU,24,.17); [ball((s*1.72+R.uniform(-.13,.13),-.72+R.uniform(-.13,.13),.45+R.uniform(-.06,.2)),.06,M('lf%d%d'%(s,i),'#2c5a26',.8),FU,(1,.6,.6)) for i in range(14)]
if mode=='preview':
    for i,(c,t,l) in enumerate((((0,-4.6,1.6),(0,0,1.95),26),((0,.35,1.55),(-.1,6,1.35),21),((-1.15,1.6,1.5),(1.6,3.3,1.35),20),((-.2,5.3,1.75),(.2,0,1.35),20))): 
        camera(c,t,l); [setattr(o,'hide_render',True) for o in GL]; sc.render.resolution_x,sc.render.resolution_y=640,480; sc.cycles.samples=24; render(f'{out}/cafe{i}.png')
else:
    N=int(sm[0]); sc.cycles.samples=N; sc.cycles.use_denoising=False; sc.cycles.sample_clamp_indirect=4
    [o.hide_set(False) for o in GL]; [setattr(o,'hide_render',True) for o in GL+MI]
    def join(g,n): 
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in g]; bpy.context.view_layer.objects.active=g[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; bpy.ops.object.transform_apply(); return o
    J=[(join(SH,'shell'),2048),(join(FU,'furniture'),4096)]; mi,gl=join(MI,'mirrors'),join(GL,'glass')
    # panorama for the mirrors and glass
    cam=camera((0,3.0,1.6),(0,6,1.6)); cam.data.type='PANO'; cam.data.panorama_type='EQUIRECTANGULAR'; sc.render.resolution_x,sc.render.resolution_y=1024,512; sc.cycles.use_denoising=True; sc.render.film_transparent=False; render(f'{out}/cafe_env.png'); sc.cycles.use_denoising=False; sc.render.use_persistent_data=False
    b=sc.render.bake; b.use_pass_glossy=False; b.use_pass_transmission=False; b.margin=4
    for o,size in J:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; me=o.data
        while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
        me.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.2,island_margin=.0008); bpy.ops.object.mode_set(mode='OBJECT')
        im=bpy.data.images.new(o.name,size,size,float_buffer=True)
        for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
        sc.cycles.samples=128 if o.name=='shell' else N
        bpy.ops.object.bake(type='COMBINED'); a=np.array(im.pixels[:],'f4').reshape(size,size,4)[::-1,:,:3]; np.save(f'{out}/cafe_{o.name}.npy',a.astype('f2')); print('BAKED',o.name,len(me.polygons))
    for o in(J[0][0],J[1][0],mi,gl): 
        o.data.materials.clear(); o.data.materials.append(bpy.data.materials.new(o.name)); o.hide_render=False; o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{out}/cafe.glb',use_selection=True,export_format='GLB'); print('DONE')
