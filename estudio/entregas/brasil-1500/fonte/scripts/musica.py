# Trilha própria montada só com notas gravadas do VSCO 2 CE (CC0). Nenhuma onda é gerada aqui: só escolha de nota, afinação, volume e soma.
import numpy as np,soundfile as sf,glob,re,sys
from scipy.ndimage import map_coordinates
from scipy.signal import butter,sosfilt
sys.path.insert(0,'src');from frases import frases
SR=48000;DUR=582.6;N=int(round(DUR*SR));R='vsco-2-ce/'
NT='C C# D D# E F F# G G# A A# B'.split()
INS={'cello':('Strings/Cello Section/susvib/*v1_1.wav',12),'viola':('Strings/Viola Section/susvib/*_v1_1.wav',12),'violin':('Strings/Violin Section/susVib/*_v1.wav',12),'bass':('Strings/Solo Contrabass/SusVib/*v1_rr1.wav',12),'harp':('Strings/Harp/*.wav',0),'flute':('Woodwinds/Flute/susvib/*_v1_1.wav',12),'clar':('Woodwinds/Clarinet/susLong/*_v1_rr1_sum.wav',12),'pizz':('Strings/Cello Section/pizzT/*_v1_RR1.wav',12),'piano':('Keys/Upright Nr1/*_pp_RR1.wav',0),'marimba':('Percussion/Marimba/*.wav',12),'glock':('Percussion/Glock/*.wav',12)}
B={}
def load(k):
    if k in B:return B[k]
    g,o=INS[k];L={}
    for f in sorted(glob.glob(R+g)):
        m=re.search(r'_([A-G]#?)(\d)',f.split('/')[-1]);n=NT.index(m[1])+12*(int(m[2])+1)+o
        a,sr=sf.read(f,always_2d=True,dtype='float32');a=a[:,:2] if a.shape[1]>1 else np.repeat(a,2,1)
        pk=abs(a).max();i=np.argmax(abs(a).max(1)>pk*.03);a=a[max(0,i-int(.004*sr)):]
        r=np.sqrt((a[:int(2.5*sr)]**2).mean());L[n]=(a/r*.05,sr)   # nivela as notas entre si
    B[k]=L;return L
C={}
def som(k,m):
    if (k,m) in C:return C[k,m]
    L=load(k);n=min(L,key=lambda q:(abs(q-m),q));a,sr=L[n];q=2**((m-n)/12)*sr/SR;t=np.arange(int((len(a)-4)/q))*q
    C[k,m]=np.stack([map_coordinates(a[:,c],[t],order=3,prefilter=False,mode='nearest') for c in(0,1)],1).astype(np.float32) if abs(q-1)>1e-9 else a
    return C[k,m]
bus={k:np.zeros((N,2),np.float32) for k in('seco','sala')}
def nota(k,m,t,d,v,pan=0,at=.0,rl=.6,sala=.35):
    a=som(k,m);n=min(len(a),int((d+rl)*SR));i=int(t*SR)
    if i<0 or i>=N:return
    a=a[:n].copy();n=len(a)
    if at>0:
        q=min(n,int(at*SR));a[:q]*=(np.sin(np.linspace(0,np.pi/2,q))**2)[:,None]
    q=min(n,int(rl*SR));a[-q:]*=(np.cos(np.linspace(0,np.pi/2,q))**2)[:,None]
    a*=v*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)],np.float32)*1.414
    n=min(n,N-i);bus['seco'][i:i+n]+=a[:n]*(1-sala*.5);bus['sala'][i:i+n]+=a[:n]*sala
def acorde(s): # "D:38 50 57 62 66" -> baixo + vozes
    return [int(x) for x in s.split()]
