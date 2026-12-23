from conv import *
import trimesh,glob,sys,time
def relief(p,l,amp):# rayures peintes sur la texture -> sillons, à l'échelle de nos stries
    t=cKDTree(p);k=np.random.default_rng(0).permutation(len(p))[:60000];q=p[k];lq=l[k];t=cKDTree(q)
    a=np.array([lq[i].mean() for i in t.query_ball_point(q,.022)]);b=np.array([lq[i].mean() for i in t.query_ball_point(q,.1)]);d=a-b;d/=d.std()+1e-6;return q,np.clip(d,-1.6,1.6)*amp
def volume2(p,ep,disp=None,ferme=.09,lisse=.024,pas=.03,sortie=.046,coupe=None):
    lo=np.maximum(p.min(0)-.2,[-2.1,-3.05,-2.2]);hi=np.minimum(p.max(0)+.2,[2.1,2.75,1.9]);p2=p[(p>lo-.1).all(1)&(p<hi+.1).all(1)]
    n=[int(np.ceil((hi[i]-lo[i])/pas))+1 for i in range(3)];G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*pas for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    d,_=cKDTree(p2).query(G,distance_upper_bound=.35);d[np.isinf(d)]=.35;d=d-ep;d=d.reshape(n);S=d<0
    F=nd.distance_transform_edt(~S)*pas<ferme;F=nd.distance_transform_edt(F)*pas>ferme;F|=S;F=nd.binary_fill_holes(F)
    s=np.where(F,-nd.distance_transform_edt(F)*pas,nd.distance_transform_edt(~F)*pas);s=np.where((~F)&(d>0),np.minimum(d,s+pas),s)
    s=nd.gaussian_filter(np.clip(s,-.3,.3),lisse/pas)
    if disp is not None:
        dd,j=cKDTree(disp[0]).query(G,distance_upper_bound=.2);v=np.where(np.isinf(dd),0,disp[1][np.minimum(j,len(disp[1])-1)]).reshape(n);v=nd.gaussian_filter(v,.6);s=s-v*np.exp(-(s/.06)**2)
    m=[int(np.floor((hi[i]-lo[i])/sortie))+1 for i in range(3)];c=np.stack(np.meshgrid(*[np.arange(m[i])*sortie/pas for i in range(3)],indexing='ij'))
    r=nd.map_coordinates(s,c,order=1,mode='nearest');bb=np.r_[lo,hi];return r,sortie,bb
def lumi_pts(V,I,uv,tex,pas=.018,al=.45):
    A,B,C=V[I[:,0]],V[I[:,1]],V[I[:,2]];ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)/2;n=np.ceil(ar/pas**2*1.2).astype(int)+1;k=np.repeat(np.arange(len(I)),n);g=np.random.default_rng(1);u,v=g.random(len(k)),g.random(len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m]
    p=A[k]+(B-A)[k]*u[:,None]+(C-A)[k]*v[:,None]
    if tex is None:return p,None
    a=np.asarray(tex)/255.;t=uv[I[k,0]]*(1-u-v)[:,None]+uv[I[k,1]]*u[:,None]+uv[I[k,2]]*v[:,None];x=np.clip((t[:,0]%1)*a.shape[1],0,a.shape[1]-1).astype(int);y=np.clip(((1-t[:,1])%1)*a.shape[0],0,a.shape[0]-1).astype(int);q=a[y,x];z=q[:,3]>al;return p[z],q[z,:3]@[.3,.59,.11]
