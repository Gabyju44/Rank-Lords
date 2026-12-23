/* Sculpteur, version argile : chaque partie est un volume de pâte (champ de distance sur une grille).
   Les volumes se fondent les uns dans les autres, puis on en tire une surface lisse avec ses ombres de contact.
   Unité : le rayon de la tête. Origine : entre les yeux. Coiffures et visage sont dessinés à la main, les mesures les ajustent. */
import * as T from "./lib/three.module.min.js";
export const VERSION=15; // à augmenter quand le rendu change : les avatars déjà faits se refont tout seuls
/* Points du visage suivis : [repère gauche, repère droit, x, y, z du visage moyen]. Une personne = ses écarts à cette moyenne */
export const PTS=[[10,10,0,0.657,-0.122],[152,152,0,-1.69,-0.122],[6,6,0,-0.105,0.073],[197,197,0,-0.199,0.149],[195,195,0,-0.283,0.226],[4,4,0,-0.482,0.349],[1,1,0,-0.571,0.329],[2,2,0,-0.681,0.127],[0,0,0,-0.873,0.113],[17,17,0,-1.187,0.042],[13,13,0,-0.947,0.038],[14,14,0,-1.07,0.014],[199,199,0,-1.507,-0.006],[109,338,0.255,0.651,-0.148],[67,297,0.477,0.617,-0.233],[103,332,0.686,0.541,-0.379],[54,284,0.833,0.42,-0.543],[21,251,0.932,0.261,-0.705],[127,356,1.005,-0.142,-0.982],[93,323,0.99,-0.573,-1.022],[58,288,0.899,-1.047,-0.89],[172,397,0.805,-1.238,-0.74],[136,365,0.7,-1.369,-0.579],[150,379,0.566,-1.483,-0.441],[149,378,0.452,-1.562,-0.331],[176,400,0.328,-1.627,-0.222],[50,280,0.685,-0.503,-0.204],[205,425,0.565,-0.619,-0.122],[187,411,0.76,-0.712,-0.291],[98,327,0.23,-0.637,0.013],[129,358,0.281,-0.546,-0.044],[33,263,0.605,-0.069,-0.296],[133,362,0.25,-0.079,-0.22],[159,386,0.447,-0.014,-0.195],[145,374,0.432,-0.105,-0.204],[70,300,0.788,0.147,-0.337],[105,334,0.567,0.272,-0.132],[107,336,0.201,0.243,-0.006],[61,291,0.404,-0.976,-0.177],[37,267,0.117,-0.858,0.101],[84,314,0.119,-1.175,0.029]];
export const N=72; // directions mesurées autour du visage pour les cheveux
const TAU=Math.PI*2,{sin,cos,abs,sqrt,hypot,max,min,PI,exp,pow}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
export const DEF={genre:0,age:30,skin:[222,170,140],hair:[92,58,38],cloth:[90,84,170],iris:[70,48,36],pts:null,eyeO:.8,browT:.06,smile:.5,dents:0,beard:0,bouc:0,mous:0,barbeL:0,poil:null,lunettes:false,col:1,
 out:Array.from({length:N},(_,i)=>sin(i/N*TAU)>-.2?1.38:0),line:Array.from({length:N},(_,i)=>sin(i/N*TAU)>.2?.8:.98),long:null,curl:0,onde:0,coiffe:null};
const col=c=>new T.Color().setRGB(cl(c[0]/255),cl(c[1]/255),cl(c[2]/255),T.SRGBColorSpace),V=(x,y,z)=>new T.Vector3(x,y,z);
const lumi=c=>.3*c[0]+.59*c[1]+.11*c[2],blanc=col([255,255,255]);
const hasard=g=>()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- La pâte ---------- */
const PAD=.125,smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
class Pate{
 constructor(b,h){this.b=b;this.h=h;this.n=[0,1,2].map(i=>Math.ceil((b[i+3]-b[i])/h)+1);this.d=new Float32Array(this.n[0]*this.n[1]*this.n[2]).fill(9)}
 zone(bb,fn,pad=PAD){const{b,h,n,d}=this,a=[0,1,2].map(i=>max(0,Math.floor((bb[i]-pad-b[i])/h))),z=[0,1,2].map(i=>min(n[i]-1,Math.ceil((bb[i+3]+pad-b[i])/h)));
  for(let k=a[2];k<=z[2];k++)for(let j=a[1];j<=z[1];j++){let o=(k*n[1]+j)*n[0]+a[0];const y=b[1]+j*h,w=b[2]+k*h;for(let i=a[0];i<=z[0];i++,o++)d[o]=fn(d[o],b[0]+i*h,y,w)}return this}
 plus([f,bb],k=.05){return this.zone(bb,(d,x,y,z)=>smin(d,f(x,y,z),k),max(PAD,k))}
 moins([f,bb],k=.03){return this.zone(bb,(d,x,y,z)=>-smin(-d,f(x,y,z),k),max(PAD,k))}
 /* ajoute un volume de la bibliothèque (voir charge) ; sens -1 : retourné comme dans un miroir */
 modele(q,{sens=1,k=.06,ep=0,etire=1}={}){const X=[q.b[0],q.b[0]+(q.n[0]-1)*q.h].map(x=>x*sens).sort((a,c)=>a-c);return this.zone([X[0],q.b[1]*etire,q.b[2],X[1],q.b[1]+(q.n[1]-1)*q.h,q.b[2]+(q.n[2]-1)*q.h],(d,x,y,z)=>smin(d,q.en(x*sens,y<0?y/etire:y,z)-ep,k),0)}
 en(x,y,z){const{b,h,n,d}=this,u=(x-b[0])/h,v=(y-b[1])/h,w=(z-b[2])/h,i=Math.floor(u),j=Math.floor(v),k=Math.floor(w);if(i<0||j<0||k<0||i>=n[0]-1||j>=n[1]-1||k>=n[2]-1)return 9;
  const a=u-i,c=v-j,e=w-k,o=(k*n[1]+j)*n[0]+i,X=n[0],Z=n[0]*n[1];return((d[o]*(1-a)+d[o+1]*a)*(1-c)+(d[o+X]*(1-a)+d[o+X+1]*a)*c)*(1-e)+((d[o+Z]*(1-a)+d[o+Z+1]*a)*(1-c)+(d[o+Z+X]*(1-a)+d[o+Z+X+1]*a)*c)*e}
 /* surface : un point par case traversée, au milieu des croisements */
 surface(){const{b,h,n,d}=this,[X,Y,Z]=n,XY=X*Y,id=new Int32Array(d.length).fill(-1),p=[],ix=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],O=[0,1,X,X+1,XY,XY+1,XY+X,XY+X+1];let c=0;
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const o=(k*Y+j)*X+i;let m=0;for(let q=0;q<8;q++)if(d[o+O[q]]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,s=0;
   for(const[a,e]of E){if((m>>a&1)===(m>>e&1))continue;const da=d[o+O[a]],t=da/(da-d[o+O[e]]);x+=mix(a&1,e&1,t);y+=mix(a>>1&1,e>>1&1,t);z+=mix(a>>2,e>>2,t);s++}
   id[o]=c++;p.push(b[0]+(i+x/s)*h,b[1]+(j+y/s)*h,b[2]+(k+z/s)*h)}
  const f=(a,q,e,g,r)=>r?ix.push(a,q,e,a,e,g):ix.push(a,e,q,a,g,e);
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=(k*Y+j)*X+i,s=d[o]<0;if(s!==d[o+1]<0)f(id[o-X-XY],id[o-XY],id[o],id[o-X],s);if(s!==d[o+X]<0)f(id[o-1-XY],id[o-1],id[o],id[o-XY],s);if(s!==d[o+XY]<0)f(id[o-1-X],id[o-X],id[o],id[o-1],s)}
  const N=new Float32Array(p.length),e=h*.8;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],q=[this.en(x+e,y,z)-this.en(x-e,y,z),this.en(x,y+e,z)-this.en(x,y-e,z),this.en(x,y,z+e)-this.en(x,y,z-e)],l=hypot(...q)||1;N[i]=q[0]/l;N[i+1]=q[1]/l;N[i+2]=q[2]/l}
  const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setIndex(ix);return g}}
/* Bibliothèque : des formes d'artistes (CC0), changées en volumes de pâte par tools/bibliotheque.py, chargées une par une à la demande */
const formes={};
export const charge=nom=>formes[nom]?Promise.resolve(formes[nom]):fetch(new URL("./formes/"+nom+".gz",import.meta.url)).then(r=>{if(!r.ok)throw Error("forme "+nom);return r.arrayBuffer()}).then(async a=>{let u=new Uint8Array(a);if(u[0]===31&&u[1]===139)u=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
 const v=new DataView(u.buffer,u.byteOffset),n=[0,2,4].map(i=>v.getUint16(i,true)),b=[6,10,14].map(i=>v.getFloat32(i,true)),h=v.getFloat32(18,true),p=new Pate([0,0,0,h,h,h],h);p.n=n;p.b=b;p.d=Float32Array.from(new Int8Array(u.buffer,u.byteOffset+22),x=>x/127*.15);return formes[nom]=p});
