/* Sculpte un buste 3D à partir de mesures, et le rend en image.
   Unité : la demi-largeur du visage. Origine : entre les yeux. */
import * as T from "./lib/three.module.min.js";
export const VERSION=8; // à augmenter quand le rendu change : les avatars déjà faits se refont tout seuls
/* Points du visage suivis : [repère gauche, repère droit, x, y, z du visage moyen, force en x, force en y]. Une personne = ses écarts à cette moyenne */
export const PTS=[[10,10,0,0.657,-0.122,1,1.67],[152,152,0,-1.69,-0.122,1,1.47],[6,6,0,-0.105,0.073,1,1.13],[197,197,0,-0.199,0.149,1,1.0],[195,195,0,-0.283,0.226,1,0.94],[4,4,0,-0.482,0.349,1,0.91],[1,1,0,-0.571,0.329,1,0.91],[2,2,0,-0.681,0.127,1,1.05],[0,0,0,-0.873,0.113,1,1.61],[17,17,0,-1.187,0.042,1,1.38],[13,13,0,-0.947,0.038,1,1.66],[14,14,0,-1.07,0.014,1,1.35],[199,199,0,-1.507,-0.006,1,1.32],[109,338,0.255,0.651,-0.148,1.42,1.64],[67,297,0.477,0.617,-0.233,1.47,1.48],[103,332,0.686,0.541,-0.379,1.34,1.56],[54,284,0.833,0.42,-0.543,1.34,2.17],[21,251,0.932,0.261,-0.705,1.5,2.28],[127,356,1.005,-0.142,-0.982,1.59,1.54],[93,323,0.99,-0.573,-1.022,1.76,1.54],[58,288,0.899,-1.047,-0.89,1.33,1.89],[172,397,0.805,-1.238,-0.74,1.29,1.71],[136,365,0.7,-1.369,-0.579,1.41,1.56],[150,379,0.566,-1.483,-0.441,1.42,1.49],[149,378,0.452,-1.562,-0.331,1.48,1.46],[176,400,0.328,-1.627,-0.222,1.53,1.46],[50,280,0.685,-0.503,-0.204,1.51,1.32],[205,425,0.565,-0.619,-0.122,1.58,1.26],[187,411,0.76,-0.712,-0.291,1.65,1.37],[98,327,0.23,-0.637,0.013,1.18,1.19],[129,358,0.281,-0.546,-0.044,1.09,1.23],[33,263,0.605,-0.069,-0.296,1.24,1.46],[133,362,0.25,-0.079,-0.22,0.69,1.24],[159,386,0.447,-0.014,-0.195,1.15,2.13],[145,374,0.432,-0.105,-0.204,0.99,1.44],[70,300,0.788,0.147,-0.337,1.45,1.55],[105,334,0.567,0.272,-0.132,1.57,1.08],[107,336,0.201,0.243,-0.006,1.5,1.13],[61,291,0.404,-0.976,-0.177,1.15,1.44],[37,267,0.117,-0.858,0.101,1.29,1.61],[84,314,0.119,-1.175,0.029,1.1,1.37]];
const TAU=Math.PI*2,{sin,cos,abs,sqrt,hypot,max,min,PI}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,G=(x,s)=>Math.exp(-(x*x)/(s*s)),pw=(x,p)=>Math.sign(x)*Math.pow(abs(x),p);
export const N=72; // directions mesurées autour du visage pour les cheveux
export const DEF={genre:0,age:30,skin:[222,170,140],hair:[92,58,38],cloth:[90,84,170],iris:[70,48,36],pts:null,eyeO:.8,browT:.06,smile:.5,dents:0,beard:0,bouc:0,mous:0,barbeL:0,poil:null,lunettes:false,col:1,
 out:Array.from({length:N},(_,i)=>sin(i/N*TAU)>-.2?1.38:0),line:Array.from({length:N},(_,i)=>sin(i/N*TAU)>.2?.8:.98),long:null,curl:0,onde:0,coiffe:null};
const at=(a,th)=>{const f=((th/TAU%1)+1)%1*N,i=Math.floor(f);return mix(a[i%N],a[(i+1)%N],f-i)};
const col=c=>new T.Color().setRGB(cl(c[0]/255),cl(c[1]/255),cl(c[2]/255),T.SRGBColorSpace);
const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c===null?0xffffff:c.isColor?c:col(c),roughness:.55,...o});
const hasard=g=>()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const STY=.87; // le bas du visage est raccourci : proportions de personnage

/* Surface quelconque : fn(u,v) donne un point, couleur(u,v,point) une couleur */
function nappe(nu,nv,fn,couleur,boucle){const g=new T.BufferGeometry,p=[],c=[],t=[],ix=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv);p.push(q[0],q[1],q[2]);t.push(i/nu,j/nv);if(couleur){const r=couleur(i/nu,j/nv,q);c.push(r.r,r.g,r.b)}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}
 g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(t,2));if(couleur)g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
 if(boucle){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 return g}
/* Mèches : beaucoup de petits tubes aplatis et effilés, réunis en un seul objet */
class Meches{constructor(){this.p=[];this.c=[];this.ix=[]}
 /* pts : chemin ; dehors(p) : direction vers l'extérieur ; w : largeur ; e : épaisseur ; prof(t) : profil */
 add(pts,dehors,w,e,c0,c1,prof,seg=16,cote=7){const cv=new T.CatmullRomCurve3(pts),t=V(),n=V(),b=V(),o=V(),k0=this.p.length/3;
  for(let i=0;i<=seg;i++){const u=i/seg;cv.getPoint(u,o);cv.getTangent(u,t);n.copy(dehors(o));b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize();const r=max(.002,prof(u));
   for(let k=0;k<=cote;k++){const a=k/cote*TAU,x=cos(a)*w*r,y=sin(a)*e*r;this.p.push(o.x+b.x*x+n.x*y,o.y+b.y*x+n.y*y,o.z+b.z*x+n.z*y);const f=.82+.18*sin(a),q=mix(0,1,u);this.c.push(mix(c0.r,c1.r,q)*f,mix(c0.g,c1.g,q)*f,mix(c0.b,c1.b,q)*f)}}
  const L=cote+1;for(let i=0;i<seg;i++)for(let k=0;k<cote;k++){const a=k0+i*L+k,d=a+L;this.ix.push(a,a+1,d,d,a+1,d+1)}}
 mesh(m){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(this.p,3));g.setAttribute("color",new T.Float32BufferAttribute(this.c,3));g.setIndex(this.ix);g.computeVertexNormals();return new T.Mesh(g,m)}}
const pointu=u=>Math.pow(max(0,sin(PI*mix(.12,1,u))),.6),lache=u=>ss(0,.12,u)*mix(1,.75,u)*(1-ss(.72,1,u)*.9);
const tube=(pts,r,m,prof=u=>Math.pow(sin(PI*mix(.06,.94,u)),.5),seg=36)=>{const M=new Meches,b=V(1,1,1);b.r=b.g=b.b=1;M.add(pts.map(p=>V(...p)),()=>V(0,0,1),r,r,{r:1,g:1,b:1},{r:1,g:1,b:1},prof,seg,10);const o=M.mesh(m);o.geometry.deleteAttribute("color");return o};

