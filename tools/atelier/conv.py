import json,gzip,numpy as np,sys,os
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as nd
P=os.environ.get('VRMAK','vrm-avatar-maker')+'/web/assets/'
T={'f':'<f4','I':'<u4','h':'<i2','H':'<u2'}
def charge(p):
    L=json.load(open(P+p+'.json'));b=gzip.open(P+p+'.bin.gz').read()
    def v(k):
        o,n,t,*f=L['layout'][k]
        raw=np.frombuffer(b,np.uint8,n*int(T[t][2]),o)
        if f and f[0] in('planes','xyz'):
            a=(raw[:n].astype('<u2')|(raw[n:2*n].astype('<u2')<<8)).astype('<u2')
            if f[0]=='xyz':a=a.reshape(3,-1).T.reshape(-1).copy()
            return a.view(T[t])
        return raw.view(T[t])
    return L,v
BI,bv=charge('base');BV=bv('positions').reshape(-1,3).astype(float);BS=bv('source');BIX=bv('indices').reshape(-1,3)
def objet(id):
    L,v=charge('items/'+id);n=L['vertexCount'];s=[1,1,1]
    for k,a in enumerate('xyz'):
        if L['scale'].get(a):q=L['scale'][a];s[k]=abs(BV[q[0]][k]-BV[q[1]][k])/q[2]
    r=v('refs').reshape(-1,3);w=v('weights').reshape(-1,3);o=v('offsets').reshape(-1,3)
    V=(BV[r]*w[:,:,None]).sum(1)+o*np.array(s);src=v('source');return V[src],v('indices').reshape(-1,3),v('uv').reshape(-1,2),L
corps=BV[BS]
yeux,_,_,_=objet('low-poly')if os.path.exists(P+'items/low-poly.json') else (None,)*4
def reperes():
    e=yeux[yeux[:,0]>0].mean(0) if yeux is not None else None;H=corps[corps[:,1]>e[1]-.02];top=corps[:,1].max();f=H[(H[:,1]>e[1]+.25*(top-e[1]))]
    return e,top,abs(f[:,0]).max(),f[:,2].max(),f[:,2].min()
R=reperes()
if __name__=='__main__':print('yeux',R)
e,top,hw,zf,zb=R
def pose(V):# vers la tête de pâte : yeux à 0, sommet à 1.3, demi-largeur .98
    sy=1.3/(top-e[1]);sx=.985/hw;q=np.empty_like(V);q[:,0]=V[:,0]*sx;q[:,1]=(V[:,1]-e[1])*sy;zc=(zf+zb)/2;q[:,2]=(V[:,2]-zc)*(1.02/((zf-zb)/2))-.1
    b=q[:,1]<0;q[b,1]*=.92;return q
def points(V,I,uv=None,tex=None,pas=.022,al=.45):
    A,B,C=V[I[:,0]],V[I[:,1]],V[I[:,2]];ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)/2;n=np.ceil(ar/pas**2*1.2).astype(int)+1;k=np.repeat(np.arange(len(I)),n);g=np.random.default_rng(1);u,v=g.random(len(k)),g.random(len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m]
    p=A[k]+(B-A)[k]*u[:,None]+(C-A)[k]*v[:,None]
    if tex is not None:
        a=np.asarray(tex)[:,:,3]/255.;t=uv[I[k,0]]*(1-u-v)[:,None]+uv[I[k,1]]*u[:,None]+uv[I[k,2]]*v[:,None];x=np.clip((t[:,0]%1)*a.shape[1],0,a.shape[1]-1).astype(int);y=np.clip(((1-t[:,1])%1)*a.shape[0],0,a.shape[0]-1).astype(int);p=p[a[y,x]>al]
    return p
BB=np.array([-1.9,-3.05,-1.85,1.9,2.2,1.75])
def volume(p,ep,ferme=.1,lisse=.03,pas=.035,sortie=.055,bb=BB):
    n=[int(np.ceil((bb[i+3]-bb[i])/pas))+1 for i in range(3)];ax=[bb[i]+np.arange(n[i])*pas for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    d=cKDTree(p).query(G,distance_upper_bound=.4)[0];d[np.isinf(d)]=.4;d=d.reshape(n);S=d<ep
    if ferme:r=ferme;S=nd.distance_transform_edt(~S)*pas<r;S=nd.distance_transform_edt(S)*pas>r
    s=nd.distance_transform_edt(~S)*pas-nd.distance_transform_edt(S)*pas
    s=nd.gaussian_filter(np.clip(s,-.3,.3),lisse/pas)
    m=[int(np.floor((bb[i+3]-bb[i])/sortie))+1 for i in range(3)];c=np.stack(np.meshgrid(*[np.arange(m[i])*sortie/pas for i in range(3)],indexing='ij'))
    return nd.map_coordinates(s,c,order=1,mode='nearest'),m
def ecrit(nom,s,m,pas=.055,bb=BB):
    # on ne garde que la boîte utile
    w=np.argwhere(s<.12);a=np.maximum(w.min(0)-1,0);z=np.minimum(w.max(0)+2,s.shape);s=s[a[0]:z[0],a[1]:z[1],a[2]:z[2]]
    q=np.clip(np.round(s/.15*127),-127,127).astype(np.int8).transpose(2,1,0)# x le plus rapide
    h=np.array([*s.shape],'<u2').tobytes()+np.array([*(bb[:3]+a*pas),pas],'<f4').tobytes();d=gzip.compress(h+q.tobytes(),9,mtime=0);open('out/'+nom+'.gz','wb').write(d);return len(d)
