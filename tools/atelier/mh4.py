from mh3 import *
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# nom du jeu : (source, réglages)
G={'long-ondule':('culturalibre_hair_17',{'s':0}),'retro':('culturalibre_hair_12',{'s':0}),'queue-haute':('culturalibre_hair_13',{'queue':1,'s':0}),'court-meche':('culturalibre_hair_14',{'s':0}),
'long-frange':('culturalibre_hair_18',{'fr':.4,'up':.58,'c':1}),'annees-50':('elvs_50s_updo',{'c':1}),'gros-chignon':('elvs_braid_bun',{'c':1}),'tresses-collees':('elvs_braided_rows',{'c':1}),'long-epais':('elvs_daisy_hair',{'c':1}),'tres-long':('elvs_hazel_hair',{'c':1}),
'demi-attache':('elvs_keylth_hair',{'c':1,'axe':'auto'}),'texture':('elvs_maxwell_hair',{'c':1}),'macarons':('elvs_micky_afro',{'c':1}),'carre-raie':('elvs_short_daisy_hair',{'c':1}),
'rideau':('elvs_that_80s_babe_hair',{'c':1}),'crans':('elvs_wavy_bob',{'c':1,'axe':'auto'}),'volume-boucle':('elvs_ashley_may_hair',{'c':1,'axe':'auto'}),'long-balaye':('elvs_adrienne_hair',{'c':1}),'boucles-long':('o4saken_curly01',{'s':0}),
'peigne':('elvs_grump_hair',{'c':1}),'nuage':('cortu_strawberry_cloud_hair',{'c':1}),'carre':('toigo_blunt_bob',{'c':1}),'carre-frange':('toigo_blunt_bob_with_bangs',{'c':1})}
def ecarte(p,haut=.46):
    p=p.copy();s=np.sign(p[:,0]);a=np.abs(p[:,0]);a=np.where(a>1.45,1.45+(a-1.45)*.42,a);p[:,0]=s*np.minimum(a,1.95);y=p[:,1];p[:,1]=np.where(y<-1.9,-1.9+(y+1.9)*.27,y)
    w=ss(.25,.65,p[:,2]);cy=-.12;dy=p[:,1]-cy;ry=np.where(dy>0,haut-cy,1.05);e=np.hypot(p[:,0]/.74,dy/ry)+1e-6;L=1.55;e2=np.where(e<L,1+(e/L)*(L-1),e);k=1+(e2/e-1)*w;k=np.minimum(k,6);p[:,0]*=k;p[:,1]=cy+dy*k
    return p
def points(V,I,uv,tx,pas=.017,al=.35):
    A,B,C=V[I[:,0]],V[I[:,1]],V[I[:,2]];ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)/2;n=np.ceil(ar/pas**2*1.2).astype(int)+1;k=np.repeat(np.arange(len(I)),n);g=np.random.default_rng(1);u,v=g.random(len(k)),g.random(len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m]
    p=A[k]+(B-A)[k]*u[:,None]+(C-A)[k]*v[:,None];T0,T1,T2=uv[I[:,0]],uv[I[:,1]],uv[I[:,2]];t=T0[k]*(1-u-v)[:,None]+T1[k]*u[:,None]+T2[k]*v[:,None]
    if tx is not None:
        a=np.asarray(tx)[:,:,3]/255.;x=np.clip((t[:,0]%1)*a.shape[1],0,a.shape[1]-1).astype(int);y=np.clip(((1-t[:,1])%1)*a.shape[0],0,a.shape[0]-1).astype(int);z=a[y,x]>al;p,t,k=p[z],t[z],k[z]
    return p,t,k
def sillons(V,I,uv,k,t,axe=0,per=.17):
    # la coordonnée de texture en travers des mèches donne des rayures qui suivent les cheveux
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    _,q=np.unique(np.round(uv,5),axis=0,return_inverse=True);q=q.reshape(-1);E=q[I];n=q.max()+1
    g=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(n,n));lb=connected_components(g,directed=False)[1][E[:,0]]
    e1,e2=V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]];d1,d2=uv[I[:,1]]-uv[I[:,0]],uv[I[:,2]]-uv[I[:,0]];D=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];D=np.where(np.abs(D)<1e-12,1e-12,D)
    Pu=(e1*d2[:,1:2]-e2*d1[:,1:2])/D[:,None];Pv=(e2*d1[:,0:1]-e1*d2[:,0:1])/D[:,None];S=np.linalg.norm(Pu if axe==0 else Pv,axis=1)
    if axe=='auto':
        M=(V[I[:,0]]+V[I[:,1]]+V[I[:,2]])/3;N=np.cross(e1,e2);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;W=M-np.array([0,1.4,-.2]);W-=N*(W*N).sum(1)[:,None];W/=np.linalg.norm(W,axis=1)[:,None]+1e-9;co=lambda P:np.abs((P*W).sum(1))/(np.linalg.norm(P,axis=1)+1e-9);aa=np.linalg.norm(np.cross(e1,e2),axis=1);nc=lb.max()+1;sw=np.bincount(lb,co(Pu)*aa,nc)>np.bincount(lb,co(Pv)*aa,nc);T=sw[lb];S=np.where(T,np.linalg.norm(Pv,axis=1),np.linalg.norm(Pu,axis=1))
    ar=np.linalg.norm(np.cross(e1,e2),axis=1);r=np.zeros(len(k));m=np.zeros(lb.max()+1)
    for c in range(lb.max()+1):
        w=np.where(lb==c)[0];o=w[np.argsort(S[w])];cu=np.cumsum(ar[o]);m[c]=S[o[np.searchsorted(cu,cu[-1]/2)]] if cu[-1]>0 else 1
    f=(np.where(T[k],t[:,1],t[:,0]) if axe=='auto' else t[:,axe])*m[lb[k]]/per;return 1-2*np.abs(np.cos(np.pi*f))**6
def un(n):
    src,o=G[n];q=[x for x in LL if x['nom']==src][0];V,I,uv,tx=lire(q);p,t,k=points(V,I,uv,tx,.017,.35 if o.get('c') else .5)
    if o.get('up'):
        w=ss(.3,.6,p[:,2])*ss(.95,.7,np.abs(p[:,0]));p[:,1]=np.where(p[:,1]<1.5,p[:,1]*(1-w)+w*(1.5-(1.5-p[:,1])*o['up']),p[:,1])
    if o.get('queue'):
        w=np.maximum(0,-1.2-p[:,2]);p[:,0]+=w*.75;p[:,1]+=w*.35;p[:,2]+=w*.55
    dis=None
    if o.get('s',1):
        f=sillons(V,I,uv,k,t,o.get('axe',0),o.get('per',.17))*o.get('amp',.02);kk=np.random.default_rng(0).permutation(len(p))[:220000]
    p=ecarte(p,o.get('fr',.46))
    if o.get('s',1):dis=(p[kk],f[kk])
    s,h,bb=volume2(p,.036 if o.get('c') else .028,dis,ferme=.09 if o.get('c') else .05,lisse=.03,sortie=.044);return n,ecrit('g-'+n,s,None,h,bb)//1024
LL=json.load(open('mh/liste.json'))
if __name__=='__main__':
    from multiprocessing import Pool
    K=[k for k in G if len(sys.argv)<2 or k in sys.argv[1].split(',')]
    with Pool(4) as po:
        for r in [po.apply_async(un,(k,)) for k in K]:
            try:print(*r.get(),flush=True)
            except Exception as e:print('ERR',repr(e)[:200])
