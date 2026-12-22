# checagens de vídeo a partir do stem final; uso: qa.py folhas|freeze|mudanca|frame0
import subprocess as sp,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'src');from frases import frases
O='entrega/';V=O+'brasil-1500-stem.mp4';Q=O+'qa/'
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s)
BL=[(0,43.7),(44.3,125.1),(125.7,177.3),(177.9,361.7),(362.3,513.1),(513.7,582.5)];tc=lambda t:f'{int(t//60)}:{t%60:05.2f}'
def quadro(t,w,h):
    r=sp.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',V,'-frames:v','1','-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return Image.frombytes('RGB',(w,h),r)
def folha(b):
    a,z=BL[b];T=list(np.arange(a,z,5));L=frases();w,h=480,270;n=4;R=-(-len(T)//n);S=Image.new('RGB',(n*w,R*(h+44)),(16,16,16));d=ImageDraw.Draw(S)
    for i,t in enumerate(T):
        x,y=i%n*w,i//n*(h+44);S.paste(quadro(t,w,h),(x,y));f=[q for q in L if q[0]<=t+.01];s=f[-1][2] if f else ''
        d.text((x+6,y+h+3),tc(t),font=F(13),fill=(255,220,120))
        s1=s[:66];k=s1.rfind(' ') if len(s)>66 else len(s);d.text((x+72,y+h+3),s[:k],font=F(11),fill=(230,230,230));d.text((x+72,y+h+20),s[k:].strip()[:66],font=F(11),fill=(230,230,230))
    S.save(Q+f'folha-bloco{b+1}.png');print('folha',b+1,len(T),'quadros')
def mudanca():
    w,h=320,180;p=sp.Popen(['ffmpeg','-v','error','-i',V,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],stdout=sp.PIPE);ant=None;D=[]
    while True:
        b=p.stdout.read(w*h)
        if len(b)<w*h:break
        f=np.frombuffer(b,np.uint8).astype(np.int16);D.append(0 if ant is None else float(abs(f-ant).mean()));ant=f
    D=np.array(D);np.save('snd/mud.npy',D);s=np.array([D[i*30:(i+1)*30].mean() for i in range(len(D)//30)])
    # também a mudança acumulada em 1 s
    print('quadros',len(D),'| média por quadro',D.mean().round(3),'| menor segundo',s.min().round(3),'em',int(s.argmin()),'s | maior pico',D.max().round(2),'em',round(D.argmax()/30,2),'s')
    print('segundos com menos de 0,15:',[int(i) for i in np.where(s<.15)[0]]);print('picos >8 (corte seco):',[round(i/30,2) for i in np.where(D>8)[0]])
    W,H=1800,520;I=Image.new('RGB',(W,H),(250,250,248));d=ImageDraw.Draw(I);X=lambda t:70+t/582.6*(W-100);m=max(4,s.max()*1.1);Y=lambda v:H-60-v/m*(H-130)
    for b,(a,z) in enumerate(BL):
        d.rectangle([X(a),70,X(z),H-60],fill=(238,240,244) if b%2 else (246,247,250));d.text((X(a)+4,74),f'bloco {b+1}',font=F(13),fill=(90,90,90))
    for k in range(0,int(m)+1):d.line([X(0),Y(k),X(582),Y(k)],fill=(215,215,215));d.text((40,Y(k)-8),str(k),font=F(13),fill=(90,90,90))
    for i,v in enumerate(s):d.rectangle([X(i),Y(v),X(i)+2,Y(0)],fill=(42,110,180))
    for t in range(0,583,60):d.text((X(t)-10,H-52),f'{t//60}:00',font=F(13),fill=(60,60,60))
    d.text((70,14),'Mudança entre quadros vizinhos, média de cada segundo (0 a 255, quadro reduzido a 320x180 em cinza)',font=F(17),fill=(30,30,30));d.text((70,40),f'menor segundo: {s.min():.2f} em {tc(int(s.argmin()))}   média: {D.mean():.2f}',font=F(14),fill=(70,70,70));I.save(Q+'mudanca-por-segundo.png')
def freeze():
    r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',V,'-vf','freezedetect=n=-60dB:d=1.5','-an','-f','null','-'],capture_output=True,text=True).stderr;l=[x for x in r.splitlines() if 'freeze' in x]
    open(Q+'freeze.txt','w').write('comando: ffmpeg -i brasil-1500-stem.mp4 -vf freezedetect=n=-60dB:d=1.5 -an -f null -\n'+('\n'.join(l) if l else 'nenhum trecho congelado detectado')+'\n'+[x for x in r.splitlines() if x.startswith('frame=')][-1]+'\n');print(open(Q+'freeze.txt').read())
if __name__=='__main__':
    c=sys.argv[1]
    if c=='folhas':
        for b in map(int,sys.argv[2]):folha(b-1)
    elif c=='frame0':quadro(0,1920,1080).save(Q+'frame0.png')
    else:globals()[c]()
