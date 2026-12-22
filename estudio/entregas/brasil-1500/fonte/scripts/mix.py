import numpy as np,soundfile as sf,sys
sys.path.insert(0,'src');O='entrega/';SR=48000
m,_=sf.read('snd/musica_cru.wav',dtype='float32');s,_=sf.read('snd/sfx_cru.wav',dtype='float32');n=int(round(582.6*SR));m=m[:n]*10**(-4.6/20);s=s[:n]*10**(-8/20)
# a música recua um instante antes de cada impacto e volta devagar
t=np.arange(0,582.6,.005);e=np.zeros(len(t))
for T in(68.6,100.7,127.2,158.55,297.3,318.35,319.6,320.85,322.1,364.2,412.3,498.3,526.2):e=np.minimum(e,-4*np.interp(t,[T-.25,T-.08,T+.25,T+1.4],[0,1,1,0]))
m*=(10**(np.interp(np.arange(n)/SR,t,e)/20))[:,None].astype(np.float32)
# limitador comum: o mesmo ganho vale para o stem, a música e os efeitos
from scipy.ndimage import minimum_filter1d,uniform_filter1d
from scipy.signal import resample_poly
x=m+s;pk=np.zeros(n)
for i in range(0,n,SR*30):
    b=x[max(0,i-64):i+SR*30+64];u=abs(resample_poly(b,4,1,axis=0)).max(1);u=u[:len(u)//4*4].reshape(-1,4).max(1);o=i-max(0,i-64);k=min(SR*30,n-i);pk[i:i+k]=u[o:o+k]
c=10**(-1.5/20);g=np.minimum(1,c/np.maximum(pk,1e-9));g=uniform_filter1d(minimum_filter1d(g,481),241)
print('limitador atuou em',round(float((g<.999).mean()*100),3),'% | redução máx.',round(float(-20*np.log10(g.min())),2),'dB')
m*=g[:,None].astype(np.float32);s*=g[:,None].astype(np.float32);rg=np.random.RandomState(1)
q=lambda a:np.clip(np.round(a*32767+(rg.rand(*a.shape)-rg.rand(*a.shape))*.5),-32768,32767).astype(np.int16)
sf.write(O+'brasil-1500-musica.wav',q(m),SR,subtype='PCM_16');sf.write(O+'brasil-1500-sfx.wav',q(s),SR,subtype='PCM_16');sf.write('snd/stem.wav',q(m+s),SR,subtype='PCM_16')