H={'D':'38 50 57 62 66','Dadd9':'38 50 57 64 66','Bm':'35 47 54 62 66','G':'43 50 55 59 66','Gm7+':'43 50 59 62 66','A':'33 45 52 61 64','Asus':'33 45 52 62 64','Em':'40 47 55 59 64','Em9':'40 47 55 62 66','F#m':'42 49 54 61 69','D/F#':'42 50 57 62 69','C':'36 48 55 64 67','Am':'33 45 52 60 64','Bm9':'35 47 54 61 62','Gsus':'43 50 55 60 62','F':'41 48 53 60 69','Dm':'38 50 57 62 65','Bb':'34 46 53 62 65'}
H={k:acorde(v) for k,v in H.items()}
rg=np.random.RandomState(1500)
def cama(t,d,c,v=1,ins=('cello','viola','violin'),bx=.8,at=1.4):
    b,*r=H[c]
    if bx:nota('bass',b,t,d,.55*v*bx,0,at*.8,1.8)
    for j,(m,k) in enumerate(zip(r,(['cello','cello','viola','violin'] if len(ins)==3 else [ins[0]]*2+[ins[-1]]*2))):
        nota(k,m,t+.05*j,d,(.55,.42,.40,.26)[j]*v,(-.35,.25,-.2,.45)[j],at,2.0,.5)
def arp(t,d,c,v=1,k='harp',pas=8,ordem=(0,2,3,4,1,3,2,4),up=0,oc=0,falha=.0,sala=.5):
    b,*r=H[c];p=[b,*r];q=d/pas
    for i in range(pas):
        if rg.rand()<falha:continue
        m=p[ordem[i%len(ordem)]]+oc+(12 if up and i%8 in(3,7) else 0)
        nota(k,m,t+i*q+rg.uniform(-.012,.012),3.2,v*(.9 if i%4==0 else .62)*rg.uniform(.85,1.1),rg.uniform(-.3,.3),0,1.0,sala)
def sec(t0,t1,cs,f):
    d=(t1-t0)/len(cs)
    for i,c in enumerate(cs):f(i,t0+i*d,d,c,len(cs))
# B1 curiosidade 0–43.7
def b1(i,t,d,c,n):
    cama(t,d,c,.55+.06*min(i,5),bx=.5 if i>1 else 0,at=1.8)
    if i>=1:arp(t,d,c,.34,up=1,falha=.18)
    if i in(5,8):nota('glock',86,t+d*.5,3,.05,.4,0,1.5,.7)
sec(0,43.9,['Dadd9','Gm7+','D/F#','Em9','Gm7+','Bm9','Gm7+','D/F#','Em9','Asus'],b1)
# B2 primeiro dia 44–125.4
def b2(i,t,d,c,n):
    es=9<=i<=13
    cama(t,d,c,.62 if not es else .55,ins=('cello','viola','violin') if not es else ('cello','viola'),bx=.7)
    if not es:arp(t,d,c,.33,ordem=(0,2,3,4,3,2,1,3),falha=.10)
    else:arp(t,d,c,.20,pas=4,falha=.2)
    if i%2==0 and not es:
        for q in(0,.5):nota('pizz',H[c][0]+12,t+q*d,1.2,.26,-.2,0,.4)
    if i in(3,7,15):nota('clar',H[c][3],t+.6,d*.8,.10,.3,1.2,1.4,.6)
sec(44,125.5,['D','G','D/F#','Em9','G','Asus','Bm','G','Em9','Em','C','Am','Em','C','Em9','Bm','G','Asus'],b2)
# B3 noite 125.5–168, some; volta na fogueira 176.2
def b3(i,t,d,c,n):
    v=.5 if i<6 else .34
    nota('bass',H[c][0],t,d,.42*v*1.6,0,2,2.4,.6);nota('cello',H[c][1],t,d,.40*v,-.3,2,2.4,.6);nota('viola',H[c][3],t+.3,d,.30*v,.3,2.4,2.4,.7)
    if i in(1,2,3,4):arp(t,d,c,.17,pas=4,ordem=(2,4,3,4),oc=12,falha=.15,sala=.8)
    if i in(2,3,4):nota('glock',H[c][4]+24,t+d*.35,3,.040,.5,0,1.5,.8);nota('glock',H[c][3]+24,t+d*.8,3,.028,-.5,0,1.5,.8)
