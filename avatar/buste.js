/* Sculpte un buste 3D à partir de mesures, et le rend en image.
   Unité : la demi-largeur du visage. Origine : entre les yeux. */
import * as T from "./lib/three.module.min.js";
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,G=(x,s)=>Math.exp(-(x*x)/(s*s));
export const N=72; // directions mesurées autour du visage
export const VERSION=1; // à augmenter quand le rendu change : les avatars déjà faits se refont tout seuls
export const DEF={genre:0,skin:[222,170,140],hair:[92,58,38],cloth:[90,84,170],iris:[70,48,36],chin:1.2,jaw:.8,eyeX:.44,eyeO:1,brow:.36,browT:.06,nose:.24,noseY:-.42,mouthW:.36,mouthY:-.74,smile:.5,beard:0,bouc:0,mous:0,poil:null,lunettes:false,
 out:Array.from({length:N},(_,i)=>{const s=Math.sin(i/N*TAU);return s>-.2?1.38:0}),line:Array.from({length:N},(_,i)=>{const s=Math.sin(i/N*TAU);return s>.2?.78:.98}),long:null,curl:0};
const at=(a,th)=>{const f=((th/TAU%1)+1)%1*N,i=Math.floor(f);return mix(a[i%N],a[(i+1)%N],f-i)};
const col=c=>new T.Color().setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace);
const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c===null?0xffffff:col(c),roughness:.55,...o});
const TOP=1.22;

function headFn(m){const j=cl(1-m.jaw,.06,.34),ch=m.chin;
 return(x,y,z)=>{let X=x,Y=y*(y>0?TOP:ch),Z=z*1.04;const t=y<0?-y:0;X*=1-j*t*t*1.1;
  if(z>0){const f=ss(0,.5,z);
   X*=1+.05*G(Y+.5,.3)*f;Z+=.05*(G(Math.abs(X)-.55,.28)*G(Y+.45,.26))*f;
   Z-=.09*G(Math.abs(X)-m.eyeX,.24)*G(Y+.04,.24)*f;
   const nw=m.nose*.62;Z+=(.27*G(X,nw)*G(Y-m.noseY,.15)+.12*G(X,nw*.75)*G(Y-m.noseY*.45,.24)+.09*(G(X-nw*1.05,nw*.55)+G(X+nw*1.05,nw*.55))*G(Y-m.noseY+.04,.09))*f;
   Z+=.1*G(X,.32)*G(Y+ch*.93,.2)*f+.05*G(X,.4)*G(Y-m.mouthY,.18)*f}
  else Z*=1.06;
  return[X,Y,Z]}}
function ball(nu,nv,fn,colorFn){const g=new T.BufferGeometry,p=[],c=[],ix=[];
 for(let i=0;i<=nv;i++){const a=i/nv*Math.PI;for(let k=0;k<=nu;k++){const b=k/nu*TAU,d=[Math.sin(a)*Math.sin(b),Math.cos(a),-Math.sin(a)*Math.cos(b)],q=fn(...d);p.push(...q);if(colorFn){const r=colorFn(q,d);c.push(r.r,r.g,r.b)}}}
 for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const a=i*(nu+1)+k,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}
 g.setAttribute("position",new T.Float32BufferAttribute(p,3));if(colorFn)g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<=nv;i++){const a=i*(nu+1),b=a+nu,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
 return g}
const tube=(pts,r,mt,flat=1)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=40,g=new T.TubeGeometry(c,n,1,10,false),q=g.attributes.position,v=new T.Vector3;
 for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),w=r*Math.pow(Math.sin(Math.PI*mix(.04,.96,i/n)),.55);for(let k=0;k<=10;k++){const j=i*11+k;v.fromBufferAttribute(q,j).sub(o).multiplyScalar(w);v.z*=flat;q.setXYZ(j,o.x+v.x,o.y+v.y,o.z+v.z)}}g.computeVertexNormals();return new T.Mesh(g,mt)};