MH={'short01':('mh-court-1',.05),'short02':('mh-court-2',.05),'short03':('mh-meche',.055),'short04':('mh-ras',.045),'culturalibre_hair_05':('mh-couches',.042),'cortu_short_messy_hair':('mh-decoiffe',.045),'cortu_strawberry_cloud_hair':('mh-nuage',.055),'bob02':('mh-carre-raie',.045),'toigo_blunt_bob':('mh-carre',.045),'toigo_blunt_bob_with_bangs':('mh-carre-frange',.045),'toigo_curled_under_bob':('mh-carre-rond',.045),'toigo_curled_under_bob_with_bangs':('mh-carre-rond-frange',.045),'toigo_inverted_bob':('mh-carre-plongeant',.045),'cortu_straight_bangs':('mh-long-frange',.045),'faydaen_hair_1':('mh-attaches',.045),'long01':('mh-long',.045),'ponytail01':('mh-queue',.05)}
def mh(k):
    n,ep=MH[k];V,I,uv,L=objet(k);f=P+'textures/'+k+'.webp';tx=Image.open(f).convert('RGBA');p,l=lumi_pts(pose(V),I,uv,tx);s,h,bb=volume2(p,ep,relief(p,l,.012));return n,ecrit(n,s,None,h,bb)
def scene(f):
    s=trimesh.load(f);G=[]
    for x in s.graph.nodes_geometry:
        M,g=s.graph[x];m=s.geometry[g].copy();m.apply_transform(M);G.append((getattr(m.visual.material,'name',''),m))
    return G
YM,YF=1.697,1.692
def poseq(V,F):
    top,ey,w,zc,hz=(1.815,YF,.0915,.053,.112) if F else (1.83,YM,.097,.05,.118);q=np.empty_like(V);q[:,0]=(V[:,0]-(0 if F else 0))/w*.985;q[:,1]=(V[:,1]-ey)/(top-ey)*1.3;q[:,2]=(V[:,2]-zc)/hz*1.02-.1;b=q[:,1]<0;q[b,1]*=.92;return q
R0='Ducz.CharacterCreator/public/models/'
QT=[('Female/Casual','q-carre-cote',r'^Hair'),('Female/Formal','q-chignon',r'^Red$'),('Female/SciFi','q-garconne',r'^Hair|Blue'),('Female/Soldier','q-mi-long',r'^Hair'),('Female/Witch','q-long',r'^Hair'),('Male/Adventurer','q-mi-long-h',r'^Hair'),('Male/Beach','q-piques',r'^Hair'),('Male/Casual_2','q-arriere',r'^Hair'),('Male/Casual_Hoodie','q-ebouriffe',r'^Hair'),('Male/King','q-boucle-court',r'^Hair'),('Male/Punk','q-crete',r'^Red$'),('Male/Suit','q-balaye',r'^Hair')]
import re
def quat(j):
    f,n,rx=QT[j];F=f.startswith('F');P_=[];info=[]
    for a,m in scene(R0+f+'.glb'):
        if not re.search(rx,a) or m.bounds[1][1]<1.6:continue
        m=m.copy();m.merge_vertices(merge_tex=True,merge_norm=True)
        for c in m.split(only_watertight=False):
            v=poseq(c.vertices,F);lo,hi=v.min(0),v.max(0);ce=(lo+hi)/2
            sourcil=hi[1]-lo[1]<.35 and .05<ce[1]<.75 and ce[2]>.55;barbe=ce[1]<-.35 and lo[2]>-.1 and abs(ce[0])<.3;loin=hi[1]<-.6 or (not F and hi[1]<.27 and lo[1]<-.75 and lo[2]>-.15)
            info.append((len(c.faces),lo.round(1).tolist(),hi.round(1).tolist(),'S' if sourcil else 'B' if barbe else ''))
            if sourcil or barbe or loin:continue
            p,_=lumi_pts(v,c.faces,None,None);P_.append(p)
    if not P_:return n,'vide '+str(info)
    p=np.vstack(P_);s,h,bb=volume2(p,.03,ferme=.05,lisse=.034);return n,ecrit(n,s,None,h,bb),info[:12]
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as po:
        a=[po.apply_async(mh,(k,)) for k in MH]+[po.apply_async(quat,(j,)) for j in range(len(QT))]
        for x in a:
            try:print(x.get(),flush=True)
            except Exception as e:print('ERR',repr(e)[:200])
