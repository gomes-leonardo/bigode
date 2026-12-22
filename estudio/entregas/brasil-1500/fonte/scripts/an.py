import subprocess,numpy as np,sys,glob,re
def ld(p,sr=48000):
    r=subprocess.run(['ffmpeg','-v','quiet','-i',p,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout
    return np.frombuffer(r[:len(r)//8*8],np.float32).reshape(-1,2)
if __name__=='__main__':
    for p in sys.argv[1:]:
        a=ld(p);m=a.mean(1);n=len(m)//24
        if n==0: print('VAZIO',p);continue
        e=[20*np.log10(np.sqrt((m[i*n:(i+1)*n]**2).mean())+1e-6) for i in range(24)]
        print(p.split('/')[-1][:44].ljust(44),f'{len(a)/48000:6.1f}s pk{abs(a).max():.2f}',' '.join(f'{x:.0f}' for x in e))