export function buste(m){m={...DEF,...m};const F=cl(m.genre),V=cl(-m.genre);m.jaw+=.09*V-.1*F;m.chin+=.05*V-.06*F;m.nose*=1+.1*V-.16*F;m.browT=Math.max(m.browT*(1+.45*V-.3*F),.034+.03*V);m.brow+=.02*F-.035*V;m.eyeO=mix(m.eyeO,1,.6*F);
 const S=new T.Group,H=headFn(m),skin=col(m.skin),add=(g,mt)=>{const o=g.isObject3D?g:new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;S.add(o);return o};
 const L=.3*m.skin[0]+.59*m.skin[1]+.11*m.skin[2],rose=skin.clone().lerp(col([205,62,58]),.55);
 // position en z de la surface du visage au point x,y
 const surf=(x,y)=>{let dx=x,dy=y/(y>0?TOP:m.chin),dz=.8;for(let i=0;i<8;i++){dz=Math.sqrt(Math.max(.0001,1-dx*dx-dy*dy));const q=H(dx,dy,dz);dx+=x-q[0];dy+=(y-q[1])/1.2}return H(dx,dy,dz)[2]};
 const poilu=Math.max(m.beard,m.bouc,m.mous),bk=[m.beard,Math.max(m.bouc,m.beard),Math.max(m.mous,m.beard*.8)].map(v=>ss(.12,.45,v)),barbeC=m.poil||m.hair;
 const beardK=(x,y,z)=>{if(!poilu||z<-.15)return 0;const ax=Math.abs(x),up=mix(m.mouthY-.02,-.12,ss(.45,.92,ax)),jaw=1-ss(up-.05,up+.1,y),lip=G(x,m.mouthW*.75)*G(y-m.mouthY+.01,.1),mous=ss(m.mouthY+.05,m.mouthY+.12,y)*(1-ss(m.noseY-.13,m.noseY-.07,y))*(1-ss(m.mouthW*.95,m.mouthW*1.25,ax));return cl(Math.max(jaw*Math.max(bk[0],bk[1]*(1-ss(.26,.42,ax))),mous*bk[2])*(1-1.5*lip))*ss(-.15,.05,z)};
 const ombre=(x,y,z)=>z<0?0:Math.max(1-ss(-.62,-.42,y),0)*(1-.9*G(x,m.mouthW*.8)*G(y-m.mouthY,.09))*ss(0,.2,z);
 // tête
 add(ball(200,160,H,(q,d)=>{const c=skin.clone();if(d[2]>0){const b=G(Math.abs(q[0])-.58,.25)*G(q[1]+.42,.2)*.2+G(q[0],.17)*G(q[1]-m.noseY,.14)*.16;c.lerp(rose,b*(1+1.3*F-.5*V));if(V&&!poilu)c.lerp(col(m.hair),.13*V*ombre(...q));if(poilu)c.lerp(col(barbeC),beardK(...q)*cl(poilu*1.3,0,.75))}return c}),mat(null,{vertexColors:true,roughness:.5,sheen:.35,sheenRoughness:.5,sheenColor:rose}));
 // oreilles
 const covered=[0,Math.PI].map(a=>at(m.out,a-.15*(a?-1:1))>1.16);
 for(const s of[1,-1])if(!covered[s>0?0:1]){const e=add(new T.SphereGeometry(1,32,24),mat(m.skin,{roughness:.5}));e.scale.set(.13,.24,.15);e.position.set(s*1.02,-.16,-.06);e.rotation.z=-s*.16;const i=add(new T.SphereGeometry(1,24,16),new T.MeshPhysicalMaterial({color:rose.clone().lerp(skin,.45),roughness:.6}));i.scale.set(.05,.14,.06);i.position.set(s*1.08,-.16,.07);if(F>.3){const b=add(new T.SphereGeometry(.075,24,18),mat([255,200,60],{roughness:.2,metalness:.4,clearcoat:1}));b.position.set(s*1.07,-.44,.03)}}
 // yeux
 const ew=.2*(1+.07*F-.07*V),eh=.215*(1+.09*F-.1*V)*mix(.82,1.12,cl(m.eyeO)),ey=-.05;
 for(const s of[1,-1]){const x=s*m.eyeX,z=surf(x,ey);const w=add(new T.SphereGeometry(1,40,30),mat([250,247,242],{roughness:.18,clearcoat:1,clearcoatRoughness:.08}));w.scale.set(ew,eh,.12);w.position.set(x,ey,z-.015);
  const disc=(r,c,dz,o)=>{const g=add(new T.SphereGeometry(1,36,24),mat(c,o));g.scale.set(r,r*1.06,.035);g.position.set(x-s*.018,ey-.005,z+dz);g.castShadow=false;return g};
  disc(.137,m.iris,.078,{roughness:.2,clearcoat:1});disc(.08,[14,9,10],.092,{roughness:.15,clearcoat:1});
  const h=new T.Mesh(new T.SphereGeometry(.027,16,12),new T.MeshBasicMaterial({color:0xffffff}));h.position.set(x+.04,ey+.055,z+.13);S.add(h);
  const arc=[-1,-.55,0,.55,1].map(k=>[x+k*ew*1.04,ey+eh*(.12+.93*Math.sqrt(1-Math.min(.98,k*k))),z+.075-.06*k*k]);
  const cil=mat(m.hair.map(v=>v*mix(.35,.16,F)),{roughness:.7});add(tube(arc,.026+.016*F,cil));
  if(F>.3)for(const[a,l]of[[.66,.07],[.86,.1],[1.02,.12]]){const X=x+s*a*ew*1.02,Y=ey+eh*(.14+.93*Math.sqrt(1-Math.min(.98,a*a))),Z=z+.085-.06*a*a;add(tube([[X-s*.03,Y-.015,Z],[X+s*l*.55*F,Y+l*.35*F,Z+.03],[X+s*l*F,Y+l*.95*F,Z+.03]],.026,cil))}
  add(tube(arc.map(p=>[p[0],p[1]+.035,p[2]-.012]),.04,mat(m.skin.map((v,i)=>v*[.93,.86,.85][i]),{roughness:.55})));
  // sourcils
  const bc=m.hair.map((v,i)=>L<90?v*.6:v*.82),by=m.brow;add(tube([-1,-.4,.25,1].map((k,i)=>{const X=x+s*k*.23,Y=by+([-.015,.035,.05,-.02][i]*(1+.4*F-.6*V));return[X,Y,surf(X,Y)+.02]}),m.browT,mat(bc,{roughness:.8}),.75))}
 // bouche
 const mw=m.mouthW,sm=mix(.03,.13,cl(m.smile)),lip=skin.clone().lerp(col([176,52,60]).lerp(col([205,28,66]),F),(L<110?.38:.5)*(1-.45*V)+.16*F),lm=new T.MeshPhysicalMaterial({color:lip,roughness:.35,clearcoat:.35}),dk=new T.MeshPhysicalMaterial({color:lip.clone().multiplyScalar(.42),roughness:.6});
 const M=(dy,k,dz)=>[-1,-.5,0,.5,1].map(t=>{const X=t*mw*k,Y=m.mouthY+dy*(1-t*t)+sm*(t*t-.35);return[X,Y,surf(X,Y)+dz]});
 const ep=1+.45*F-.25*V;add(tube(M(.028*ep,.9,.012),.04*ep,lm));add(tube(M(-.045*ep,.8,.012),.052*ep,lm));add(tube(M(-.004,1.03,.042),.016,dk));
 // cou et vêtement
 const neck=add(new T.CylinderGeometry(.44*(1+.2*V-.14*F),.5*(1+.2*V-.14*F),1.3,48),mat(m.skin));neck.position.set(0,-m.chin-.02,-.16);
 const y0=-m.chin-.2,cm=mat(m.cloth,{roughness:.85,sheen:.6,sheenRoughness:.6,sheenColor:col(m.cloth.map(v=>mix(v,255,.35))),bumpMap:knit(),bumpScale:2.2});
 add(ball(140,90,(x,y,z)=>{const q=y>0?y:y*1.5,w=mix(1.62,1.5,ss(0,1,-y))*(1+.13*V-.17*F),e=.62;const X=Math.sign(x)*Math.pow(Math.abs(x),e)*w;return[X,y0-.78+q*.74-.16*Math.pow(Math.abs(X)/1.6,2.4),z*.72-.14]}),cm).geometry.setAttribute("uv",uv(140,90,30,16));
 for(const[r,t,y]of[[.52,.12,.02],[.545,.11,-.1]]){const c=add(new T.TorusGeometry(r*(1+.08*V-.1*F),t*(1+.25*V),24,90),cm);c.rotation.x=Math.PI/2;c.position.set(0,y0+y,-.13)}
  if(m.lunettes){const g=mat([28,26,30],{roughness:.25,clearcoat:1}),ex=Math.max(m.eyeX,.41),z=Math.max(surf(ex,-.05),surf(.1,-.05))+.15,A=.31,Bh=.26;
  for(const s of[1,-1]){const c=new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>{const a=i/28*TAU,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.72);return new T.Vector3(s*ex+f(Math.cos(a))*A,-.07+f(Math.sin(a))*Bh,z-.12*Math.max(0,s*f(Math.cos(a))))}),true);add(new T.TubeGeometry(c,90,.03,12,true),g);
   add(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(s*(ex+A),0,z-.12),new T.Vector3(s*1.06,0,-.05)),8,.03,10),g)}
  add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(A-ex,-.02,z),new T.Vector3(0,.07,z+.03),new T.Vector3(ex-A,-.02,z)),12,.03,10),g)}
 hair(m,H,add,beardK,poilu,barbeC);return S}
