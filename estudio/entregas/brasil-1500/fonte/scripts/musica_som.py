import numpy as np,soundfile as sf,glob,re
from scipy.ndimage import map_coordinates
R='vsco-2-ce/Woodwinds/';NT='C C# D D# E F F# G G# A A# B'.split();B={}
def som(k,m):
    if k not in B:
        L={}
        for f in sorted(glob.glob(R+{'oboe':'Oboe/*/*.wav','fagote':'Bassoon/*/*.wav'}[k])):
            if not re.search(r'sus|vib|Sus|Vib',f):continue
            q=re.search(r'_([A-G]#?)(\d)',f.split('/')[-1])
            if q:L.setdefault(NT.index(q[1])+12*(int(q[2])+1)+12,f)
        B[k]=L
    L=B[k];n=min(L,key=lambda q:abs(q-m));a,sr=sf.read(L[n],always_2d=True,dtype='float32');a=np.repeat(a[:,:1],2,1);i=np.argmax(abs(a[:,0])>abs(a).max()*.05);a=a[i:]
    q=2**((m-n)/12)*sr/48000;t=np.arange(int((len(a)-4)/q))*q;o=map_coordinates(a[:,0],[t],order=3,prefilter=False);o=o/np.sqrt((o[:96000]**2).mean())*.05
    return np.stack([o,o],1).astype(np.float32)
