# Gera impostores de vegetação no Cycles: albedo+alpha, luz (dir,cima,frente) e luz (esq,baixo,trás)
import bpy, numpy as np, math, sys, os
out=sys.argv[1]; which=[int(a) for a in sys.argv[2].split(',')]; RES=int(sys.argv[3]) if len(sys.argv)>3 else 1024
SP=int(sys.argv[4]) if len(sys.argv)>4 else 32
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
class B:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.n=0
    def add(s,v,f,c):
        s.v.append(v); s.f.append(f+s.n); s.c.append(np.broadcast_to(c,(len(v),3)).copy()); s.n+=len(v)
def tube(b,pts,r,col,k=7):
    pts=np.array(pts,float); r=np.array(r,float); n=len(pts)
    t=nrm(np.gradient(pts,axis=0)); ref=np.where(np.abs(t[:,2:3])>.9,[[1,0,0]],[[0,0,1]])
    a=nrm(np.cross(t,ref)); c=np.cross(t,a); th=np.linspace(0,2*np.pi,k,endpoint=False)
    v=(pts[:,None]+r[:,None,None]*(np.cos(th)[None,:,None]*a[:,None]+np.sin(th)[None,:,None]*c[:,None])).reshape(-1,3)
    f=[]
    for i in range(n-1):
        for j in range(k): f.append([i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j])
    b.add(v,np.array(f),np.array(col))
def leaves(b,p,d,up,size,ratio,col,rng,var=.25,fold=.18,droop=.25):
    """folha de 6 vertices com dobra"""
    n=len(p); d=nrm(d); s=nrm(np.cross(d,up)); u=np.cross(s,d)
    L=size*(1+rng.uniform(-.35,.35,(n,1))); W=L*ratio
    o=p
    v=np.stack([o, o+d*L*.38+s*W*.5+u*W*fold, o+d*L*.45-u*L*droop*.2, o+d*L*.38-s*W*.5+u*W*fold,
                o+d*L*.75+s*W*.33+u*W*fold*.4-u*L*droop*.55, o+d*L*.75-s*W*.33+u*W*fold*.4-u*L*droop*.55, o+d*L-u*L*droop],1).reshape(-1,3)
    f=np.array([[0,1,2,2],[0,2,3,3],[1,4,2,2],[2,5,3,3],[2,4,6,5]])
    # tri/quads como tris
    T=np.array([[0,1,2],[0,2,3],[1,4,2],[2,5,3],[2,4,6],[2,6,5]])
    F=(T[None]+7*np.arange(n)[:,None,None]).reshape(-1,3)
    F=np.concatenate([F,F[:,2:3]],1)
    base=np.array(col)[None]*(1+rng.uniform(-var,var,(n,1)))
    hue=rng.uniform(-1,1,(n,1)); base=base*(1+hue*np.array([[.22,.03,-.1]]))
    C=np.repeat(base,7,0); 
    b.add(v,F,np.zeros(3)); b.c[-1]=np.clip(C,0,1)
def puff(b,c,rad,n,size,ratio,col,rng,squash=.62,**k):
    q=nrm(rng.normal(size=(n,3))); r=rng.uniform(.35,1,(n,1))**.5
    p=c+q*r*rad*np.array([1,1,squash])
    d=q*np.array([1,1,.5])+rng.normal(size=(n,3))*.45+np.array([0,0,-.05])
    up=nrm(np.array([0,0,1.])+q*.5+rng.normal(size=(n,3))*.35)
    leaves(b,p,d,up,size,ratio,col,rng,**k)
BARK=np.array([.20,.155,.115])
def branch(b,a,c,r0,r1,rng,col=BARK,seg=7,wig=.08,sag=.1):
    a=np.array(a,float);c=np.array(c,float);L=np.linalg.norm(c-a); t=np.linspace(0,1,seg)[:,None]
    m=a+(c-a)*t; m[:,2]+= (np.sin(t*np.pi)*L*sag)[:,0]*-1+ (t[:,0]**.6-t[:,0])*L*.25
    w=rng.normal(size=(seg,3))*L*wig*.5; w[0]=0; m=m+w*np.sin(t*np.pi)
    tube(b,m,r0+(r1-r0)*t[:,0]**.8,col); return m
