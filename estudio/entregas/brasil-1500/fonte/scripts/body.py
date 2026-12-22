import numpy as np, sys, json
from skimage.measure import marching_cubes
import bpy
OUT=sys.argv[1]
def rc(P,a,b,ra,rb,sq=None):
    a=np.array(a,'f');b=np.array(b,'f');Q=P
    ba=b-a;pa=Q-a;h=np.clip((pa@ba)/(ba@ba),0,1);d=pa-h[...,None]*ba
    return np.sqrt((d*d).sum(-1))-(ra+(rb-ra)*h)
def el(P,c,r):
    c=np.array(c,'f');r=np.array(r,'f');q=(P-c); k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def su(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): # subtrai b de a
    h=np.clip(.5-.5*(a+b)/k,0,1); return a+(-b-a)*h+k*h*(1-h)
def grid(lo,hi,h):
    ax=[np.arange(l,u,h,dtype='f') for l,u in zip(lo,hi)]; return np.stack(np.meshgrid(*ax,indexing='ij'),-1),np.array(lo)
AD=np.array([np.sin(.72),-np.cos(.72),0.]) # braço em A
def joints(f):
    sw=.168 if f else .188; hw=.098 if f else .092
    J=dict(pelvis=(0,.95,0),spine=(0,1.07,-.005),chest=(0,1.22,-.01),neck=(0,1.435,-.022),head=(0,1.52,-.008))
    for s,n in((1,'L'),(-1,'R')):
        m=np.array([s,1,1]); sh=np.array([sw,1.385,-.018]); e=sh+AD*.285+[0,0,-.006]; w=e+AD*.25+[0,0,.014]
        J['clav'+n]=np.array([.03,1.40,-.01])*m; J['arm'+n]=sh*m; J['fore'+n]=e*m; J['hand'+n]=w*m
        J['thigh'+n]=np.array([hw,.885,0])*m; J['shin'+n]=np.array([hw+.012,.485,.006])*m; J['foot'+n]=np.array([hw+.018,.085,-.022])*m
    return {k:np.array(v,float) for k,v in J.items()}