/* ---------- Visage ---------- */
function visage(m){const F=cl(m.genre),H=cl(-m.genre),vieux=cl((m.age-38)/35),k=mix(1.35,.8,cl(m.tour||0)); // écarts un peu accentués ; moins si la photo est de côté
 // écarts de la personne, en proportions de personnage
 const D=PTS.map((q,i)=>{const d=m.pts?[0,1,2].map(j=>cl((m.pts[i*3+j]||0),-.32,.32)):[0,0,0];return{l:q[0],r:q[1],x:q[2],y:q[3]*STY,z:q[4],dx:cl(d[0]*k*q[5],-.4,.4),dy:cl(d[1]*STY*k*q[6],q[3]>.35?-.1:-.4,q[3]>.35?.14:.4),dz:d[2]*.6}}),de=l=>D.find(q=>q.l===l),pos=l=>{const q=de(l);return[q.x+q.dx,q.y+q.dy]};
 // le contour et le relief suivent les écarts ; yeux, sourcils et bouche ont leur propre sculpture
 const W=D.filter(q=>![33,133,159,145,70,105,107,61,37,84,13,14,0,17,6].includes(q.l)).map(q=>({...q,s:q.l===q.r?.2:q.x>.7?.3:.22}));
 const allure=(x,y)=>[(H*.045-F*.05)*G(y+.86,.3)*ss(.25,.7,abs(x)),(F*.05-H*.04)*G(y+1.25,.3)];
 const warp=(X,Y,Z)=>{if(Z<-.25)return[X,Y,Z];const a=abs(X),f=ss(-.25,.15,Z);let sx=0,sy=0,sz=0,w=.15;for(const q of W){const d=(a-q.x)*(a-q.x)+(Y-q.y)*(Y-q.y);if(d>.6)continue;const e=Math.exp(-d/(q.s*q.s));w+=e;sx+=e*q.dx;sy+=e*q.dy;sz+=e*q.dz}
  const g=allure(X,Y);return[X+Math.sign(X)*(sx/w+g[0])*f*ss(0,.12,a),Y+(sy/w+g[1])*f,Z+sz/w*f]};
 const nzY=pos(4)[1],nw=cl(pos(129)[0]*(.72-.05*F+.02*H),.12,.32),nk=cl(nw/.23,.72,1.3),eye={x:cl((pos(33)[0]+pos(133)[0])/2,.38,.58)*.95,y:(pos(33)[1]+pos(133)[1])/2+.01,w:cl((pos(33)[0]-pos(133)[0])*.68,.18,.3)*(1+.05*F-.02*H),t:cl((pos(33)[1]-pos(133)[1])*.55+.015+.02*F,-.05,.075)};
 const my=mix(-.97*STY,(pos(13)[1]+pos(14)[1])/2,.8)+.015,mw=cl(pos(61)[0]*.9,.27,.5),TOP=1.2,CH=1.47;
 const tete=(x,y,z)=>{const t=y<0?-y:0;let X=x*(1-.15*t*t-.17*t*t*t*t+(.05+.02*H-.03*F)*G(t-.74,.26)),Y=y*(y>0?TOP:CH),Z=z*(z>0?1.0:1.1);
  if(y>0)X*=1+.035*sin(PI*y);
  if(z>0){const f=ss(0,.45,z),a=abs(X),R=(cx,cy,r)=>Math.exp(-((a-cx)*(a-cx)+(Y-cy)*(Y-cy))/(r*r));
   let d=-.035*G(Y+.05,.5)*G(X,.8);
   d+=.05*G(Y-eye.y-.29,.11)*G(a-.38,.34)*(1+.5*H-.6*F);// arcade
   d-=.085*R(eye.x,eye.y,.24)+.05*R(.2,eye.y+.02,.12)+.06*R(eye.x,eye.y-.215,.13);// orbites, et joue pleine sous l'œil
   d+=.085*R(.56,-.45,.25)+.05*R(.62,-.4,.16)*m.smile;// pommettes
   const nt=cl((.06-Y)/(.06-nzY)),bas=ss(nzY-.17,nzY+.02,Y);
   // nez : arête, bout et ailes sont des volumes ronds qui se rejoignent
   const S=(cx,cy,rx,ry)=>Math.pow(max(0,1-((a-cx)/rx)**2-((Y-cy)/ry)**2),.95),pn=(...l)=>Math.pow(l.reduce((s,x)=>s+x**2.6,0),1/2.6);
   d+=pn((.03+.17*Math.pow(nt,1.35))*G(X,mix(.1,.12,nt))*bas*ss(.2,-.05,Y),(.235-.02*F)*S(0,nzY+.01,.145*mix(1,nk,.7),.15),.12*S(nw*.66,nzY-.03,.092*nk,.088));
   d-=.055*R(nw*.42,nzY-.12,.04);// narines
   d-=.013*G(X,.05)*G(Y-(nzY+my)/2-.02,.07);// philtrum
   d+=.05*G(X,.34)*G(Y-my,.16);d-=.045*G(X,.2)*G(Y-my+.19,.06);// autour des lèvres
   d+=.085*G(X,.2+.05*H)*G(Y+CH*.9,.15);// menton
   d-=.022*H*G(X,.028)*G(Y+CH*.9,.07);
   const pli=a-(.27+(nzY-.03-Y)*.42);d-=(.006+.022*vieux+.01*m.smile)*G(pli,.06)*ss(my-.1,my+.05,Y)*ss(nzY+.06,nzY-.06,Y);// sillon du sourire
   if(vieux>.05)d-=.016*vieux*(G(Y-.5,.018)+G(Y-.6,.018)+.7*G(Y-.41,.016))*G(X,.42)*(1+.4*sin(X*9));
   Z+=d*f}
  return warp(X,Y,Z)};
 // profondeur de la surface au point (x,y) vu de face
 const surf=(x,y)=>{let dx=x,dy=y/(y>0?TOP:CH),dz=.8,q;for(let i=0;i<14;i++){const s=dx*dx+dy*dy;dz=sqrt(max(.0004,1-s));q=tete(dx,dy,dz);dx+=(x-q[0])*.85;dy+=(y-q[1])*.72}return q[2]};
 return{F,H,vieux,tete,surf,pos,eye,nzY,nw,my,mw,CH,TOP}}

