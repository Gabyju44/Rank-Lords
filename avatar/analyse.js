/* Mesure un visage sur une photo, sur le téléphone : rien n'est envoyé. */
import{FaceLandmarker,ImageSegmenter,FilesetResolver}from"./lib/vision_bundle.mjs";
import{N,PTS}from"./buste.js";
import{score}from"./appris.js";
const ici=f=>new URL("./lib/"+f,import.meta.url).href,TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
let outils;
const allure=async()=>{const G=await import("./lib/genre.mjs");await G.tf.setBackend("cpu");await G.tf.ready();await G.nets.ageGenderNet.loadFromUri(new URL("./lib/g2",import.meta.url).href);return G};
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
 let genre=0,age=30,tg=0;if(G)try{let t=0;const mx=(P(234)[0]+P(454)[0]+P(10)[0]+P(152)[0])/4,my=(P(234)[1]+P(454)[1]+P(10)[1]+P(152)[1])/4;for(const[s,w]of[[1.15,.5],[1.35,.3],[1.8,.2]]){const c=document.createElement("canvas");c.width=c.height=160;const g=c.getContext("2d"),k=80/(u*s);g.translate(80,80);g.scale(k,k);g.rotate(-rot);g.drawImage(img,-mx,-my);const v=await G.nets.ageGenderNet.predictAgeAndGender(c);if(s<1.2)age=Math.round(v.age);const f=cl(v.gender==="female"?v.genderProbability:1-v.genderProbability,.001,.999);t+=w*Math.log(f/(1-f))}tg=t;genre=cl(t*.5,-1,1)}catch(e){console.warn("allure",e)}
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
 const au=v=>Math.max(0,Math.min(S-1,Math.round(v))),C=(x,y)=>{const i=(au(Y(y))*S+au(X(x)))*4;return[px[i],px[i+1],px[i+2]]};
 const zone=(x,y,r,t=()=>true)=>{const l=[];for(let i=-r;i<=r;i+=r/6)for(let j=-r;j<=r;j+=r/6)if(dans(x+i,y+j)&&t(x+i,y+j))l.push(C(x+i,y+j));return l};
 const nu=(x,y)=>H(x,y)<.2;
 // photo sous-exposée : on se cale sur ses zones les plus claires, jamais sur la peau
 const cl98=[];for(let i=0;i<S;i+=5)for(let j=0;j<S;j+=5){const x=(i-S/2)/K,y=(S*.42-j)/K;if(dans(x,y))cl98.push(lum(C(x,y)))}cl98.sort((a,b)=>a-b);
 // le blanc des yeux dit la couleur de la lumière : on corrige la teinte, jamais la clarté de la peau
 const bl=[[468,33],[468,133],[473,263],[473,362]].flatMap(([a,b])=>{const p=L(a),q=L(b);return[.5,.58,.66,.74].flatMap(t=>[-.015,0,.015].map(d=>C(mix(p[0],q[0],t),mix(p[1],q[1],t)+d)))}).sort((a,b)=>lum(b)-lum(a)),bo=median(bl.slice(0,12))||[190,190,190],Lo=max1(lum(bo)),de=zone((L(13)[0]+L(14)[0])/2,(L(13)[1]+L(14)[1])/2,.1).sort((a,b)=>lum(b)-lum(a)),clair=cl98[Math.floor(cl98.length*.98)]||205;
 // photo sombre dans son ensemble : le plus clair entre les yeux et les dents sert de blanc
 const ga=Math.max(cl(205/clair,1,1.3),clair<205?cl(180/Math.max(Lo,lum(median(de.slice(0,20))||[0,0,0])),1,1.4):1),wb=bo.map(v=>mix(1,cl(Lo/max1(v),.8,1.25),.3)),cor=v=>{const w=v.map((q,i)=>q*wb[i]),k=ga*lum(v)/max1(lum(w));return w.map(q=>cl(q*k,0,250))};
 // peau : joues et front, sans les reflets ni les ombres
 let sk=[...zone(...L(50),.14,nu),...zone(...L(280),.14,nu),...zone(...L(151),.12,nu),...zone(...L(4),.06)];sk.sort((a,b)=>lum(a)-lum(b));const skin=median(sk.slice(sk.length*.4,sk.length*.88))||[200,150,120],Ls=lum(skin);
 // peau prise pour des cheveux (joue dans l'ombre, tempe) : on l'enlève
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const k=j*mw+i;if(mask[k]>.5){const v=pix(i,j),t=Ls/max1(lum(v));if(t<1.45&&Math.hypot(...v.map((q,n)=>q*t-skin[n]))<Ls*.09&&brut[k]<.9)mask[k]=0}}
 const G1=new Float32Array(S*S);for(let i=0;i<S*S;i++)G1[i]=.3*px[i*4]+.59*px[i*4+1]+.11*px[i*4+2];
 // description du tour des yeux (sens des contours, case par case) et du bas du visage (teinte et grain) : lue par les petits détecteurs appris
 const yeux=()=>{const nx=14,ny=6,c=.15,v=new Float32Array(nx*ny*8),oy=(L(33)[1]+L(263)[1]+L(133)[1]+L(362)[1])/4,p=1/K;for(let y=oy-.5+p/2;y<oy+.4;y+=p)for(let x=-1.05+p/2;x<1.05;x+=p){const k=au(Y(y))*S+au(X(x));if(k<S||k>=S*S-S-1)continue;const gx=G1[k+1]-G1[k-1],gy=G1[k+S]-G1[k-S],m=Math.sqrt(Math.hypot(gx,gy)),a=((Math.atan2(gy,gx)/Math.PI+1)%1)*8,b=Math.floor(a)%8,f=a-Math.floor(a),q=(Math.min(ny-1,Math.floor((y-oy+.5)/c))*nx+Math.min(nx-1,Math.floor((x+1.05)/c)))*8;v[q+b]+=m*(1-f);v[q+(b+1)%8]+=m*f}
  let n=0;for(const q of v)n+=q*q;n=Math.sqrt(n/v.length)||1;return Array.from(v,q=>q/n)};
 const bas3=()=>{const nx=10,ny=8,y0=L(2)[1],y1=L(152)[1]-.25,v=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let n=0,a=0,b=0,c=0,e=0;for(let v=.1;v<1;v+=.2)for(let u=.1;u<1;u+=.2){const x=-1+(i+u)/nx*2,y=mix(y0,y1,(j+v)/ny),q=C(x,y),l=lum(q),k=Math.max(S,Math.min(S*S-S-1,au(Y(y))*S+au(X(x))));n++;a+=l;b+=q[0]-q[1];c+=q[1]-q[2];e+=Math.abs(G1[k+1]-G1[k-1])+Math.abs(G1[k+S]-G1[k-S])}v.push(Math.min(2,a/n/Ls),b/n/Ls,c/n/Ls,Math.min(1,e/n/Ls))}return v};
 // où sont les cheveux autour du visage (oreilles, cou, dessus), les deux côtés réunis : sert à voir s'ils sont attachés
 const tour_=()=>{const v=[];for(let j=0;j<13;j++)for(let i=0;i<6;i++){const m=[1,-1].map(s=>{let a=0,n=0;for(let y=-2.05+j*.3;y<-1.75+j*.3;y+=.06)for(let x=i*.3+.03;x<i*.3+.3;x+=.06)if(dans(s*x,y)){a+=H(s*x,y);n++}return n>8?a/n:null}),l=m.filter(q=>q!==null);v.push(l.length?(l[0]+l[l.length-1])/2:.3,l.length?Math.min(...l):.2)}return v};
 const att=score("att",tour_());const fy=yeux(),fb=bas3();const pl_=score("lun",fy),ps_=score("sol",fy),pb_=score("bar",fb); // lunettes, verres foncés, barbe : plus c'est grand, plus c'est sûr
 // homme ou femme : le réseau, réentraîné sur 7 800 visages (specs/CREDITS.md), puis une barbe bien nette tranche les cas serrés
 if(tg)genre=cl((tg+.15-.15*cl(pb_-1,0,3))*.5,-1,1);
 // cheveux : silhouette et ligne d'implantation, direction par direction
 const chin=-L(152)[1],out=[],line=[],coupe=[];let hp=[];
 for(let i=0;i<N;i++){const t=i/N*TAU,cs=Math.cos(t),sn=Math.sin(t);let far=0,near=0,gap=0,edge=false;for(let r=.3;r<2.9;r+=.03){const x=cs*r,y=sn*r;if(!dans(x,y)){edge=r>.8;break}if(H(x,y)>.5){if(!near)near=r;far=r;gap=0}else if(near&&(gap+=.03)>.24)break}
  coupe.push(!near&&!dans(cs*1.18,sn*1.18));if(edge&&near&&far>.9)far=Math.max(far,1.32);if(far<.95)near=far=0;out.push(far?cl(far,1.05,2):0);line.push(far?cl(near,.4,1.15):1.15)}
 for(let x=-2;x<=2;x+=.05)for(let y=-2.6;y<=2;y+=.05)if(dans(x,y)&&Math.min(H(x,y),H(x+.1,y),H(x-.1,y),H(x,y+.1),H(x,y-.1))>.85)hp.push(C(x,y));
 // selfie coupé en haut : on ne voit pas le crâne, ce n'est pas une raison pour le rendre chauve
 if(coupe.filter((v,i)=>v&&Math.sin(i/N*TAU)>.3).length>N*.14)coupe.forEach((v,i)=>{if(v&&Math.sin(i/N*TAU)>-.05){out[i]=genre>0?1.36:1.28;line[i]=.86}});
 // quelques cheveux mal vus sur les côtés : on relie, sinon il reste une houppette
 if(out.filter((v,i)=>v>0&&Math.sin(i/N*TAU)>.3).length>N*.13)out.forEach((v,i)=>{if(!v&&Math.sin(i/N*TAU)>-.02){out[i]=1.1;line[i]=.98}});
 const lisse=(v,k=2)=>v.map((_,i)=>{let s=0,n=0;for(let d=-k;d<=k;d++){const w=k+1-Math.abs(d);s+=v[(i+d+N)%N]*w;n+=w}return s/n});
 const haut=out.filter((v,i)=>v>0&&Math.sin(i/N*TAU)>.3).length,tot=out.filter((_,i)=>Math.sin(i/N*TAU)>.3).length;let chauve=haut<tot*.35;
 // cheveux longs : largeur de chaque côté, sous les oreilles
 let long=null;const bas=[0,0];for(const[k,s]of[[0,1],[1,-1]])for(let y=-.6;y>-2.5;y-=.05){let n=0;for(let x=.45;x<1.9;x+=.05)n+=H(s*x,y)>.5;if(n>2)bas[k]=y;else if(y<bas[k]-.25)break}
 const bot=Math.min(...bas);if(!chauve&&(Math.max(...bas)<-1||genre>0&&bot<-1.5)){const w=[0,1].map(k=>Array.from({length:14},(_,i)=>{const y=-.05-(i/13)*(-.05-bot),s=k?-1:1;let m=0;for(let x=.4;x<2;x+=.04)if(H(s*x,y)>.5)m=x;return m||(bas[k]>-1?.55:.85)}));long={w:w.map(v=>v.map((_,i)=>cl((v[Math.max(0,i-1)]+v[i]*2+v[Math.min(13,i+1)])/4,.55,1.7))),bot:cl(bot,-2.4,-1.1)}}
 // cheveux attachés : ce qui dépasse dans le cou est du fond, une oreille ou une mèche
 const noue=att>.45;if(noue&&genre>0)long=null;
 // visage tourné : on rétablit la symétrie ; cheveux courts : rien sous les oreilles
 const tour=cl((Math.abs(L(4)[0])-.1)*4);{const sy=v=>v.map((q,i)=>mix(q,(q+v[(N/2-i+N)%N])/2,tour)),a=sy(out),b=sy(line);a.forEach((v,i)=>{out[i]=v;line[i]=b[i]});if(genre<.3&&tour>.6)long=null;if(!long)out.forEach((v,i)=>{const s=Math.sin(i/N*TAU);if(s<-.3)out[i]=0;else if(s<.3)out[i]=Math.min(v,mix(1.12,1.5,(s+.3)/.6))})}
 hp.sort((a,b)=>lum(a)-lum(b));const br=[...zone(...L(105),.06),...zone(...L(334),.06)].sort((a,b)=>lum(a)-lum(b)),brow=median(br.slice(0,br.length*.4))||[60,40,30];
 // coupe très courte : la peau se voit entre les cheveux, on ne garde que le plus foncé
 if(hp.length<200){hp=[];for(let x=-1.6;x<=1.6;x+=.03)for(let y=-.1;y<=1.8;y+=.03)if(dans(x,y)&&H(x,y)>.6)hp.push(C(x,y));hp.sort((a,b)=>lum(a)-lum(b));hp=hp.slice(0,hp.length*.55)}
 // chapeau, bonnet, voile : au-dessus du front, c'est la personne, mais ni des cheveux ni de la peau
 let coiffe=null;{const Pe=(x,y)=>{const i=Math.floor(X(x)/S*pe.w),j=Math.floor(Y(y)/S*pe.h);return i<0||j<0||i>=pe.w||j>=pe.h?0:pe.d[j*pe.w+i]},tissu=(x,y)=>dans(x,y)&&Pe(x,y)>.6&&H(x,y)<.4&&brut[au(Y(y)/S*mh)*mw+au(X(x)/S*mw)]<.45;
  const pc=[];let n=0,che=0;for(let t=40;t<=140;t+=5)for(let r=1.03;r<1.32;r+=.04){const x=Math.cos(t/180*Math.PI)*r,y=Math.sin(t/180*Math.PI)*r;if(!dans(x,y))continue;n++;che+=r>1.1&&H(x,y)>.5;if(tissu(x,y))pc.push(C(x,y))}
  const ct=pc.length>n*.5&&n>60&&che<n*.22&&median(pc),ec=(a,b)=>{const k=lum(b)/max1(lum(a));return Math.hypot(...a.map((q,i)=>q*Math.max(.75,Math.min(1.35,k))-b[i]))/max1(lum(b))};
  if(ct&&ec(ct,skin)>.27){let bas=.62;for(let y=1.15;y>.25;y-=.03){const l=[-.2,-.1,0,.1,.2].filter(x=>ec(C(x,y),ct)<ec(C(x,y),skin)).length;if(l<3){bas=y+.03;break}bas=y}
   let haut=1.2;for(let y=1.2;y<2.4;y+=.04)if([-.25,0,.25].some(x=>tissu(x,y)))haut=y;else break;
   // largeur du tissu à une hauteur : un chapeau a des bords larges puis une calotte étroite, un turban reste large
   const la=y=>{let t=0;for(const s of[-1,1]){let m=.6;for(let x=.6;x<2.1;x+=.05)if(tissu(s*x,y)||tissu(s*x,y+.04))m=x;t+=m/2}return t},bord=Math.max(...[-.1,-.02,.06,.14,.22].map(d=>la(bas+d))),mil=la(Math.min(bas+.62,haut-.12));
   coiffe={t:bord>1.36&&mil<bord*.8?"chapeau":mil>1.12&&haut>1.5?"turban":"bonnet",col:cor(ct),bas:cl(bas,.3,1),haut:cl(haut,1.15,2.3)};
   // tempes dégagées et couleur franche : plutôt une casquette qu'un bonnet
   if(coiffe.t==="bonnet"){let te=0,nt=0;for(const s of[-1,1])for(let y=.15;y<.5;y+=.05)for(const x of[.98,1.04]){nt++;te+=ec(C(s*x,y),ct)<.3}const mx=Math.max(...ct),mi=Math.min(...ct);if(te<nt*.4&&mx-mi>mx*.1&&coiffe.haut<1.75)coiffe.t="casquette"}}
  // sombre et tout près du crâne : ce sont des cheveux très courts que le détecteur a manqués
  let rasT=null;if(coiffe?.t==="bonnet"&&coiffe.haut<1.5&&lum(ct)<Ls*.62){rasT=ct;coiffe=null;chauve=false;out.forEach((v,i)=>{const a=Math.sin(i/N*TAU);if(a>-.05&&v<1.06){out[i]=1.13;line[i]=Math.min(line[i],a>.3?.92:1)}});hp=Array(220).fill(ct)}
  // voile, foulard, capuche : du tissu des deux côtés du visage, et au-dessus
  const vc=[];let co=[0,0],cn=0;for(const k of[0,1])for(let y=-1.1;y<=-.3;y+=.08)for(const x of[1.04,1.14,1.24]){const a=(k?-1:1)*x;if(!dans(a,y))continue;cn++;if(tissu(a,y)&&ec(C(a,y),skin)>.14){co[k]++;vc.push(C(a,y))}}
  let ha=0,hn=0;for(let t=50;t<=130;t+=8)for(let r=1.1;r<1.5;r+=.08){const x=Math.cos(t/180*Math.PI)*r,y=Math.sin(t/180*Math.PI)*r;if(dans(x,y)){hn++;ha+=tissu(x,y)&&ec(C(x,y),skin)>.2}}
  if(cn>30&&Math.min(...co)>cn*.25&&co[0]+co[1]>cn*.62&&ha>hn*.3)coiffe={t:"voile",col:cor(median(vc)),bas:coiffe?Math.min(coiffe.bas,.8):.72,haut:1.3}}
 // du front attrapé avec les cheveux : on retire ce qui a la couleur de la peau
 {const sp=hp.filter(v=>{const k=lum(v)/Ls;return k<.72||k>1.3||Math.hypot(...v.map((q,i)=>q/k-skin[i]))>Ls*.13});if(sp.length>40&&sp.length>hp.length*.3)hp=sp}
 // cheveux clairs : on lit leur partie éclairée, pas les ombres entre les mèches
 hp.sort((a,b)=>lum(a)-lum(b));const cheC=hp.length>80&&lum(hp[Math.floor(hp.length*.8)])>Math.min(125,Ls*.72);
 const hair=(hp.length>25&&median(hp.slice(hp.length*(cheC?.35:.15),hp.length*(cheC?.88:.75))))||brow;
 const gros=lisse(out,3).filter((_,i)=>Math.sin(i/N*TAU)>.2).reduce((a,b)=>a+b,0)/tot;
 // barbe : menton et mâchoire nettement plus sombres que les joues
 const ba=[...zone(...L(18).map((v,i)=>v-(i?.05:0)),.05),...zone(...L(199),.08),...zone(...L(204),.07),...zone(...L(424),.07),...zone(...L(170),.06),...zone(...L(395),.06)],Lb=lum(median(ba)||skin),mo=lum(median([...zone(...L(164),.05),...zone(...L(92),.04),...zone(...L(322),.04)])||skin);
 const cj=lum(median([...zone(...L(172),.06),...zone(...L(397),.06),...zone(...L(170),.06),...zone(...L(395),.06)])||skin),poil=v=>cl((.7-v/Ls)*4);let beard=Math.min(poil(cj),poil(Lb)+.2),me=(()=>{const l=[];for(let x=-.1;x<=.1;x+=.025)for(let y=.08;y<=.2;y+=.02)if(dans(L(152)[0]+x,L(152)[1]+y))l.push(lum(C(L(152)[0]+x,L(152)[1]+y)));return l.length>9?med(l)/Ls:1})(),bouc=Math.max(cl((.76-Lb/Ls)*4),cl((.77-me)*12)),mous=poil(mo);
 // le détecteur appris tranche : une ombre n'est pas une barbe, et une barbe claire en est une
 if(pb_<.3)beard=bouc=mous=0;else if(Math.max(beard,bouc,mous)<.45){const a=cj/Ls,b=me,c=mo/Ls+.06,n=Math.min(a,b,c),q=n<.55||pb_>1.2&&n<.7?cl(.42+pb_*.12,.42,.75):.33; // peu foncé : barbe de quelques jours
  if(n===c)mous=q;else if(n===b)bouc=q;else beard=q;if(pb_>2)beard=Math.max(beard,q)}
 // indices faibles et poils peu foncés : barbe de quelques jours, sans relief
 if(pb_<1.6){const f=(v,k)=>k>.5?Math.min(v,.33):v;beard=f(beard,cj/Ls);bouc=f(bouc,me);mous=f(mous,mo/Ls)}
 const fonce=(z,k=.45)=>median(z.sort((a,b)=>lum(a)-lum(b)).slice(0,Math.ceil(z.length*k)));
 const pl=[mous>.3&&fonce([...zone(...L(164),.05),...zone(...L(92),.04),...zone(...L(322),.04)]),bouc>.3&&fonce(zone(L(152)[0],L(152)[1]+.12,.07)),beard>.5&&fonce([...zone(...L(170),.06),...zone(...L(395),.06)])].filter(Boolean);
 // barbe grise ou blanche : elle n'est pas sombre, mais elle n'a plus la couleur de la peau ; et longueur sous le menton
 let barbeL=0,gris=null;if(pb_>1.2){const te=v=>(v[0]-v[2])/max1(v[0]),z=[...zone(L(152)[0],L(152)[1]+.12,.1),...zone(L(152)[0],L(152)[1]-.05,.08),...zone(...L(170),.07),...zone(...L(395),.07)],g=median(z);
  if(g&&lum(g)>Ls*.5&&te(skin)>.12&&te(g)<te(skin)*.62){gris=fonce(z,.8);beard=Math.max(beard,.8);bouc=Math.max(bouc,.8);mous=Math.max(mous,.7)}
  const b=gris||pl[pl.length-1];if(b&&pb_>1.8&&Math.max(beard,bouc)>.4)for(let y=.06;y<1;y+=.05){const l=[-.16,-.08,0,.08,.16].map(x=>[L(152)[0]+x,L(152)[1]-y]).filter(q=>dans(...q)).map(q=>C(...q));if(l.filter(v=>Math.hypot(...v.map((q,i)=>q-b[i]))<Math.max(46,lum(b)*.34)).length<3)break;
   // fond ou vêtement de la même couleur de chaque côté : ce n'est plus la barbe
   if(y>.12&&[-.62,-.5,.5,.62].map(x=>[L(152)[0]+x,L(152)[1]-y]).filter(q=>dans(...q)).filter(q=>Math.hypot(...C(...q).map((v,i)=>v-b[i]))<Math.max(46,lum(b)*.34)).length>2)break;barbeL=y}}
 const poils=gris||(pl.length?(v=>lum(hair)<lum(v)*.8?v.map((q,i)=>mix(q,hair[i],.55)):v)(median(pl)):hair);
 // lunettes : on cherche la monture (taille, forme, hauteur) dont le contour suit le mieux un trait fin autour des deux yeux
 const gl=(x,y)=>{const a=S/2+x*K-.5,b=S*.42-y*K-.5,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=S-1||j>=S-1)return 128;const f=a-i,g=b-j,k=j*S+i;return(G1[k]*(1-f)+G1[k+1]*f)*(1-g)+(G1[k+S]*(1-f)+G1[k+S+1]*f)*g};
 const oe=[0,1].map(k=>[(L(k?263:33)[0]+L(k?362:133)[0])/2,(L(k?374:145)[1]+L(k?386:159)[1])/2]),
  // trait sombre (+) ou clair (-) à cet endroit, dans la direction donnée
  arete=(x,y,nx,ny)=>{const c=gl(x,y);let d=9,l=9;for(const e of[.05,.075]){const a=gl(x+nx*e,y+ny*e),b=gl(x-nx*e,y-ny*e);d=Math.min(d,(Math.min(a,b)-c)/Ls);l=Math.min(l,(c-Math.max(a,b))/Ls)}return d>l?cl(d,-.05,.3):-cl(l,-.05,.3)};
 const sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),monture=(k,M,f)=>{const s=k?1:-1;for(let i=0;i<24;i++){const a=(i+.5)/24*TAU,c=Math.cos(a),n=Math.sin(a);const x=sp(c,M.p)*M.A,y=sp(n,M.p)*M.B;let nx=sp(c,2-M.p)/M.A,ny=sp(n,2-M.p)/M.B;const h=Math.hypot(nx,ny)||1;f(oe[k][0]+s*(M.dx+x),oe[k][1]+M.dy+y,s*nx/h,ny/h,c,n)}};
 let lu={n:-1};const essai=M=>{const q=[0,0,0],w=[0,0,0];let si=0;for(const k of[0,1])monture(k,M,(x,y,nx,ny,c,n)=>{const v=arete(x,y,nx,ny),z=n<-.35?0:n>.35?2:c>0?1:0;q[z]+=cl(Math.abs(v),0,.16);w[z]++;if(z<2)si+=v});const b=q.map((v,i)=>v/w[i]);return{...M,bas:b[0],cote:b[1],haut:b[2],si,n:(b[0]*.55+b[1]*.25+b[2]*.2)*(M.p===1?.93:1)}};
 for(const p of[.55,.8,1])for(let A=.24;A<=.46;A+=.03)for(let B=.15;B<=.37;B+=.03)if(B<=A*1.02)for(const dx of[-.02,.03])for(let dy=-.12;dy<=.05;dy+=.034){const e=essai({p,A,B,dx,dy});if(e.n>lu.n)lu=e}
 for(let t=0;t<2;t++){const o=lu;for(const[k,d]of[["A",.012],["B",.012],["dx",.012],["dy",.012]])for(const s of[-1,1]){const e=essai({...o,[k]:o[k]+s*d});if(e.n>lu.n)lu=e}}
 const pont=med([-.05,-.025,0,.025,.05].map(d=>{let m=0;for(let y=-.22;y<.14;y+=.012)m=Math.max(m,Math.abs(arete(oe[0][0]/2+oe[1][0]/2+d,oe[0][1]/2+oe[1][1]/2+y,0,1)));return m}));
 // ondulation : dans la chevelure, le sens des mèches change-t-il quand on descend ?
 const on=(()=>{const T=6,pas=8,cel=[];for(let j=T+2;j<S-T-2;j+=pas)for(let i=T+2;i<S-T-2;i+=pas){const x=(i-S/2)/K,y=(S*.42-j)/K;if(H(x,y)<.8||H(x+.08,y)<.8||H(x-.08,y)<.8||!dans(x,y))continue;let a=0,b=0,c=0;for(let v=-T;v<=T;v++)for(let u=-T;u<=T;u++){const k=(j+v)*S+i+u,gx=G1[k+1]-G1[k-1],gy=G1[k+S]-G1[k-S];a+=gx*gx;b+=gy*gy;c+=gx*gy}const n=Math.hypot(a-b,2*c)+1e-6,t=a+b;if(t<1000)continue;cel.push([x,y,(b-a)/n,-2*c/n,n/t])} // angle doublé du sens de la mèche
  let e=0,w=0,co=0;for(const p of cel){let sx=0,sy=0,n=0;for(const q of cel){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<.38&&d>0){const z=q[4];sx+=q[2]*z;sy+=q[3]*z;n+=z}}if(n<2)continue;const m=Math.hypot(sx,sy);e+=p[4]*(1-m/n);w+=p[4];co+=p[4]}return{o:w?e/w:0,co:cel.length?co/cel.length:0,nb:cel.length}})();
 // onde : grandes vagues ; curl : boucles serrées, où le sens des mèches part de tous les côtés
 const onde=on.nb<60?0:long?cl((on.o-.09)*11):cl((on.o-.22)*2.5,0,.6),curl=on.nb<60?0:Math.max(cl((on.o-.42)*8)*cl((.44-on.co)*6)*cl((gros-1.2)*4),long&&on.nb>300?cl((.6-on.co)*8)*cl((on.o-.11)*5):0);
 let lunettes=false;if(pl_>.2){
  if(lu.A<.3){lu={n:-1};for(const p of[.55,.8,1])for(let A=.3;A<=.46;A+=.025)for(let B=.15;B<=.37;B+=.025)if(B<=A)for(let dy=-.12;dy<=.05;dy+=.03){const e=essai({p,A,B,dx:0,dy});if(e.n>lu.n)lu=e}}
  // épaisseur et couleur de la monture, prises là où le trait est le plus net ; verres foncés = lunettes de soleil
  const l=[],v=[],vc=[];for(const k of[0,1]){monture(k,lu,(x,y,nx,ny,c,n)=>{const f=Math.abs(arete(x,y,nx,ny));if(n<.5&&f>.05){const g0=gl(x,y),bo=(gl(x+nx*.08,y+ny*.08)+gl(x-nx*.08,y-ny*.08))/2;let e=0;for(let d=-.07;d<=.07;d+=.007)if((gl(x+nx*d,y+ny*d)-bo)/(g0-bo||1)>.5)e+=.007;l.push([f,e,C(x,y)])}});monture(k,{...lu,A:lu.A*.72,B:lu.B*.72},(x,y,nx,ny,c,n)=>{if(n<-.2){v.push(gl(x,y));vc.push(C(x,y))}})}
  // le haut se confond souvent avec le sourcil : on recentre sur l'œil sans bouger le bas
  if(lu.dy<-.045){lu.B=Math.min(.34,lu.B-lu.dy-.045);lu.dy=-.045}
  l.sort((a,b)=>b[0]-a[0]);const h=l.slice(0,Math.max(6,l.length>>1)),q=v=>Math.round(v*1e3)/1e3;
  lunettes={A:q(lu.A),B:q(lu.B),p:lu.p,dx:q(lu.dx),dy:q(lu.dy),e:h.length?cl(med(h.map(x=>x[1])),.02,.085):.03,col:h.length?cor(median(h.map(x=>x[2]).sort((a,b)=>lu.si<0?lum(b)-lum(a):lum(a)-lum(b)).slice(0,Math.ceil(h.length*.25)))).map(x=>lu.si<0?x:x*(x<110?.6:.9)):[30,27,32],noir:med(v)/Ls<(ps_>1?.67:ps_>0?.6:ps_>-.8?.35:0),verre:cor(median(vc)||[20,18,24])}}
 // vêtement, sous le cou
 const vt=[];for(let x=-1.7;x<=1.7;x+=.06)for(let y=-chin-1.35;y<-chin-.65;y+=.06)if(dans(x,y)&&H(x,y)<.2&&Y(y)<S-1){const v=C(x,y);if(Math.hypot(...v.map((q,i)=>q-skin[i]))>38)vt.push(v)}
 const cloth=vt.length>40?cor(median(vt)):null;
 const ir=[468,473].flatMap(i=>{const q=L(i),k=Math.abs(L(i===468?469:474)[0]-q[0])*.68;return Array.from({length:16},(_,j)=>C(q[0]+Math.cos(j/16*TAU)*k,q[1]+Math.sin(j/16*TAU)*k*.7-.01))}).filter(v=>lum(v)<170).sort((a,b)=>lum(a)-lum(b));const i0=cor(median(ir.slice(ir.length*.25,ir.length*.75))||[70,48,36]).map(v=>cl(v*.9,18,150));
 // reflet rosé de la peau sur un petit œil : ce n'est pas la couleur de l'iris
 const iris=i0[0]-i0[2]>i0[0]*.16?[i0[0],Math.min(i0[1],i0[0]*.72),Math.min(i0[2],i0[0]*.5)]:i0.map((v,i)=>cl(v*[.86,1.02,1.12][i],18,190)); // œil clair : gris, bleu ou vert
 // épaisseur des sourcils : hauteur vraiment plus sombre que la peau
 const ep=[105,334,107,336].map(k=>{const[x,y]=L(k),l=[];for(let t=-.17;t<.13;t+=.01)l.push(lum(C(x,y+t)));const h=[...l].sort((a,b)=>a-b),s=h[Math.floor(h.length*.8)],d=h[1];return s-d<s*.12?.05:l.filter(v=>v<s-(s-d)*.45).length*.01});
 // sourire à pleines dents, et encolure ouverte si la peau se voit sous le cou
 const dents=cl((Math.hypot(L(13)[0]-L(14)[0],L(13)[1]-L(14)[1])/Math.hypot(L(61)[0]-L(291)[0],L(61)[1]-L(291)[1])-.07)*7),cp=zone(0,-chin-.42,.13),col=cp.length>8&&Math.hypot(...median(cp).map((q,i)=>q-skin[i]))>60?1:0;
 const D=(a,b)=>Math.hypot(L(a)[0]-L(b)[0],L(a)[1]-L(b)[1]),B=k=>bs?.find(x=>x.categoryName===k)?.score||0,m=(v,d,t,a,z)=>cl(mix(d,v,t),a,z);
 // projecteur rose ou rouge : une peau claire ne peut pas être aussi rouge
 // sous un chapeau, le haut du visage est à l'ombre : on lit la partie éclairée de sa peau (bas des joues, menton), sans jamais l'éclaircir de plus de 18 %
 let peauE=skin;if(coiffe&&/chapeau|casquette/.test(coiffe.t)){const z=[...sk,...zone(...L(205),.1,nu),...zone(...L(425),.1,nu),...zone(...L(152),.09,nu)].filter(v=>{const k=lum(v)/Ls;return Math.hypot(...v.map((q,i)=>q/k-skin[i]))<Ls*.3}).sort((a,b)=>lum(a)-lum(b));const e=median(z.slice(z.length*.6,z.length*.9));if(e&&lum(e)>Ls)peauE=e.map(v=>v*Math.min(1,Ls*1.18/lum(e)))}
 const teint=v=>[v[0],Math.max(v[1],v[0]*(lum(v)>125?.7:.62)),Math.max(v[2],v[0]*(lum(v)>125?.56:.44))];
 // coupe : à cinq endroits du front, où commencent les cheveux et où ils finissent ; puis leur largeur sur les côtés ; et leur contraste avec la peau (un crâne rasé reste proche de la peau)
 const coupeC=(()=>{const XX=[-.6,-.3,0,.3,.6],b=[],t=[];for(const x of XX){let a=0,z=0,v=0;for(let y=.3;y<2.6;y+=.025){if(!dans(x,y))break;if(H(x,y)>.5){if(!a)a=y;z=y;v=0}else if(a&&(v+=.025)>.12)break}b.push(a);t.push(z)}
  const c=[.55,.2,-.15].map(y=>[1,-1].map(s=>{let m=0;for(let x=.7;x<2;x+=.025)if(dans(s*x,y)&&H(s*x,y)>.5)m=x;return m}));let k=0,n=0;for(let i=0;i<5;i++)if(t[i])for(let y=b[i]+.05;y<t[i]-.05;y+=.04){k+=lum(C(XX[i],y))/Ls;n++}
  let r=0;const ct=[];for(let x=-.7;x<=.7;x+=.05){let z=0;for(let y=2.5;y>.4;y-=.02)if(H(x,y)>.5){z=y;break}ct.push(z)}for(let i=2;i<ct.length-2;i++)if(ct[i])r+=Math.abs(ct[i]-(ct[i-2]+ct[i-1]+ct[i+1]+ct[i+2])/4);const q=v=>Math.round(v*1e3)/1e3;
  return{b:b.map(q),t:t.map(q),c:c.map(v=>q(Math.min(...v)||Math.max(...v))),k:q(n?k/n:1),r:q(r/ct.length)}})();
 // on garde les écarts de chacun autour d'un visage moyen, sans les caricaturer
 return{pts,coupe:coupeC,age,dents,col,genre:gris&&genre<.9||pb_>4?Math.min(genre,-.6):genre,skin:teint(cor(peauE)),hair:cor(hair),poil:cor(poils),barbeL,...(cloth?{cloth}:{}),iris,lunettes,out:chauve?out.map(()=>0):lisse(out,4),line:lisse(line,3),long,curl,onde,noue,coiffe,beard,bouc,mous,
  eyeO:cl(((D(159,145)+D(386,374))/2/((D(33,133)+D(362,263))/2)-.16)/.24),browT:cl(ep.reduce((a,b)=>a+b)/4*.55,.03,.09),brow:cor(lunettes&&Math.max(...lunettes.col)-Math.min(...lunettes.col)>60&&Math.max(...brow)-Math.min(...brow)>75?hair:brow),tour,smile:cl(.3+(B("mouthSmileLeft")+B("mouthSmileRight"))*.5)}}
