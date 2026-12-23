import sys,json
from tnet import *
ck,sortie=sys.argv[1],sys.argv[2];E=torch.load(ck,weights_only=False)[1] if ck.endswith('.pt') else None
man=json.loads(json.dumps(MAN));b=b''
for g in man:
    for w in g['weights']:
        a=E[w['name']]
        if a.ndim==4:a=a.permute(2,3,0,1) if 'depthwise' in w['name'] else a.permute(2,3,1,0)
        a=a.numpy().astype(np.float32);assert list(a.shape)==w['shape'],(w['name'],a.shape,w['shape'])
        if w.get('quantization'):
            lo,hi=float(a.min()),float(a.max());sc=(hi-lo)/255 or 1.;z=round(-lo/sc);w['quantization']={'dtype':'uint8','scale':sc,'min':-z*sc};b+=np.clip(np.round(a/sc)+z,0,255).astype(np.uint8).tobytes()
        else:b+=a.tobytes()
open(sortie+'/age_gender_model.bin','wb').write(b);json.dump(man,open(sortie+'/age_gender_model-weights_manifest.json','w'),separators=(',',':'));print(len(b))
