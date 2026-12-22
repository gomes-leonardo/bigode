import sys; sys.argv=[sys.argv[0],sys.argv[1],'99']; OUT=sys.argv[1]
src=open(__file__.replace('ground.py','trees.py')).read().split('for idx in which:')[0]; exec(src)
import mathutils
def go(b,name,w,alpha=False,top=True):
    V=np.concatenate(b.v);F=np.concatenate(b.f)[:,:3];C=np.concatenate(b.c); s=setup(); me=bpy.data.meshes.new('t'); me.from_pydata(V.tolist(),[],F.tolist())
    a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype('f').ravel()); ob=bpy.data.objects.new('t',me); s.collection.objects.link(ob)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=w;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co;co.location=(w/2,w/2,20); s.render.film_transparent=alpha
    # albedo * AO + normal
    m=bpy.data.materials.new('a');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');e=nt.nodes.new('ShaderNodeEmission');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='c';ao=nt.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.12*w/3;ao.samples=8
    g=nt.nodes.new('ShaderNodeGamma');g.inputs[1].default_value=1/2.2;nt.links.new(vc.outputs[0],ao.inputs[0]);nt.links.new(ao.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],o.inputs[0])
    me.materials.append(m); s.cycles.samples=48; s.render.filepath=f'{OUT}/{name}_a.png'; bpy.ops.render.render(write_still=True)
    ge=nt.nodes.new('ShaderNodeNewGeometry');ma=nt.nodes.new('ShaderNodeVectorMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=(.5,.5,.5);ma.inputs[2].default_value=(.5,.5,.5);nt.links.new(ge.outputs['Normal'],ma.inputs[0]);nt.links.new(ma.outputs[0],e.inputs[0]); s.cycles.samples=24; s.render.filepath=f'{OUT}/{name}_n.png'; bpy.ops.render.render(write_still=True)
def tile(b,w,xy=True):
    n=len(b.v)
    r=(-1,0,1)
    for i in r:
        for j in r:
            if (i or j):
                for k in range(n): b.add(b.v[k]+np.array([i*w,j*w,0]),b.f[k]-b.f[k].min(),b.c[k])
def quad(b,w,z,c): b.add(np.array([[-w,-w,z],[2*w,-w,z],[2*w,2*w,z],[-w,2*w,z]],float),np.array([[0,1,2,2],[0,2,3,3]]),np.array(c))
rng=np.random.default_rng(5)
# folhiço
b=B(); w=3.; n=1500; p=np.concatenate([rng.uniform(0,w,(n,2)),rng.uniform(.0,.07,(n,1))],1); d=np.concatenate([rng.normal(size=(n,2)),rng.normal(size=(n,1))*.12],1); up=np.tile([0,0,1.],(n,1))+rng.normal(size=(n,3))*.25
for c,f in(([.16,.085,.04],.45),([.10,.055,.03],.75),([.24,.15,.07],.9),([.08,.11,.035],1.)):
    pass
idx=rng.integers(0,4,n)
for i,c in enumerate(([.16,.09,.045],[.095,.055,.032],[.23,.15,.075],[.075,.10,.035])):
    m=idx==i
    if m.sum(): leaves(b,p[m],d[m],up[m],.17,.42,c,rng,.35,.12,.1)
for i in range(26): 
    q=np.append(rng.uniform(0,w,2),.05); a=rng.uniform(0,6.28); L=rng.uniform(.2,.7); tube(b,[q,q+[np.cos(a)*L*.5,np.sin(a)*L*.5,.02],q+[np.cos(a+.2)*L,np.sin(a+.2)*L,0]],[.008,.007,.004],[.13,.09,.06],5)
tile(b,w); quad(b,w,0,[.045,.03,.02]); go(b,'litter',w)
# palha (fios pendendo em -y), camadas
def straw(n,w,L,z1):
    b=B(); y=rng.uniform(0,w,n); p=np.stack([rng.uniform(0,w,n),y,rng.uniform(0,z1,n)+ (1-(y*2.5%1))*.05],1); d=np.stack([rng.normal(size=n)*.09,-np.ones(n),rng.normal(size=n)*.05+.05],1)
    t=rng.uniform(0,1,n)
    for lo,c in((0,[.36,.26,.14]),(.35,[.27,.185,.095]),(.6,[.44,.34,.2]),(.85,[.18,.12,.065])):
        m=(t>=lo)&(t<{0:.35,.35:.6,.6:.85,.85:2}[lo]); leaves(b,p[m],d[m],np.tile([0,0,1.],(m.sum(),1))+rng.normal(size=(m.sum(),3))*.4,L,.035,c,rng,.3,.2,.02)
    return b
w=2.; b=straw(2600,w,.75,.05); tile(b,w); quad(b,w,-.03,[.07,.045,.025]); go(b,'thatch',w)
# franja
b=straw(700,w,.55,.06)
for k in range(len(b.v)): b.v[k]=b.v[k]*np.array([1,.25,1])+np.array([0,1.45,0]) if False else b.v[k]
sel=B()
n=1100; p=np.stack([rng.uniform(0,w,n),1.98+rng.normal(size=n)*.03,rng.uniform(0,.08,n)],1); d=np.stack([rng.normal(size=n)*.12,-np.ones(n),rng.normal(size=n)*.05],1); L=rng.uniform(.7,1.9,(n,1)); leaves(sel,p,d,np.tile([0,0,1.],(n,1))+rng.normal(size=(n,3))*.4,L,.02,[.33,.24,.13],rng,.4,.2,.02)
nn=len(sel.v)
for i in(-1,1):
    for k in range(nn): sel.add(sel.v[k]+np.array([i*w,0,0]),sel.f[k]-sel.f[k].min(),sel.c[k])
go(sel,'fringe',w,True)