function toile(n,f){const c=document.createElement("canvas");c.width=c.height=n;f(c.getContext("2d"),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const oeilImage=(ir,R,ri)=>toile(512,(g,n)=>{const h=n/2,k=h/R;let a=g.createRadialGradient(h,h,0,h,h,h);a.addColorStop(0,"#fffdfa");a.addColorStop(.62,"#fbf6f1");a.addColorStop(.9,"#e9d6cd");a.addColorStop(1,"#d9b9ae");g.fillStyle=a;g.fillRect(0,0,n,n);
 const r=ri*k,c=(f,p=0)=>"rgb("+ir.map(v=>Math.round(cl(v*f+p,0,255))).join()+")";g.save();g.beginPath();g.arc(h,h,r,0,TAU);g.clip();a=g.createRadialGradient(h,h+r*.35,r*.1,h,h,r);a.addColorStop(0,c(1.9,34));a.addColorStop(.5,c(1.35,16));a.addColorStop(.82,c(.85));a.addColorStop(1,c(.28));g.fillStyle=a;g.fillRect(0,0,n,n);
 const al=hasard(7);for(let i=0;i<150;i++){const t=al()*TAU,q=mix(.45,.6,al()),e=mix(.75,.95,al());g.strokeStyle=al()>.5?"#ffffff26":"#00000030";g.lineWidth=1.6;g.beginPath();g.moveTo(h+cos(t)*r*q,h+sin(t)*r*q);g.lineTo(h+cos(t+.04)*r*e,h+sin(t+.04)*r*e);g.stroke()}
 g.restore();g.strokeStyle=c(.16);g.lineWidth=r*.09;g.beginPath();g.arc(h,h,r*.97,0,TAU);g.stroke();g.fillStyle="#0b0708";g.beginPath();g.arc(h,h,r*.5,0,TAU);g.fill()});

export function buste(m){m={...DEF,...m};if(m.sans)for(const k of m.sans)k==="barbe"?m.beard=m.bouc=m.mous=0:m[k]=k==="coiffe"?null:false;if(m.teint){const f=1.11**m.teint;m.skin=m.skin.map((x,i)=>cl(x*f+(f>1?(f-1)*[6,14,18][i]:0),20,252))}if(m.genre>0)m.beard=m.bouc=m.mous=0;const v=visage(m),{F,H,vieux,tete,surf,pos,eye,nzY,nw,my,mw,CH}=v,S=new T.Group,tt=new T.Group;S.add(tt);
 const al=hasard(11),pose=(o,g=tt)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o},add=(g,mt,ou=tt)=>pose(new T.Mesh(g,mt),ou);
 const Lp=.3*m.skin[0]+.59*m.skin[1]+.11*m.skin[2],peau=col(m.skin.map(x=>x*mix(.86,1,ss(80,190,Lp)))),L=.3*m.skin[0]+.59*m.skin[1]+.11*m.skin[2],rouge=peau.clone().lerp(col([214,62,56]),.5),ombre=peau.clone().multiply(col([214,150,140])),lum=peau.clone().lerp(col([255,236,214]),.35);
 const Lh=.3*m.hair[0]+.59*m.hair[1]+.11*m.hair[2],clairH=1+.12*ss(80,125,Lh)-.24*ss(140,205,Lh),chev=col(m.hair.map((x,i)=>min(250,x*clairH)+max(0,[44,38,38][i]-x)*.8)),barbe=col(m.poil||m.hair),matPeau=o=>mat(null,{vertexColors:true,roughness:.47,sheen:.45,sheenRoughness:.45,sheenColor:lum,clearcoat:.12,clearcoatRoughness:.5,...o});
 // barbe : où elle pousse
 const poilu=max(m.beard,m.bouc,m.mous),bk=[m.beard,max(m.bouc,m.beard),max(m.mous,m.beard*.8)].map(x=>ss(.12,.45,x));
 const barbeK=(x,y,z,n=bk)=>{if(z<-.1)return 0;const a=abs(x),haut=mix(my-.03,-.2,ss(.42,.95,a)),jaw=1-ss(haut-.05,haut+.1,y),lev=ss(1.12,.98,hypot(x/mw,(y-my+.01)/.12)),mo=ss(my+.055,my+.09,y)*(1-ss(nzY-.17,nzY-.12,y))*(1-ss(mw*.95,mw*1.2,a));
  return cl(max(jaw*max(n[0],n[1]*(1-ss(.24,.36,a))),mo*n[2])*(1-lev))*ss(-.1,.08,z)};
 /* ----- tête ----- */
 const teint=(x,y,z)=>{const c=peau.clone(),a=abs(x),g=(cx,cy,r)=>Math.exp(-((a-cx)**2+(y-cy)**2)/(r*r));if(z<0)return c;
  c.lerp(rouge,cl(g(.6,-.42,.24)*(.12+.1*F)+g(0,nzY,.14)*.16+g(nw,nzY-.05,.08)*.12+g(0,-CH*.93,.16)*.1));c.lerp(lum,g(0,.45,.4)*.25+g(.5,-.2,.12)*.18+G(x,.07)*G(y+.2,.18)*.14);
  c.lerp(ombre,cl(g(eye.x,eye.y+.05,.22)*(.1+.12*vieux)+g(.2,eye.y,.1)*.12+g(0,my-.19,.08)*.22+g(nw*.55,nzY-.15,.07)*.25+vieux*g(eye.x,eye.y-.24,.09)*.35));
  c.lerp(col([70,26,22]),cl(Math.exp(-((a-nw*.5)**2+(y-nzY+.122)**2)/.0011)*.6));
  if(H&&!poilu)c.lerp(chev,.1*H*barbeK(x,y,z,[1,1,.8]));if(poilu)c.lerp(barbe,barbeK(x,y,z)*(poilu>.36?.75:.5));return c};
 const dir=(u,w)=>{const a=w*PI,b=u*TAU+.45*sin(u*TAU);return[sin(a)*sin(b),cos(a),-sin(a)*cos(b)]};
 add(nappe(300,230,(u,w)=>tete(...dir(u,w)),(u,w,q)=>teint(...q),1),matPeau());
 /* ----- oreilles ----- */
 const voile=m.coiffe?.t==="voile",cache=[0,PI].map(a=>voile||at(m.out,a-.2*(a?-1:1))>1.2);
 for(const s of[1,-1])if(!cache[s>0?0:1]){const o=pose(new T.Mesh(nappe(64,40,(u,r)=>{const f=u*TAU,bas=ss(.2,-1,sin(f)),X=cos(f)*.155*(1-.32*bas)*r+.02*bas,Y=sin(f)*.255*r,q=r;
   const h=.055*G(q-.86,.1)*(1-.75*G(f-PI,.7))-.055*Math.exp(-((X-.0)**2/.0042+(Y+.03)**2/.012))+.03*G(hypot((X+.015)/.6,(Y-.02))-.15,.032)*(1-bas)-.13*ss(.93,1,q);return[X,Y,h]},(u,r,q)=>peau.clone().lerp(rouge,.2+.35*G(r-.35,.3)+.2*ss(.8,1,r)).lerp(ombre,.55*Math.exp(-(q[0]**2/.004+(q[1]+.03)**2/.011))),1),matPeau({side:T.DoubleSide})));
  o.scale.set(s*1.12,1.12,1.1);o.position.set(s*1.03,-.17,-.1);o.rotation.set(0,s*.62,-s*.13);
  if(F>.3){const b=add(new T.SphereGeometry(.06,28,20),mat([255,205,80],{roughness:.16,metalness:.55,clearcoat:1}));b.position.set(s*1.06,-.47,0)}}
 /* ----- yeux ----- */
 const R=.34,ouv=mix(.6,1.12,cl(m.eyeO))*(1+.05*F-.06*H),hu=.18*ouv,hb=.125*mix(1,.8,m.smile*.7),tex=oeilImage(m.iris,R,.15);
 const lid=peau.clone().lerp(ombre,.32).lerp(rouge,.12),cil=col(m.hair.map(x=>x*.22));
 for(const s of[1,-1]){const cx=s*eye.x,cy=eye.y,cz=surf(cx,cy)-R+.085,A=eye.w,E=V(cx,cy,cz);
  const haut=u=>hu*Math.pow(max(0,1-Math.pow(abs(u),2.5)),.75)+eye.t*u*s,bas=u=>-hb*Math.pow(max(0,1-Math.pow(abs(u),2.2)),.8)+eye.t*u*s;
  const sph=(x,y,r)=>[cx+x,cy+y,cz+sqrt(max(0,r*r-x*x-y*y))],Rl=R+.02;
  const ball=nappe(40,30,(u,w)=>{const U=(u*2-1),x=U*A*1.03,y=mix(bas(U)-.05,haut(U)+.05,w);return sph(x,y,R)}),uv=ball.attributes.uv,bp=ball.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(bp.getX(i)-cx-.022)/R/2,.5+(bp.getY(i)-cy-.004)/R/2);
  {const n=ball.attributes.normal;if(n.getZ(600)<0){ball.index.array.reverse();ball.computeVertexNormals()}}add(ball,mat(null,{map:tex,roughness:.12,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.8}));
  const paup=(f,b)=>nappe(60,22,(u,w)=>{const X=(u*2-1)*A*1.17,U=cl(X/A,-1,1),y=f(U)+b*Math.pow(w,.8)*(b>0?.2:.17),q=sph(X,y,Rl+.012*sin(PI*min(1,w*3))),zs=surf(q[0],q[1])+.005-.013*max(ss(.45,1,w),ss(1.02,1.17,abs(X/A))),fo=max(ss(.03,b>0?.85:.6,w),ss(.94,1.1,abs(X/A)));q[2]=mix(q[2],zs,fo);return q},(u,w,q)=>lid.clone().lerp(teint(...q),max(ss(.1,.75,w),ss(.75,1.05,abs(u*2-1)))).lerp(rouge,b>0?.08*F*(1-w):.05*(1-w)));
  const pu=paup(haut,1),pb=paup(bas,-1);pu.index.array.reverse();pu.computeVertexNormals();if(true){for(const [q,b] of[[pu,1],[pb,-1]]){const n=q.attributes.normal;let z=0;for(let i=0;i<n.count;i++)z+=n.getZ(i);if(z<0){q.index.array.reverse();q.computeVertexNormals()}add(q,matPeau({clearcoat:.2})).castShadow=b>0}}
  const bord=(f,r,n=17)=>Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1;return sph(u*A,f(u),r)});
  add(tube(bord(haut,Rl+.004),.017,mat(lid.clone().lerp(ombre,.4),{roughness:.4})).geometry,mat(lid.clone().lerp(ombre,.4),{roughness:.4}));add(tube(bord(bas,Rl),.014,null).geometry,mat(peau.clone().lerp(rouge,.42),{roughness:.35,clearcoat:.4}));
  add(tube(bord(haut,Rl+.012).map(p=>[p[0],p[1]-.002,p[2]+.006]),.013+.011*F,null).geometry,mat(cil,{roughness:.6}));
  const car=add(new T.SphereGeometry(.03,20,14),mat(rouge.clone().lerp(col([255,190,180]),.4),{roughness:.25,clearcoat:.8}));car.position.set(...sph(-s*A*.9,-eye.t*.9-.006,R*1.0));car.scale.set(1.1,.7,.6);
  for(const[x,y,r]of[[.045,.055,.031],[-.042,-.045,.014]]){const q=sph(x+.022,y,R+.004),h=new T.Mesh(new T.SphereGeometry(r,18,12),new T.MeshBasicMaterial({color:0xffffff}));h.position.set(...q);h.scale.set(1,1.1,.35);tt.add(h)}
  // cils
  const Ci=new Meches,cc={r:cil.r,g:cil.g,b:cil.b},nc=F>.3?9:H>.3?0:6,lo=.05+.06*F;for(let i=0;i<nc;i++){const u=mix(-.35,1.0,i/(nc-1)),p=sph(s*u*A,haut(s*u)+.004,Rl+.012),q=V(...p),l=lo*mix(.55,1,ss(-.4,.9,u));Ci.add([q,q.clone().add(V(s*l*(.12+.4*u),l*.28,l*.55)),q.clone().add(V(s*l*(.2+.75*u),l*.95,l*.75))],()=>V(0,.3,1),.011,.009,cc,cc,x=>1-x*.92,8,5)}if(nc)pose(Ci.mesh(mat(null,{vertexColors:true,roughness:.6}))).castShadow=false;
  // sourcils, poil par poil
  const Br=new Meches,B=[107,105,70].map(pos),bc=m.brow?col(m.brow).multiplyScalar(.8):chev.clone().multiplyScalar(L<95?.55:.72),by=max(0,(hu+eye.y+.1)-min(...B.map(q=>q[1])))+.012+.03*F-.02*H,ep=cl(m.browT*(1+.25*H-.2*F),.03,.095);
  const ligne=t=>{const a=B[0],b=B[1],c=B[2],x=mix(mix(a[0]*.93,b[0]*.95,t),mix(b[0]*.95,c[0]*.92,t),t),y=mix(mix(a[1],b[1]+.05+.03*F-.02*H,t),mix(b[1]+.05+.03*F-.02*H,c[1]+.005,t),t)+by;return[x,y]};
  for(let r=0;r<3;r++)for(let i=0;i<26;i++){const t=cl((i+al()*.6)/26),[x,y]=ligne(t),[x2,y2]=ligne(min(1.06,t+.15)),e=ep*mix(1,.45,ss(.45,1,t))*mix(.55,1,ss(0,.22,t)),d=(r/2-.5)*e*1.25,mt=mix(.7,.05,ss(0,.35,t));const P=(X,Y,l)=>V(s*X,Y,surf(s*X,Y)+l);
   const c=bc.clone().multiplyScalar(mix(.8,1.25,al()));Br.add([P(x,y+d,.004),P(mix(x,x2,.5),mix(y,y2,.5)+d*.7+mt*.03,.032),P(x2,y2+d*.35+mt*.05,.014)],()=>V(0,0,1),ep*.34,ep*.3,c,c,pointu,7,5)}
  pose(Br.mesh(mat(null,{vertexColors:true,roughness:.62})))}
 /* ----- bouche ----- */
 {const sm=mix(.035,.115,cl(m.smile)),ly=l=>pos(l)[1],gap=m.pts?ss(.1,.3,m.dents)*cl((ly(13)-ly(14))*1.05,.05,.2):.115*ss(.15,.8,m.dents),lv=1+.42*F-.2*H-.15*vieux,hU=m.pts?cl((ly(0)-ly(13))*.95,.025,.11)*(1+.12*F):.066*lv,hL=m.pts?cl((ly(14)-ly(17))*.85,.035,.13)*(1+.1*F):.085*lv,cou=y=>1-y*y,base=u=>my+sm*(u*u-.42),nez=surf(0,my);
  const uo=u=>base(u)+gap*.42*cou(u)+hU*Math.pow(cou(u),.62)*(1-.2*G(u,.13)+.1*G(abs(u)-.26,.15)),ui=u=>base(u)+gap*.42*cou(u)-.004*cou(u),li=u=>base(u)-gap*.58*Math.pow(cou(u),.8)-.006*cou(u),lo=u=>base(u)-gap*.58*cou(u)-hL*Math.pow(cou(u),.72);
  const lc=peau.clone().lerp(col(F>.3?[206,44,70]:[186,66,66]),(L<110?.4:.46)*(1-.3*H)+.12*F),lf=lc.clone().multiplyScalar(.6);
  const sf=(x,y)=>surf(x,y);const levre=(o,i,bul,sg)=>{const g=nappe(56,16,(u,w)=>{const U=u*2-1,y=mix(o(U),i(U),w),x=U*mw*(1+.03);return[x,y,sf(x,y)+.004+bul*Math.pow(sin(PI*mix(.02,.86,w)),.8)*Math.pow(cou(U),.5)+.012*cou(U)]},(u,w)=>lc.clone().lerp(peau,.55*(1-ss(0,.16,w))).lerp(lf,ss(.7,1,w)*.8));let z=0;const n=g.attributes.normal;for(let k=0;k<n.count;k++)z+=n.getZ(k);if(z<0){g.index.array.reverse();g.computeVertexNormals()}add(g,mat(null,{vertexColors:true,roughness:.3,clearcoat:.35+.3*F,clearcoatRoughness:.25,side:T.DoubleSide}))};
  if(gap>.02){const d=toile(512,(g,n)=>{g.fillStyle="#5b1420";g.fillRect(0,0,n,n);const e=g.createRadialGradient(n/2,n*1.02,10,n/2,n*1.02,n*.3);e.addColorStop(0,"#d86a6e");e.addColorStop(1,"#5b142000");g.fillStyle=e;g.fillRect(0,0,n,n);const h=n*.62,w=n/9.2;for(let i=-5;i<=5;i++){const x=n/2+i*w*.92-(w*.46),q=1-abs(i)*.035;const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,"#d9c9bd");a.addColorStop(.3,"#fffaf2");a.addColorStop(1,"#fffdf8");g.fillStyle=a;g.beginPath();g.roundRect(x+1.2,-20,w*.92-2.4,h*q+20,[0,0,14,14]);g.fill()}});
   const g=nappe(48,10,(u,w)=>{const U=(u*2-1)*.985,x=U*mw,y=mix(ui(U)+.012,li(U)-.012,w);return[x,y,sf(x,y)+.012*cou(U)]});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));let z=0;const n=g.attributes.normal;for(let k=0;k<n.count;k++)z+=n.getZ(k);if(z<0){g.index.array.reverse();g.computeVertexNormals()}add(g,mat(null,{map:d,roughness:.25,clearcoat:.7}))}
  levre(uo,ui,.05*lv);levre(lo,li,.064*lv);
  if(gap<=.02)add(tube(Array.from({length:15},(_,i)=>{const U=i/7-1,x=U*mw*1.03,y=base(U)-.004;return[x,y,sf(x,y)+.034*Math.pow(cou(U),.5)+.012]}),.0125,null).geometry,mat(lf.clone().multiplyScalar(.55),{roughness:.7}));}
 /* ----- lunettes ----- */
 if(m.lunettes){const u={A:.32,B:.27,p:.68,dx:0,dy:-.075,e:.05,col:[30,27,32],...m.lunettes},lc=.3*u.col[0]+.59*u.col[1]+.11*u.col[2],ex=max(eye.x+u.dx,.4),A=cl(u.A*.98,.25,ex-.055),B=cl(u.B*.9,.14,.33),r=cl(u.e*.62,.015,.038),fin=r<.019,
   g=mat(u.col,fin||lc>120?{roughness:.22,metalness:.75,clearcoat:1,envMapIntensity:1.6}:{roughness:.2,clearcoat:1}),y0=eye.y+u.dy*STY-.01,f=x=>pw(x,u.p),z=max(surf(ex,y0+B*.8),surf(ex,y0-B),surf(.1,y0+.05)+.02,surf(ex,eye.y)+.1)+.05;
  for(const s of[1,-1]){const an=(a,k=1)=>V(s*ex+f(cos(a))*A*k,y0+f(sin(a))*B*k,z-.1*max(0,s*f(cos(a)))**1.5*k),fx=s*(ex+A);
   add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>an(i/64*TAU)),true),150,r,14,true),g);
   const vr=add(nappe(48,10,(w,q)=>{const p=an(w*TAU,q);return[p.x,p.y,p.z+.014*(1-q*q)]}),new T.MeshPhysicalMaterial({color:u.noir?col((u.verre||[24,20,28]).map(x=>x*.55)):0xffffff,transparent:true,opacity:u.noir?.93:.09,roughness:.03,clearcoat:1,envMapIntensity:2.4,side:T.DoubleSide,depthWrite:false}));vr.castShadow=!!u.noir;
   // reflet en biais sur le verre
   for(const[a,b]of[[-.5,-.22],[-.12,-.03]]){const h=new T.Mesh(nappe(4,12,(q,w)=>{const yy=mix(.72,-.72,w),xx=mix(a,b,q)+yy*.35;return[s*ex+xx*A,y0+yy*B,z+.02-.1*max(0,s*xx)**1.5]}),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:u.noir?.16:.2,side:T.DoubleSide,depthWrite:false}));h.renderOrder=3;tt.add(h)}
   // charnière, branche et plaquette
   const yh=y0+B*.5,ch=add(new T.SphereGeometry(1,16,12),g);ch.scale.set(r*1.5,r*1.7,r*1.5);ch.position.set(fx,yh,z-.1);
   add(new T.TubeGeometry(new T.CatmullRomCurve3([V(fx,yh,z-.1),V(s*max(ex+A+.02,.97),yh+.005,z-.32),V(s*1.03,yh-.03,-.05)]),24,r*.95,12),g);
   const pl=add(new T.SphereGeometry(1,16,12),mat([240,235,230],{transparent:true,opacity:.55,roughness:.2}));pl.scale.set(.018,.045,.022);pl.position.set(s*(ex-A-.0+.005),y0-B*.25,z-.06)}
  const yp=y0+B*.3;add(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(A-ex,yp,z),V(0,yp+.075,z+.04),V(ex-A,yp,z)),20,r*.95,12),g)}
 poils(m,v,pose,al,barbeK,poilu,barbe);if(!voile)cheveux(m,v,pose,al,chev);if(m.coiffe)coiffe(m,v,pose,S);
 tt.rotation.set(.02,-.17,.025);corps(m,v,S,pose,peau,rouge,ombre,matPeau);return S}