def body(P,f,hands=True):
    J=joints(f); X=P.copy(); X[...,0]=np.abs(X[...,0]); j=lambda n:J[n+'L']
    # tronco
    if f: d=el(X,(0,1.25,-.01),(.133,.17,.092)); d=su(d,el(X,(0,1.075,.002),(.112,.13,.082)),.05); d=su(d,el(X,(0,.945,-.005),(.16,.115,.105)),.06); d=su(d,el(X,(.07,1.245,.068),(.055,.058,.045)),.035)
    else: d=el(X,(0,1.26,-.012),(.152,.175,.102)); d=su(d,el(X,(0,1.08,.0),(.128,.14,.088)),.05); d=su(d,el(X,(0,.95,-.002),(.142,.105,.1)),.05); d=su(d,el(X,(.072,1.295,.066),(.078,.052,.034)),.03)
    d=su(d,el(X,(.105,1.23,-.045),(.058,.12,.055)),.04) # dorsal
    d=su(d,el(X,(.065,.905,-.062),(.078,.085,.066)),.03) # gluteo
    d=su(d,rc(X,(0,1.40,-.02),(.15,1.395,-.022),.05,.042),.05) # trapezio
    d=su(d,rc(X,(0,1.39,-.02),(0,1.50,-.012),.052 if f else .06,.047 if f else .054),.035)
    # sulco da coluna
    d=ss(d,rc(X,(0,1.0,-.118),(0,1.36,-.128),.012,.012),.03)
    # perna
    h,k,a=j('thigh'),j('shin'),j('foot')
    d=su(d,rc(X,h+[-.004,-.02,.004],k,.083 if f else .08,.052),.045)
    d=su(d,el(X,h+(k-h)*.45+[.004,0,.022],(.06,.15,.05)),.03)
    d=su(d,el(X,k+[0,0,.022],(.04,.045,.034)),.02)
    d=su(d,rc(X,k,a,.049,.034),.02); d=su(d,el(X,k+(a-k)*.33+[0,0,-.026],(.046,.105,.042)),.025)
    d=su(d,rc(X,a+[0,-.04,-.022],a+[.008,-.05,.07],.034,.032),.025); d=su(d,rc(X,a+[.004,-.052,.07],a+[.018,-.062,.158],.034,.019),.02)
    d=su(d,rc(X,a+[-.02,-.055,.08],a+[-.014,-.066,.168],.022,.015),.012)
    # braço
    s,e,w=j('arm'),j('fore'),j('hand')
    m=.9 if f else 1.08
    d=su(d,el(X,s+[.012,-.01,0],np.array((.048,.066,.05))*m),.05); d=su(d,rc(X,s,e,.043*m,.0365*m),.03)
    d=su(d,el(X,s+(e-s)*.52+[0,0,.014],(.034*m,.075,.035*m)),.03)
    d=su(d,rc(X,e,w,.0375*m,.025*m),.03); d=su(d,el(X,e+(w-e)*.28+[.006,0,.004],(.036*m,.075,.036*m)),.03)
    # mao
    pw=AD; sd=np.array([0,0,1.]); nn=np.cross(pw,sd); palm=w+pw*.055
    pd=su(rc(X,w+pw*.02+sd*.012,w+pw*.085+sd*.026,.019,.015),rc(X,w+pw*.02-sd*.012,w+pw*.08-sd*.028,.019,.014),.02); d=su(d,pd,.015)
    fg=1e9
    for i,(o,l) in enumerate(((.03,.07),(.01,.08),(-.012,.074),(-.032,.058))):
        a0=w+pw*(.088-(i==3)*.008)+sd*o; a1=a0+(pw*.9-nn*.25*0+np.array([-.22,-.08,0]))*l*.5; a2=a1+(pw*.75+np.array([-.45,-.15,0]))*l*.55
        fg=np.minimum(fg,np.minimum(rc(X,a0,a1,.0098,.0088),rc(X,a1,a2,.0088,.0072)))
    a0=w+pw*.03+sd*.028; a1=a0+pw*.035+sd*.03; a2=a1+pw*.032+sd*.008+np.array([-.008,0,0]); fg=np.minimum(fg,np.minimum(rc(X,a0,a1,.014,.011),rc(X,a1,a2,.011,.0085)))
    d=su(d,fg,.007)
    # cabeça
    d=su(d,head(X,f),.022); return d
def head(X,f):
    c=1.0; H=el(X,(0,1.618,-.012),(.074,.088,.094)); H=su(H,el(X,(0,1.565,.022),(.058,.07,.062)),.03) # cranio, face
    H=su(H,rc(X,(0,1.512,.062),(.034,1.532,.03),.019,.02),.025) # queixo
    H=su(H,rc(X,(0,1.598,.082),(0,1.572,.097),.0065,.0115),.014) # nariz
    H=su(H,rc(X,(0,1.61,.072),(.04,1.612,.055),.012,.01),.015) # sobrancelha
    H=ss(H,el(X,(.03,1.596,.085),(.019,.012,.016)),.014)
    H=su(H,rc(X,(0,1.545,.08),(.016,1.545,.073),.0075,.004),.008) # boca
    H=su(H,el(X,(.044,1.578,.045),(.02,.018,.02)),.016)
    H=su(H,el(X,(.076,1.585,-.008),(.009,.028,.017)),.006); return H
