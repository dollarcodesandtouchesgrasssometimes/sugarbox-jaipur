"""High-detail volumes -> light GLB with baked colour, normal and roughness. argv: npzdir outdir name tris size [cookie.npz]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from painted import *
d,out,name,tris,size,*ck=sys.argv[sys.argv.index('--')+1:]; tris,size=int(tris),int(size); s=reset(4,(64,64)); s.cycles.use_denoising=False
if ck: 
    D=np.load(ck[0]); H=[obj(p,D[p+'_v'],D[p+'_f'],D[p+'_a'] if p=='dough' else None,m) for p,m in(('dough',dough_mat()),('choc',choc_mat()))]
else: H=load(name,d)
if ck or name.startswith('cookie'):
    for o in H: o.data.flip_normals() # the cookie volume was meshed inside out
for o in H: o.select_set(True)
c=np.concatenate([np.array([v.co for v in o.data.vertices]) for o in H]); c=(c.min(0)+c.max(0))/2
# low poly: the cookie brings its own closed skin; everything else duplicates and joins its parts
bpy.ops.object.select_all(action='DESELECT')
if ck: low=obj(name,D['whole_v'],D['whole_f']); low.data.flip_normals(); low.select_set(True); bpy.context.view_layer.objects.active=low
else:
    L=[]
    for o in H: q=o.copy(); q.data=o.data.copy(); q.data.materials.clear(); bpy.context.collection.objects.link(q); q.select_set(True); L.append(q)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    low=bpy.context.object; low.name=name
    if len(L)>1: r=low.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.012; bpy.ops.object.modifier_apply(modifier='r')
m=low.modifiers.new('d','DECIMATE'); m.ratio=min(1,tris/len(low.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
while low.data.color_attributes: low.data.color_attributes.remove(low.data.color_attributes[0])
low.data.polygons.foreach_set('use_smooth',np.ones(len(low.data.polygons),bool))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
mat=Mat('Baked'); low.data.materials.clear(); low.data.materials.append(mat.m); img=mat.n('ShaderNodeTexImage'); mat.t.nodes.active=img
low.visible_shadow=low.visible_diffuse=low.visible_glossy=low.visible_transmission=False # the light mesh must not shade the detailed one
b=s.render.bake; b.use_selected_to_active=True; b.cage_extrusion=.03; b.max_ray_distance=.07; b.margin=6
def bake(kind,tag,cs,setup=None,sm=1):
    im=bpy.data.images.new(name+tag,size,size,alpha=False,float_buffer=False); im.colorspace_settings.name=cs; img.image=im; s.cycles.samples=sm
    for o in H:
        for ma in o.data.materials:
            t=ma.node_tree; p=t.nodes['Principled BSDF']; e=p.inputs['Emission Color']; 
            for l in list(e.links): t.links.remove(l)
            p.inputs['Emission Strength'].default_value=0
            if setup:
                src=p.inputs[setup]; p.inputs['Emission Strength'].default_value=1
                if src.links: t.links.new(src.links[0].from_socket,e)
                else: v=src.default_value; e.default_value=(v,v,v,1) if isinstance(v,float) else v
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in H]; low.select_set(True); bpy.context.view_layer.objects.active=low; bpy.ops.object.bake(type=kind); return im
col=bake('EMIT','_c','sRGB','Base Color'); ro=bake('EMIT','_r','Non-Color','Roughness'); nr=bake('NORMAL','_n','Non-Color',None,4); ao=bake('AO','_a','Non-Color',None,12)
if os.environ.get('LIT'): # also store the studio light (without reflections), so the browser model matches the offline render
    s.render.use_persistent_data=False; studio(); e=bpy.data.objects.new('turn',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.parent=e
    e.rotation_euler.z=.5
    for o in H:
        for ma in o.data.materials: ma.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
    lit=bpy.data.images.new('lit',size,size,alpha=False,float_buffer=True); img.image=lit; s.cycles.samples=int(os.environ['LIT']); b.use_pass_glossy=False
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in H]; low.select_set(True); bpy.context.view_layer.objects.active=low; bpy.ops.object.bake(type='COMBINED'); lit.save_render(f'{out}/{name}_lit.png',scene=s); print('LIT')
A=lambda im:np.array(im.pixels[:],'f4').reshape(size,size,4)
c_,a_=A(col),A(ao); c_[:,:,:3]*=(.45+.55*np.clip(a_[:,:,:1],0,1)); col.pixels.foreach_set(c_.ravel()); r_=A(ro); r_[:,:,0]=1; r_[:,:,2]=0; ro.pixels.foreach_set(r_.ravel())
for im in(col,ro,nr): im.pack()
img.image=col; mat.l(img.outputs[0],mat.b.inputs['Base Color'])
q=mat.n('ShaderNodeTexImage'); q.image=ro; sp=mat.n('ShaderNodeSeparateColor'); mat.l(q.outputs[0],sp.inputs[0]); mat.l(sp.outputs[1],mat.b.inputs['Roughness']); mat.l(sp.outputs[2],mat.b.inputs['Metallic'])
q=mat.n('ShaderNodeTexImage'); q.image=nr; nm=mat.n('ShaderNodeNormalMap'); mat.l(q.outputs[0],nm.inputs[1]); mat.l(nm.outputs[0],mat.b.inputs['Normal'])
for o in H: bpy.data.objects.remove(o)
low.location=-Vector(c); low.select_set(True); bpy.ops.object.transform_apply(location=True)
bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb',use_selection=True,export_format='GLB',export_tangents=False); print('DONE',name,len(low.data.polygons))