/* ---------- Barbe et moustache, par petites mèches ---------- */
function poils(m,v,pose,al,K,poilu,c){if(poilu<=.36)return;const{tete,surf,my,mw,nzY}=v,M=new Meches,o=V(),dehors=p=>o.set(p.x,(p.y+.3)*.8,p.z).normalize().clone(),lg=.09+.1*cl(max(m.beard,m.bouc));
 for(let i=0;i<5200;i++){const a=mix(.52,.98,al())*PI,b=mix(.2,.8,al())*TAU,d=[sin(a)*sin(b),cos(a),-sin(a)*cos(b)],q=tete(...d),k=K(...q);if(q[1]>my+.04&&abs(q[0])<mw*1.25)continue;if(k<.4||al()>k)continue;const p=V(...q),n=dehors(p),l=lg*mix(.7,1.25,al()),t=V(-p.x*.35+(al()-.5)*.25,-1,-.1).projectOnPlane(n).normalize(),f=mix(.68,1.2,al()),e=c.clone().multiplyScalar(f);
  M.add([p.clone().addScaledVector(n,-.02),p.clone().addScaledVector(n,.035+.04*al()).addScaledVector(t,l*.5),p.clone().addScaledVector(n,.012+.03*al()).addScaledVector(t,l)],()=>n,.027,.022,e,e.clone().multiplyScalar(1.12),pointu,6,5)}
 // longue barbe : des mèches qui descendent du menton, en pointe
 if(m.barbeL>.18&&max(m.beard,m.bouc)>.36){const Lg=min(.95,m.barbeL+.08),lr=m.beard>.36?.62:.3;for(let i=0;i<330;i++){const x=(al()*2-1)*lr,a=abs(x)/lr,y=-v.CH*.93+.42*(x/.62)**2+al()*.12,z=surf(x,max(y,-v.CH*.96))-.03+.07*al(),bas=-v.CH-Lg*(1-.62*a*a)*mix(.55,1,Math.sqrt(al())),o1=al()*TAU,w=.018+.03*Lg,f=c.clone().multiplyScalar(mix(.7,1.22,al()));if(bas>y-.08)continue;
  M.add([0,.25,.5,.75,1].map(t=>V(mix(x,x*.42,t*t)+w*sin(t*5+o1),mix(y,bas,t),mix(z,.62+.12*(1-a),ss(0,1,t))+.09*sin(PI*t)*(1-a)+w*cos(t*5+o1))),()=>V(x*.7,0,1).normalize(),.055,.045,f,f.clone().multiplyScalar(1.15),lache,12,5)}}
 if(max(m.mous,m.beard*.8)>.34)for(const s of[1,-1])for(let r=0;r<4;r++)for(let i=0;i<17;i++){const t=i/16,x=mix(.012,mw*.98,t),y=mix(nzY-.155,my+.075,mix(.25*r/3,1,Math.pow(t,1.4)*.75+.25*r/3)),l=.13+.08*t,P=(X,Y,h)=>V(s*X,Y,surf(s*X,Y)+h),f=c.clone().multiplyScalar(mix(.68,1.2,al()));
  M.add([P(x,y,.01),P(x+l*.45,y-l*.16,.055),P(x+l,y-l*.5,.02)],()=>V(0,0,1),.034,.034,f,f.clone().multiplyScalar(1.12),pointu,7,5)}
 pose(M.mesh(mat(null,{vertexColors:true,roughness:.55,sheen:.3,sheenColor:c.clone().lerp(col([255,255,255]),.4)})))}

