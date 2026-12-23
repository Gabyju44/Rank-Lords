import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from conv import *;from tout2 import lumi_pts,volume2,ecrit
import zipfile,io,json,re
Image.MAX_IMAGE_PIXELS=None
def lire(o):
    z=zipfile.ZipFile('mh/'+o['zip']);V=[];U=[];F=[];FT=[]
    for l in z.read(o['obj'][0]).decode('utf8','ignore').splitlines():
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':U.append([float(x) for x in p[1:3]])
        elif p[0]=='f':
            q=[c.split('/') for c in p[1:]];i=[int(c[0])-1 for c in q];t=[int(c[1])-1 if len(c)>1 and c[1] else 0 for c in q]
            for k in range(1,len(i)-1):F.append([i[0],i[k],i[k+1]]);FT.append([t[0],t[k],t[k+1]])
    V=np.array(V);U=np.array(U) if U else np.zeros((1,2));F=np.array(F);FT=np.array(FT)
    n=[q for q in z.namelist() if q.startswith(o['dir']+'/') and q.endswith('.mhclo')][0];t=z.read(n).decode('utf8','ignore');sc=[1,1,1]
    for k,a in enumerate('xyz'):
        m=re.search(a+r'_scale\s+(\d+)\s+(\d+)\s+([\d.]+)',t)
        if m:sc[k]=abs(BV[int(m[1])][k]-BV[int(m[2])][k])/float(m[3])
    R=[];on=False
    for l in t.splitlines():
        p=l.split()
        if p and p[0]=='verts':on=True;continue
        if on:
            if len(p)==9:
                try:R.append([float(x) for x in p])
                except ValueError:break
            elif len(p)==1 and p[0].isdigit():R.append([float(p[0])]*3+[1,0,0,0,0,0])
            elif p:break
    if len(R)==len(V):
        R=np.array(R);V=(BV[R[:,:3].astype(int)]*R[:,3:6,None]).sum(1)+R[:,6:]*np.array(sc)
    else:print(o['nom'],'verts',len(R),len(V))
    m=re.search(r'(?m)^material\s+(\S+)',t);tx=None
    if m:
        mm=[q for q in z.namelist() if q.startswith(o['dir']+'/') and q.split('/')[-1].lower()==m[1].split('/')[-1].lower()]
        if mm:
            d=re.search(r'(?m)^diffuseTexture\s+(.+)$',z.read(mm[0]).decode('utf8','ignore'))
            if d:
                g=[q for q in z.namelist() if q.startswith(o['dir']+'/') and q.split('/')[-1]==d[1].strip().split('/')[-1]]
                if g:
                    try:tx=Image.open(io.BytesIO(z.read(g[0]))).convert('RGBA');tx.thumbnail((1024,1024))
                    except Exception:tx=None;print(o['nom'],'sans texture',z.read(g[0])[:12])
    # un sommet par coin, pour les coordonnées de texture
    return pose(V[F.reshape(-1)]),np.arange(F.size).reshape(-1,3),U[np.clip(FT.reshape(-1),0,len(U)-1)],tx
def fait(o,ep=.026,ferme=.045,lisse=.028,sortie=.044,al=.5,nom=None):
    V,I,uv,tx=lire(o);p,_=lumi_pts(V,I,uv,tx if tx is not None else None,.018,al)
    s,h,bb=volume2(p,ep,ferme=ferme,lisse=lisse,sortie=sortie);n=nom or 'n-'+o['nom'];return n,ecrit(n,s,None,h,bb)//1024,'Ko',V.min(0).round(1).tolist(),V.max(0).round(1).tolist()
if __name__=='__main__':
    from multiprocessing import Pool
    L=json.load(open('mh/liste.json'))
    with Pool(4) as po:
        for o,x in [(o,po.apply_async(fait,(o,))) for o in L]:
            try:print(*x.get(),flush=True)
            except Exception as e:print('ERR',o['nom'],repr(e)[:200],flush=True)
