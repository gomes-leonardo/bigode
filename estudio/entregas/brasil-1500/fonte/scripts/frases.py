import re
U='roteiro-com-tempos.txt'
def frases():
    L=[]
    for l in open(U,encoding='utf8'):
        m=re.match(r'^(\d+):(\d\d\.\d\d)\s+\[B(\d)\]\s+(.*\S)',l)
        if m: L.append([int(m[1])*60+float(m[2]),int(m[3]),m[4],l.rstrip('\n')])
    for i,f in enumerate(L):
        nx=L[i+1][0] if i+1<len(L) else 582.28
        f.append(min(nx-.12,f[0]+len(f[2])/13.2+.15))
    return L
if __name__=='__main__':
    L=frases(); print(len(L),L[0],L[-1])
    open('entrega/qa/frases-com-tempo.txt','w').write('\n'.join(f[3] for f in L)+'\n')
