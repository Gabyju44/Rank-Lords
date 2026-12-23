/* Mesure un visage sur une photo, sur le téléphone : rien n'est envoyé. */
import{FaceLandmarker,ImageSegmenter,FilesetResolver}from"./lib/vision_bundle.mjs";
import{N,PTS}from"./buste.js";
const ici=f=>new URL("./lib/"+f,import.meta.url).href,TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
let outils;
const allure=async()=>{const G=await import("./lib/genre.mjs");await G.tf.setBackend("cpu");await G.tf.ready();await G.nets.ageGenderNet.loadFromUri(new URL("./lib",import.meta.url).href);return G};
export const charge=()=>outils||=(async()=>{const w={wasmLoaderPath:ici("vision_wasm_internal.js"),wasmBinaryPath:ici("vision_wasm_internal.wasm")};
 const f=await FaceLandmarker.createFromOptions(w,{baseOptions:{modelAssetPath:ici("face.task"),delegate:"CPU"},runningMode:"IMAGE",numFaces:4,minFaceDetectionConfidence:.4,outputFaceBlendshapes:true});
 const[g,h,q]=await Promise.all([allure().catch(()=>null),...["hair.tflite","personne.tflite"].map(n=>ImageSegmenter.createFromOptions(w,{baseOptions:{modelAssetPath:ici(n),delegate:"CPU"},runningMode:"IMAGE",outputCategoryMask:false,outputConfidenceMasks:true}))]);return{f,h,q,g}})().catch(e=>{outils=null;throw e});
const max1=v=>Math.max(1,v),med=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]??0},lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
const median=l=>l.length?[0,1,2].map(i=>med(l.map(c=>c[i]))):null;

