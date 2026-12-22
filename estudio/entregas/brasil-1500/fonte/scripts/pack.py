# junta metadados e "sangra" a cor nas bordas transparentes
import json,glob,sys,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as E
from concurrent.futures import ProcessPoolExecutor as X
S,D=sys.argv[1:3]
def go(k):
    A=np.asarray(Image.open(f'{S}/{k}_a.png').convert('RGBA')); al=A[...,3]; i=E(al<140,return_distances=False,return_indices=True)
    for n in 'apn':
        I=np.asarray(Image.open(f'{S}/{k}_{n}.png').convert('RGBA'))[...,:3][i[0],i[1]]; a=al if n=='a' else np.full_like(al,255); Image.fromarray(np.dstack([I,a])).save(f'{D}/{k}_{n}.png')
m={}
for f in glob.glob(f'{S}/meta_*.json'): m.update(json.load(open(f)))
json.dump(m,open(f'{D}/meta.json','w'))
with X(4) as ex: list(ex.map(go,m.keys()))
print(len(m))
