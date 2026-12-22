# Efeitos: só gravações (biblioteca do repositório + sfx-extra). O código apenas corta, posiciona, ajusta volume e filtra.
import numpy as np,soundfile as sf,sys,re,glob,json
from scipy.signal import butter,sosfilt
sys.path.insert(0,'src');from an import ld
from frases import frases
SR=48000;DUR=582.6;N=int(round(DUR*SR));V='vsco-2-ce/Percussion/'
J='_cc0-18363__jasinski__alkaibeach.flac';K='_cc0-11505__transitking__wavesound.flac'
A={f'onda-j{i}':f'oga/wave_0{i}{J}' for i in(1,2,3,4)};A|={f'onda-t{i}':f'oga/wave_0{i}{K}' for i in(1,2,3,4)}
A|={'rio-corrente':'oga/park_ambience_river.wav','rio-ondinhas':'oga/VistulaShort_0.mp3','grilos':'oga/crickets_1.mp3','passaros':'oga/birds-isaiah658_0.ogg','fogo-lareira':'oga/fire.wav','fogo-estalos':'oga/fire-1.wav','risos':'oga/group_giggling.ogg','cavar-terra':'oga/dig_underground_1.mp3','passos-areia':'oga/sand_footsteps_0.mp3','splash1':'oga/splash1_0.wav','splash2':'oga/splash2_0.wav','machado-tronco':'oga/chop-tree-fall.ogg','guiro-raspar':V+'Guiro-Slow_v1_Sum.wav','guiro-ralar':V+'Guiro-M_v1_Sum.wav'}
for i in range(1,11):A[f'mata-aves-{i}']=f'oga/x1/Forest Birds/Forest Birds {i}.wav'
for i in range(1,21):A[f'folhas-{i}']=f'oga/x2/rustle/rustle{i:02d}.flac'
for f in glob.glob('lib/sfx/*.wav'):A[f.split('/')[-1][:-4]]=f
cache={};usados={}
def som(k):
    if k not in cache:
        a=ld(A[k]).astype(np.float32).copy()
        if k=='rio-corrente':a=a[SR*3:SR*100]
        if k.startswith(('splash','folhas','footstep','cavar','wood','machado','crunch','guiro','liquid','shimmer')):
            q=abs(a).max(1);a=a[max(0,int(np.argmax(q>q.max()*.08))-240):]
        m=a.mean(1);w=int(.05*SR);e=np.sqrt(np.convolve(m**2,np.ones(w)/w,'same'));r=np.sqrt((m[e>e.max()*.12]**2).mean());cache[k]=(a*(10**(-26/20)/r),int(e.argmax()))  # nível de referência −26 dBFS
    return cache[k]
amb=np.zeros((N,2),np.float32);pon=np.zeros((N,2),np.float32);L=[]
def tc(t):return f'{int(t//60)}:{t%60:05.2f}'
def filt(a,lp,hp):
    if lp:a=sosfilt(butter(2,lp,fs=SR,output='sos'),a,axis=0)
    if hp:a=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),a,axis=0)
    return a.astype(np.float32)
def fx(k,t,db=0,pan=0,de=0,ate=None,lp=None,hp=None,pico=False,fi=.004,fo=.06,nota='',alvo=None,lista=True):
    a,p=som(k);a=a[int(de*SR):None if ate is None else int(ate*SR)].copy();a=filt(a,lp,hp)
    q=min(len(a)//2,int(fi*SR));a[:q]*=np.linspace(0,1,q)[:,None];q=min(len(a)//2,int(fo*SR));a[-q:]*=np.linspace(1,0,q)[:,None]
    i=int(t*SR)-(p-int(de*SR) if pico else 0);
    if i<0:a=a[-i:];i=0
    n=min(len(a),N-i);a=a[:n]*10**(db/20)*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)],np.float32)*1.414
    (pon if alvo is None else alvo)[i:i+n]+=a;usados[k]=1
    if lista:L.append((t,k,nota))
def cama(k,t0,t1,db,ein=1.5,eout=2,pan=0,de=0,lp=None,hp=None,nota='',lista=True):
    a,_=som(k);x=int(1.0*SR);n=int((t1-t0)*SR);o=np.zeros((n,2),np.float32);i=0;s=a[int(de*SR):]
    if len(s)<3*x:s=a;x=len(a)//4
    while i<n:
        b=s.copy();b[:x]*=np.sqrt(np.linspace(0,1,x))[:,None] if i else 1;b[-x:]*=np.sqrt(np.linspace(1,0,x))[:,None];e=min(n,i+len(b));o[i:e]+=b[:e-i];i+=len(b)-x;s=a
    o=filt(o,lp,hp);q=int(ein*SR);o[:q]*=(np.linspace(0,1,q)**1.5)[:,None];q=int(eout*SR);o[-q:]*=(np.linspace(1,0,q)**1.5)[:,None]
    i=int(t0*SR);n=min(n,N-i);amb[i:i+n]+=o[:n]*10**(db/20);usados[k]=1
    if lista:L.append((t0,k,f'{nota} (até {tc(t1)})'))
