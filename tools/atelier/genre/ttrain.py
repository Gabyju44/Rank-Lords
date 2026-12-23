import sys,time,os,math,copy
from tnet import *
T=float(sys.argv[1]);LR=float(sys.argv[2]);CK=sys.argv[3];N=int(sys.argv[4]);torch.set_num_threads(4);torch.set_flush_denormal(True)
D=np.load('data.npz');X=torch.tensor(D['X']).permute(0,3,1,2);y=D['y'];s=D['s'];tr=np.where((s=='train')&np.load('garde.npy'))[0];va=np.where(s!='train')[0];g=np.load('gy.npz');GX=torch.tensor(g['X']).permute(0,3,1,2);gy=g['y'];P0=lire()
def vue(x,sc,an=None,dx=None,dy=None,fl=None):
    n=len(x);z=torch.zeros(n);an=z if an is None else an;dx=z if dx is None else dx;dy=z if dy is None else dy;fl=torch.ones(n) if fl is None else fl;sc=torch.full((n,),float(sc)) if not torch.is_tensor(sc) else sc;k=sc/2.05;c,si=torch.cos(an),torch.sin(an)
    A=torch.stack([torch.stack([k*c*fl,-k*si,dx],1),torch.stack([k*si*fl,k*c,dy],1)],1);return F.grid_sample(x.float(),F.affine_grid(A,(n,3,112,112),align_corners=False),align_corners=False,padding_mode='border')
@torch.no_grad()
def tout(P,X):return np.concatenate([torch.stack([tetes(P,vue(X[i:i+128],a))[0] for a in(1.15,1.35,1.8)],1).numpy() for i in range(0,len(X),128)])
def bilan(P,nom):
    o=[]
    for X_,y_ in((X[va],y[va]),(GX,gy)):
        z=tout(P,X_)
        for w in((.65,.35,0),(.4,.3,.3)):q=z@np.array(w);o.append('%.3f (F %.3f H %.3f)'%(((q>0)==(y_>0)).mean(),(q[y_>0]>0).mean(),(q[y_<0]<0).mean()))
    print(nom,'| valid',o[0],'/',o[1],'| examen',o[2],'/',o[3],flush=True)
if __name__=='__main__':
    if os.path.exists(CK):P,E,sd,it=torch.load(CK,weights_only=False)
    else:P,E,sd,it=lire(),lire(),None,0;print(len(tr),len(va),len(gy));bilan(P0,'avant')
    for v in P.values():v.requires_grad_(True)
    op=torch.optim.AdamW(P.values(),lr=LR,weight_decay=2e-3)
    if sd:op.load_state_dict(sd)
    WF=torch.tensor(float((y[tr]<0).sum()/(y[tr]>0).sum()));t0=time.time();r=np.random.default_rng(it);torch.manual_seed(it);L=[]
    while time.time()-t0<T and it<N:
        for q in op.param_groups:q['lr']=LR*min(1,(it+1)/100)*(.02+.98*(1+math.cos(math.pi*it/N))/2)
        b=r.choice(tr,64);n=64;R=torch.randn;x=vue(X[b],torch.exp(torch.rand(n)*math.log(1.95/1.02)+math.log(1.02)),R(n)*.1,R(n)*.04,R(n)*.04,torch.where(torch.rand(n)<.5,-1.,1.))
        x=x*torch.exp(R(n,1,1,1)*.22)*torch.exp(R(n,3,1,1)*.05);m=x.mean((2,3),keepdim=True);x=((x-m)*torch.exp(R(n,1,1,1)*.2)+m).clamp(0,255)
        for i in range(0,n,3):
            a,c=np.random.randint(0,90,2);h,w=np.random.randint(10,36,2);x[i,:,a:a+h,c:c+w]=m[i]
        t=torch.tensor((y[b]>0).astype(np.float32));x=x.contiguous(memory_format=torch.channels_last);z,a=tetes(P,x)
        with torch.no_grad():a0=tetes(P0,x)[1]
        l=(torch.where(t>0,WF,1.)*F.binary_cross_entropy_with_logits(z,t*.94+.03,reduction='none')).mean()+.0015*((a-a0)**2).mean();op.zero_grad();l.backward();torch.nn.utils.clip_grad_norm_(P.values(),1.);op.step();it+=1;L.append(l.item())
        with torch.no_grad():
            for k in E:E[k].mul_(.995).add_(P[k],alpha=.005)
        if it%400==0:bilan(E,f'{it} perte {np.mean(L[-300:]):.3f} {time.time()-t0:.0f}s')
    torch.save(({k:v.detach() for k,v in P.items()},E,op.state_dict(),it),CK);print('à',it,'en',round(time.time()-t0),'s')
