import sys; O=sys.argv[1]
from body import *
def grip(P,r=.016):
    def pt(th,R,y): t=np.radians(th); return np.array([np.cos(t)*R,y,np.sin(t)*R])
    d=el(P,pt(178,.047,.0),(.017,.046,.036)); d=su(d,rc(P,pt(150,.05,.034),pt(150,.05,-.03),.015,.013),.015)
    d=su(d,rc(P,pt(205,.055,-.0),(-.12,-.02,-.062),.026,.027),.03); d=su(d,rc(P,(-.12,-.02,-.062),(-.42,-.09,-.15),.027,.043),.03)
    f=1e9
    for i,(y,k) in enumerate(((.036,1.),(.0125,1.06),(-.011,1.),(-.032,.88))):
        a=[pt(140,.05*k,y),pt(70,.043*k,y*.95),pt(5,.032*k+.002,y*.93),pt(-48,.028,y*.92)]; rr=[.0115,.0105,.0095,.0078]
        g=su(rc(P,a[0],a[1],rr[0]*k**.5,rr[1]),su(rc(P,a[1],a[2],rr[1],rr[2]),rc(P,a[2],a[3],rr[2],rr[3]),.003),.003)
        g=su(g,el(P,a[1],(.0125,.0115,.0125)),.004); f=np.minimum(f,g)
    d=su(d,f,.007)
    a=[pt(212,.05,.022),pt(258,.05,.05),pt(300,.04,.047),pt(345,.033,.04)]; t=su(rc(P,a[0],a[1],.017,.0145),su(rc(P,a[1],a[2],.0135,.012),rc(P,a[2],a[3],.012,.009),.004),.006); return su(d,t,.012)
bpy.ops.wm.read_factory_settings(use_empty=True)
V,T,N=mesh(grip,(-.4,-.13,-.2),(.08,.09,.09),.0032,16000)
json.dump(dict(nv=len(V),nt=len(T)),open(f'{O}/mao.json','w')); open(f'{O}/mao.bin','wb').write(V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+T.astype('<u4').tobytes()); print(len(V),len(T))
