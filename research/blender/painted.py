from common import *
def painted_mat(name='Painted',bump=.25,scale=40,sss=0,coat=0):
    m=Mat(name,Coat_Weight=coat,Coat_Roughness=.15,Subsurface_Weight=sss,Subsurface_Scale=.06); a=m.n('ShaderNodeVertexColor',layer_name='C'); m.l(a.outputs[0],m.b.inputs['Base Color']); m.l(a.outputs[1],m.b.inputs['Roughness']); m.bump(m.noise(scale,4,.65),bump,.012); return m.m
K=dict(choc0=(.10,9,0,.2),choc1=(.10,9,0,.2),hazelnut=(.3,26,0,0),biscuit=(.55,60,0,0),biscuit_half=(.55,60,0,0),wafer=(.4,60,0,.1),strawberry=(.06,20,.15,.5),strawberry_half=(.08,20,.15,.4),shaving=(.35,14,0,.15))
def load(name,d):
    D=np.load(f'{d}/{name}.npz')
    if 'a' in D: # cookie pieces keep the baked-dough shader
        o=[obj(name,D['v'],D['f'],D['a'],dough_mat())]
        if len(D['cf']): o.append(obj(name+'c',D['cv'],D['cf'],None,choc_mat()))
        return o
    b,s,ss,co=K[name]; o=obj(name,D['v'],D['f'],None,painted_mat(name,b,s,ss,co)); a=o.data.color_attributes.new('C','FLOAT_COLOR','POINT'); a.data.foreach_set('color',D['c'].ravel()); return [o]
NAMES=['cookie2_fragA','cookie2_fragB','choc0','choc1','hazelnut','biscuit','biscuit_half','wafer','strawberry','strawberry_half','shaving']