/* ---------- Cheveux, mèche par mèche ----------
   Tout se repère par (th, s) : th = angle autour du visage ; s = 0 à la racine du front, 1 sur la silhouette, 2 derrière la tête */
function cheveux(m,v,pose,al,chev){if(!m.out.some(x=>x>1.02))return;const{tete,F,H}=v,CHv=v.CH,vag=max(cl(m.onde||0),m.long?cl(m.curl):0);if(m.coiffe)m={...m,out:m.out.map((x,i)=>{const s=sin(i/N*TAU);return s>.25?(x>0||m.long?1.03:0):x})};m={...m,out:m.out.map((x,i)=>{let a=0,n=0;for(let d=-5;d<=5;d++){const y=m.out[(i+d+N)%N];if(y>0){a+=y;n++}}return x>0?a/n:0})};const curl=m.curl,sombre=chev.clone().multiplyScalar(.74),clair=chev.clone().lerp(col(m.hair.map(x=>min(255,x*1.35+22))),.6);
 const bord=th=>hypot(...tete(cos(th),sin(th),0)),epais=th=>max(0,at(m.out,th)-bord(th))*.85,bas0=max(...[.41,.5,.59].map(a=>at(m.line,PI*a)))<.7,racine=th=>{let l=at(m.line,th);if(bas0)l=mix(l,min(.95,.56/max(.4,sin(th))),ss(.35,.6,sin(th)));return min(.97,l*(1-.12*max(0,sin(th)))/bord(th))};
 const ep=Array.from({length:19},(_,i)=>epais(PI*i/18)),moy=ep.reduce((a,b)=>a+b)/19;
 const lng=!!m.long,basTh=lng?-.35:epais(-.12)>.13?-.28:-.06;
 const Hs=(th,s,lift=0)=>{const r0=racine(th);let r,z;if(s<=1){r=mix(r0,1,pw(s,.8));z=sqrt(max(0,1-r*r))}else{r=cos((s-1)*PI/2);z=-sin((s-1)*PI/2)}
  const q=tete(cos(th)*r,sin(th)*r,z),t=max(.04,min(.8,epais(th))*(lng?1:.3+.7*ss(0,.75,min(th-basTh,PI-basTh-th)))),h=(s<1?mix(min(.12,.45*t)+.3*t*max(0,sin(th))**2,t,ss(.1,1,s)):mix(t,min(t,.3),ss(1,2,s)))*ss(-.12,.22,s)+lift,n=hypot(...q)||1;return V(q[0]+q[0]/n*h,q[1]+q[1]/n*h,q[2]+q[2]/n*h)};
 const o=V(),dehors=p=>o.set(p.x,p.y*.9,p.z+.15).normalize().clone(),mt=mat(null,{vertexColors:true,roughness:.52,sheen:.5,sheenRoughness:.4,sheenColor:clair});
 // masse sous les mèches : évite de voir le crâne
 pose(new T.Mesh(nappe(200,90,(u,w)=>{const th=mix(basTh,PI-basTh,u),p=Hs(th,mix(.075,2,w),-.035);return[p.x,p.y,p.z]},()=>sombre),mat(null,{vertexColors:true,roughness:.7,side:T.DoubleSide})));
 const M=new Meches,meche=(pts,w,pr,lum=mix(.72,1.22,al()),e=.5)=>M.add(pts,dehors,w,w*e,sombre.clone().lerp(chev,.55).multiplyScalar(lum),clair.clone().lerp(chev,.35).multiplyScalar(lum),pr,vag>.1&&pts.length>9?40:18,7);
 const onde=(t,k,a)=>sin(t*k+a);
 if(curl>.35){// boucles serrées
  const n=Math.round(mix(330,420,cl(moy*2))),g=(1+sqrt(5))/2;for(let i=0;i<n*1.9;i++){const th=mix(basTh,PI-basTh,(i/g)%1),s=mix(.02,1.55,Math.pow((i+.5)/(n*1.9),.85)),c=Hs(th,s,mix(-.04,.05,al())),d=dehors(c),r=mix(.055,.085,al()),x=V(al()-.5,al()-.5,al()-.5).cross(d).normalize(),y=d.clone().cross(x),a0=al()*TAU,tr=mix(1.3,1.9,al());
   M.add(Array.from({length:11},(_,k)=>{const u=k/10,a=a0+u*tr*TAU,q=r*mix(1,.55,u);return c.clone().addScaledVector(x,cos(a)*q).addScaledVector(y,sin(a)*q).addScaledVector(d,mix(-.03,.075,u))}),()=>d,.034,.03,sombre.clone().lerp(chev,.5),clair.clone().lerp(chev,.3).multiplyScalar(mix(.8,1.2,al())),lache,20,6)}
  // boucles longues : elles descendent de chaque côté et derrière
  if(lng){const bot=m.long.bot*.95,W=(k,y)=>{const a=m.long.w[k],f=cl((y+.05)/(m.long.bot+.05))*(a.length-1),i=min(a.length-2,Math.floor(f));return mix(a[i],a[i+1],f-i)};
   for(let i=0;i<860;i++){const sd=i%2?1:-1,y=mix(.75,bot,Math.pow(al(),.9)),w=max(1.05,W(sd>0?0:1,y)),z=mix(-.62,.32,al()),x=mix(z>-.1?.93:.1,w,Math.sqrt(al())),r=mix(.05,.085,al()),h=mix(.22,.36,al()),a0=al()*TAU,c=V(sd*x,y,z);
    M.add(Array.from({length:13},(_,k)=>{const u=k/12,a=a0+u*TAU*1.8,q=r*mix(1,.6,u);return V(c.x+cos(a)*q,c.y-u*h,c.z+sin(a)*q)}),()=>V(sd*.5,0,.9).normalize(),.04,.034,sombre.clone().lerp(chev,.5),clair.clone().lerp(chev,.3).multiplyScalar(mix(.75,1.2,al())),lache,22,6)}}
 }else{
  const ra=th=>at(m.line,th),haut=ra(PI/2),gau=ra(PI*.68),dro=ra(PI*.32),frange=max(ra(PI*.41),haut,ra(PI*.59))<.7,cote=gau>dro?1:-1,thp=PI/2+cote*(F>.3||lng?.16:.3),mi=lng||(epais(-.12)>.13&&F>.2),fin=cl((.3-moy)/.2),wv=.012+.07*vag;
  if(mi){// cheveux qui tombent de chaque côté de la raie
   const bot=lng?m.long.bot*.86:-.55,W=(k,y)=>{if(!lng)return 1.02+epais(-.1);const a=m.long.w[k],f=cl((y+.05)/(m.long.bot*.86+.05))*(a.length-1),i=min(a.length-2,Math.floor(f));return mix(a[i],a[i+1],f-i)};
   for(const sd of[1,-1]){const k=sd>0?0:1,fT=sd>0?-.12:PI+.12;for(let c=0;c<3;c++)for(let i=0;i<30;i++){const s=(i+al()*.7)/30*1.75+.02,h=c*.018,pts=[],a0=al()*TAU,den=mix(.95,1,al());
     for(let j=0;j<=6;j++){const t=j/6,th=mix(thp+sd*.05,fT,Math.pow(t,.85));if(frange&&s<.3&&j>3)break;pts.push(Hs(th,s+.05*sin(t*3+a0)*(1-t)+(1-t)*.12*(s<.5?1:0),h+.012*al()))}
     if(!(frange&&s<.3)){const p=pts.at(-1),zf=s<1?mix(.34,.05,s):mix(.05,-.55,(s-1)/.75),dev=lng&&s<.95?ss(1.7,2.1,-m.long.bot):0,fond=bot*mix(.9,1.1+.14*dev,al())+(s<.35?.1:0);const nj=vag>.1?14:5,gr=Math.floor(i/4)*.3+c*.55+sd*.5,tours=(p.y-fond)*mix(.8,1.15,vag)*TAU*.8,am=.012+.125*vag;for(let j=1;j<=nj;j++){const t=j/nj,y=mix(p.y,fond,t),wd=W(k,y)*mix(.8,1,min(1,s+.35))-c*.03,rent=ss(.65,1,t)*.13;pts.push(V(sd*(mix(abs(p.x),wd,ss(0,.6,t))-rent*(1-.6*vag)+.05*vag*ss(.2,.6,t)+am*ss(0,.3,t)*onde(t,tours,gr)),y,mix(p.z,zf,ss(0,.7,t))+dev*ss(-CHv-.05,-CHv-.5,y)*(.75-zf)*.95+am*.9*ss(0,.3,t)*cos(t*tours+gr)))}}
     meche(pts,mix(.075,.105,al()),lache)}}
   if(lng)for(let c=0;c<2;c++)for(let i=0;i<34;i++){const X=((i+al())/34*2-1),k=X>0?0:1,f=bot*mix(.86,1,al()),a0=al()*TAU;const nq=vag>.1?14:4,gr=Math.floor(i/3)*.9+c;meche(Array.from({length:nq+1},(_,j)=>{const t=j/nq,Y=mix(.2,f,t);return V(X*W(k,Y)*(.93-c*.06)+wv*onde(t,vag>.1?(.2-f)*4:9,vag>.1?gr:a0),Y,-.3-c*.1-.2*sqrt(max(0,1-X*X)))}),mix(.1,.13,al()),lache,mix(.62,.95,al()))}
   if(frange)for(let i=0;i<46;i++){const th=mix(.32,PI-.32,(i+al())/46),a=al()*.1;meche([0,.3,.6,.85,1].map(t=>Hs(mix(thp,th,ss(0,.75,t)),mix(1.0,(-.34*racine(th)-a*.7)*ss(.35,.85,sin(th))+.06*(1-ss(.35,.85,sin(th))),t),.03+.03*sin(PI*t))),mix(.06,.085,al()),pointu)}
  }else if(frange){// frange et coupe au bol déstructurée
   for(let r=0;r<4;r++)for(let i=0;i<44;i++){const th=mix(-.32,PI+.32,(i+al())/44),d=mix(1.75,.55,r/3),e=mix(.2,-.12,r/3)-al()*.08;meche([0,.3,.6,.85,1].map(t=>Hs(th+(thp+cote*.35-th)*.72*Math.pow(1-t,1.3)+(.05+.07*vag)*sin(t*(4+3*vag)+(vag>.1?Math.floor(i/3)*1.2:i)),mix(d,e,t),.02+.035*sin(PI*t)+r*.008)),mix(.065,.1,al()),pointu)}
  }else{// coiffé vers l'arrière et sur le côté, volume devant
   const court=moy<.22,rg=court?9:6,nb=court?60:40,vol=cl((ep[9]-.1)*1.6,0,.5);
   for(let r=rg-1;r>=0;r--)for(let i=0;i<nb;i++){const u=(i+al())/nb,th=mix(basTh+.16,PI-basTh-.16,u),dv=ss(.25,.75,sin(th)),s0=mix(-.03,1.35,r/(rg-1))+al()*.08,lg=court?.3:mix(.55,.8,al()),bal=-cote*mix(.1,.62,dv)*(court?.35:1);
    const br=court?1:mix(-.45,1,ss(-.18,.18,(thp-th)*cote)),cs=ss(.1,.75,abs(cos(th))),b2=mix(bal*br,(cos(th)>0?-1:1)*(court?.22:.42),cs),lv=(court?.018:.045+.13*vol*dv*(s0<.35?1:.35))*mix(.6,1.2,al());
    meche([0,.25,.5,.75,1].map(t=>Hs(cl(th+b2*t,basTh-.14,PI-basTh+.14)+wv*1.3*onde(t,7,vag>.1?Math.floor(i/3)*1.3+r:i),s0+lg*t*(1-.65*cs),lv*sin(PI*mix(.12,.86,t))+.006)),court?mix(.036,.052,al()):mix(.062,.098,al()),pointu,undefined,court?.42:.55)}}
 }
 pose(M.mesh(mt))}