/* Coiffures de la bibliothèque : celles que le joueur peut choisir (m.coif), et celle que le sculpteur prend tout seul quand la photo s'y prête */
export const COIFFURES=["court-meche","peigne","balaye","texture","arriere","ebouriffe","boucle-court","meches","couches","mi-long-h","piques","crete","tresses-collees","garconne","crans","carre","carre-frange","carre-raie","carre-cote","mi-long","retro","nuage","volume-boucle","rideau","long","long-frange","long-epais","long-ondule","long-balaye","tres-long","boucles-long","demi-attache","queue-haute","chignon","annees-50","gros-chignon","macarons","couettes"];
const forme=m=>{if(m.coiffe&&!(m.sans||[]).includes("coiffe"))return null;if(m.coif)return m.coif;const K=m.coupe,no=m.noue&&m.genre>0,cu=no&&m.curl<.7?0:m.curl||0,lo=no?null:m.long;if(!K||cu>.6||cu>.35&&!lo)return null;if(cu>.35)return"boucles-long";
 const i=[1,2,3].filter(i=>K.b[i]),n=i.length,b=n?i.reduce((s,i)=>s+K.b[i],0)/n:1,h=n>1?i.reduce((s,i)=>s+K.t[i]-K.b[i],0)/n:0,ay=K.b[1]&&K.b[3]?abs((K.b[1]-K.b[3])+.6*(K.t[3]-K.t[1])):0,on=m.onde||0,H=m.genre<=0;
 if(lo){if(H&&on>.3)return null;if(b<.74)return lo.bot>-1.65?"carre-frange":"long-frange";
  if(on>.7)return lo.bot>-1.75?"nuage":ay>.25?"long-balaye":"long-ondule";if(on>.4)return lo.bot>-2?"volume-boucle":"rideau";
  if(ay>.12)return"carre-cote";if(lo.bot>-1.75)return h>.6?"carre-raie":"mi-long";return max(...lo.w[0],...lo.w[1])>1.6?"tres-long":h>.6?"long-epais":"long"}
 if(no)return max(...K.t)>2.15?"gros-chignon":b<.7&&n>1?"chignon":h>.62?"annees-50":null;
 if(!H){if(K.c[2]>1.03){if(b<.74)return K.c[2]>1.2?"carre-frange":null;return on>.55&&K.c[2]>1.2?"crans":h<.4?null:ay<.06&&K.c[2]>1.2?"carre":"garconne"}return null}
 if(h<.55)return null;if(b<.7&&m.age<60)return"meches";if(K.c[2]>1.2)return"mi-long-h";if(on>.45||K.r>.02)return h>.72?"ebouriffe":"boucle-court";if(ay>.08)return h>.7?"balaye":"court-meche";return h>.75?"texture":h>.65?"peigne":null};
export const prepare=m=>{const f=forme({...DEF,...m});return f?charge(f).catch(()=>{}):Promise.resolve()};
/* Montures : contour du verre (rayon, 32 directions, 0 = côté tempe) */
export const MONTURES={"wayfarer":[1.01,1.04,1.09,1.16,1.18,1.16,1.1,1.05,1.03,1.04,1.06,1.11,1.14,1.14,1.09,1.03,0.98,0.96,0.96,0.95,0.98,1.0,1.0,1.0,1.01,1.01,1.03,1.05,1.03,1.0,0.98,0.98],"rect":[1.01,1.04,1.09,1.15,1.19,1.14,1.06,1.05,1.05,1.05,1.06,1.1,1.11,1.1,1.08,1.03,1.0,1.0,1.04,1.09,1.14,1.13,1.07,1.05,1.05,1.05,1.06,1.13,1.14,1.09,1.04,1.01],"chat":[0.99,1.03,1.1,1.18,1.23,1.18,1.1,1.0,0.96,0.92,0.91,0.94,1.0,1.03,1.03,1.03,1.01,1.0,1.01,1.04,1.08,1.07,1.04,0.99,0.97,0.99,1.02,1.04,1.05,1.02,1.0,0.98],"pans":[0.98,1.02,1.09,1.18,1.24,1.21,1.12,1.05,1.03,1.04,1.06,1.08,1.06,1.05,1.05,1.03,0.98,0.95,0.95,0.97,0.98,1.0,1.02,1.0,0.98,1.01,1.07,1.05,1.02,1.01,1.0,0.98]};
/* Volumes de base : chacun renvoie [distance, boîte] */
const oeuf=(x0,y0,z0,a,b,c)=>[(x,y,z)=>{x-=x0;y-=y0;z-=z0;const p=hypot(x/a,y/b,z/c),q=hypot(x/a/a,y/b/b,z/c/c);return q<1e-6?-min(a,b,c):p*(p-1)/q},[x0-a,y0-b,z0-c,x0+a,y0+b,z0+c]];
const baton=(A,B,r1,r2=r1)=>{const v=B.map((q,i)=>q-A[i]),l=v[0]**2+v[1]**2+v[2]**2,r=max(r1,r2);return[(x,y,z)=>{const t=cl(((x-A[0])*v[0]+(y-A[1])*v[1]+(z-A[2])*v[2])/l);return hypot(x-A[0]-v[0]*t,y-A[1]-v[1]*t,z-A[2]-v[2]*t)-mix(r1,r2,t)},[0,1,2].map(i=>min(A[i],B[i])-r).concat([0,1,2].map(i=>max(A[i],B[i])+r))]};
/* Mèche : un ruban de pâte bombé qui suit une courbe. w largeur, e épaisseur, prof(t) profil, strie : sillons du peigne */
const effile=t=>mix(.55,1,ss(0,.25,t))*pow(max(0,1-pow(max(0,t-.3)/.7,2.2)),.62)+.03,plein=t=>mix(.6,1,ss(0,.2,t))*mix(1,.82,ss(.5,.9,t))*sqrt(max(0,1-pow(max(0,t-.82)/.18,2)))+.02;
const meche=(pts,w,e,{prof=effile,strie=.2,centre=[0,.15,-.1],seg=15,sillons=2.5}={})=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,"centripetal"),P=[],bb=[9,9,9,-9,-9,-9];
 for(let i=0;i<=seg;i++){const t=i/seg,p=cv.getPoint(t),g=cv.getTangent(t),n=V(p.x-centre[0],p.y-max(min(p.y,centre[1]),-3),p.z-centre[2]).normalize(),b=V().crossVectors(g,n).normalize();n.crossVectors(b,g).normalize();const r=prof(t);P.push([p.x,p.y,p.z,b.x,b.y,b.z,n.x,n.y,n.z,w*r,e*r,t]);const R=w*r;for(let k=0;k<3;k++){const q=[p.x,p.y,p.z][k];bb[k]=min(bb[k],q-R);bb[k+3]=max(bb[k+3],q+R)}}
 return[(x,y,z)=>{let bd=1e9,bi=0,bt=0;for(let i=0;i<seg;i++){const a=P[i],c=P[i+1],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];let t=(px*vx+py*vy+pz*vz)/(vx*vx+vy*vy+vz*vz);t=t<0?0:t>1?1:t;const dx=px-vx*t,dy=py-vy*t,dz=pz-vz*t,q=dx*dx+dy*dy+dz*dz;if(q<bd){bd=q;bi=i;bt=t}}
  const a=P[bi],c=P[bi+1],m=(k)=>a[k]+(c[k]-a[k])*bt,W=m(9),H=m(10),dx=x-m(0),dy=y-m(1),dz=z-m(2),X=dx*m(3)+dy*m(4)+dz*m(5),Y=dx*m(6)+dy*m(7)+dz*m(8),L2=max(0,bd-X*X-Y*Y),p=sqrt((X/W)**2+(Y/H)**2+L2/H/H),q=sqrt((X/W/W)**2+(Y/H/H)**2+L2/H**4);let r=q<1e-6?-H:p*(p-1)/q;
  if(strie&&abs(X)<W){const g=abs(cos(X/W*PI*sillons*.5+.4));r+=strie*H*pow(1-g,2.2)*ss(1,.7,abs(X)/W)*ss(0,.12,m(11))}return r},bb]};
const bouclette=(q,r,sens,a0)=>{const n=V(q[0],(q[1]-.2)*.9,q[2]+.1).normalize(),u=V(0,1,.01).cross(n).normalize(),v=n.clone().cross(u);return[(x,y,z)=>{x-=q[0];y-=q[1];z-=q[2];const d=hypot(x,y,z),a=x*u.x+y*u.y+z*u.z,b=x*v.x+y*v.y+z*v.z,h=x*n.x+y*n.y+z*n.z,R=hypot(a,b)/r;return d-r+.17*r*ss(-.1,.4,h/r)*pow(max(0,.5+.5*cos(sens*Math.atan2(b,a)+R*8.5+a0)),2.5)*ss(1.25,.8,R)},[q[0]-r,q[1]-r,q[2]-r,q[0]+r,q[1]+r,q[2]+r]]};
/* Ombres de contact : on regarde combien de pâte il y a juste au-dessus de chaque point */
function ombres(g,tas,couleur,chaud=0){const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),t=new T.Color;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=n.getX(i),b=n.getY(i),e=n.getZ(i);let o=0;for(const[s,w]of[[.045,.34],[.085,.4],[.13,.42]]){let d=9;for(const q of tas)d=min(d,q.en(x+a*s,y+b*s,z+e*s));o+=w*cl((s-d)/s,0,1.3)}
  const l=cl(1-.8*o,.12,1);t.copy(couleur(x,y,z,a,b,e));c[i*3]=t.r*pow(l,1-.45*chaud);c[i*3+1]=t.g*pow(l,1+.1*chaud);c[i*3+2]=t.b*pow(l,1+.12*chaud)}g.setAttribute("color",new T.BufferAttribute(c,3));return g}