const uv=(nu,nv,a,b)=>{const u=[];for(let i=0;i<=nv;i++)for(let k=0;k<=nu;k++)u.push(k/nu*a,i/nv*b);return new T.Float32BufferAttribute(u,2)};
function knit(){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.fillStyle="#555";x.fillRect(0,0,64,64);x.lineCap="round";for(const[w,l]of[[17,"#999"],[9,"#fff"]]){x.lineWidth=w;x.strokeStyle=l;for(const d of[-64,0,64]){x.beginPath();x.moveTo(8,8+d);x.lineTo(30,44+d);x.moveTo(56,8+d);x.lineTo(34,44+d);x.stroke()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}

function hair(m,H,add,beardK,poilu,barbeC){const hm=mat(m.hair,{roughness:.5,sheen:.5,sheenRoughness:.4,sheenColor:col(m.hair.map(v=>mix(v,255,.45)))}),curl=m.curl;
 // mèches sculptées qui partent du haut du crâne
 const lock=(x,y,z)=>{const px=x-.22,pz=z+.15,a=Math.atan2(px,pz),d=Math.hypot(px,pz),tw=a+d*.55+y*.25;const s=Math.sin(tw*9+Math.sin(tw*4)*1.1),c=Math.sin(x*13+1)*Math.sin(y*13)*Math.sin(z*13+2);return mix(.05*(1-Math.pow(Math.abs(s),.6)*1.5)+.022*Math.sin(tw*23),.085*c,curl)*ss(0,.45,d)};
 if(m.out.some(v=>v>1.02))add(ball(320,220,(x,y,z)=>{const q=H(x,y,z),th=Math.atan2(y,x),R=at(m.out,th),s=Math.hypot(x,y),ho=Math.hypot(...H(Math.cos(th),Math.sin(th),0)),has=ss(.9,1.05,R),t=cl(R-ho,.07,.75);
  let k=has,th2;if(z>0){const l=at(m.line,th),rho=Math.hypot(q[0],q[1]);k*=ss(l-.07,l+.05,rho);th2=mix(.1+.35*t*ss(0,.7,y),t,ss(.35,1,s))}else{k=Math.max(k,m.out.some(v=>v>1.02)?ss(-.62,-.42,y):0);th2=mix(Math.min(.3,t+.05),t,Math.pow(s,3))}
  if(z<=0&&y<-.42)k*=ss(-.85,-.5,y);
  const n=(th2+lock(x,y,z)*(.6+t))*k-.09*(1-k);return[q[0]+x*n,q[1]+y*n,q[2]+z*n]}),hm);
 if(m.long){const{w,bot}=m.long,top=-.05,h=top-bot;add(ball(200,140,(x,y,z)=>{const v=(1-y)/2,Y=top-v*h,s=Math.sqrt(Math.max(0,1-y*y))||1e-6,cx=x/s,cz=z/s,i=cl(v*(w[0].length-1),0,w[0].length-1.001),a=Math.floor(i),f=i-a,W=side=>mix(w[side][a],w[side][a+1],f),round=Math.pow(Math.min(1,s*1.5),.6),side=cx>0?0:1,X=cx*Math.max(.5,W(side))*round;
   const r=.05*Math.sin(Math.atan2(cz,cx)*11+Y*mix(1.2,6,curl))+.02*Math.sin(Math.atan2(cz,cx)*27),fr=cz>0?mix(-.42,.42,ss(.5,.85,Math.abs(X)))*cz*round:cz*.62*round;return[X*(1+r),Y,-.22+fr*(1+r)]}),hm)}
 if(poilu>.3)add(ball(260,200,(x,y,z)=>{const q=H(x,y,z),k=z>-.2?beardK(...q):0,n=k*(.05+.1*cl(Math.max(m.beard,m.bouc))*ss(-.6,-1.1,q[1]))+.018*k*Math.sin(Math.atan2(x,z)*38+y*6)-.05*(1-k);return[q[0]+x*n,q[1]+y*n,q[2]+z*n]}),mat(barbeC,{roughness:.6,sheen:.4,sheenColor:col(barbeC.map(v=>mix(v,255,.4)))}))}

function crown(){const g=new T.Group,or=new T.MeshPhysicalMaterial({color:col([255,196,30]),roughness:.24,metalness:.55,clearcoat:.6,emissive:col([120,70,0]),emissiveIntensity:.45,side:T.DoubleSide}),p=[],ix=[],n=200,R=.8;
 for(let i=0;i<=n;i++){const a=i/n*TAU,t=Math.abs(((i/n*7+.25)%1)*2-1),h=.3+.42*Math.pow(t,1.15);for(const[r,y]of[[R,0],[R*1.1,h],[R*1.03,h-.03],[R*.93,.02]])p.push(Math.sin(a)*r,y,Math.cos(a)*r)}
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k,b=a+4;ix.push(a,b,a+1,b,b+1,a+1)}
 const b=new T.BufferGeometry;b.setAttribute("position",new T.Float32BufferAttribute(p,3));b.setIndex(ix);b.computeVertexNormals();g.add(new T.Mesh(b,or));
 const band=new T.Mesh(new T.TorusGeometry(R,.075,20,120),or);band.rotation.x=Math.PI/2;band.position.y=.03;g.add(band);
 for(let i=0;i<7;i++){const a=(i+.75)/7*TAU,s=new T.Mesh(new T.SphereGeometry(.085,24,18),or);s.position.set(Math.sin(a)*R*1.1,.75,Math.cos(a)*R*1.1);g.add(s);const j=new T.Mesh(new T.SphereGeometry(.075,24,18),mat(i%2?[62,198,255]:[196,22,76],{roughness:.1,clearcoat:1}));const b2=(i+.25)/7*TAU;j.scale.y=1.2;j.position.set(Math.sin(b2)*R*1.04,.16,Math.cos(b2)*R*1.04);g.add(j)}
 return g}

/* Rend le buste (ou la couronne seule, même cadrage) en image */
export function rendu(m,{size=256,fond=null,couronne=false,seule=false,type="image/jpeg",q=.86}={}){
 const px=size*2,r=new T.WebGLRenderer({antialias:true,alpha:!fond,preserveDrawingBuffer:true});r.setSize(px,px,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;
 const s=new T.Scene;if(fond)s.background=null;
 const cam=new T.PerspectiveCamera(20,1,1,60);cam.position.set(0,.25,13.9);cam.lookAt(0,-.16,0);
 s.add(new T.HemisphereLight(0xffffff,0xeadfdb,1.9));const k=new T.DirectionalLight(0xfffaf4,2.2);k.position.set(-3.2,4.2,6);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.radius=7;k.shadow.bias=-.0006;k.shadow.normalBias=.03;Object.assign(k.shadow.camera,{left:-3,right:3,top:3,bottom:-3.4});s.add(k);
 const f=new T.DirectionalLight(0xffffff,.7);f.position.set(4,.5,5);s.add(f);const b=new T.DirectionalLight(0xffffff,1.5);b.position.set(2.5,3,-5);s.add(b);
 if(!seule)s.add(buste(m));if(couronne||seule){const c=crown();c.position.set(0,1.1,-.02);c.rotation.x=.1;c.scale.setScalar(1.12);s.add(c)}
 r.setClearColor(0,0);r.render(s,cam);
 const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d");if(fond){const g=x.createRadialGradient(size*.4,size*.35,0,size/2,size/2,size*.75);g.addColorStop(0,"#ffffff55");g.addColorStop(1,"#0000001c");x.fillStyle=fond;x.fillRect(0,0,size,size);x.fillStyle=g;x.fillRect(0,0,size,size)}
 x.imageSmoothingQuality="high";x.drawImage(r.domElement,0,0,size,size);s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});r.dispose();r.forceContextLoss();return c.toDataURL(type,q)}