def hair(P,kind):
    X=P.copy(); X[...,0]=np.abs(X[...,0]); y=P[...,1]; z=P[...,2]
    off=.012 if kind!='long' else .013
    H=el(X,(0,1.622,-.016),(.078+off,.09+off,.1+off)); 
    n=np.sin(P[...,0]*330+y*40)*.0012+np.sin(P[...,0]*170+z*150)*.0014
    front=np.where(kind=='curto',1.647,1.64) # franja
    if kind=='tupi': cut=np.maximum((1.638-y)*.8,0); H=np.maximum(H,np.minimum(1.632-y+0*z,0)*0+np.where(z>.03,1.636-y,1.575-y))
    elif kind=='curto': H=np.maximum(H-.002,np.where(z>.035,1.648-y,np.where(z>.0,1.61-y,1.56-y)))
    else:
        H=np.maximum(H,np.where(z>.035,1.64-y,1.5-y))
        s=rc(X,(.03,1.6,-.06),(.055,1.2,-.115),.05,.055); s=np.maximum(s,1.12-y+np.sin(P[...,0]*90)*.012); H=su(H,s,.03)
        H=su(H,np.maximum(rc(X,(.078,1.6,-.0),(.082,1.2,.088),.026,.05),1.12-y),.025)
    return H+n
def cloth(P,kind,f=False):
    X=P.copy(); X[...,0]=np.abs(X[...,0]); y=P[...,1]; J=joints(f); s,e=J['armL'],J['foreL']; al=(X-s)@AD
    fold=np.sin(P[...,0]*55+np.sin(y*18)*1.6)*.0035+np.sin(P[...,2]*48+y*25)*.003
    if kind=='shirt':
        d=el(X,(0,1.24,-.008),(.17,.22,.122)); d=su(d,el(X,(0,1.0,.0),(.16,.16,.122)),.09); d=su(d,rc(X,(0,1.4,-.02),(.16,1.4,-.02),.062,.055),.05); d=su(d,np.maximum(rc(X,s,s+AD*.24,.064,.068),al-.19),.04)
        d=np.maximum(d,.875-y); bb=np.maximum(np.maximum(body(P,f)-.011,.875-y),np.where(X[...,0]>.19,al-.19,-1)); d=su(d,bb,.012); d=np.maximum(d,-(el(X,(0,1.475,.0),(.075,.055,.075)))); return d+fold*.8
    if kind=='shorts':
        h,k=J['thighL'],J['shinL']; d=el(X,(0,.95,0),(.165,.11,.122)); d=su(d,rc(X,h,k,.098,.088),.03); d=ss(d,rc(X,(0,.5,0),(0,.80,0),.03,.004),.02); d=su(d,body(P,f)-.012,.015); return np.maximum(np.maximum(np.maximum(d,.555-y),y-1.02),np.abs(P[...,0])-.23)+fold*.8
    if kind=='tunic': # gibão + saio
        d=el(X,(0,1.24,-.008),(.178,.23,.13)); d=su(d,rc(X,(0,1.4,-.02),(.16,1.4,-.02),.066,.058),.05); d=su(d,np.maximum(rc(X,s,J['handL'],.066,.043),al-.5),.04)
        r=.135+np.clip(1.06-y,0,1)*.36; q=np.sqrt(X[...,0]**2+(P[...,2]*1.22)**2)-r-np.sin(np.arctan2(P[...,0],P[...,2])*14)*.012*np.clip((1.06-y)*4,0,1); q=np.maximum(q,y-1.12); d=su(d,q*.9,.05)
        d=np.maximum(d,.62-y); d=su(d,np.maximum(np.maximum(body(P,f)-.011,.9-y),np.where(X[...,0]>.19,al-.5,-1)),.012); d=np.maximum(d,-(el(X,(0,1.49,.0),(.07,.05,.07)))); return d+fold*.6
    if kind=='hose': 
        h,k,a=J['thighL'],J['shinL'],J['footL']; return np.minimum(np.maximum(np.maximum(body(P,f)-.009,y-.9),np.abs(P[...,0])-.23),su(rc(X,h,k,.088,.058),su(rc(X,k,a,.056,.041),rc(X,a+[0,-.045,-.03],a+[.012,-.055,.17],.046,.034),.03),.03))
    if kind=='cap':
        d=el(X,(0,1.695,-.02),(.112,.04,.118)); d=su(d,np.maximum(el(X,(0,1.64,-.016),(.095,.1,.115)),1.655-y),.02); return d
    if kind=='saia': # cinta de fibras e penas
        th=np.arctan2(P[...,0],P[...,2]); r=.142+(.02 if f else 0)+np.clip(.985-y,0,1)*.11; q=np.sqrt(X[...,0]**2+(P[...,2]*1.3)**2)-r-(np.sin(th*46)*.5+np.sin(th*23+1)*.5)*.010*np.clip((1.0-y)*8,0,1)
        low=.755+.025*np.sin(th*17)+.02*np.sin(th*41); return np.maximum(np.maximum(np.minimum(q*.85,np.where(X[...,0]<.23,body(P,f)-.012,1)),y-1.0),low-y)
    if kind=='colar':
        th=np.arctan2(X[...,0],P[...,2]+.02); r=np.sqrt(X[...,0]**2+(P[...,2]+.012)**2); yy=1.418-.05*np.clip(P[...,2]+.02,-.03,.12)/.12*1.6; return np.sqrt((r-.093-np.clip(P[...,2],0,1)*.2)**2+(y-yy)**2)-.0085-np.sin(th*50)*.002