def tree(rng,h,crown,cr,ch,trunk,npuff,leafn,leaf,ratio,col,lobes=6,vines=0,epi=0,flower=None,pal=None):
    b=B(); bk=BARK*rng.uniform(.8,1.5)*np.array([1,.98,.92]) if pal is None else np.array(pal)
    lean=rng.normal(size=2)*h*.035
    seg=12; t=np.linspace(0,1,seg); top=h*crown
    P=np.stack([lean[0]*t**1.5+np.sin(t*4+rng.uniform(0,6))*h*.008,lean[1]*t**1.5,t*top],1)
    rr=trunk*(1-.5*t)+trunk*1.3*np.exp(-t*16); tube(b,P,rr,bk,12)
    if h>14: # sapopemas
        for k in range(5):
            a=k*2*np.pi/5+rng.uniform(-.4,.4); e=np.array([np.cos(a),np.sin(a),0])*trunk*rng.uniform(3,5)
            branch(b,[0,0,h*.09],e,trunk*.5,trunk*.15,rng,bk,6,.02,.15)
    L=[]
    for i in range(lobes):
        a=i*2.4+rng.uniform(-.4,.4); rad=cr*rng.uniform(.35,.72)*(i>0); 
        L.append((np.array([P[-1,0]+np.cos(a)*rad,P[-1,1]+np.sin(a)*rad,top+ch*rng.uniform(-.25,.5)+(ch*.45 if i==0 else 0)]),cr*rng.uniform(.36,.55)))
    for c,r in L:
        k0=rng.integers(int(seg*.6),seg-1); m=branch(b,P[k0],c,trunk*.45,trunk*.13,rng,bk)
        for j in range(npuff):
            q=nrm(rng.normal(size=3)); q[2]=abs(q[2])*.9-.25; pc=c+q*r*rng.uniform(.55,1.)*np.array([1,1,.72])
            branch(b,m[rng.integers(3,7)],pc,trunk*.11,trunk*.025,rng,bk,5)
            puff(b,pc,r*rng.uniform(.34,.55),leafn,leaf,ratio,np.array(col)*rng.uniform(.78,1.25),rng)
            if flower is not None and rng.uniform()<.75: puff(b,pc+[0,0,r*.12],r*.42,leafn//3,leaf*.7,.8,flower,rng)
    for i in range(vines):
        c,r=L[rng.integers(len(L))]; p=c+rng.normal(size=3)*r*.6; e=np.array([p[0]+rng.normal()*.5,p[1]+rng.normal()*.5,rng.uniform(.05,.5)*top])
        tube(b,np.linspace(p,e,8)+rng.normal(size=(8,3))*.08,[.03]*8,bk*.8,4)
        z=np.linspace(0,1,40)[:,None]; pv=p+(e-p)*z+rng.normal(size=(40,3))*.12
        leaves(b,pv,rng.normal(size=(40,3))+[0,0,-.8],np.tile([0.,0,1],(40,1))+rng.normal(size=(40,3))*.3,leaf*1.1,.7,np.array(col)*.9,rng)
    for i in range(epi):
        q=P[rng.integers(4,seg)]; n=60; a=rng.uniform(0,6.28,n); d=np.stack([np.cos(a),np.sin(a),rng.uniform(.2,1.2,n)],1)
        leaves(b,np.tile(q,(n,1))+d*trunk*.6,d,np.tile([0.,0,1],(n,1)),.7,.14,[.12,.2,.05],rng,droop=.5)
    return b
def ground(rng,kind):
    b=B()
    if kind=='shrub':
        for i in range(26):
            a=rng.uniform(0,6.28); c=np.array([np.cos(a),np.sin(a),0])*rng.uniform(0,1.5); c[2]=rng.uniform(.5,2.3)*(1-.25*np.hypot(c[0],c[1]))
            branch(b,[c[0]*.15,c[1]*.15,0],c,.03,.01,rng); puff(b,c,rng.uniform(.4,.65),230,.2,.5,np.array([.07,.155,.035])*rng.uniform(.75,1.3),rng,.8)
    if kind=='bigleaf':
        n=70;a=rng.uniform(0,6.28,n); el=rng.uniform(.25,1.25,n); L=rng.uniform(.8,2.4,n)
        for i in range(n):
            d=np.array([np.cos(a[i])*np.cos(el[i]),np.sin(a[i])*np.cos(el[i]),np.sin(el[i])]); base=np.array([np.cos(a[i]),np.sin(a[i]),0])*rng.uniform(0,.5); e=base+d*L[i]
            branch(b,base,e,.018,.01,rng,[.1,.17,.05],6,.03,-.05)
            dd=d*np.array([1,1,-.1])+[0,0,.05]; leaves(b,e[None],dd[None],np.array([[0,0,1.]])+d[None]*.4,rng.uniform(.55,.95),.62,np.array([.06,.17,.04])*rng.uniform(.7,1.4),rng,droop=.35)
    if kind=='fern':
        for i in range(24):
            a=rng.uniform(0,6.28); L=rng.uniform(.6,1.15); t=np.linspace(0,1,26)[:,None]; el=rng.uniform(.5,1.1)
            out_=np.array([np.cos(a),np.sin(a),0]); p=out_*t*L*np.cos(el)+np.array([0,0,1])*(t*np.sin(el)-t**2*.75)*L
            tube(b,p,.008*(1-t[:,0]*.8),[.1,.14,.04],4); s=np.array([-out_[1],out_[0],0]); 
            for sg in (-1,1): leaves(b,p[2:],s*sg+out_*.35+rng.normal(size=(24,3))*.06,np.tile([0,0,1.],(24,1)),.26*L*np.sin(np.linspace(.35,3,24))[:,None],.24,np.array([.075,.18,.035])*rng.uniform(.8,1.3),rng,.1)
    if kind=='grass':
        n=520; p=np.concatenate([rng.normal(size=(n,2))*.42,np.zeros((n,1))],1); d=np.concatenate([rng.normal(size=(n,2))*.32+p[:,:2]*.5,np.ones((n,1))],1)
        leaves(b,p,d,rng.normal(size=(n,3)),1.05,.03,[.17,.2,.07],rng,.35,.1,.35)
    if kind=='manioc':
        for s in range(3):
            c=np.array([rng.normal()*.25,rng.normal()*.25,rng.uniform(1.5,2.1)]); m=branch(b,[rng.normal()*.08,rng.normal()*.08,0],c,.022,.012,rng,[.28,.2,.13],8,.06,0)
            for j in range(26):
                q=m[rng.integers(3,8)]+rng.normal(size=3)*.03; a=rng.uniform(0,6.28); d=np.array([np.cos(a),np.sin(a),rng.uniform(.0,.8)]); L=rng.uniform(.25,.5); e=q+d*L
                tube(b,[q,q+d*L*.5+[0,0,.03],e],[.006]*3,[.3,.1,.07],4)
                k=7; an=np.linspace(-1.9,1.9,k); o=nrm(d*np.array([1,1,.1])); sd=np.array([-o[1],o[0],0])
                dd=o[None]*np.cos(an)[:,None]+sd[None]*np.sin(an)[:,None]+[0,0,-.18]
                leaves(b,np.tile(e,(k,1)),dd,np.tile([0,0,1.],(k,1))+rng.normal(size=(k,3))*.1,.27,.24,np.array([.09,.21,.05])*rng.uniform(.8,1.3),rng,.06,.1,.2)
    if kind=='creeper':
        for i in range(60):
            c=np.array([rng.normal()*1.1,rng.normal()*.8,0]); n=70
            c[2]=.25*np.exp(-(c[0]**2+c[1]**2)*.5); puff(b,c,.35,n,.13,.8,np.array([.1,.19,.06])*rng.uniform(.8,1.3),rng,.45)
        n=60; p=np.concatenate([rng.normal(size=(n,2))*[1.,.8],rng.uniform(.2,.4,(n,1))],1); leaves(b,p,rng.normal(size=(n,3))+[0,0,.6],rng.normal(size=(n,3)),.07,1.,[.45,.2,.4],rng)
    if kind=='branch': # galho de primeiro plano, pendendo da esquerda
        m=branch(b,[-2.2,0,2.6],[1.7,0,1.5],.05,.012,rng,BARK*.8,14,.05,-.05)
        for i in range(34):
            q=m[rng.integers(2,14)]; e=q+rng.normal(size=3)*[.45,.35,.42]-[0,0,.12]; branch(b,q,e,.014,.005,rng,BARK*.8,5)
            n=34; pp=q+(e-q)*rng.uniform(.2,1.1,(n,1)); leaves(b,pp,rng.normal(size=(n,3))+nrm(e-q)*.9+[0,0,-.4],np.tile([0.,0,1],(n,1))+rng.normal(size=(n,3))*.5,.3,.42,np.array([.075,.18,.035])*rng.uniform(.8,1.25),rng,droop=.3)
    if kind=='fruit': # arbusto com frutas vermelhas pequenas
        for i in range(16):
            c=np.array([rng.normal()*.6,rng.normal()*.5,rng.uniform(.6,2.)]); branch(b,[c[0]*.1,c[1]*.1,0],c,.02,.006,rng); puff(b,c,.42,120,.17,.5,np.array([.08,.19,.04])*rng.uniform(.8,1.25),rng,.8)
            for k in range(9):
                q=c+rng.normal(size=3)*[.33,.33,.25]; q[1]-=.15; r=.032; tube(b,[q+[0,0,r*z] for z in (-1,-.8,-.3,.3,.8,1)],[r*x for x in (.05,.6,.95,.95,.6,.05)],np.array([.62,.045,.02])*rng.uniform(.7,1.2),8)
    return b
G=np.array
SPEC={0:lambda r:tree(r,27,.74,7.5,5,.42,9,300,.62,.45,[.065,.15,.03],7,14,2),
 1:lambda r:tree(r,21,.62,8.5,4.5,.38,9,320,.58,.5,[.085,.165,.035],8,8,1),
 2:lambda r:tree(r,16,.55,6,5,.28,10,300,.5,.45,[.05,.13,.03],7,6),
 3:lambda r:tree(r,22,.8,4.2,4,.24,9,240,.5,.4,[.1,.18,.045],5,5,1,None,[.33,.3,.26]),
 4:lambda r:tree(r,18,.6,6.5,4.5,.4,9,300,.55,.55,[.06,.14,.035],7,34,3),
 5:lambda r:tree(r,9,.48,3.8,3,.14,9,260,.36,.42,[.08,.17,.04],6,3),
 6:lambda r:ground(r,'bigleaf'),7:lambda r:ground(r,'fern'),8:lambda r:ground(r,'grass'),9:lambda r:ground(r,'manioc'),
 10:lambda r:ground(r,'shrub'),11:lambda r:ground(r,'branch'),12:lambda r:ground(r,'creeper'),
 13:lambda r:tree(r,19,.66,6.2,4,.3,9,240,.5,.45,[.075,.15,.035],7,4,0,[.62,.43,.05]),14:lambda r:ground(r,'fruit'),
 15:lambda r:tree(r,24,.7,6.8,5.5,.36,9,300,.6,.42,[.07,.14,.045],8,10,1)}
SIZE={0:36,1:28,2:22,3:28,4:25,5:13,6:5,7:2.6,8:2.4,9:3,10:4.6,11:5,12:5.4,13:26,14:3.4,15:33}
import json
META={}
sc=bpy.context.scene
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.use_denoising=False
    c.max_bounces=5; c.transparent_max_bounces=4; s.render.film_transparent=True; s.render.resolution_x=s.render.resolution_y=RES; s.view_settings.view_transform='Raw'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'
    s.display_settings.display_device='sRGB'; s.render.threads_mode='AUTO'; return s
def mats(ob,mode):
    m=bpy.data.materials.new(mode); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial')
    if mode=='alb':
        a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; g=nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value=1/2.2; e=nt.nodes.new('ShaderNodeEmission')
        nt.links.new(a.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],o.inputs[0])
    else:
        d=nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.5,.5,.5,1); t=nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(.5,.5,.5,1)
        x=nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=.38; nt.links.new(d.outputs[0],x.inputs[1]); nt.links.new(t.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs[0])
    ob.data.materials.clear(); ob.data.materials.append(m)