export async function analyse(img){const{f,h,q,g:G}=await charge();
 let p=null,bs,W=img.width,Hh=img.height;const res=f.detect(img);
 // le plus grand visage de la photo
 let best=0;res.faceLandmarks.forEach((l,i)=>{const d=Math.hypot((l[234].x-l[454].x)*W,(l[234].y-l[454].y)*Hh);if(d>best){best=d;p=l;bs=res.faceBlendshapes[i]?.categories}});
 if(!p)return null;
 const P=i=>[p[i].x*W,p[i].y*Hh],u=best/2,a=P(33),b=P(263),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),o=P(168),co=Math.cos(rot),si=Math.sin(rot);
 // repère du visage : x vers la droite, y vers le haut, unité = demi-largeur ; centré entre les tempes
 const c0=(P(234)[0]+P(454)[0])/2-o[0],loc=i=>{const[x,y]=P(i),X=x-o[0],Y=y-o[1];return[(X*co+Y*si)/u,-(-X*si+Y*co)/u]},cx=(loc(234)[0]+loc(454)[0])/2,L=i=>{const q=loc(i);return[q[0]-cx,q[1]]};
 // allure féminine (+1) ou masculine (-1), pour marquer les traits du personnage ; 0 si le modèle manque ou hésite
 let genre=0,age=30;if(G)try{let t=0;const mx=(P(234)[0]+P(454)[0]+P(10)[0]+P(152)[0])/4,my=(P(234)[1]+P(454)[1]+P(10)[1]+P(152)[1])/4;for(const[s,w]of[[1.15,.65],[1.35,.35]]){const c=document.createElement("canvas");c.width=c.height=160;const g=c.getContext("2d"),k=80/(u*s);g.translate(80,80);g.scale(k,k);g.rotate(-rot);g.drawImage(img,-mx,-my);const v=await G.nets.ageGenderNet.predictAgeAndGender(c);if(s<1.2)age=Math.round(v.age);t+=w*(v.gender==="female"?v.genderProbability:1-v.genderProbability)}genre=cl((t-.5)*4,-1,1)}catch(e){console.warn("allure",e)}
 // écarts au visage moyen, dans un repère 3D attaché à la tête : la photo peut être un peu de travers
 const pts=(()=>{const Q=i=>[p[i].x*W,-p[i].y*Hh,-p[i].z*W],mn=(a,b)=>a.map((v,i)=>v-b[i]),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],un=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},xx=un(mn(Q(454),Q(234)));let yy=mn(Q(10),Q(152));yy=un(mn(yy,xx.map(v=>v*d(xx,yy))));const zz=[xx[1]*yy[2]-xx[2]*yy[1],xx[2]*yy[0]-xx[0]*yy[2],xx[0]*yy[1]-xx[1]*yy[0]],O=Q(168),e=Math.hypot(...mn(Q(454),Q(234)))/2,f=i=>{const q=mn(Q(i),O);return[d(q,xx)/e,d(q,yy)/e,d(q,zz)/e]};
  return PTS.flatMap(([l,r,x,y,z])=>{const a=f(l),b=f(r);return[l===r?0:(b[0]-a[0])/2-x,(a[1]+b[1])/2-y,(a[2]+b[2])/2-z].map(v=>Math.round(v*1e3)/1e3)})})();
 // image redressée : 512 px couvrant 4,7 unités, visage au centre
 const S=512,K=S/4.7,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#888";g.fillRect(0,0,S,S);{const f=document.createElement("canvas");f.width=f.height=6;f.getContext("2d").drawImage(img,0,0,6,6);g.drawImage(f,0,0,S,S)}g.translate(S/2-cx*K,S*.42);g.scale(K/u,K/u);g.rotate(-rot);g.drawImage(img,-o[0],-o[1]);
 const px=g.getImageData(0,0,S,S).data,masque=t=>{const r=t.segment(c),l=r.confidenceMasks,k=l[l.length-1],v={w:k.width,h:k.height,d:k.getAsFloat32Array().slice()};r.close?.();return v},ch=masque(h),pe=masque(q),mw=ch.w,mh=ch.h,mask=ch.d;
 // cheveux = chevelure détectée, sur la personne, et reliée au visage (pas le fond ni le voisin)
 const brut=mask.slice(),pix=(i,j)=>{const o=(Math.floor((j+.5)/mh*S)*S+Math.floor((i+.5)/mw*S))*4;return[px[o],px[o+1],px[o+2]]},qui=(i,j)=>pe.d[Math.floor(j/mh*pe.h)*pe.w+Math.floor(i/mw*pe.w)],sur=[];
 for(let j=0;j<mh;j+=3)for(let i=0;i<mw;i+=3)if(brut[j*mw+i]>.85&&qui(i,j)>.85)sur.push(pix(i,j));const teinte=sur.length>30&&median(sur);
 // une mèche au bord, oubliée comme « fond », compte si elle a la couleur de la chevelure
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const k=j*mw+i,v=cl((qui(i,j)-.6)*4);mask[k]*=v<1&&brut[k]>.75&&teinte&&Math.hypot(...pix(i,j).map((q,n)=>q-teinte[n]))<48?1:v}
 {const vu=new Uint8Array(mw*mh),f=[],E=K/S*mw,ox=mw/2,oy=mh*.42;for(let t=0;t<TAU;t+=.03)for(let r=.5;r<1.25;r+=.03){const y=Math.sin(t)*r;if(y<-.5)continue;const i=Math.round(oy-y*E)*mw+Math.round(ox+Math.cos(t)*r*E);if(mask[i]>.5&&!vu[i]){vu[i]=1;f.push(i)}}
  while(f.length){const i=f.pop();for(const k of[i-1,i+1,i-mw,i+mw])if(k>=0&&k<vu.length&&!vu[k]&&mask[k]>.5){vu[k]=1;f.push(k)}}for(let i=0;i<vu.length;i++)if(!vu[i])mask[i]=0}
 const X=x=>S/2+x*K,Y=y=>S*.42-y*K,H=(x,y)=>{const i=Math.round(X(x)/S*mw),j=Math.round(Y(y)/S*mh);return i<0||j<0||i>=mw||j>=mh?0:mask[j*mw+i]};
 // le point est-il dans la photo d'origine ?
 const dans=(x,y)=>{const lx=(x+cx)*u,ly=-y*u,ox=o[0]+lx*co-ly*si,oy=o[1]+lx*si+ly*co;return ox>=0&&oy>=0&&ox<W&&oy<Hh};
 const C=(x,y)=>{const i=(Math.round(Y(y))*S+Math.round(X(x)))*4;return[px[i],px[i+1],px[i+2]]};
 const zone=(x,y,r,t=()=>true)=>{const l=[];for(let i=-r;i<=r;i+=r/6)for(let j=-r;j<=r;j+=r/6)if(dans(x+i,y+j)&&t(x+i,y+j))l.push(C(x+i,y+j));return l};
 const nu=(x,y)=>H(x,y)<.2;
 // photo sous-exposée : on se cale sur ses zones les plus claires, jamais sur la peau
 const cl98=[];for(let i=0;i<S;i+=5)for(let j=0;j<S;j+=5){const x=(i-S/2)/K,y=(S*.42-j)/K;if(dans(x,y))cl98.push(lum(C(x,y)))}cl98.sort((a,b)=>a-b);
 // le blanc des yeux dit la couleur de la lumière : on corrige la teinte, jamais la clarté de la peau
 const bl=[[468,33],[468,133],[473,263],[473,362]].flatMap(([a,b])=>{const p=L(a),q=L(b);return[.5,.58,.66,.74].flatMap(t=>[-.015,0,.015].map(d=>C(mix(p[0],q[0],t),mix(p[1],q[1],t)+d)))}).sort((a,b)=>lum(b)-lum(a)),bo=median(bl.slice(0,12))||[190,190,190],Lo=max1(lum(bo)),de=zone((L(13)[0]+L(14)[0])/2,(L(13)[1]+L(14)[1])/2,.1).sort((a,b)=>lum(b)-lum(a)),clair=cl98[Math.floor(cl98.length*.98)]||205;
 // photo sombre dans son ensemble : le plus clair entre les yeux et les dents sert de blanc
 const ga=Math.max(cl(205/clair,1,1.3),clair<205?cl(180/Math.max(Lo,lum(median(de.slice(0,20))||[0,0,0])),1,1.4):1),wb=bo.map(v=>mix(1,cl(Lo/max1(v),.8,1.25),.3)),cor=v=>{const w=v.map((q,i)=>q*wb[i]),k=ga*lum(v)/max1(lum(w));return w.map(q=>cl(q*k,0,250))};
 // peau : joues et front, sans les reflets ni les ombres
 let sk=[...zone(...L(50),.14,nu),...zone(...L(280),.14,nu),...zone(...L(151),.12,nu),...zone(...L(4),.06)];sk.sort((a,b)=>lum(a)-lum(b));const skin=median(sk.slice(sk.length*.25,sk.length*.75))||[200,150,120],Ls=lum(skin);
 // peau prise pour des cheveux (joue dans l'ombre, tempe) : on l'enlève
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const k=j*mw+i;if(mask[k]>.5){const v=pix(i,j),t=Ls/max1(lum(v));if(t<1.45&&Math.hypot(...v.map((q,n)=>q*t-skin[n]))<Ls*.09&&brut[k]<.9)mask[k]=0}}
 // cheveux : silhouette et ligne d'implantation, direction par direction
 const chin=-L(152)[1],out=[],line=[];let hp=[];
 for(let i=0;i<N;i++){const t=i/N*TAU,cs=Math.cos(t),sn=Math.sin(t);let far=0,near=0,gap=0,edge=false;for(let r=.3;r<2.9;r+=.03){const x=cs*r,y=sn*r;if(!dans(x,y)){edge=r>.8;break}if(H(x,y)>.5){if(!near)near=r;far=r;gap=0}else if(near&&(gap+=.03)>.24)break}
  if(edge&&near&&far>.9)far=Math.max(far,1.32);if(far<.95)near=far=0;out.push(far?cl(far,1.05,2):0);line.push(far?cl(near,.4,1.15):1.15)}
 for(let x=-2;x<=2;x+=.05)for(let y=-2.6;y<=2;y+=.05)if(dans(x,y)&&Math.min(H(x,y),H(x+.1,y),H(x-.1,y),H(x,y+.1),H(x,y-.1))>.85)hp.push(C(x,y));
 // quelques cheveux mal vus sur les côtés : on relie, sinon il reste une houppette
 if(out.filter((v,i)=>v>0&&Math.sin(i/N*TAU)>.3).length>N*.13)out.forEach((v,i)=>{if(!v&&Math.sin(i/N*TAU)>-.02){out[i]=1.1;line[i]=.98}});
 const lisse=(v,k=2)=>v.map((_,i)=>{let s=0,n=0;for(let d=-k;d<=k;d++){const w=k+1-Math.abs(d);s+=v[(i+d+N)%N]*w;n+=w}return s/n});
 const haut=out.filter((v,i)=>v>0&&Math.sin(i/N*TAU)>.3).length,tot=out.filter((_,i)=>Math.sin(i/N*TAU)>.3).length,chauve=haut<tot*.35;
 // cheveux longs : largeur de chaque côté, sous les oreilles
 let long=null;const bas=[0,0];for(const[k,s]of[[0,1],[1,-1]])for(let y=-.6;y>-2.5;y-=.05){let n=0;for(let x=.45;x<1.9;x+=.05)n+=H(s*x,y)>.5;if(n>2)bas[k]=y;else if(y<bas[k]-.25)break}
 const bot=Math.min(...bas);if(!chauve&&Math.max(...bas)<-1){const w=[0,1].map(k=>Array.from({length:14},(_,i)=>{const y=-.05-(i/13)*(-.05-bot),s=k?-1:1;let m=0;for(let x=.4;x<2;x+=.04)if(H(s*x,y)>.5)m=x;return m||(bas[k]>-1?.55:.85)}));long={w:w.map(v=>v.map((_,i)=>cl((v[Math.max(0,i-1)]+v[i]*2+v[Math.min(13,i+1)])/4,.55,1.7))),bot:cl(bot,-2.4,-1.1)}}
 // visage tourné : on rétablit la symétrie ; cheveux courts : rien sous les oreilles
 const tour=cl((Math.abs(L(4)[0])-.1)*4);{const sy=v=>v.map((q,i)=>mix(q,(q+v[(N/2-i+N)%N])/2,tour)),a=sy(out),b=sy(line);a.forEach((v,i)=>{out[i]=v;line[i]=b[i]});if(genre<.3&&tour>.6)long=null;if(!long)out.forEach((v,i)=>{const s=Math.sin(i/N*TAU);if(s<-.3)out[i]=0;else if(s<.3)out[i]=Math.min(v,mix(1.12,1.5,(s+.3)/.6))})}
 hp.sort((a,b)=>lum(a)-lum(b));const br=[...zone(...L(105),.06),...zone(...L(334),.06)].sort((a,b)=>lum(a)-lum(b)),brow=median(br.slice(0,br.length*.4))||[60,40,30];
 // coupe très courte : la peau se voit entre les cheveux, on ne garde que le plus foncé
 if(hp.length<200){hp=[];for(let x=-1.6;x<=1.6;x+=.03)for(let y=-.1;y<=1.8;y+=.03)if(dans(x,y)&&H(x,y)>.6)hp.push(C(x,y));hp.sort((a,b)=>lum(a)-lum(b));hp=hp.slice(0,hp.length*.55)}
 const hair=(hp.length>25&&median(hp.slice(hp.length*.1,hp.length*.65)))||brow;
 // boucles : contraste fin dans la chevelure et contour irrégulier
 let e=0,n=0;for(let x=-1.8;x<1.8;x+=.04)for(let y=-1.5;y<1.8;y+=.04)if(H(x,y)>.9&&dans(x,y)){const l=lum(C(x,y));e+=Math.abs(l-lum(C(x+.05,y)))+Math.abs(l-lum(C(x,y+.05)));n++}
 let ru=0;const lo=lisse(out,3);out.forEach((v,i)=>{if(v&&Math.sin(i/N*TAU)>0)ru+=Math.abs(v-lo[i])});const gros=lo.filter((_,i)=>Math.sin(i/N*TAU)>.2).reduce((a,b)=>a+b,0)/tot;const grain=n?e/n/(lum(hair)+25):0;
 const curl=cl((grain-.5)*3)*cl((gros-1.2)*4);
 // barbe : menton et mâchoire nettement plus sombres que les joues
 const ba=[...zone(...L(18).map((v,i)=>v-(i?.05:0)),.05),...zone(...L(199),.08),...zone(...L(204),.07),...zone(...L(424),.07),...zone(...L(170),.06),...zone(...L(395),.06)],Lb=lum(median(ba)||skin),mo=lum(median([...zone(...L(164),.05),...zone(...L(92),.04),...zone(...L(322),.04)])||skin);
 const cj=lum(median([...zone(...L(172),.06),...zone(...L(397),.06),...zone(...L(170),.06),...zone(...L(395),.06)])||skin),poil=v=>cl((.7-v/Ls)*4),beard=Math.min(poil(cj),poil(Lb)+.2),me=(()=>{const l=[];for(let x=-.1;x<=.1;x+=.025)for(let y=.08;y<=.2;y+=.02)l.push(lum(C(L(152)[0]+x,L(152)[1]+y)));return med(l)/Ls})(),bouc=Math.max(cl((.76-Lb/Ls)*4),cl((.77-me)*12)),mous=poil(mo);
 const pl=[mous>.3&&median([...zone(...L(164),.05),...zone(...L(92),.04),...zone(...L(322),.04)]),bouc>.3&&median(zone(L(152)[0],L(152)[1]+.12,.07).sort((a,b)=>lum(a)-lum(b)).slice(0,80))].filter(Boolean);
 // lunettes : traits fins sous les yeux, sur le nez et vers les tempes
 const trait=(f,a,z)=>{let mx=0;for(let t=a;t<z;t+=.012){const q=k=>lum(C(...f(t+k)));mx=Math.max(mx,(Math.min(q(-.06),q(.06))-q(0))/Ls)}return mx};
 const e1=[0,1].map(k=>L(k?386:159)),ec=[0,1].map(k=>[(L(k?263:33)[0]+L(k?362:133)[0])/2,(L(k?374:145)[1])]);
 const tr={sous:med([-.12,0,.12].flatMap(d=>ec.map(q=>trait(t=>[q[0]+d,q[1]-t],.13,.42)))),nez:med([-.05,0,.05].map(d=>trait(t=>[d,t],-.3,.16))),tempe:med([.7,.74,.78].flatMap(x=>[1,-1].map(k=>trait(t=>[k*x,t],-.25,.2))))};
 // vêtement, sous le cou
 const vt=[];for(let x=-1.7;x<=1.7;x+=.06)for(let y=-chin-1.35;y<-chin-.65;y+=.06)if(dans(x,y)&&H(x,y)<.2&&Y(y)<S-1){const v=C(x,y);if(Math.hypot(...v.map((q,i)=>q-skin[i]))>38)vt.push(v)}
 const cloth=vt.length>40?cor(median(vt)):null,lunettes=tr.sous>.13&&tr.nez>.13&&tr.sous*tr.nez>.035;
 const ir=[468,473].flatMap(i=>{const q=L(i),k=Math.abs(L(i===468?469:474)[0]-q[0])*.68;return Array.from({length:16},(_,j)=>C(q[0]+Math.cos(j/16*TAU)*k,q[1]+Math.sin(j/16*TAU)*k*.7-.01))}).filter(v=>lum(v)<170).sort((a,b)=>lum(a)-lum(b));const i0=cor(median(ir.slice(ir.length*.1,ir.length*.6))||[70,48,36]).map(v=>cl(v*.9,18,150));
 // reflet rosé de la peau sur un petit œil : ce n'est pas la couleur de l'iris
 const iris=i0[0]>i0[2]?[i0[0],Math.min(i0[1],i0[0]*.72),Math.min(i0[2],i0[0]*.5)]:i0;
 // épaisseur des sourcils : hauteur vraiment plus sombre que la peau
 const ep=[105,334,107,336].map(k=>{const[x,y]=L(k),l=[];for(let t=-.17;t<.13;t+=.01)l.push(lum(C(x,y+t)));const h=[...l].sort((a,b)=>a-b),s=h[Math.floor(h.length*.8)],d=h[1];return s-d<s*.12?.05:l.filter(v=>v<s-(s-d)*.45).length*.01});
 // sourire à pleines dents, et encolure ouverte si la peau se voit sous le cou
 const dents=cl((Math.hypot(L(13)[0]-L(14)[0],L(13)[1]-L(14)[1])/Math.hypot(L(61)[0]-L(291)[0],L(61)[1]-L(291)[1])-.07)*7),cp=zone(0,-chin-.42,.13),col=cp.length>8&&Math.hypot(...median(cp).map((q,i)=>q-skin[i]))>60?1:0;
 const D=(a,b)=>Math.hypot(L(a)[0]-L(b)[0],L(a)[1]-L(b)[1]),B=k=>bs?.find(x=>x.categoryName===k)?.score||0,m=(v,d,t,a,z)=>cl(mix(d,v,t),a,z);
 // on garde les écarts de chacun autour d'un visage moyen, sans les caricaturer
 return{pts,age,dents,col,genre:pl.length&&genre<.9?Math.min(genre,-.6):genre,skin:cor(skin),hair:cor(hair),poil:pl.length?cor(median(pl)):cor(hair),...(cloth?{cloth}:{}),iris,lunettes,out:chauve?out.map(()=>0):lisse(out,4),line:lisse(line,3),long,curl,beard,bouc,mous,
  eyeO:cl(((D(159,145)+D(386,374))/2/((D(33,133)+D(362,263))/2)-.16)/.24),browT:cl(ep.reduce((a,b)=>a+b)/4*.55,.03,.09),brow:cor(brow),tour,smile:cl(.3+(B("mouthSmileLeft")+B("mouthSmileRight"))*.5)}}