BN=['pelvis','spine','chest','neck','head','clavL','armL','foreL','handL','clavR','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR']
PAR=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17]
def weights(V,f):
    J=joints(f); seg={'pelvis':((0,.90,0),(0,1.0,0),.11),'spine':((0,1.05,0),(0,1.14,0),.1),'chest':((0,1.22,-.01),(0,1.36,-.01),.13),'neck':((0,1.45,-.02),(0,1.49,-.01),.035),'head':((0,1.56,0),(0,1.68,0),.07)}
    for n in 'LR':
        s=1 if n=='L' else -1; g=lambda k:J[k+n]; ad=AD*[s,1,1]
        seg['clav'+n]=((.07*s,1.39,-.02),(.13*s,1.39,-.02),.05); seg['arm'+n]=(g('arm')+ad*.03,g('fore')-ad*.02,.045); seg['fore'+n]=(g('fore')+ad*.02,g('hand')-ad*.015,.035); seg['hand'+n]=(g('hand')+ad*.02,g('hand')+ad*.17,.03)
        seg['thigh'+n]=(g('thigh')-[0,.05,0],g('shin')+[0,.03,0],.075); seg['shin'+n]=(g('shin')-[0,.03,0],g('foot')+[0,.03,0],.045); seg['foot'+n]=(g('foot')-[0,.02,0],g('foot')+[0,-.05,.14],.035)
    D=np.stack([np.maximum(rc(V,np.array(seg[b][0]),np.array(seg[b][1]),0,0)/seg[b][2],.05) for b in BN],1)
    # evita contaminacao entre lados/mao-coxa
    for i,b in enumerate(BN):
        if b[-1] in 'LR' : 
            s=1 if b[-1]=='L' else -1; D[:,i]+=np.clip(-V[:,0]*s,0,1)*40
    al=(np.abs(V[:,0])-.17)*AD[0]+(V[:,1]-1.385)*AD[1]; 
    W=1/D**5; W/=W.sum(1,keepdims=True); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); return o,w
def mesh(fn,lo,hi,h,target):
    P,o=grid(lo,hi,h); D=fn(P); v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+o
    me=bpy.data.meshes.new('m'); me.from_pydata(v.tolist(),[],f[:,::-1].tolist()); ob=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    m=ob.modifiers.new('s','SMOOTH'); m.iterations=2; m.factor=.4
    m=ob.modifiers.new('d','DECIMATE'); m.ratio=min(1,target/len(f)); dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg).to_mesh(); e.calc_loop_triangles()
    V=np.zeros(len(e.vertices)*3,'f'); e.vertices.foreach_get('co',V); V=V.reshape(-1,3); T=np.zeros(len(e.loop_triangles)*3,'i'); e.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3)
    # normal pelo gradiente do SDF
    eps=.003; N=np.stack([fn((V+np.eye(3,dtype='f')[i]*eps)[None])[0]-fn((V-np.eye(3,dtype='f')[i]*eps)[None])[0] for i in range(3)],1); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    g=(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])*N[T[:,0]]).sum(1); 
    if np.median(g)<0: T=T[:,::-1]
    bpy.data.objects.remove(ob); return V,T,N