rg=np.random.RandomState(22)
def mar(t0,t1,db,nota,passo=2.1,lp=6500,ein=.3,eout=2.5):
    t=t0-.3 if t0>0 else -.9;i=0;tmp=np.zeros((N,2),np.float32);ks=list(A)[:8]
    while t<t1:
        fx(ks[(i*3)%8],max(t,0),rg.uniform(-3,1.5)+(2 if i%3==0 else 0),rg.uniform(-.5,.6),de=max(0,-t),lp=lp,fi=.25,fo=.5,alvo=tmp,lista=False);t+=passo*rg.uniform(.45,.8);i+=1
    T=np.arange(N)/SR;e=np.interp(T,[t0,t0+ein,t1-eout,t1],[0 if t0>0 else 1,1,1,0]);amb[:]+=(tmp*(e*10**(db/20))[:,None]).astype(np.float32);L.append((t0,'ondas do mar (onda-j1..4 + onda-t1..4)',f'{nota} (até {tc(t1)})'))
def passos(t0,t1,cad,db,nota,k='passos-areia',lp=None):
    on=[.18,1.31,4.54,4.77,5.10,5.40,5.74,7.43];t=t0;i=0
    while t<t1:fx(k,t,db+rg.uniform(-2,1),.12*(-1)**i,de=on[i%8],ate=on[i%8]+.26,fi=.01,fo=.12,lp=lp,lista=False);t+=cad*rg.uniform(.94,1.06);i+=1
    L.append((t0,k,f'{nota} ({i} passos, até {tc(t1)})'))
