import numpy as np,sys
from PIL import Image
O=sys.argv[1]; rng=np.random.default_rng(3)
def spec(n,b,lo=1,hi=1e9,aniso=None):
    k=np.fft.fftfreq(n)*n; kx,ky=np.meshgrid(k,k); r=np.hypot(kx,ky); r[0,0]=1
    if aniso: r=np.hypot(kx*aniso[0],ky*aniso[1]); r[0,0]=1
    A=r**-b*(r>=lo)*(r<=hi); A[0,0]=0; f=np.fft.ifft2(A*np.exp(2j*np.pi*rng.random((n,n)))).real; return f/f.std()
def nm(h,s): 
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; z=np.ones_like(h); l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,-dy/l,z/l],-1)*.5+.5
def u(h,s=.18): return np.clip(h*s+.5,0,1)
def sv(a,n): Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(f'{O}/{n}.png')
# ruido: r baixo, g medio, b cristas, a fino
n=512; a=spec(n,1.6,2);b=spec(n,1.15,8);c=1-np.abs(spec(n,1.7,3))*.6; d=spec(n,.4,40)
sv(np.stack([u(a),u(b),np.clip(c,0,1),u(d,.15)],-1),'noise')
# água por espectro direcional
n=512;k=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(k,k);r=np.hypot(kx,ky);r[0,0]=1; dirv=np.abs(ky/r)**2*.8+.2
A=r**-1.75*np.exp(-(3.2/r)**2)*np.exp(-(r/130)**2)*dirv; A[0,0]=0; h=np.fft.ifft2(A*np.exp(2j*np.pi*rng.random((n,n)))).real; h/=h.std(); q=nm(h,2.2); sv(np.dstack([q,u(h,.16)]),'water')
# areia: grão + ondulação suave
n=1024; h=spec(n,.35,120)*.05+spec(n,1.6,6,60)*.22+spec(n,2,4,24,(1.6,.6))*.4
q=nm(h,1.5); g=u(spec(n,.1,200),.12); sv(np.dstack([q,g*.6+u(h,.3)*.4]),'sand')
# nuvens
n=1024; h=spec(n,1.75,3,1e9,(.75,1.5)); w=spec(n,1.45,6); sv(np.stack([np.clip((h*.75+w*.25)*.3+.42,0,1),u(spec(n,1.9,2,1e9,(.5,2.4))*.8+w*.2,.2),u(w)],-1),'cloud')
# espuma: celular
from scipy.spatial import cKDTree
n=512; p=rng.random((260,2)); P=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); g=np.stack(np.meshgrid(np.arange(n)/n,np.arange(n)/n),-1); wx=spec(n,1.8,4)*.012; wy=spec(n,1.8,4)*.012
D,_=cKDTree(P).query((g+np.stack([wx,wy],-1)).reshape(-1,2),2); e=(D[:,1]-D[:,0]).reshape(n,n); web=np.clip(1-e/.022,0,1); sv(np.stack([web,u(spec(n,1.0,10)),u(spec(n,1.6,3))],-1),'foam')
