import json,numpy as np,torch,torch.nn.functional as F
D='avatar/lib/g2/'
MAN=json.load(open(D+'age_gender_model-weights_manifest.json'))
def lire(f=D+'age_gender_model.bin'):
    b=open(f,'rb').read();o=0;P={}
    for g in MAN:
        for w in g['weights']:
            n=int(np.prod(w['shape']));q=w.get('quantization')
            if q:a=np.frombuffer(b,np.uint8,n,o).astype(np.float32)*q['scale']+q['min'];o+=n
            else:a=np.frombuffer(b,np.float32,n,o).copy();o+=4*n
            a=torch.tensor(a.reshape(w['shape']),dtype=torch.float32)
            if a.ndim==4:a=a.permute(2,3,0,1) if 'depthwise' in w['name'] else a.permute(3,2,0,1)
            P[w['name']]=a.contiguous()
    return P
def same(x,k,s):
    h=x.shape[-1];p=max((-(-h//s)-1)*s+k-h,0);return F.pad(x,(p//2,p-p//2,p//2,p-p//2)) if p else x
def ds(x,P,n):
    d=P[n+'/depthwise_filter'];x=F.conv2d(x,d.reshape(-1,1,3,3),padding=1,groups=x.shape[1]);return F.conv2d(x,P[n+'/pointwise_filter'],P[n+'/bias'])
def red(x,P,n,act=True):
    o=F.relu(x) if act else x;o=ds(o,P,n+'/separable_conv0');o=ds(F.relu(o),P,n+'/separable_conv1');h=o.shape[-1];p=max((-(-h//2)-1)*2+3-h,0)
    o=F.max_pool2d(F.pad(o,(p//2,p-p//2,p//2,p-p//2),value=-1e9),3,2);return o+F.conv2d(x,P[n+'/expansion_conv/filters'],P[n+'/expansion_conv/bias'],stride=2)
M=torch.tensor([122.782,117.001,104.298]).view(1,3,1,1)
def traits(P,x):
    x=(x-M)/255;o=F.relu(F.conv2d(same(x,3,2),P['entry_flow/conv_in/filters'],P['entry_flow/conv_in/bias'],stride=2));o=red(o,P,'entry_flow/reduction_block_0',False);o=red(o,P,'entry_flow/reduction_block_1')
    for i in range(2):
        y=o
        for k in range(3):y=ds(F.relu(y),P,f'middle_flow/main_block_{i}/separable_conv{k}')
        o=o+y
    o=red(o,P,'exit_flow/reduction_block');return F.relu(ds(o,P,'exit_flow/separable_conv')).mean((2,3))
def tetes(P,x):
    f=traits(P,x);l=f@P['fc/gender/weights']+P['fc/gender/bias'];return l[:,1]-l[:,0],(f@P['fc/age/weights'])[:,0]+P['fc/age/bias'][0]