# ---- ambientes, só onde a cena pede ----
mar(0,13.8,1,'mar batendo no gancho');cama('mata-aves-4',8.2,13.4,-9,1.2,1.5,.4,nota='aves na mata quando a câmera sobe')
mar(20.5,29.5,-4,'praia vista da água');mar(29.5,39,-3,'sozinho diante do mar')
cama('rio-corrente',45.3,58.6,-3,1.5,1.2,nota='rio descendo da mata');cama('mata-aves-2',47.5,52.6,-10,.5,1,-.5,nota='aves na margem');cama('mata-aves-5',53.8,57.2,-11,.4,.8,.5,nota='aves na margem')
mar(59,71.6,-5,'praia sem coqueiros');mar(71.9,79.6,-3,'praia longa');cama('passaros',80.6,91,-9,1,1.5,.2,nota='aves na restinga')
cama('mata-aves-4',110.9,117.6,-13,1,1.5,-.4,nota='fim de tarde na mata');mar(118.4,133.6,-4,'praia no pôr do sol',eout=3.5)
cama('grilos',135.6,146.4,-13,2.5,2,nota='noite na praia, bem baixo');cama('grilos',146.4,167.5,-7,1.2,3,nota='insetos na mata')
cama('rio-corrente',166.2,174.6,-6,1.5,2.5,nota='rio à noite');cama('grilos',167.5,176,-12,1,1.2,nota='insetos ao longe')
cama('fogo-lareira',170.6,178.2,3,4.2,1.2,.05,nota='fogueira entre as árvores');cama('fogo-estalos',171.6,178,0,3.6,1.2,.1,nota='estalos da fogueira')
cama('passaros',178.4,188,-10,1.2,3,-.3,nota='manhã na aldeia')
cama('fogo-lareira',200.6,212.4,0,1.2,1.2,-.2,nota='fogo embaixo das redes');cama('fogo-estalos',201.2,212,-4,1,1.2,-.35,nota='estalos dentro da casa')
cama('rio-ondinhas',229.3,235.8,-7,.8,1,de=20,nota='rio perto da aldeia');cama('mata-aves-4',253,257,-10,.6,1,.3,nota='mata, olhares entre as folhas')
mar(270,282.6,-3,'horizonte vazio');cama('ambience-wind',275.4,282.8,-13,2,2,lp=1800,nota='vento com o céu fechando')
cama('fogo-lareira',307.2,315.2,-1,.8,1.2,0,de=6,nota='roda em volta do fogo');cama('rio-ondinhas',342,347.6,-7,.8,1.5,-.2,de=60,nota='beira do rio');cama('fogo-lareira',346.4,361.4,-1,1.5,4.5,.1,de=11,nota='fogo à noite')
mar(362,374.6,-1,'manhã na praia, som da cena antes das velas');cama('ambience-wind',368.4,374.2,-12,.6,1.5,lp=2500,nota='vento nas velas');cama('rio-ondinhas',374.8,393,-6,1,2,de=100,nota='água no casco');cama('ambience-wind',393.2,402,-13,1,2,lp=2200,de=20,nota='vento nas velas')
mar(402.4,408.6,-9,'ilhéu ao longe',lp=3500);cama('fogo-estalos',414.8,420.8,-13,.8,1,.4,nota='vela acesa ao lado da carta')
cama('rio-ondinhas',431.4,437,-6,.6,1,de=150,nota='água em volta das almadias');mar(443.8,455.4,-7,'praia com os navios');mar(467.6,477.4,-4,'batel saindo')
cama('mata-aves-2',478.2,483.2,-11,.6,1,-.3,nota='mata do pau-brasil');cama('fogo-estalos',481.6,489.2,-6,1.5,1.2,nota='a brasa na madeira')
mar(489.7,497.2,-6,'praia');mar(497.8,513.2,-8,'o ancião olha o mar');mar(513.6,531,-1,'os navios vão embora')
cama('ambience-wind',530.8,540.6,-14,1.5,2,lp=1800,de=8,nota='mata coberta de névoa');cama('fogo-lareira',542.6,549.4,-1,1.2,1.2,de=3,nota='fogo aceso na aldeia');cama('ambience-wind',549.4,553.6,-10,.6,1.2,lp=2600,de=30,nota='folhas no vento')
mar(553.4,562.4,-6,'palavras na areia');cama('fogo-lareira',562.8,576.8,0,1.5,1.5,de=8,nota='fogueira do fim');mar(576.6,582.6,-2,'última onda',eout=1.6)
# ---- passagens: o pico do whoosh cai ~2,5 quadros antes do meio de cada passagem ----
CT=[13.6,20.4,29,39.1,44,58.6,71.8,80,91.2,96.5,110.6,118.2,125.4,132.8,146,154.6,165.9,177.6,199.4,212.4,229.2,235.7,241.8,248.4,252.5,257,269.8,282.7,288.9,299.7,307,315.1,322.4,341.8,350.7,362,368.5,374.5,382,393,402.2,408.8,414.4,421,431.2,437,443.6,455.3,467.4,477.6,489.5,497.4,513.4,530.6,540.6,549.4,553.2,562.4,576.6]
BL={44,125.4,177.6,362,513.4,368.5};SU={132.8,146,154.6,165.9,282.7,350.7,382,497.4}
for i,t in enumerate(CT):
    k=['whoosh-air','whoosh-windy','whoosh-transition','whoosh-swoosh'][i%4]
    if t in BL:k='whoosh-windy'
    fx(k,t-2.5/30,-1 if t in BL else -10 if t in SU else -5.5,.25*(-1)**i,lp=3200 if t in BL else 2200,pico=True,fo=.4,nota='passagem de bloco' if t in BL else 'passagem de câmera')