for idx in which:
    META={}
    b=SPEC[idx](np.random.default_rng(100+idx)); V=np.concatenate(b.v); F=np.concatenate(b.f); C=np.concatenate(b.c)
    s=setup(); me=bpy.data.meshes.new('t'); 
    tri=F[:,2]==F[:,3]; cnt=np.where(tri,3,4); loops=F.reshape(-1)[np.stack([np.ones(len(F),bool)]*3+[~tri],1).reshape(-1)]
    me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(len(loops)); me.loops.foreach_set('vertex_index',loops.astype('i'))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.concatenate([[0],np.cumsum(cnt)[:-1]]).astype('i')); me.update(calc_edges=True); me.validate()
    a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype('f').ravel())
    ob=bpy.data.objects.new('t',me); s.collection.objects.link(ob)
    sz=SIZE[idx]; cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=sz; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); s.camera=co; cam.clip_end=500
    import mathutils
    for view,el in ((0,4),(1,42)):
        e=math.radians(el); f=mathutils.Vector((0,-math.cos(e),math.sin(e))); up=mathutils.Vector((0,math.sin(e),math.cos(e))); right=mathutils.Vector((1,0,0))
        U=V@np.array(up); x0,x1=V[:,0].min(),V[:,0].max(); y0,y1=U.min(),U.max(); sz=max(x1-x0,y1-y0)*1.02; cam.ortho_scale=sz
        cx,cy=(x0+x1)/2,(y0+y1)/2; ctr=right*cx+up*cy; co.location=ctr+f*200; co.rotation_euler=(math.radians(90-el),0,0)
        META[f'{idx}_{view}']=[sz,cx,cy]; json.dump(META,open(f'{out}/meta_{idx}.json','w'))
        def lamp(d,col):
            l=bpy.data.lights.new('l','SUN'); l.angle=math.radians(24); l.color=col; l.energy=3.6; q=bpy.data.objects.new('l',l); s.collection.objects.link(q); q.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return q
        mats(ob,'alb'); s.cycles.samples=16; s.render.filepath=f'{out}/{idx}_{view}_a.png'; bpy.ops.render.render(write_still=True)
        mats(ob,'lit'); s.cycles.samples=SP
        for nm,ds in (('p',(right,up,f)),('n',(-right,-up,-f))):
            ls=[lamp(d,c) for d,c in zip(ds,((1,0,0),(0,1,0),(0,0,1)))]
            s.render.filepath=f'{out}/{idx}_{view}_{nm}.png'; bpy.ops.render.render(write_still=True)
            for l in ls: bpy.data.objects.remove(l)
    print('DONE',idx,len(F),flush=True)
