import bpy,numpy as np,math
from mathutils import Vector
def reset(samples=128,res=(1000,1000)):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'
    # CPU: this machine's NVIDIA driver (537.70) is older than Blender 5.3's GPU kernels accept
    c=s.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.caustics_reflective=c.caustics_refractive=False; c.max_bounces=5
    s.render.resolution_x,s.render.resolution_y=res; s.render.film_transparent=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    return s
def obj(name,v,f,attrs=None,mat=None,smooth=True):
    m=bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set('co',np.asarray(v,'f4').ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel()); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,f.shape[1])); 
    m.update(calc_edges=True)
    if smooth: m.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    if attrs is not None:
        a=m.color_attributes.new('A','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(attrs,'f4').ravel())
    o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
class Mat:
    def __init__(s,name,**k):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']
        for a,v in k.items(): s.set(a,v)
    def set(s,a,v): s.b.inputs[a.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 and 'Radius' not in a else v
    def n(s,ty,**k):
        x=s.t.nodes.new(ty)
        for a,v in k.items():
            if a in x.inputs: x.inputs[a].default_value=v
            else: setattr(x,a,v)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def noise(s,scale,detail=5,rough=.6): 
        c=s.n('ShaderNodeTexCoord'); x=s.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough; s.l(c.outputs['Object'],x.inputs['Vector']); return x.outputs[0]
    def ramp(s,fac,stops):
        x=s.n('ShaderNodeValToRGB'); e=x.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=(*c,1)
        s.l(fac,x.inputs[0]); return x.outputs[0]
    def mix(s,fac,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        for i,v in((0,fac),(6,a),(7,b)):
            if hasattr(v,'node'): s.l(v,x.inputs[i])
            else: x.inputs[i].default_value=v if not isinstance(v,tuple) else (*v,1)
        return x.outputs[2]
    def bump(s,h,strength=.3,dist=.01):
        x=s.n('ShaderNodeBump'); x.inputs['Strength'].default_value=strength; x.inputs['Distance'].default_value=dist; s.l(h,x.inputs['Height']); s.l(x.outputs[0],s.b.inputs['Normal'])
def hexc(h): 
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)
def area(loc,target,size,power,color=(1,1,1),size_y=None):
    l=bpy.data.lights.new('L','AREA'); l.energy=power; l.size=size; l.color=color
    if size_y: l.shape='RECTANGLE'; l.size_y=size_y
    o=bpy.data.objects.new('L',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,target,lens=85):
    c=bpy.data.cameras.new('C'); c.lens=lens; o=bpy.data.objects.new('C',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def world(c,s): 
    w=bpy.data.worlds.new('W'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=s
def studio():
    world((.55,.42,.36),.25); area((-2.6,-1.2,3.4),(0,0,.2),1.8,190,(1,.93,.84)); area((2.8,1.8,2.2),(0,0,.2),1.2,170,(1,.72,.55)); area((.6,-3.6,1.2),(0,0,.2),2.4,38,(1,.9,.82)); area((-1.4,3,1.4),(0,0,.3),1.,90,(1,.55,.45))
def choc_mat(name='Choc',c='#2a120b',rough=.28): 
    m=Mat(name,Roughness=rough,IOR=1.46,Coat_Weight=.25,Coat_Roughness=.12); m.set('Base_Color',hexc(c)); m.bump(m.noise(9,3),.12,.02); return m.m
def dough_mat():
    m=Mat('Dough',Roughness=.78,Subsurface_Weight=.12,Subsurface_Scale=.05); m.b.inputs['Subsurface Radius'].default_value=(1,.45,.2)
    a=m.n('ShaderNodeVertexColor',layer_name='A'); sp=m.n('ShaderNodeSeparateColor'); m.l(a.outputs[0],sp.inputs[0])
    g=m.n('ShaderNodeNewGeometry'); pz=m.n('ShaderNodeSeparateXYZ'); m.l(g.outputs['Position'],pz.inputs[0])
    base=m.ramp(m.noise(5,8,.68),[(.3,hexc('#6f3613')),(.5,hexc('#a05c22')),(.72,hexc('#c4823c'))])
    fine=m.ramp(m.noise(60,4,.7),[(.3,(.55,.5,.45)),(.6,(1,1,1))]); base=m.mix(.55,base,fine,'MULTIPLY')
    edge=m.ramp(pz.outputs[2],[(.0,hexc('#6e3512')),(.22,(1,1,1))]); base=m.mix(.6,base,edge,'MULTIPLY')
    pt=m.ramp(g.outputs['Pointiness'],[(.44,hexc('#d9a261')),(.5,(1,1,1)),(.56,hexc('#8a4c22'))]); base=m.mix(.75,base,pt,'MULTIPLY')
    spots=m.ramp(m.noise(2.6,6,.75),[(.42,(1,1,1)),(.66,hexc('#9a6238'))]); base=m.mix(.7,base,spots,'MULTIPLY')
    base=m.mix(sp.outputs[1],base,hexc('#b87a3c')); 
    ins=m.ramp(m.noise(34,6,.7),[(.32,hexc('#a5652c')),(.68,hexc('#e2b273'))]); m.l(m.mix(sp.outputs[0],base,ins),m.b.inputs['Base Color'])
    m.bump(m.noise(70,6,.75),.75,.016); return m.m
def render(path): bpy.context.scene.render.filepath=str(path); bpy.ops.render.render(write_still=True)