# ---- uma ação, um efeito ----
fx('passos-areia',4.05,-3,.2,de=4.5,ate=6.0,fo=.3,nota='levanta a cabeça na areia');fx('folhas-4',13.95,-9,0,lp=5000,nota='mão no bolso');fx('passos-areia',14.75,-5,0,de=.15,ate=.5,lp=2500,nota='celular pousa na areia');fx('liquid-bubble',18.55,-14,0,ate=.3,lp=2600,nota='tela do celular pisca')
passos(21.4,28.2,.62,-13,'caminhada ao longe',lp=3500)
fx('ambience-crowd',34.3,-15,0,de=10,ate=14.2,lp=1800,fi=1.4,fo=1.8,nota='cidades desenhadas em giz')
for t,d in((60.95,1.0),(61.75,2.0)):fx('folhas-12',t,-11,-.2+.4*(d-1),lp=4200,nota='letras se abrindo na areia')
fx('shimmer-touch',65.0,-13,.3,lp=4500,nota='1553 aparece');fx('onda-j1',68.6,1,.4,fo=.8,nota='a onda apaga a palavra')
passos(73,79.4,.60,-14,'caminhada ao longe',lp=3500)
for t,n,p in((81.3,7,-.6),(84.2,13,.6),(87.5,3,.5)):fx(f'folhas-{n}',t,-8,p,nota='câmera passa pelas folhas')
fx('folhas-9',93.4,-10,.3,nota='galho com frutos')
fx('folhas-5',97.4,-8,-.2,lp=6000,nota='mãos seguram a rama');fx('cavar-terra',100.7,-2,0,nota='a terra se abre');fx('folhas-18',102.3,-9,.1,lp=5000,nota='raiz sai da terra')
fx('folhas-14',111.6,-12,0,lp=5000,nota='procura nos bolsos')
passos(118.6,121.9,.72,-2,'segue pela areia');fx('passos-areia',122.4,-6,-.1,de=1.3,ate=2.4,nota='abaixa junto das pegadas')
fx('onda-j4',127.2,2,.3,nota='a água cobre as pegadas')
fx('folhas-8',148.1,-8,-.7,lp=6000,nota='folhas mexendo no escuro');fx('footstep-grass-heavy',150.6,-5,.6,nota='bicho andando longe');fx('footstep-grass',151.45,-6,.5,nota='bicho andando longe');fx('folhas-17',152.6,-10,.6,lp=6000,nota='folhas mexendo no escuro')
for i,t in enumerate(np.arange(155.0,158.2,.42)):fx('guiro-raspar',t,-15,.1*(-1)**i,ate=.36,lp=2600,hp=250,fi=.03,fo=.12,nota='esfrega os gravetos',lista=i==0)
fx('wood-hard-hit',158.55,-13,0,lp=4500,hp=300,nota='o graveto quebra')
fx('splash2',171.3,-13,-.2,lp=3000,nota='câmera cruza o rio')
fx('fogo-estalos',176.2,5,.0,ate=1.6,nota='a fogueira aparece inteira')
fx('folhas-19',200.4,-9,0,nota='passa pela porta de palha')
for t,p in((231.0,-.3),(232.9,-.2),(234.7,-.2)):fx('splash2',t,-9,p,lp=4500,nota='canoa no rio')
for t,p in((236.7,-.4),(237.8,.3),(238.9,-.1),(240.1,.4)):fx('wood-hard-hit',t,-11,p,lp=3500,nota='madeira na casa sendo refeita')
for t,p in((242.9,-.3),(244.9,0),(246.9,.3)):fx('cavar-terra',t,-9,p,ate=1.4,lp=4000,fo=.4,nota='trabalho na roça')
for t in(248.9,250.15,251.4):fx('guiro-ralar',t,-15,-.1,ate=.6,lp=2800,hp=300,fi=.04,fo=.2,nota='rala a mandioca')
fx('folhas-7',254.0,-10,.5,nota='alguém entre as folhas');fx('footstep-grass',255.6,-7,-.4,nota='passo na mata')
for t in(289.4,290.3,291.2,292.1):fx('passos-areia',t,-7,rg.uniform(-.2,.2),de=5.05,ate=5.7,fi=.05,fo=.2,lp=4500,nota='graveto risca o barco na terra')
fx('risos',297.3,-2,.1,ate=3.6,fo=1.2,nota='eles riem do barco torto')
fx('wood-hard-hit',300.3,-17,0,lp=1500,nota='cuia passa de mão em mão');fx('crunch-chew',305.0,-11,-.2,nota='você come')
for t in [(n+.68)/.8 for n in range(240,270)]:
    if 318<t<322.2:fx('machado-tronco',t,-1,.05,ate=.5,fo=.3,lp=5000,nota='machado de pedra no tronco')
fx('splash2',343.2,-8,-.2,nota='mãos na água');fx('splash1',344.4,-9,0,nota='mãos na água')
passos(364.2,368.2,.33,-1,'corre até a praia')
fx('whoosh-tunnel',368.5,-9,0,lp=1800,fo=2,nota='as velas aparecem');fx('onda-t2',379.0,-3,.3,lp=5000,nota='ervas batendo na água')
fx('onda-j3',395.0,-4,-.2,nota='proa corta a água');fx('onda-j2',398.6,-5,.3,nota='proa corta a água')
fx('passos-areia',409.4,-6,.3,de=4.5,ate=6.9,lp=4000,fo=.4,nota='puxam a cruz');fx('machado-tronco',412.3,-4,0,ate=.6,lp=900,fo=.4,nota='a cruz assenta na areia')
for t in(415.4,416.5,417.6,418.7):fx('folhas-10',t,-19,.2,lp=7000,hp=1500,nota='pena no papel')
passos(425.2,430.8,.375,-9,'dança na areia');fx('risos',427.4,-7,-.3,ate=3.2,fo=1.2,nota='riso na roda')
t0=(np.pi/2)/2.4+np.ceil(431.6*2.4/(2*np.pi))*2*np.pi/2.4
for i in range(2):fx('splash2',t0+i*2*np.pi/2.4,-7,-.2,lp=5000,nota='remo na água')
for ph,p,k in((.2,.15,'wood-hard-hit'),(.7,-.35,'machado-tronco')):
    for t in [(n+.68-ph)/.8 for n in range(340,370)]:
        if 437.5<t<443.2:fx(k,t,-6,p,ate=.4,fo=.25,lp=5500,nota='ferramenta de ferro na madeira')