/* ---------- Chapeau, bonnet, voile ---------- */
function coiffe(m,v,pose,S){const{tete,CH,TOP}=v,c=m.coiffe,t=col(c.col),clairT=t.clone().lerp(col([255,255,255]),.45),e=min(c.bas*.93,.76);
 if(c.t==="voile"){const mt=mat(t,{roughness:.8,sheen:.7,sheenRoughness:.5,sheenColor:clairT,side:T.DoubleSide});
  // autour du visage puis derrière la tête, avec un ourlet rond au bord
  const bord=th=>{const s=sin(th);return s>0?mix(.97,e/TOP*1.0,Math.pow(s,1.5)):mix(.97,1.0,-s)};
  pose(new T.Mesh(nappe(220,90,(u,w)=>{const th=u*TAU,b=bord(th),wx=ss(.12,1,w),r=wx<.4?mix(b,1,wx/.4):cos((wx-.4)/.6*PI/2),z=wx<.4?sqrt(max(0,1-min(1,r)**2)):-sin((wx-.4)/.6*PI/2),q=tete(cos(th)*r,sin(th)*r,z),n=hypot(...q)||1,ourlet=w<.12?sin(w/.12*PI/2):1,pli=.018*sin(th*9+w*7)*ss(.1,.35,w)+.02*sin(th*4-w*9)*ss(.2,.5,w),h=mix(-.02,.085,ourlet)+pli+.05*ss(.3,.7,w);
   return[q[0]*(1+h/n),q[1]*(1+h/n),q[2]*(1+h/n)+.05*(1-ss(0,.2,w))]},null,1),mt));
  // drapé sur le cou et les épaules
  pose(new T.Mesh(nappe(240,90,(u,w)=>{const a=-u*TAU,y=mix(-CH+.32,-CH-1.05,w),R=mix(.8,1.32,ss(.1,1,w))+.05*sin(PI*w),p=(.012+.05*w)*sin(a*7+w*5+sin(a*2)*1.5)+.03*w*sin(a*13-w*4);return[sin(a)*(R+p),y+.1*cos(a)*(1-w)-.12*w*cos(a),cos(a)*(R*.78+p)-.12]},null,1),mt));return}
 const tur=c.t==="turban",cas=c.t==="casquette",tri=c.t==="bonnet"||tur||cas,mt=mat(t,{roughness:tri?.88:.7,sheen:.8,sheenRoughness:.5,sheenColor:clairT,side:T.DoubleSide,...(tri&&!tur&&!cas?{bumpMap:maille(),bumpScale:3}:{})}),sup=cl(c.haut-1.32,0,cas?.3:.85)*.8;
 // angle du bord : bas sur le front, plus bas derrière
 const be=f=>Math.asin(cl(mix(e/TOP,-.12,ss(.1,1,(1-cos(f))/2)),-.9,.95)),pt=(f,b,h)=>{const q=tete(sin(f)*cos(b),sin(b),cos(f)*cos(b)),n=hypot(q[0],q[2])||1;return[q[0]+q[0]/n*h*cos(b*.7),q[1]+h*ss(0,1,sin(b)),q[2]+q[2]/n*h*cos(b*.7)]};
 const calotte=nappe(200,tur?130:70,(u,w)=>{const f=-u*TAU,b0=be(f),b=mix(b0,PI/2,w),k=ss(0,.5,w);
  // turban : bandes de tissu enroulées en biais, qui se croisent devant
  if(tur){const g=(b-b0)/(PI/2-b0),d=abs(sin(f/2)),bande=abs(sin(g*9+cos(f)*1.6*(1-g)+d*1.2)),q=pt(f,b,.09+.24*Math.pow(max(0,sin(PI*mix(.1,.92,g))),.7)+.1*Math.pow(bande,.7)*(1-ss(.8,1,g)));return[q[0],q[1]+sup*k*.75,q[2]]}
  if(cas){const q=pt(f,b,.09+.05*k);return[q[0],q[1]+(.05+sup*.8)*k,q[2]]}
  if(tri){const q=pt(f,b,.1+.05*k);return[q[0],q[1]+sup*k*.9,q[2]]}
  const q0=pt(f,b0,.1),wy=cl(w/.72),ht=.62+sup*.75,rr=w<.72?mix(1,.93,wy):.93*cos((w-.72)/.28*PI/2),y=q0[1]+(w<.72?ht*wy*.93:ht*(.93+.07*sin((w-.72)/.28*PI/2)));return[q0[0]*rr,mix(q0[1],y,1)+(1.0*0),mix(q0[2],-.08,1-rr)]},tur?(u,w)=>{const f=-u*TAU,d=abs(sin(f/2)),b=abs(sin(w*9+cos(f)*1.6*(1-w)+d*1.2));return t.clone().multiplyScalar(mix(.5,1,Math.pow(b,.5)))}:cas?(u,w)=>{const a=abs(((u*6+.5)%1)-.5);return t.clone().multiplyScalar(w<.985&&a<.02+.05*w*w?.62:1)}:null,1);
 {const uv=calotte.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*40,uv.getY(i)*11)}
 pose(new T.Mesh(calotte,tur||cas?mat(null,{vertexColors:true,roughness:.85,sheen:.5,sheenColor:clairT,side:T.DoubleSide}):mt));
 const fonce=mat(t.clone().multiplyScalar(tri?.9:.45),{roughness:.85,sheen:.6,sheenColor:clairT});
 // revers côtelé du bonnet, ou ruban du chapeau
 if(cas){// visière bombée, bouton au sommet
  pose(new T.Mesh(nappe(90,24,(u,w)=>{const s=u*2-1,f=s*1.12,b=w<.5?w*2:2-w*2,q=pt(f,be(f),.085),l=b*.62*Math.pow(max(0,cos(s*PI/2)),.55);return[q[0]*(1+.05*b),q[1]+(w<.5?.02:-.02)+.03-.16*b*s*s-.05*b*b,q[2]+l]},null),mat(t.clone().multiplyScalar(.88),{roughness:.75,sheen:.5,sheenColor:clairT,side:T.DoubleSide})));
  const h=pt(0,PI/2,.14),bt=pose(new T.Mesh(new T.SphereGeometry(.05,20,14),mt));bt.scale.y=.55;bt.position.set(0,h[1]+.05+sup*.8,h[2])}
 if(!tur&&!cas)pose(new T.Mesh(nappe(tri?420:160,20,(u,w)=>{const f=-u*TAU,b=w*TAU,q=pt(f,be(f),.12),n=hypot(q[0],q[2])||1,c0=tri?.012*pw(sin(f*52),.7):0,ep=cos(b)*(tri?.05:.02)+c0,hh=sin(b)*(tri?.125:.08)+(tri?.06:.09);return[q[0]*(1+ep/n),q[1]+hh,q[2]*(1+ep/n)]},null,1),fonce));
 if(!tri)pose(new T.Mesh(nappe(200,24,(u,w)=>{const f=-u*TAU,b=w<.5?w*2:2-w*2,q=pt(f,be(f),.1),n=hypot(q[0],q[2])||1,l=b*.52;return[q[0]*(1+l/n),q[1]+(w<.5?.018:-.018)+.13*b*b*abs(sin(f))-.04*b*cos(f),q[2]*(1+l*.85/n)]},null,1),mt))}