sec(125.5,170.5,['Bm','Gm7+','Bm9','Gm7+','D/F#','Em9','Bm','Em','F#m'],b3)
cama(176.15,2.6,'Gm7+',.85,at=.35);arp(176.2,2.2,'Gm7+',.36,pas=6)
# B4 encontro 178–362
def b4(i,t,d,c,n):
    al=t-178
    cama(t,d,c,.60,bx=.75);arp(t,d,c,.29,falha=.12,ordem=(0,2,3,1,4,3,2,3))
    if i%2==0:nota('marimba',H[c][1],t,1.5,.20,-.3,0,.5,.6);nota('marimba',H[c][2],t+d*.75,1.5,.13,.3,0,.5,.6)
    if i%5==3:nota('clar',H[c][3],t+.5,d*.85,.09,.3,1.2,1.4,.6)
sec(178,252.6,['D','G','D/F#','Em9','G','D','Bm','Gm7+','D/F#','A','Bm','G','Em9','D','G','Asus'],b4)
def b4b(i,t,d,c,n): cama(t,d,c,.42,ins=('cello','viola'),bx=.5);arp(t,d,c,.18,pas=4,falha=.1)
sec(252.6,269.8,['Bm','Gm7+','Em9','Bm9'],b4b)
def b4c(i,t,d,c,n): cama(t,d,c,.62,ins=('cello','viola'),bx=1.0,at=2);nota('piano',H[c][0]+12,t,4,.20,-.1,0,1.5,.6)
sec(269.8,288.8,['Em','C','Am','Bm'],b4c)
def b4d(i,t,d,c,n):
    b,*r=H[c]
    for q,m in enumerate([b+12,r[2],r[3],r[2],r[1],r[2],r[3],r[2]]):
        nota('pizz',m,t+q*d/8+rg.uniform(-.01,.01),.8,.22*(1.1 if q%4==0 else .8),rg.uniform(-.3,.3),0,.35)
    cama(t,d,c,.30,bx=.3)
sec(288.8,299.7,['G','D/F#','G'],b4d)
sec(299.7,341.8,['D','G','Bm','G','D/F#','Em9','G','D','Asus'],b4)
def b4e(i,t,d,c,n): cama(t,d,c,.5,bx=.6);arp(t,d,c,.24,pas=6,falha=.1)
sec(341.8,361.8,['G','D/F#','Em9','Gm7+'],b4e)
# B5: manhã abafada, volta nas velas (368.56)
def b5a(i,t,d,c,n): cama(t,d,c,.42,ins=('cello','viola'),bx=.6)
sec(361.8,367.4,['Em'],b5a)
def b5(i,t,d,c,n):
    f=1.18 if i<2 else 1.
    cama(t,d,c,.66*f,bx=1.0,at=.5 if i==0 else 1.4)
    b,*r=H[c]
    for q in range(8):nota('pizz',(b+12,r[1],b+12,r[2],b+12,r[1],r[2],r[1])[q],t+q*d/8,.8,.15*(1.2 if q%4==0 else .8),-.15,0,.35)
    if i%3==1:arp(t,d,c,.20,pas=4)
sec(368.5,443.4,['D','Bm','G','Em9','Bm','G','D/F#','Em9','G','A','Bm','G','D/F#','G','Em9','Asus'],b5)
def b5c(i,t,d,c,n):cama(t,d,c,.52,bx=.7);arp(t,d,c,.22,pas=6,falha=.12)
sec(443.4,477.4,['Em9','G','D/F#','Bm','Gm7+','Em9','C'],b5c)
def b5d(i,t,d,c,n):cama(t,d,c,.60,ins=('cello','viola'),bx=1.0,at=1.6);nota('piano',H[c][0]+12,t,4,.17,0,0,1.5,.6);nota('piano',H[c][3],t+d/2,3,.09,.2,0,1.5,.6)
sec(477.4,497.4,['Em','C','Am','Em'],b5d)
sec(497.4,513.4,['Bm','Gm7+','Bm9'],b5c)
# B6 reflexão
def b6(i,t,d,c,n):
    cama(t,d,c,.50,bx=.6,at=1.8);b,*r=H[c]
    for q,m in((0,b+12),(.25,r[1]),(.5,r[3]),(.75,r[2])):nota('piano',m,t+q*d,3.4,.15*(1.2 if q==0 else .8),(m-55)/40,0,1.3,.6)
    if i%4==2:nota('violin',H[c][4]+(0 if H[c][4]>62 else 12),t+.5,d*.9,.10,.35,1.8,2,.7)
