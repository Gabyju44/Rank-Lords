"""Refabrique avatar/appris.js. Demande numpy et scikit-learn. À lancer depuis la racine du projet.
Entrées, à préparer hors du dépôt (jamais de photo ici) :
  tr*.jsonl : une ligne par visage [photo, cadre, étiquettes parmi lun/sol/bar, yeux(), bas3(), visage tourné 0..1]
  fix.json  : corrections d'étiquettes faites à l'œil {classe: {"photo_x": vrai ou faux}}
Les photos d'essai venaient d'Open Images (licence CC BY)."""
import json,glob,numpy as np,sys
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import roc_auc_score
R=[json.loads(l) for f in sorted(glob.glob('tr?.jsonl')) for l in open(f)]
print(len(R))
Y=np.array([r[3] for r in R]);B=np.array([r[4] for r in R]);T=np.array([r[5] for r in R]);t=[r[2] for r in R]
def mY(X):  # miroir gauche-droite
    X=X.reshape(-1,6,14,8)[:,:,::-1];return X[:,:,:,[0,7,6,5,4,3,2,1]].reshape(len(X),-1)
def mB(X):return X.reshape(-1,8,10,4)[:,:,::-1].reshape(len(X),-1)
lun=np.array(['lun' in x or 'sol' in x for x in t]);sol=np.array(['sol' in x for x in t]);bar=np.array(['bar' in x for x in t])
def fit(X,M,y,C,nom,sel=None):
    sel=np.ones(len(y),bool) if sel is None else sel;X,y=X[sel],y[sel];S=(X+M(X))/2 if False else X
    mu,sd=X.mean(0),X.std(0)+.05;Z=(X-mu)/sd;Zm=(M(X)-mu)/sd;out=np.zeros(len(y))
    for a,b in StratifiedKFold(5,shuffle=True,random_state=0).split(Z,y):
        c=LogisticRegression(C=C,max_iter=400,class_weight='balanced').fit(np.r_[Z[a],Zm[a]],np.r_[y[a],y[a]]);out[b]=c.decision_function(Z[b])
    print(nom,'C',C,'AUC %.3f'%roc_auc_score(y,out),'pos',y.sum(),'/',len(y),*['| seuil %.1f rappel %.2f faux %.3f'%(s,(out[y]>s).mean(),(out[~y]>s).mean()) for s in(0,1,2)])
    c=LogisticRegression(C=C,max_iter=600,class_weight='balanced').fit(np.r_[Z,Zm],np.r_[y,y]);w=c.coef_[0]/sd;return w,c.intercept_[0]-(w*mu).sum(),out,sel
import base64
FX=json.load(open('fix.json'));cle=[r[0]+'_%.3f'%r[1][0] for r in R];f=T<.75
def fx(k,y):
    y=y.copy()
    for i,c in enumerate(cle):
        if c in FX.get(k,{}):y[i]=FX[k][c]
    return y
L_=fx('lun',lun);B_=fx('bar',bar);o={}
for k,X,M,y,C,s in(('lun',Y,mY,L_,.002,f),('sol',Y,mY,sol,.002,f&L_),('bar',B,mB,B_,.02,f)):
    w,b,out,_=fit(X,M,y,C,k,s);w=(w+M(w[None])[0])/2;m=abs(w).max();q=np.round(w/m*127).astype(np.int8)
    p=X[s]@(q*m/127)+b;print(' après arrondi',np.corrcoef(p,X[s]@w+b)[0,1]);o[k]=[round(float(m/127),7),round(float(b),4),base64.b64encode(q.tobytes()).decode()]
open('avatar/appris.js','w').write('/* Petits détecteurs appris sur environ 4 000 visages (tools/apprendre.py) : lunettes, verres foncés, barbe ou moustache.\n   Score > 0 : plutôt oui. Aucune photo ici, seulement des coefficients. */\nconst P='+json.dumps(o)+';\nconst W={};\nexport const score=(k,v)=>{const[e,b,t]=P[k];W[k]||=Int8Array.from(atob(t),c=>c.charCodeAt(0)<<24>>24);let s=0;for(let i=0;i<v.length;i++)s+=v[i]*W[k][i];return s*e+b};\n')