/* ---------- Cou, épaules et vêtement ---------- */
function corps(m,v,S,pose,peau,rouge,ombre,matPeau){const{F,H,CH}=v,g=new T.Group;S.add(g);g.rotation.y=-.06;const yN=-CH-.3,ep=1+.13*H-.13*F,rc=.47*(1+.15*H-.12*F),ouvert=m.col<.5;
 const add=(ge,mt)=>pose(new T.Mesh(ge,mt),g);
 add(nappe(90,50,(u,w)=>{const a=-u*TAU,y=mix(-CH+.42,yN-(ouvert?.3:.2),w),e=mix(0,ouvert?.14:0,ss(.6,1,w)),r=rc*(1+.06*G(w-.1,.2))+e;const X=sin(a)*r*(1+e*.4),Z=cos(a)*r*.92-.14-.02*w;return[X,y+(.0),Z+.035*G(abs(X)-.17-.25*(1-w),.06)*ss(0,1,cos(a))*(w<.7?1:0)]},(u,w)=>peau.clone().lerp(ombre,.55*ss(.5,.1,w)).lerp(rouge,.08),1),matPeau());
 const tis=col(m.cloth),cm=mat(tis,{roughness:.86,sheen:.8,sheenRoughness:.5,sheenColor:tis.clone().lerp(col([255,255,255]),.45),bumpMap:maille(),bumpScale:3.2});
 const pr=t=>{const a=min(1,t/.36);return[mix(rc+.13,1.42*ep,Math.pow(sin(a*PI/2),1.15))+.16*ep*ss(.36,1,t),mix(rc+.1,.74,ss(0,.5,t))+.05*sin(PI*cl((t-.25)*1.4)),yN+.05-.44*Math.pow(a,1.5)-1.75*ss(.2,1.15,t)]};
 const tr=nappe(220,120,(u,w)=>{const a=-u*TAU,[W,D,y]=pr(w),e=mix(1,.8,ss(.1,.5,w)),X=pw(sin(a),e)*W,Z=pw(cos(a),e)*D-.14,b=ss(.3,.55,w)*ss(0,.3,cos(a));return[X,y-(ouvert?.2*ss(.0,1,cos(a))*(1-ss(0,.22,w)):0),Z-.075*G(abs(X)-1.08*ep,.09)*b+.02*sin(X*6+w*9)*b]},null,1);
 const uv=tr.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*44,uv.getY(i)*15);add(tr,cm);
 // col côtelé, en relief
 const cb=mat(tis.clone().multiplyScalar(.93),{roughness:.85,sheen:.7,sheenColor:tis.clone().lerp(col([255,255,255]),.45)}),rou=(R,r,y,h,ch)=>add(nappe(420,26,(u,w)=>{const a=-u*TAU,b=w*TAU,c=.014*pw(sin(u*TAU*52),.7),q=r+c,X=sin(a)*(R+cos(b)*q),Z=cos(a)*(R*.95+cos(b)*q)-.14;return[X,y+sin(b)*(h+c*.4)-ch*ss(0,1,cos(a)),Z]},null,1),cb);
 if(ouvert)rou(rc+.15,.06,yN+.05,.085,.2);else{rou(rc+.13,.09,yN+.1,.15,0);rou(rc+.15,.1,yN+.0,.1,0)}}