sec(513.4,549.2,['G','D/F#','Em9','Bm','G','D/F#','Em','Asus'],b6)
def b6b(i,t,d,c,n):b6(i,t,d,c,n);arp(t,d,c,.22,falha=.15)
sec(549.2,576.4,['D','G','D/F#','Em9','G','Asus'],b6b)
cama(576.4,3.4,'D',.62,at=1.2);arp(576.4,2.8,'Dadd9',.28,pas=7,up=1);nota('piano',38,576.4,4.6,.2,0,0,1.4,.6);nota('glock',86,579.6,2.5,.05,.3,0,1,.7)
# sala: atrasos curtos somados às próprias notas (sem gerar ruído)
s=bus['sala'];w=np.zeros_like(s)
def comb(x,d,g):
    y=x.copy();n=int(d*SR)
    for i in range(n,len(y),n):
        e=min(len(y),i+n);y[i:e]+=g*y[i-n:i-n+(e-i)]
    return y
for d,g,p in((.0297,.80,0),(.0371,.78,1),(.0411,.77,0),(.0437,.76,1),(.0531,.74,0),(.0617,.72,1)):
    y=comb(s,d,g);w[:,p]+=y[:,p]*.7;w[:,1-p]+=y[:,1-p]*.3
def allp(x,d,g=.6):
    n=int(d*SR);y=np.zeros_like(x);y[:n]=-g*x[:n]
    for i in range(n,len(x),n):
        e=min(len(x),i+n);k=e-i;y[i:e]=-g*x[i:e]+x[i-n:i-n+k]+g*y[i-n:i-n+k]
    return y
w=allp(allp(w,.0051),.0017);w=sosfilt(butter(1,3800,fs=SR,output='sos'),w,axis=0);w=sosfilt(butter(2,160,'high',fs=SR,output='sos'),w,axis=0)
m=(bus['seco']+w*.085).astype(np.float32);m=sosfilt(butter(2,38,'high',fs=SR,output='sos'),m,axis=0)
# automação
def curva(p):t=np.arange(N)/SR;return np.interp(t,[a for a,_ in p],[b for _,b in p])
ab=curva([(0,0),(358,0),(363,1),(368.35,1),(368.55,0),(DUR,0)])[:,None]          # abafada antes das velas
ab=np.maximum(ab,curva([(0,0),(163,0),(169,1),(176.0,1),(176.15,0),(DUR,0)])[:,None])
lp=sosfilt(butter(2,420,fs=SR,output='sos'),m,axis=0);m=m*(1-ab)+lp*ab
g=curva([(0,0),(.15,.9),(2,1),(165,1),(171,.30),(174.8,.12),(175.9,.05),(176.12,1.1),(180,1),(357,1),(362,.62),(367,.30),(368.3,.10),(368.5,1.12),(374,1.05),(378,1),(576,1),(580.6,1),(582.45,0),(DUR,0)])
db=np.zeros(N,np.float32) # recuo por frase: desce 0,15 s antes, volta devagar
for f in frases():
    a,b=int((f[0]-.15)*SR),int(f[4]*SR);a=max(a,0);db[a:b]=-4.0
from scipy.signal import lfilter
dn=np.exp(-1/(.05*SR));up=np.exp(-1/(.75*SR));k=48;x=db[::k];y=np.zeros_like(x);q=0.;kd,ku=dn**k,up**k
for i,v in enumerate(x):
    c=kd if v<q else ku;q=c*q+(1-c)*v;y[i]=q
duck=10**(np.interp(np.arange(N),np.arange(len(y))*k,y)/20)
m=m*(g*duck)[:,None];np.save('snd/duck.npy',y)
sf.write('snd/musica_cru.wav',m.astype(np.float32),SR,subtype='FLOAT');print('ok',abs(m).max())