FULL=((-.62,-.02,-.22),(.62,1.76,.3))
def char(name,parts,f):
    VV,TT,NN,PP=[],[],[],[];n=0
    for fn,pid,lo,hi,h,t in parts:
        V,T,N=mesh(fn,lo,hi,h,t); VV.append(V);TT.append(T+n);NN.append(N);PP.append(np.full(len(V),pid,'f'));n+=len(V)
    V=np.concatenate(VV);T=np.concatenate(TT);N=np.concatenate(NN);p=np.concatenate(PP); o,w=weights(V,f)
    # cabelo e gorro presos na cabeça, saia na pelvis/coxas
    hm=(p==1)|(p==5); long=V[:,1]<1.5
    o[hm]=0;w[hm]=0;w[hm,0]=1;o[hm,0]=4
    m2=hm&long; u=np.clip((1.52-V[m2,1])/.12,0,1); o[m2,0]=4;w[m2,0]=1-u;o[m2,1]=2;w[m2,1]=u
    sk=(p==6); u=np.clip((.93-V[sk,1])/.25,0,.75); sd=np.clip(V[sk,0]/.12*.5+.5,0,1); o[sk,0]=0;w[sk,0]=1-u;o[sk,1]=13;w[sk,1]=u*sd;o[sk,2]=16;w[sk,2]=u*(1-sd);w[sk,3]=0
    J=joints(f); json.dump(dict(bones=[[b,PAR[i],*map(float,J[b])] for i,b in enumerate(BN)],nv=len(V),nt=len(T)),open(f'{OUT}/{name}.json','w'))
    with open(f'{OUT}/{name}.bin','wb') as F:
        F.write(V.astype('<f4').tobytes());F.write(N.astype('<f4').tobytes());F.write(w.astype('<f4').tobytes());F.write(p.astype('<f4').tobytes());F.write(o.astype('<u2').tobytes()+b'\0'*0);F.write(T.astype('<u4').tobytes())
    print(name,len(V),len(T),flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
H=((-.14,1.05,-.2),(.14,1.76,.14)); TR=((-.62,.6,-.25),(.62,1.5,.25)); LG=((-.3,-.02,-.2),(.3,1.05,.25)); SK=((-.3,.6,-.26),(.3,1.02,.26)); NK=((-.16,1.3,-.16),(.16,1.5,.16))
if __name__=='__main__':
    char('tupi_m',[(lambda P:body(P,False),0,*FULL,.006,9000),(lambda P:hair(P,'tupi'),1,*H,.006,1100),(lambda P:cloth(P,'saia'),6,*SK,.006,2600),(lambda P:cloth(P,'colar'),7,*NK,.0045,900)],False)
    char('tupi_f',[(lambda P:body(P,True),0,*FULL,.006,9000),(lambda P:hair(P,'long'),1,*H,.006,2200),(lambda P:cloth(P,'saia',True),6,*SK,.006,2600),(lambda P:cloth(P,'colar',True),7,*NK,.0045,900)],True)
    char('voce',[(lambda P:body(P,False),0,*FULL,.006,8000),(lambda P:hair(P,'curto'),1,*H,.006,1100),(lambda P:cloth(P,'shirt'),2,*TR,.007,3500),(lambda P:cloth(P,'shorts'),3,*LG,.007,2600)],False)
    char('porto',[(lambda P:body(P,False),0,*FULL,.006,7000),(lambda P:hair(P,'curto'),1,*H,.006,900),(lambda P:cloth(P,'tunic'),2,*TR,.007,4200),(lambda P:cloth(P,'hose'),3,*LG,.007,2600),(lambda P:cloth(P,'cap'),5,*H,.006,800)],False)