let mlc;function maille(){if(mlc)return mlc;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.fillStyle="#222";x.fillRect(0,0,128,128);x.lineCap="round";for(const[w,l]of[[38,"#666"],[27,"#aaa"],[14,"#fff"]]){x.lineWidth=w;x.strokeStyle=l;for(const d of[-128,0,128]){x.beginPath();x.moveTo(18,14+d);x.lineTo(54,92+d);x.moveTo(110,14+d);x.lineTo(74,92+d);x.stroke()}}mlc=new T.CanvasTexture(c);mlc.wrapS=mlc.wrapT=T.RepeatWrapping;mlc.anisotropy=8;return mlc}

function crown(){const g=new T.Group,or=new T.MeshPhysicalMaterial({color:col([255,196,30]),roughness:.24,metalness:.55,clearcoat:.6,emissive:col([120,70,0]),emissiveIntensity:.45,side:T.DoubleSide}),p=[],ix=[],n=200,R=.8;
 for(let i=0;i<=n;i++){const a=i/n*TAU,t=Math.abs(((i/n*7+.25)%1)*2-1),h=.3+.42*Math.pow(t,1.15);for(const[r,y]of[[R,0],[R*1.1,h],[R*1.03,h-.03],[R*.93,.02]])p.push(Math.sin(a)*r,y,Math.cos(a)*r)}
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k,b=a+4;ix.push(a,b,a+1,b,b+1,a+1)}
 const b=new T.BufferGeometry;b.setAttribute("position",new T.Float32BufferAttribute(p,3));b.setIndex(ix);b.computeVertexNormals();g.add(new T.Mesh(b,or));
 const band=new T.Mesh(new T.TorusGeometry(R,.075,20,120),or);band.rotation.x=Math.PI/2;band.position.y=.03;g.add(band);
 for(let i=0;i<7;i++){const a=(i+.75)/7*TAU,s=new T.Mesh(new T.SphereGeometry(.085,24,18),or);s.position.set(Math.sin(a)*R*1.1,.75,Math.cos(a)*R*1.1);g.add(s);const j=new T.Mesh(new T.SphereGeometry(.075,24,18),mat(i%2?[62,198,255]:[196,22,76],{roughness:.1,clearcoat:1}));const b2=(i+.25)/7*TAU;j.scale.y=1.2;j.position.set(Math.sin(b2)*R*1.04,.16,Math.cos(b2)*R*1.04);g.add(j)}
 return g}

/* Petit studio photo : de grands panneaux lumineux, pour les reflets */
function studio(){const s=new T.Scene,p=(x,y,z,w,h,i)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);s.add(o)};s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x8f8a92,side:T.BackSide})));p(-6,6,7,5,5,9);p(8,2,4,2,7,4);p(0,10,0,8,5,4);p(5,4,-8,4,6,7);return s}
/* Rend le buste (ou la couronne seule, même cadrage) en image */
export function rendu(m,{size=256,fond=null,couronne=false,seule=false,type="image/jpeg",q=.86}={}){
 const px=min(1536,size*3),r=new T.WebGLRenderer({antialias:true,alpha:!fond,preserveDrawingBuffer:true});r.setSize(px,px,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.08;
 const s=new T.Scene;const pm=new T.PMREMGenerator(r),ev=pm.fromScene(studio(),.03).texture;s.environment=ev;s.environmentIntensity=.42;
 const cam=new T.PerspectiveCamera(20,1,1,60);cam.position.set(0,.25,13.9);cam.lookAt(0,-.16,0);
 s.add(new T.HemisphereLight(0xffffff,0xf3d6c9,1.5));const k=new T.DirectionalLight(0xfff6ea,2.15);k.position.set(-3.4,4.4,6);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=6;k.shadow.bias=-.0006;k.shadow.normalBias=.03;Object.assign(k.shadow.camera,{left:-3,right:3,top:3,bottom:-3.4});s.add(k);
 const f=new T.DirectionalLight(0xe6f0ff,.6);f.position.set(4.5,.5,5);s.add(f);const b=new T.DirectionalLight(0xffffff,2.6);b.position.set(3.2,3,-4.5);s.add(b);
 if(!seule){const u=buste(m);u.scale.setScalar(.95);u.position.y=.065;s.add(u)}if(couronne||seule){const c=crown();c.position.set(0,1.1,-.02);c.rotation.x=.1;c.scale.setScalar(1.12);s.add(c)}
 r.setClearColor(0,0);r.render(s,cam);
 const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d");if(fond){const g=x.createRadialGradient(size*.4,size*.35,0,size/2,size/2,size*.75);g.addColorStop(0,"#ffffff55");g.addColorStop(1,"#0000001c");x.fillStyle=fond;x.fillRect(0,0,size,size);x.fillStyle=g;x.fillRect(0,0,size,size)}
 x.imageSmoothingQuality="high";x.drawImage(r.domElement,0,0,size,size);s.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});ev.dispose();pm.dispose();r.dispose();r.forceContextLoss();return c.toDataURL(type,q)}