const matiere=o=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,...o});
/* Petite surface réglée, pour les pièces simples */
function nappe(nu,nv,fn){const g=new T.BufferGeometry,p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...fn(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* Tricot dessiné dans la lumière : colonnes de petits V */
const tricot=(m,cx,cz,R)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vQ;").replace("#include <begin_vertex>","#include <begin_vertex>\nvQ=position;");
 s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vQ;float mailles(vec3 q){float a=atan(q.x-(${cx.toFixed(3)}),q.z-(${cz.toFixed(3)}))*${(R*13).toFixed(2)},f=abs(fract(a)-.5)*2.;return (.5+.5*cos(6.2832*(q.y*14.-f*.55)))*.6*smoothstep(1.,.75,f)+smoothstep(1.,.45,f)*.7;}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float h0=mailles(vQ);vec2 dh=vec2(dFdx(h0),dFdy(h0))*.011;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));diffuseColor.rgb*=mix(.8,1.04,clamp(h0,0.,1.));}`)};m.customProgramCacheKey=()=>"tricot"+[cx,cz,R].map(x=>x.toFixed(2));return m};

/* ---------- Mesures de la personne, ramenées aux proportions du personnage ---------- */
function traits(m){const F=cl(m.genre),H=cl(-m.genre),k=mix(1,.55,cl(m.tour||0)),e=(l,j)=>{const i=PTS.findIndex(q=>q[0]===l);return m.pts&&i>=0?cl(m.pts[i*3+j]||0,-.2,.2)*k:0},moy=(l,j)=>l.reduce((s,q)=>s+e(q,j),0)/l.length;
 const L=cl(moy([152,176],1),-.17,.17),machoire=cl(moy([172,136,150],0)*3.2,-.13,.13)+.05*H-.035*F;
 return{F,H,vieux:cl((m.age-42)/32),jaw:machoire,joue:cl(moy([50,205,187],0)*2.2,-.09,.09)+.02*F,chin:-1.2+L*.85-.03*H+.03*F,front:cl(moy([103,54,21],0)*2,-.05,.05),
  ex:.455+cl(moy([33,133],0)*2.4,-.055,.055),ey:0,ew:.222+cl((e(33,0)-e(133,0))*1.4,-.03,.03)+.008*F-.008*H,eh:mix(.125,.188,cl(m.eyeO*1.05))*(1+.04*F-.05*H),et:cl((e(33,1)-e(133,1))*1.4+.012+.02*F,-.045,.07),
  ny:-.455+cl(e(4,1)*1.4,-.08,.08),nr:.134+cl(e(129,0)*1.3,-.03,.045)+.014*H-.012*F,my:-.765+cl(e(13,1)*.75+L*.2,-.09,.09),mw:.31+cl(e(61,0)*.9,-.07,.09),
  by:.385+cl(moy([105,107],1)*1.6,-.07,.08)+.02*F-.015*H,bt:cl(m.browT,.03,.09)}}

/* ---------- Tête ---------- */
function tete(m,t){const{F,H,vieux}=t,p=new Pate([-1.42,-1.75,-1.3,1.42,1.45,1.4],.0235),c=t.chin,w=1+t.front;
 p.plus(oeuf(0,.3,-.1,.985*w,1.0,1.02),.1).plus(oeuf(0,-.28,.06,.86+t.joue*.6,.78,.8),.35);
 p.plus(oeuf(0,c+.52,.22,.62+t.jaw,.5,.6),.4).plus(oeuf(0,c+.2,.5,.27+t.jaw*.6+.03*H,.2,.24),.35);
 for(const s of[1,-1])p.plus(oeuf(s*(.46+t.joue*.5),-.42,.52,.33,.3,.3),.3).moins(oeuf(s*t.ex,.03,1.16,.27,.2,.28),.22);
 p.plus(oeuf(0,-.74,.7,.34,.22,.17),.2);// autour de la bouche
 const surf=(x,y)=>{let a=1.35,b=0;for(let i=0;i<60;i++){b=a-.03;if(p.en(x,y,b)<0)break;a=b}for(let i=0;i<12;i++){const c=(a+b)/2;p.en(x,y,c)<0?b=c:a=c}return a};
 // nez : une boule, un petit pont et deux ailes à peine marquées
 const nz=surf(0,t.ny),r=t.nr;p.plus(baton([0,-.02,surf(0,-.02)-.075],[0,t.ny+.04,nz+.0],.045,.075),.13).plus(oeuf(0,t.ny,nz+.055,r*1.02,r*.92,r*.95),.09);
 for(const s of[1,-1])p.plus(oeuf(s*r*.86,t.ny-.035,nz-.0,r*.5,r*.48,r*.55),.06);
 const nu=new Pate(p.b,p.h);nu.d.set(p.d);
 // oreilles
 if(m.coiffe?.t!=="voile")for(const s of[1,-1]){const x=s*(.99*w);p.plus(oeuf(x+s*.05,-.12,-.12,.1,.235,.165),.05).moins(oeuf(x+s*.15,-.1,-.06,.075,.14,.09),.06).plus(oeuf(x+s*.045,-.31,-.09,.06,.08,.07),.05)}
 // yeux : une boule de paupière, puis on ouvre le regard
 const yeux=[1,-1].map(s=>{const x=s*t.ex,R=.285,z=surf(x,0)-R+.075;return{s,x,z,R}});
 for(const{s,x,z,R}of yeux)p.plus(oeuf(x,0,z,R+.02,R+.0,R+.022),.1);
 const fente=(o,g=0)=>(X,Y)=>{const u=(X-o.x)/(t.ew+g),y=Y-t.et*u*o.s,h=y>0?t.eh+g:(t.eh*.8+g),a=abs(u),q=pow(pow(a,2.3)+pow(abs(y)/h,2.1),1/2.2);return(q-1)*min(t.ew,h)};
 for(const o of yeux){const f=fente(o);p.moins([(x,y,z)=>max(f(x,y),o.z-z),[o.x-.3,-.3,o.z,o.x+.3,.3,o.z+.4]],.028)}
 // bouche
 const sm=mix(.03,.085,cl(m.smile)),rit=m.dents>.3?mix(.35,1,ss(.3,.9,m.dents)):0,trait=x=>t.my+sm*((x/t.mw)**2-.35),bz=x=>surf(x,trait(x));
 const pt=Array.from({length:13},(_,i)=>{const x=(i/6-1)*t.mw;return[x,trait(x),0]});for(const q of pt)q[2]=bz(q[0]);
 let bouche=null;if(rit>.05){const hh=mix(.1,.19,rit),mw=t.mw*1.08,z0=bz(0),haut=x=>t.my+.045+sm*1.1*((x/mw)**2-.3);bouche={hh,mw,z0,haut};
  p.moins([(x,y,z)=>max(max(y-haut(x),(hypot(x/mw,(y-haut(0))/hh)-1)*hh),bz(0)-.26-.9*x*x-z),[-mw,t.my-hh-.1,z0-.45,mw,t.my+.2,z0+.2]],.04)}
 else{for(const[dy,e,l]of[[.03,.026,.72],[-.04,.036,.62]])p.plus(oeuf(0,trait(0)+dy,bz(0)-.012,t.mw*l,e+.012,e),.05);
  for(let i=0;i<12;i++)p.moins(baton([pt[i][0],pt[i][1],pt[i][2]+.018],[pt[i+1][0],pt[i+1][1],pt[i+1][2]+.018],.017),.03)}
 for(const s of[1,-1]){const x=s*t.mw*1.06,y=trait(t.mw)+.005;p.moins(oeuf(x,y,surf(x,y)+.015,.03,.04,.035),.05)}
 if(vieux>.15)for(const s of[1,-1])for(let i=0;i<4;i++){const a=[.24+i*.045,t.ny-.02-i*.07],b=[.24+(i+1)*.045,t.ny-.02-(i+1)*.07];p.moins(baton([s*a[0],a[1],surf(s*a[0],a[1])+.02],[s*b[0],b[1],surf(s*b[0],b[1])+.02],.012+.012*vieux),.07)}
 p.plus(baton([0,-1.75,-.12],[0,-.7,-.1],.4+.05*H-.03*F),.14);
 return{p,nu,surf,yeux,fente,trait,bz,bouche,pt,rit}}

/* ---------- Coiffures, dessinées une par une ---------- */
/* point sur le crâne : az = 0 devant, + à droite de l'image ; el = hauteur ; l = distance au crâne */
const cr=(az,el,l=0)=>{const a=az*PI/180,e=el*PI/180,r=1+l;return[sin(a)*cos(e)*.99*r,.3+sin(e)*1.0*r,-.1+cos(a)*cos(e)*1.02*r]};
function coiffure(m,t,tt){const fo=formes[forme(m)],o=(a,b)=>{let s=0,n=0;for(let i=0;i<N;i++){const y=sin(i/N*TAU);if(y>=a&&y<b&&m.out[i]>0){s+=m.out[i];n++}}return n?s/n:0},haut=o(.55,1.1),cote=o(-.15,.3),vu=m.out.filter((x,i)=>x>0&&sin(i/N*TAU)>.3).length;
 // coupe mesurée : b = naissance des cheveux, h = hauteur visible au-dessus du front, c = largeur sur les côtés ; sinon on la déduit des anciennes mesures
 const K=m.coupe,mo=l=>l.length?l.reduce((a,x)=>a+x,0)/l.length:0,vb=K?K.b.slice(1,4).filter(x=>x):[],kh=K?(vb.length>1?mo([1,2,3].filter(i=>K.b[i]).map(i=>K.t[i]-K.b[i])):0):vu<6?0:cl((haut-1.12)*1.15,.12,1.1),kb=vb.length?mo(vb):1.02,kc=K?K.c[0]:cote,rase=K&&K.k>.5&&lumi(m.hair)<140;
 if(!fo&&!m.long&&kh<.05&&!(kc>1.02&&(K?K.c[1]>.98:false)))return null;if(!fo&&!K&&vu<6&&!m.long)return null;
 const li=a=>m.line[((Math.round(a/TAU*N)%N)+N)%N],front=max(li(PI*.41),li(PI/2),li(PI*.59)),ay=K&&K.b[1]&&K.b[3]?(K.b[1]-K.b[3])+.6*(K.t[3]-K.t[1]):li(PI*.32)-li(PI*.68),c=ay>0?-1:1,frange=K?kb<.74&&kh>.3:front<.7,V2=cl((haut-1.2)/.45),{F}=t,court=kh<.32&&!m.long,sousCoiffe=m.coiffe&&m.coiffe.t!=="voile";
 const et=fo&&fo.b[1]<-1.2&&m.long?cl((m.long.bot*1.08-.1)/(forme(m)==="long"?-1.5:fo.b[1]+.2),.85,1.9):1,p=new Pate(fo?[-2.15,max(-3.1,fo.b[1]*et-.08),-2,2.15,fo.b[1]+(fo.n[1]-1)*fo.h+.08,1.75]:[-2.05,m.long?-3.1:-1.25,-1.75,2.05,2.25,1.65],.0315),M=(q,w,e,x)=>p.plus(meche(q.map(a=>[a[0]*c,a[1],a[2]]),w,e,x),x?.k||.045),C=(...a)=>cr(...a);
 const ca=2+1.6*t.H;
 // calotte : la tête un peu épaissie, avec une ouverture pour le visage
 const calotte=(ep,hl,la,bas,k=.09,px=.55)=>p.zone([-1.2,-1.1,-1.3,1.2,1.5,1.2],(d,x,y,z)=>{const g=tt.nu.en(x,y,z);if(g>8)return d;const vis=(pow(pow(abs(x)/la,ca)+pow(abs(y+.12)/(hl+.12),ca)+pow(abs(z-1.0),ca),1/ca)-1)*.8,cou=bas-y+max(0,z+.1)*.35;const e2=mix(-.03,ep,ss(.03,.25,vis)),pli=px===null?0:.03*ss(.05,.25,vis)*pow(abs(cos(Math.atan2(y-.9,(x-px*c)*1.0)*9+z*2)),.6);return smin(d,-smin(-(g-e2-pli),-max(-vis,cou),k),.05)},0);
 const oreille=(l=.05)=>{if(t.F<.15){l=mix(.0,.1,cl((kc-1.04)/.32));for(const s of[1,-1])for(const[a,e0,e1]of[[74,34,-6],[92,34,8],[112,30,-14],[134,28,-24]])M([C(s*(a-10),e0+14,l-.01),C(s*(a-2),(e0+e1)/2+6,l+.02),C(s*(a+4),e1,l-.03)],.18,.055,{strie:.26});return}for(const s of[1,-1])for(const[a,e0,e1]of[[78,30,-22],[98,28,-30],[122,26,-40]])M([C(s*(a-16),e0+22,l+.03),C(s*(a-4),(e0+e1)/2+10,l+.05),C(s*(a+4),e1,l-.02)],.2,.075,{strie:.28})};
 let st;
 if(fo){st="forme";calotte(.03,1.22,.93,-.2,.07,null);p.modele(fo,{sens:ay<0&&!m.coif?-1:1,etire:et});return{p,st}}
 if(m.curl>.35){st="boucles";const lo=!!m.long,v=mix(.1,.42,V2);calotte(.06+v*.55,frange?.85:1.16,.84,-.35,.09,null);
  // boules de pâte serrées, plus grosses au-dessus
  const al=hasard(5),g=(1+sqrt(5))/2,nb=Math.round(mix(190,165,V2));for(let i=0;i<nb;i++){const y=1-1.42*(i+.5)/nb,a=(i/g%1)*360-180,el=Math.asin(cl(y,-1,1))*180/PI,q=C(a,el,.05+v*.85+.04*al()),r=mix(.125,.165,al())+.07*v,vis=q[2]>.1&&hypot(q[0]/.8,(q[1]+.1)/(frange?.86:1.1))<1;if(vis||el<-24&&abs(a)<72)continue;p.plus(bouclette(q,r,i%2?1:-1,al()*TAU),.035)}
  if(lo){const bt=max(-2.9,m.long.bot*1.05-.1),L=[];for(const s of[1,-1]){for(let i=0;i<4;i++)L.push([s*(1.0+.1*i+.02*(i%2)),.5-.12*i,.34-.3*i,bt+[.32,.12,0,.06][i]]);for(let i=0;i<3;i++)L.push([s*(.2+.36*i),.1,-.82+.05*i,bt+.05*i])}
   L.forEach(([x,y0,z,b],q)=>{const h=y0-b,nt=h/.36,n=Math.round(nt*6),a0=q*1.7,ev=Math.sign(x)*.16;p.plus(meche(Array.from({length:n+1},(_,k)=>{const u=k/n,a=a0+u*nt*TAU*(q%2?1:-1),R=.1*ss(0,.12,u)*mix(1,.8,u);return[x+ev*sin(u*PI*.7)+cos(a)*R,y0-u*h,z+sin(a)*R]}),.125,.115,{prof:u=>mix(.75,1,ss(0,.1,u))*mix(1,.72,u)*sqrt(max(0,1-pow(max(0,u-.93)/.07,2)))+.02,strie:.12,seg:min(64,n),centre:[x,9,z-1]}),.035)})}}
 else if(m.long||F>.15&&cote>1.27){const lo=!!m.long,on=max(m.onde||0,lo?.22:.1),bt=lo?max(-2.85,m.long.bot*1.08-.1):-.72;st=lo?"long":"carré";calotte(.12,frange?.74:1.02,.8,-.5);
  // derrière : le rideau
  for(let i=0;i<7;i++){const a=(i-3)*.27,b=bt+.05*(i%2);M([C(a*60+180,40,.12),[a*1.15,-.2,-1.12],[a*1.28,mix(-.2,b,.6),-1.0],[a*1.2,b,-.85]],.3,.17,{prof:plein,strie:.2})}
  // de chaque côté de la raie : quatre grands pans qui tombent
  for(const s of[1,-1]){const r=s>0?14:24;for(let i=0;i<5;i++){const z=[.42,.2,-.08,-.38,-.66][i],x0=[1.0,1.13,1.2,1.15,.98][i]+(lo?.0:.04),b=bt+[.14,.0,.06,.0,.05][i],wv=.13*on,L=.15-b,pts=[C(18+(s>0?-6:2)-i*6,[72,80,84,86,88][i],.16),C(s*(r+24+i*13),[50,58,60,58,52][i],.27+.06*V2),C(s*(62+i*17),[14,16,16,14,10][i],.26)];
    const nn=lo?(on>.4?6:4):4;for(let j=1;j<=nn;j++){const u=j/nn,y=.15-L*u,fl=lo?.1*sin(PI*u)-.06*u:.5*pow(ss(.4,1,u),1.6);pts.push([s*(x0+fl+wv*sin(u*L*3.6+i*.5)*ss(0,.3,u)),y+(lo?0:.34*pow(ss(.66,1,u),1.4)),z+wv*.7*cos(u*L*3.6+i*.5)*ss(0,.3,u)+(lo&&i<2?.3*ss(.45,.9,u)*ss(1.6,2.2,-bt):0)])}
    M(pts,[.2,.25,.27,.27,.26][i],[.12,.14,.15,.15,.15][i],{prof:lo?plein:effile,strie:.26,seg:lo?26:20,centre:[0,.1,-.15],k:.04})}}
  if(frange)for(let i=0;i<6;i++){const a=(i-2.5)*17;M([C(10,84,.12),C(a*.6,56,.2),C(a*.95,34,.17),C(a,[16,13,11,11,13,16][i],.1)],.2,.09,{strie:.22})}
  else if(!sousCoiffe){// la houppe : trois mèches qui se soulèvent et retombent sur le côté
   M([C(26,72,.1),C(8,72,.3+.1*V2),C(-16,54,.32+.08*V2),C(-38,32,.2),C(-56,14,.16)],.25,.15,{strie:.3});M([C(34,80,.1),C(4,86,.34+.12*V2),C(-34,66,.36+.08*V2),C(-60,40,.24)],.25,.16,{strie:.3});M([C(24,64,.08),C(30,46,.2),C(48,26,.17),C(64,6,.13)],.2,.11,{strie:.28})}}
 else if(kh<.05){st="couronne";// dégarni : des cheveux seulement sur les côtés et derrière
  p.zone([-1.2,-.6,-1.3,1.2,.8,.35],(d,x,y,z)=>{const g=tt.nu.en(x,y,z);if(g>8)return d;const a=abs(x),e=ss(.0,.2,.52-y),pli=.02*pow(abs(cos(y*9+z*7)),.6);return smin(d,-smin(-(g-mix(.0,.11,e)-pli*e),-max(max(y-.55,z-.12+.25*y),-.38-y+max(0,z+.2)*.5),.07),.04)},0);}
 else if(court&&!(m.noue&&F>.15)){st="ras";const hl=mix(.9,1.16,cl((kb-.95)/.5)),e=mix(.02,.07,cl(kh/.3));calotte(e,hl,mix(.84,.8,cl((kb-1)/.4)),-.18,.05);
  if(kh>.2&&!sousCoiffe)for(let r=0;r<3;r++)for(let i=0;i<7;i++){const a=(i-3+.5*(r%2))*23;M([C(a,[62,80,98][r],e),C(a*.95-4,[52,68,86][r],e+.05),C(a*.9-8,[42,56,74][r],e-.01)],.15,.05,{strie:.2})}}
 else if(frange&&!(m.noue&&F>.15)){st="frange";calotte(.12,.78,.82,-.25);oreille(.08);
  for(let i=0;i<9;i++){const a=(i-4)*40+180;M([C(a*.2,88,.12),C(a,58,.17),C(a,24,.13),C(a,-4,.08)],.27,.1,{strie:.22})}
  for(let i=0;i<7;i++){const a=(i-3)*20;M([C(14,86,.12+.06*V2),C(a*.6+4,60,.2+.08*V2),C(a*.95,38,.18),C(a-6,[14,17,12,15,11,15,13][i],.1)],.2,.095,{strie:.26})}}
 else if(F>.15){const bas=!m.noue&&(!K||K.c[2]>1.03);// femme, cheveux courts ou attachés
  if(bas){st="garçonne";calotte(.12,1.0,.8,-.4);for(const s of[1,-1])for(let i=0;i<4;i++){const a=[62,86,112,140][i];M([C(s*(a-26),58,.12),C(s*(a-4),30,.2),C(s*(a+2),2,.16),C(s*(a-8+i*3),-26,.05)],.22,.1,{strie:.26})}
   for(let i=0;i<3;i++)M([C((i-1)*40+180,70,.14),C((i-1)*42+180,30,.18),C((i-1)*40+180,-20,.05)],.3,.12);
   if(!sousCoiffe){M([C(34,56,.04),C(14,62,.24),C(-16,54,.3),C(-44,36,.24),C(-64,14,.14)],.23,.15,{strie:.3});M([C(38,72,.05),C(8,82,.28),C(-32,72,.32),C(-66,48,.24),C(-88,22,.13)],.26,.16,{strie:.3});M([C(34,60,.05),C(48,56,.18),C(66,36,.2),C(80,10,.12)],.23,.12,{strie:.28});M([C(30,86,.08),C(-20,98,.24),C(-90,74,.22),C(-124,40,.12)],.28,.15)}}
  else{st="attachés";const u=.05+.1*V2;calotte(.05,.98,.82,-.1);// tirés en arrière, chignon
   if(!sousCoiffe){for(let i=0;i<9;i++){const a=(i-4)*21;M([C(a*1.05,42-abs(i-4)*4.5,.0),C(a*1.12,60-abs(i-4)*5,.07+u*.6),C(a*1.2,82-abs(i-4)*8,.09+u),C(a*1.3+(a>0?30:a<0?-30:0),104-abs(i-4)*13,.07)],.17,.075,{strie:.22})}
    if(!K||kh>.5){const q=C(180,64,.3),R=mix(.3,.42,V2);p.plus(oeuf(q[0],q[1]+.1,q[2]+.12,R*1.1,R,R),.1);for(let k=0;k<2;k++)p.plus(meche(Array.from({length:9},(_,i)=>{const a=i/8*TAU*.92+k*PI;return[q[0]+cos(a)*R*(.95-.35*k),q[1]+.12+sin(a)*R*(.85-.3*k),q[2]+.12+R*(.35+.45*k)]}),.13,.1,{strie:.25,centre:[q[0],9,q[2]-1],prof:()=>1}),.04)}}}}
 else{const v=cl((kh-.4)/.55),ond=kh>.68&&(m.onde>.45||K&&K.r>.011),raie=abs(ay)>.05||!K,hl=mix(.84,1.08,cl((kb-.85)/.45)),e0=mix(36,47,cl((kb-.85)/.45));calotte(.07+.02*v,hl,.85,-.12);oreille();
  // derrière et dessus : de larges mèches peignées vers l'arrière
  for(let i=0;i<5;i++)M([C((i-2)*22,74,.1),C((i-2)*30,97,.13+.08*v),C(180-(i-2)*30,50,.13),C(180-(i-2)*28,8,.06)],.28,.1,{strie:.2});
  if(sousCoiffe)st="sous";
  else if(ond&&kh>.45){st="décoiffé";// grosses mèches souples qui partent dans tous les sens
   p.plus(oeuf(0,1.0,-.08,.8,.42+.16*v,.86),.12);
   for(let r=0;r<2;r++)for(let i=0;i<6;i++){const a=(i-2.5+.5*r)*21,d=(i+r)%2?15:-13,e=e0+r*24,q=.1+.13*v;M([C(a,e-1,.02+.04*r),C(a+d*.35,e+9,.17+q*.8),C(a+d*1.3,e+24,.22+q),C(a+d*1.7,e+40,.15+q*.7),C(a+d*.9,e+50,.09)],.17,.13,{strie:.28})}
   for(let i=0;i<4;i++){const a=(i-1.5)*50,d=i%2?18:-18;M([C(a,84,.12),C(a+d,98,.24+.1*v),C(a+d*2,116,.16),C(a+d,136,.08)],.24,.14,{strie:.26})}
   for(const s of[1,-1])for(let i=0;i<2;i++)M([C(s*(54+i*28),54,.09),C(s*(66+i*28),42,.2+.05*v),C(s*(62+i*28),24,.17),C(s*(78+i*24),6,.06)],.18,.1,{strie:.28})}
  else if(raie){st="raie";const u=.02+.13*v;
   M([C(36,e0+4,.05),C(48,54,.12),C(72,44,.13),C(94,16,.07)],.24,.11,{strie:.28});M([C(34,60,.06),C(54,70,.15),C(92,58,.15),C(118,24,.08)],.27,.12,{strie:.28});M([C(36,74,.06),C(70,86,.18),C(130,62,.17),C(150,26,.1)],.28,.13);
   M([C(42,e0+5,.02),C(22,e0+9,.12+u),C(-8,e0+9,.17+u*1.3),C(-42,e0+1,.16+u*.7),C(-76,18,.08)],.21,.14,{strie:.3});M([C(42,60,.04),C(16,67,.16+u*1.3),C(-22,66,.2+u*1.4),C(-60,50,.18+u*.6),C(-92,20,.09)],.23,.15,{strie:.3});
   M([C(42,71,.05),C(8,80,.16+u*1.3),C(-40,76,.2+u),C(-82,56,.16),C(-110,22,.08)],.24,.15,{strie:.28});M([C(40,82,.06),C(-20,92,.18+u),C(-90,76,.17),C(-122,50,.14),C(-140,20,.07)],.26,.14,{strie:.26})}
  else if(kh<.66){st="court";// petites mèches couchées vers l'avant et le côté
   for(let r=0;r<4;r++)for(let i=0;i<6;i++){const a=(i-2.5+.5*(r%2))*25,e=e0+[4,18,34,52][r];M([C(a+8,e+24,.08),C(a+2,e+12,.17+.05*v),C(a-7,e-1,.05)],.19,.08,{strie:.26})}}
  else{st="brosse";// relevés sur le front puis couchés en arrière
   const u=.06+.15*v;for(let i=0;i<7;i++){const a=(i-3)*17,q=1-abs(i-3)*.12;M([C(a,e0,.0),C(a*1.0-3,e0+9,.12+u*.7*q),C(a*.95-7,e0+27,.18+u*q),C(a*.85-10,96,.16+u*.35)],.165,.125,{strie:.28})}
   for(let i=0;i<5;i++){const a=(i-2)*26;M([C(a,64,.1),C(a*.95-6,80,.2+u*.75),C(a*.8+(a>0?20:-20),104,.18+u*.3),C(180-a,56,.1)],.24,.13,{strie:.26})}
   for(const s of[1,-1])M([C(s*50,e0+6,.02),C(s*62,48,.13),C(s*90,44,.13),C(s*116,24,.07)],.19,.09,{strie:.26})}}
 return{p,st}}

/* ---------- Barbe, moustache et sourcils ---------- */
function pilosite(m,t,tt){const M=max(m.beard,m.bouc,m.mous);if(M<=.36)return null;const p=new Pate([-1.25,t.chin-1.25,-.55,1.25,.15,1.6],.024),plein_=m.beard>.36,menton=max(m.beard,m.bouc)>.36,{my,mw,chin}=t,ep=m.barbeL>.18?.12:mix(.045,.09,cl((max(m.beard,m.bouc)-.36)/.64));
 if(menton){const lx=plein_?9:.36;p.zone([-1.15,chin-.3,-.3,1.15,0,1.2],(d,x,y,z)=>{const g=tt.p.en(x,y,z);if(g>8)return d;const a=abs(x),h=mix(my+.0,-.2,ss(.38,.95,a)),b=hypot(x/(mw*1.12),(y-my+.03)/(tt.bouche?tt.bouche.hh+.045:.1)),r=max(max((y-h)*.8,(1-b)*.12),max(a-min(lx,.93),-.0-z)),q=ss(.0,.2,-r),pli=.032*q*pow(abs(cos((x*(1+.3*(y-chin)))*11)),.7);return smin(d,-smin(-(g-mix(.012,ep,q)-pli),-r,.05),.03)},0);
  if(m.barbeL>.18){const L=min(.95,m.barbeL+.1),n=plein_?7:3;for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,x=u*(plein_?.62:.2),y=chin+.12+.34*u*u,z=max(.2,tt.surf(x,max(y,chin+.1)))+.02;p.plus(meche([[x,y+.1,z-.05],[x*.95,y-.12,z+.06],[x*.75,mix(y,chin-L,.6),.62],[x*.45,chin-L*(1-.4*u*u),.6]],.21,.13,{strie:.25,centre:[0,-1,0]}),.06)}}}
 if(max(m.mous,m.beard*.8)>.34)for(const s of[1,-1]){const P=(x,y,h)=>[s*x,y,tt.surf(s*x,y)+h],y0=mix(t.ny-t.nr*.8,my+.05,.55);p.plus(meche([P(.0,y0+.01,.0),P(mw*.4,y0+.012,.035),P(mw*.85,y0-.015,.025),P(mw*1.3,y0-.055,.0)],.085,.062,{strie:.2,centre:[0,-.6,-.5],prof:u=>sqrt(max(0,sin(PI*mix(.2,.98,u))))+.03,sillons:1.5}),.035)}
 return p}
function sourcils(m,t,tt){const p=new Pate([-.95,.1,.3,.95,.85,1.35],.0165);for(const s of[1,-1]){const x0=t.ex-.2,x1=t.ex+.27,P=(u,y,h)=>{const x=s*mix(x0,x1,u);return[x,y,tt.surf(x,y)+h]},b=t.by;p.plus(meche([P(0,b-.015,.012),P(.35,b+.035,.022),P(.7,b+.03,.02),P(1,b-.05,.004)],mix(.045,.088,cl((t.bt-.03)/.06)),.045,{strie:.1,centre:[0,-.3,-.6],sillons:1.5,prof:u=>pow(max(0,sin(PI*mix(.16,.97,pow(u,.85)))),.45)+.02}),.02)}return p}

/* ---------- Couvre-chefs : ils se posent par-dessus la tête et les cheveux ---------- */
function couvre(m,t,tt,ch){const c=m.coiffe,p=new Pate([-2.05,-2.6,-2.05,2.05,2.4,2.05],.036),sol=(x,y,z)=>min(tt.p.en(x,y,z),ch?ch.p.en(x,y,z):9),bas=cl(c.bas*.95,.5,.72),bord=z=>mix(bas,.05,ss(.6,-1,z)),q=[];
 const dome=(e,bd=bord,dy=0)=>p.zone([-1.6,-.4,-1.7,1.6,2.1,1.6],(d,x,y,z)=>{const g=min(sol(x,y-dy*ss(.4,1.2,y),z),hypot(x/1.06,(y-.32-dy)/1.06,(z+.1)/1.1)-1);return smin(d,-smin(-(g-e),y-bd(z),.05),.03)},0);
 if(c.t==="casquette"){dome(.12);p.plus([(x,y,z)=>{const u=hypot(x/.74,(z-.72)/.92),h=bas+.09-.12*x*x-.16*ss(1.0,1.65,z);return max(abs(y-h)-.028,(u-1)*.74)},[-.76,bas-.25,.75,.76,bas+.2,1.68]],.05).plus(oeuf(0,1.47,-.1,.075,.05,.075),.03)}
 else if(c.t==="bonnet"){dome(.11,bord,.1);p.zone([-1.6,-.3,-1.7,1.6,1.3,1.6],(d,x,y,z)=>{const g=min(sol(x,y,z),hypot(x/1.06,(y-.32)/1.06,(z+.1)/1.1)-1),h=bord(z),a=Math.atan2(x,z);return smin(d,-smin(-(g-.21-.045*abs(cos(a*13))),-(abs(y-h-.14)-.17),.09),.03)},0)}
 else if(c.t==="chapeau"){dome(.1);p.plus([(x,y,z)=>{const r=hypot(x,(z+.08)*.94),R=mix(1.16,.98,ss(.5,1.8,y));return -smin(-(r-R),-(abs(y-1.15)-.62),.14)},[-1.2,.4,-1.4,1.2,1.85,1.25]],.06);
  p.plus([(x,y,z)=>{const r=hypot(x*.96,z+.05),h=bas+.04+.12*pow(cl((r-1)/.7),2)*abs(x)/max(r,.1)-.05*z/2;return max(abs(y-h)-.035,r-1.68)},[-1.76,bas-.2,-1.78,1.76,bas+.35,1.7]],.09)}
 else if(c.t==="turban"){dome(.16);for(let i=0;i<5;i++)for(const s of[1,-1]){const y=bas+.1+i*.19,r=1.2-.05*i-.018*i*i;p.plus(meche([[0,y+.14-.03*i,r-.02],[s*r*.62,y+.03,r*.78],[s*r*1.0,y-.0,-.08],[s*r*.6,y+.0,-r*.95],[0,y+.05,-r*1.12]],.17,.13,{strie:.18,centre:[0,y,0],prof:()=>1}),.05)}}
 else{const w=min(bas+.1,.8);p.zone([-1.5,-1.9,-1.7,1.5,1.8,1.5],(d,x,y,z)=>{const g=min(tt.nu.en(x,y,z),hypot(x/1.05,(y-.25)/1.1,(z+.12)/1.08)-1),v=(hypot(x/.8,(y+.18)/(y>-.18?w+.18:1.02),(z-1.0)/.95)-1)*.75,pli=.014*sin(x*5+y*6)+.012*sin(z*7-y*5);return smin(d,-smin(-(g-.12-pli),v,.09),.05)},0);
  p.plus([(x,y,z)=>{const a=Math.atan2(x,z),h=cl((-.75-y)/1.4),R=mix(.86,1.42,pow(h,.8))+.04*h*sin(a*6+y*3)+.03*h*sin(a*11-y*2);return max((hypot(x,z*1.18+.1)-R)*.8,max(y+.72-.35*ss(.1,-.6,z)-.0,-2.05-y-.32*cos(a)*pow(h,.5)))},[-1.65,-2.5,-1.45,1.65,-.4,1.45]],.16).moins([(x,y,z)=>(hypot(x/.74,(y+.4)/.92,(z-1.05)/.75)-1)*.7,[-.8,-1.35,.3,.8,.5,1.7]],.1)}
 return p}

/* ---------- Le personnage ---------- */
export function buste(m){m={...DEF,...m};if(m.sans)for(const k of m.sans)k==="barbe"?m.beard=m.bouc=m.mous=0:m[k]=k==="coiffe"?null:false;if(m.teint){const f=1.11**m.teint;m.skin=m.skin.map((x,i)=>cl(x*f+(f>1?(f-1)*[6,14,18][i]:0),20,252))}if(m.genre>0){m.beard=m.bouc=m.mous=0;if(m.noue){m.long=null;if(m.curl<.7)m.curl=0}}
 const S=new T.Group,hd=new T.Group,t=traits(m),{F,H,vieux}=t,tt=tete(m,t),voile=m.coiffe?.t==="voile",ch=voile?null:coiffure(m,t,tt),co=m.coiffe?couvre(m,t,tt,ch):null,po=pilosite(m,t,tt),so=sourcils(m,t,tt),tas=[tt.p,ch?.p,co,po].filter(Boolean);S.add(hd);
 const pose=(g,mt,ou=hd)=>{const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;ou.add(o);return o},uni=(c,o)=>new T.MeshPhysicalMaterial({color:c,roughness:.5,...o});
 // peau : base chaude, joues, nez et oreilles roses
 const Lp=lumi(m.skin),peau=col(m.skin.map((x,i)=>x*[1.0,.985,.96][i])),rose=peau.clone().lerp(col([mix(196,235,ss(90,190,Lp)),mix(56,74,ss(90,190,Lp)),mix(42,68,ss(90,190,Lp))]),mix(.34,.62,ss(105,195,Lp))),levre=peau.clone().lerp(col(F>.3?[205,52,66]:[190,72,66]),F>.3?.62:.42),chaud=peau.clone().lerp(col([255,196,150]),.18);
 const barbe=col(m.poil||m.hair),naiss=max(m.beard,m.bouc,m.mous)>.12&&!po,g=(x,y,a,b,r)=>exp(-((x-a)**2+(y-b)**2)/(r*r)),tmp=new T.Color;
 const teinte=(x,y,z)=>{tmp.copy(peau);const a=abs(x);if(z>0){tmp.lerp(chaud,g(a,y,.3,.6,.5)*.6);tmp.lerp(rose,cl(g(a,y,.6+t.joue*.5,-.44,.27)*.85+g(0,y,0,t.ny,.19)*ss(.85,1.05,z)*.75+g(0,y,0,t.chin+.12,.18)*.22));
   if(!tt.bouche){const d=(y-tt.trait(x))/.075;tmp.lerp(levre,exp(-d*d)*ss(t.mw*1.02,t.mw*.6,a)*.85)}else tmp.lerp(levre,ss(.06,.0,abs(max(y-tt.bouche.haut(x),(hypot(x/tt.bouche.mw,(y-tt.bouche.haut(0))/tt.bouche.hh)-1)*tt.bouche.hh)))*(.5+.3*F));
   if(naiss){const h=mix(t.my+.05,-.25,ss(.35,.95,a));tmp.lerp(barbe,ss(h+.08,h-.12,y)*.3+g(0,y,0,t.my+.13,.1)*ss(t.mw*1.2,t.mw*.6,a)*.22)}}
  if(a>.97&&y<.25&&y>-.5)tmp.lerp(rose,.45);return tmp};
 pose(ombres(tt.p.surface(),tas,teinte,1),matiere({roughness:.5,sheen:.35,sheenRoughness:.5,sheenColor:peau.clone().lerp(blanc,.35),clearcoat:.12,clearcoatRoughness:.55}));
 // cheveux, barbe et sourcils
 const Lh=lumi(m.hair),clairH=1.04+.12*ss(70,125,Lh)-.18*ss(150,215,Lh),cheveu=(a,mn)=>col(a.map((x,i)=>min(250,x*clairH)*(1+(mn?0:0))+max(0,[46,42,46][i]-x)*.75*ss(70,25,lumi(a)))),cc=cheveu(m.hair).lerp(peau,ch?.st==="ras"&&m.coupe?.k>.5&&Lh<140?.35:0),cb=cheveu(m.poil||m.hair),pm=o=>matiere({roughness:.5,sheen:.35,sheenRoughness:.4,clearcoat:.08,clearcoatRoughness:.55,...o});
 const nuance=(c)=>{const b=c.clone().lerp(blanc,.1);return(x,y,z,a,q)=>tmp.copy(c).lerp(b,ss(-.2,1,q)*.8)};
 if(ch)pose(ombres(ch.p.surface(),tas,nuance(cc)),pm({sheenColor:cc.clone().lerp(blanc,.4)}));if(po)pose(ombres(po.surface(),tas,nuance(cb)),pm({roughness:.55,clearcoat:.05}));
 const cs=(m.brow?col(m.brow).lerp(cc,.6):cc.clone()).multiplyScalar(Lh>120?.9:.95);pose(ombres(so.surface(),[so],nuance(cs)),pm({clearcoat:.05}));
 if(co){const c=col(m.coiffe.col);const cl2=c.clone().multiplyScalar(.45),b=cl(m.coiffe.bas*.95,.5,.72);pose(ombres(co.surface(),[co],m.coiffe.t==="chapeau"?(x,y,z)=>{const r=hypot(x,z);return tmp.copy(c).lerp(cl2,ss(b+.1,b+.13,y)*ss(b+.33,b+.3,y)*ss(1.3,1.24,r))}:nuance(c)),matiere({roughness:.8,sheen:.6,sheenColor:c.clone().lerp(blanc,.4)}))}
 // yeux : grands, sombres et brillants
 const ir=m.iris,tex=(()=>{const n=512,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d"),h=n/2,k=h/.285,R=.168*k,rgb=(f,p=0)=>"rgb("+ir.map(v=>Math.round(cl(v*f+p,0,255))).join()+")";let q=x.createRadialGradient(h,h,0,h,h,h);q.addColorStop(0,"#fff");q.addColorStop(.7,"#fbf7f4");q.addColorStop(1,"#d9c6c0");x.fillStyle=q;x.fillRect(0,0,n,n);
  q=x.createRadialGradient(h,h+R*.5,R*.1,h,h,R);q.addColorStop(0,rgb(1.7,26));q.addColorStop(.55,rgb(1.05,6));q.addColorStop(1,rgb(.28));x.fillStyle=q;x.beginPath();x.arc(h,h,R,0,TAU);x.fill();x.fillStyle="#0d0809";x.beginPath();x.arc(h,h,R*.6,0,TAU);x.fill();x.fillStyle="#fff";x.beginPath();x.ellipse(h+R*.34,h-R*.42,R*.25,R*.28,0,0,TAU);x.fill();x.globalAlpha=.55;x.beginPath();x.arc(h-R*.38,h+R*.42,R*.12,0,TAU);x.fill();const e=new T.CanvasTexture(c);e.colorSpace=T.SRGBColorSpace;e.anisotropy=8;return e})();
 const cil=col(m.hair.map(x=>x*.3+6));for(const o of tt.yeux){const e=new T.SphereGeometry(o.R,56,40),uv=e.attributes.uv,p=e.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(p.getX(i)+o.s*.012)/.57,.5+(p.getY(i)-.0)/.57);const b=pose(e,new T.MeshPhysicalMaterial({map:tex,roughness:.18,clearcoat:.8,clearcoatRoughness:.08,envMapIntensity:.5}));b.position.set(o.x,0,o.z);
  // trait de cils, qui s'épaissit vers l'extérieur
  const q=[];for(let i=0;i<=16;i++){const u=mix(-.97,1.0,i/16)*o.s,x=o.x+u*t.ew,h=t.eh*pow(max(0,1-pow(abs(u),2.3)),1/2.1)+t.et*u*o.s;q.push([x,h+.004,o.z+sqrt(max(.001,(o.R+.026)**2-(x-o.x)**2-h*h))])}if(o.s<0){}
  if(F>.3)q.push([o.x+o.s*(t.ew+.05),t.et+.055,q[16][2]-.02]);const r=.013+.009*F,P=new Pate([o.x-.36,-.2,o.z,o.x+.36,.36,o.z+.42],.0125);P.plus(meche(q,r*1.6,r*1.1,{strie:0,seg:24,prof:u=>mix(.45,1,ss(0,.5,u))*(1-.75*ss(.88,1,u))}),.01);pose(P.surface(),uni(cil,{roughness:.6})).castShadow=false}
 // intérieur de la bouche
 if(tt.bouche){const{hh,mw,z0,haut}=tt.bouche,E=(x,y,z,a,b,c,k,o)=>{const e=pose(new T.SphereGeometry(1,40,28),uni(col(k),o));e.position.set(x,y,z);e.scale.set(a,b,c)};pose(nappe(36,14,(u,w)=>{const x=(u*2-1)*mw*1.02;return[x,haut(x)+.05-w*(hh+.12),z0-.2-.75*x*x]}),uni(col([98,24,36]),{roughness:.7,side:T.DoubleSide}));const y=haut(0);pose(nappe(40,10,(u,w)=>{const x=(u*2-1)*mw*.93,a=sqrt(max(0,1-(u*2-1)**2));return[x,haut(x)+.01-w*min(hh*.5,.085)*pow(a,.5),z0-.055-.55*x*x-.02*w]}),uni(col([255,250,242]),{roughness:.3,side:T.DoubleSide}));if(tt.rit>.4)E(0,y-hh*.98,z0-.13,mw*.5,hh*.38,.09,[226,104,108],{roughness:.45})}
 // boucles d'oreilles
 if(F>.3&&!voile&&(!ch||!["long","carré","garçonne"].includes(ch.st)&&!(m.long)))for(const s of[1,-1]){const e=pose(new T.SphereGeometry(.05,24,18),uni(col([255,205,80]),{roughness:.2,metalness:.6}));e.position.set(s*(1.05+t.front),-.42,-.05)}
 if(m.lunettes)lunettes(m,t,tt,pose,uni);
 hd.rotation.set(.0,-.12,.02);corps(m,t,S,pose);return S}

function lunettes(m,t,tt,pose,uni){const u={A:.32,B:.27,p:.68,dy:-.03,e:.05,col:[30,27,32],...m.lunettes},lc=lumi(u.col),r=cl(u.e*.6,.02,.04),A=cl(u.A*.92,.25,t.ex-.05),B=cl(u.B*.95,.17,.31),y0=cl(u.dy,-.08,.03),f=x=>Math.sign(x)*pow(abs(x),u.p),mt=MONTURES[m.mont||(u.p>.85||u.noir?"":u.e>.055?"wayfarer":A/B>1.5?"rect":m.genre>0&&u.e>.035?"chat":"")],ry=a=>{const q=((a/TAU%1)+1)%1*32,i=q|0;return mix(mt[i],mt[(i+1)%32],q-i)},z=max(...tt.yeux.map(o=>o.z+o.R),tt.surf(t.ex+A*.5,-.25))+.05,g=uni(col(u.col),r<.022||lc>130?{roughness:.25,metalness:.6,clearcoat:.6}:{roughness:.25,clearcoat:.7}),tube=(p,ferme,n)=>pose(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q)),ferme),n,r,14,ferme),g);
 for(const s of[1,-1]){const an=(a,k=1)=>{const w=mt?ry(s>0?a:PI-a):1,X=mt?cos(a)*w:f(cos(a)),Y=mt?sin(a)*w:f(sin(a));return[s*t.ex+X*A*k,y0+Y*B*k,z-.16*pow(max(0,s*X),2)*k]};tube(Array.from({length:56},(_,i)=>an(i/56*TAU)),true,140);
  const v=pose(nappe(44,8,(a,q)=>{const p=an(a*TAU,q);return[p[0],p[1],p[2]+.015*(1-q*q)]}),new T.MeshPhysicalMaterial({color:u.noir?col((u.verre||[24,20,28]).map(x=>x*.5)):0xffffff,transparent:true,opacity:u.noir?.93:.08,roughness:.04,clearcoat:1,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}));v.castShadow=!!u.noir;
  tube([[s*(t.ex+A),y0+B*.4,z-.15],[s*(1.0+t.front),y0+B*.4,.45],[s*(1.03+t.front),y0+B*.3,-.1]],false,24)}
 tube([[A-t.ex,y0+B*.25,z],[0,y0+B*.25+.05,max(z+.03,tt.surf(0,y0+B*.25+.05)+r*1.3)],[t.ex-A,y0+B*.25,z]],false,16)}

/* ---------- Buste : un pull épais, coupé net ---------- */
function corps(m,t,S,pose){const{F,H}=t,c=col(m.cloth.map(x=>max(x,26))),w=1+.07*H-.08*F,yc=min(t.chin+.1,-1.02),ye=yc-.5,yb=-3.42,cm=c.clone().lerp(blanc,.35),mat=()=>matiere({roughness:.88,sheen:.5,sheenRoughness:.6,sheenColor:cm});
 const sol=(f)=>[(x,y,z)=>-smin(-f[0](x,y,z),-(yb-y),.14),[...f[1]]],p=new Pate([-2.2,yb-.15,-1.15,2.2,-1.0,1.15],.036),q=[],tas=[p];
 p.plus(sol(oeuf(0,-3.1,-.06,1.27*w,1.45,.86)),.05).plus(oeuf(0,ye-.56,-.08,1.16*w,.56,.6),.35).plus(baton([0,ye-.15,-.08],[0,ye+.1,-.08],.56,.48),.45);
 pose(ombres(p.surface(),[p],()=>c,.3),tricot(mat(),0,-.06,1.15),S);
 for(const s of[1,-1]){const b=new Pate(s>0?[.55,yb-.15,-1,2.35,-1.4,1]:[-2.35,yb-.15,-1,-.55,-1.4,1],.036),f=baton([s*.98*w,ye-.68,-.08],[s*1.33*w,yb+.12,-.02],.45,.5);b.plus(sol(f),.03);pose(ombres(b.surface(),[b,p],()=>c,.3),tricot(mat(),s*1.27*w,-.05,.55),S)}
 // col roulé à côtes, posé sur le cou
 pose(ombres(nappe(360,30,(u,v)=>{const a=-u*TAU,b=-v*TAU,cs=pow(abs(cos(a*19)),.8)*.022,X=Math.sign(cos(b))*pow(abs(cos(b)),.75),Y=Math.sign(sin(b))*pow(abs(sin(b)),.75),r=.52*w+X*.085+cs*max(0,X);return[sin(a)*r,ye+.24+Y*.23,cos(a)*r*.96-.08]}),[p],()=>c,.3),mat(),S).receiveShadow=false;
 return S}

function crown(){const g=new T.Group,or=new T.MeshPhysicalMaterial({color:col([255,196,30]),roughness:.24,metalness:.55,clearcoat:.6,emissive:col([120,70,0]),emissiveIntensity:.45,side:T.DoubleSide}),p=[],ix=[],n=200,R=.8;
 for(let i=0;i<=n;i++){const a=i/n*TAU,t=Math.abs(((i/n*7+.25)%1)*2-1),h=.3+.42*Math.pow(t,1.15);for(const[r,y]of[[R,0],[R*1.1,h],[R*1.03,h-.03],[R*.93,.02]])p.push(Math.sin(a)*r,y,Math.cos(a)*r)}
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k,b=a+4;ix.push(a,b,a+1,b,b+1,a+1)}
 const b=new T.BufferGeometry;b.setAttribute("position",new T.Float32BufferAttribute(p,3));b.setIndex(ix);b.computeVertexNormals();g.add(new T.Mesh(b,or));
 const band=new T.Mesh(new T.TorusGeometry(R,.075,20,120),or);band.rotation.x=Math.PI/2;band.position.y=.03;g.add(band);
 for(let i=0;i<7;i++){const a=(i+.75)/7*TAU,s=new T.Mesh(new T.SphereGeometry(.085,24,18),or);s.position.set(Math.sin(a)*R*1.1,.75,Math.cos(a)*R*1.1);g.add(s);const j=new T.Mesh(new T.SphereGeometry(.075,24,18),new T.MeshPhysicalMaterial({color:col(i%2?[62,198,255]:[196,22,76]),roughness:.1,clearcoat:1}));const b2=(i+.25)/7*TAU;j.scale.y=1.2;j.position.set(Math.sin(b2)*R*1.04,.16,Math.cos(b2)*R*1.04);g.add(j)}
 return g}

/* Petit studio photo : de grands panneaux lumineux, pour les reflets */
function studio(){const s=new T.Scene,p=(x,y,z,w,h,i)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);s.add(o)};s.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x8f8a92,side:T.BackSide})));p(-6,6,7,5,5,9);p(8,2,4,2,7,4);p(0,10,0,8,5,4);p(5,4,-8,4,6,7);return s}
/* Rend le buste (ou la couronne seule, même cadrage) en image */
export function rendu(m,{size=256,fond=null,couronne=false,seule=false,type="image/jpeg",q=.86}={}){
 const px=min(1536,size*3),r=new T.WebGLRenderer({antialias:true,alpha:!fond,preserveDrawingBuffer:true});r.setSize(px,px,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.08;
 const s=new T.Scene;const pm=new T.PMREMGenerator(r),ev=pm.fromScene(studio(),.03).texture;s.environment=ev;s.environmentIntensity=.34;
 const cam=new T.PerspectiveCamera(20,1,1,60);cam.position.set(0,.3,13.9);cam.lookAt(0,0,0);
 s.add(new T.HemisphereLight(0xffffff,0xe8b8a8,1.35));const k=new T.DirectionalLight(0xfff3e4,2.3);k.position.set(-3.6,4.2,6.5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=7;k.shadow.bias=-.0005;k.shadow.normalBias=.035;Object.assign(k.shadow.camera,{left:-3,right:3,top:3,bottom:-3.4});s.add(k);
 const f=new T.DirectionalLight(0xdfeaff,.7);f.position.set(4.5,1,5);s.add(f);const b=new T.DirectionalLight(0xffffff,2.2);b.position.set(3.4,3.2,-4.5);s.add(b);
 if(!seule){const u=buste(m);u.scale.setScalar(.815);u.position.y=.52;s.add(u)}if(couronne||seule){const c=crown();c.position.set(0,1.43,-.05);c.rotation.x=.1;c.scale.setScalar(1.02);s.add(c)}
 r.setClearColor(0,0);r.render(s,cam);
 const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d");if(fond){const g=x.createRadialGradient(size*.4,size*.35,0,size/2,size/2,size*.75);g.addColorStop(0,"#ffffff55");g.addColorStop(1,"#0000001c");x.fillStyle=fond;x.fillRect(0,0,size,size);x.fillStyle=g;x.fillRect(0,0,size,size)}
 x.imageSmoothingQuality="high";x.drawImage(r.domElement,0,0,size,size);s.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});ev.dispose();pm.dispose();r.dispose();r.forceContextLoss();return c.toDataURL(type,q)}