passos(450.2,454.3,.62,-6,'anda até os portugueses')
fx('ambience-crowd',459.7,-14,0,de=25,ate=32,lp=2000,fi=2,fo=2.5,nota='cidades gigantes em giz');fx('whoosh-air',463.4,-9,.4,lp=1600,fo=.8,nota='avião de giz cruza o céu')
for t in np.arange(468.6,476.5,2*np.pi/2.6):fx('splash2',t,-11,.2,lp=3500,nota='remos do batel')
fx('folhas-15',479.4,-9,-.4,nota='câmera desce na mata')
passos(489.7,491.5,.33,-3,'corre de volta')
for t in(493.4,494.3,495.2):fx('passos-areia',t,-6,0,de=5.05,ate=5.7,fi=.05,fo=.2,lp=4500,nota='desenha na areia')
fx('machado-tronco',498.4,-12,.2,ate=.35,lp=700,fo=.2,nota='bordão do ancião na areia')
fx('onda-j1',526.2,2,.2,nota='a praia volta ao silêncio')
fx('fogo-estalos',542.7,3,0,ate=1.5,nota='o fogo se acende');passos(543.4,546,.7,-13,'pessoas chegam ao fogo',lp=3500)
for i,(w,d) in enumerate((('mandioca',.2),('abacaxi',.95),('jacaré',1.65),('pipoca',2.3),('capivara',3.05))):fx(f'folhas-{(12,4,18,5,14)[i]}',553.2+d+.05,-9,-.2+.1*i,lp=4500,nota=f'“{w}” se abre na areia')
passos(563,568.6,.70,-7,'chega à roda do fogo');fx('passos-areia',570,-8,-.1,de=1.3,ate=2.4,nota='senta na areia')
for t in(577.0,577.9,578.8):fx('passos-areia',t,-7,0,de=5.05,ate=5.8,fi=.05,fo=.25,lp=4500,nota='a pergunta final se abre na areia')
# gaita de foles de longe: notas gravadas de oboé e fagote (VSCO 2 CE), não havia gravação livre de gaita
from musica_som import som as ns
g=np.zeros((N,2),np.float32)
def gn(k,m,t,d,v):
    a=ns(k,m);n=min(len(a),int(d*SR));a=a[:n].copy();q=int(.05*SR);a[:q]*=np.linspace(0,1,q)[:,None];a[-q:]*=np.linspace(1,0,q)[:,None];i=int(t*SR);g[i:i+n]+=a*v
t=424.6
while t<431:gn('fagote',45,t,2.4,.8);gn('fagote',52,t,2.4,.6);t+=2.1
t=424.9;mel=[69,71,73,71,69,76,73,71,69,71,73,76,74,73,71,69];i=0
while t<430.9:gn('oboe',mel[i%16],t,.40 if i%4 else .72,.8);t+=.375 if i%4 else .70;i+=1
T=np.arange(N)/SR;g*=np.interp(T,[424.5,425.6,429.8,431.2],[0,1,1,0])[:,None];pon+=filt(g,2600,220)*.55;L.append((424.6,'gaita ao longe (notas gravadas de oboé e fagote, VSCO 2 CE)','dança, até 7:11.20'))
# recuo suave antes de cada fala (só nos ambientes)
y=np.load('snd/duck.npy');dk=10**(np.interp(np.arange(N),np.arange(len(y))*48,y)*.6/20)
s=amb*dk[:,None]+pon
q=int(.8*SR);s[-q:]*=np.linspace(1,0,q)[:,None];s=sosfilt(butter(2,45,'high',fs=SR,output='sos'),s,axis=0)
sf.write('snd/sfx_cru.wav',s.astype(np.float32),SR,subtype='FLOAT')
L.sort();open('snd/lista.txt','w').write('\n'.join(f'{k} @ {tc(t)}  {n}' for t,k,n in L)+'\n');json.dump({k:A[k] for k in usados},open('snd/usados.json','w'),ensure_ascii=False)
print(len(L),'efeitos; pico',abs(s).max());print(sorted(usados))
