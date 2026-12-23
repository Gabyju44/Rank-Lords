import json,numpy as np,os
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import roc_auc_score
A=json.load(open('att.json'));I=[];X=[];y=[];M=[]
for k,v in A.items():
    q=json.load(open(f'att/{k}.json'))
    if not q or q['m']['coiffe']:continue
    I.append(k);X.append(q['ft']);y.append(v);M.append(q['m'])
X=np.array(X,float);y=np.array(y);print(X.shape,y.sum())
C2=np.array([(m['coupe']['c'][2]) for m in M]);lo=np.array([bool(m['long']) for m in M]);print('règle actuelle (pas long et c2<=1.03) : rappel %.2f faux %.2f'%((~lo&(C2<=1.03))[y==1].mean(),(~lo&(C2<=1.03))[y==0].mean()),'| longs pris chez attachés %.2f'%lo[y==1].mean())
cu=np.array([m['curl'] for m in M]);print('bouclés chez attachés %.2f chez lâchés %.2f'%((cu>.35)[y==1].mean(),(cu>.35)[y==0].mean()))
for C in(.003,.01,.03,.1,.3):
    r=[]
    for s in range(4):
        o=np.zeros(len(y))
        for a,b in StratifiedKFold(5,shuffle=True,random_state=s).split(X,y):
            o[b]=LogisticRegression(C=C,max_iter=2000,class_weight='balanced').fit(X[a],y[a]).decision_function(X[b])
        r.append([roc_auc_score(y,o)]+[f for t in(0,.4,.8) for f in((o[y==1]>t).mean(),(o[y==0]>t).mean())])
    print(C,np.mean(r,0).round(3))
w=LogisticRegression(C=.03,max_iter=2000,class_weight='balanced').fit(X,y).coef_[0].reshape(13,6,2);print('moyenne (bas -> haut)');print((w.sum(2)*100).round().astype(int)[::-1])
