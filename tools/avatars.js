// Refabrique les images de avatars/ : NODE_PATH=$(npm root -g) node tools/avatars.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const s=http.createServer((q,r)=>{if(q.url==='/')return r.setHeader('content-type','text/html'),r.end('<body>');r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(path.join(R,path.normalize(q.url))))}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();await p.goto('http://localhost:'+s.address().port);
const o=await p.evaluate(async()=>{const{rendu,prepare,N}=await import('/avatar/buste.js');const f=g=>Array.from({length:N},(_,i)=>g(Math.sin(i/N*Math.PI*2),Math.cos(i/N*Math.PI*2)));
const S=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const court=(h=1.42,c=1.14)=>f(s=>s<-.32?0:c+(h-c)*S(-.2,.9,s)),rond=r=>f(s=>s<-.55?0:r*S(-.75,-.1,s)+1.05*(1-S(-.75,-.1,s))),raie=(d=.78)=>f((s,c)=>s<0?1:.99-(.99-d)*S(0,.7,s)-.1*S(.1,.9,s*(.6+.4*c))),long=(w,bot)=>({w:[0,1].map(()=>Array.from({length:14},(_,i)=>w*(1-.12*(i/13)**3))),bot});
const COL=["#ff9f1c","#3ec6ff","#7ddf64","#ff8fc7","#b69cff","#ffe04d","#ff6b4a","#2fd6b5","#f4c9a0","#8fa8ff","#d7ef4f","#f2f2f2"];
const cp=(h,b=1,c=1.18,k=.2,r=.004,ay=0)=>({b:[b,b+ay/2,b,b-ay/2,b],t:Array(5).fill(b+h),c:[c,c-.05,c>1.2?1.1:0],k,r});
const L=[{coupe:cp(.72,.98,1.2),genre:-1,skin:[236,190,160],hair:[70,42,28],cloth:[40,120,190],out:court(1.5),line:raie()},
{genre:1,skin:[132,86,60],hair:[34,24,22],cloth:[250,190,50],out:rond(1.62),line:raie(.84),curl:1},
{genre:1,skin:[245,205,180],hair:[205,150,80],cloth:[196,22,76],out:rond(1.36),line:raie(.72),long:long(1.22,-2)},
{coupe:cp(.6,1,1.15,.2,.004,.12),genre:-1,skin:[205,150,115],hair:[36,28,28],cloth:[70,60,140],out:court(1.4),line:raie(.8),beard:.9,bouc:.9,mous:.9},
{genre:1,skin:[240,196,170],hair:[176,76,40],cloth:[47,150,120],out:rond(1.42),line:raie(.7),lunettes:true},
{coupe:cp(.25,1,1.08),genre:-1,skin:[96,62,46],hair:[26,20,20],cloth:[230,80,60],out:court(1.2,1.07),line:raie(.86),smile:1},
{genre:-1,skin:[226,176,142],hair:[60,60,66],cloth:[60,170,200],out:f(()=>0),line:f(()=>1.15),mous:.9,browT:.075},
{genre:1,skin:[250,214,192],hair:[120,72,50],cloth:[240,120,150],out:rond(1.4),line:raie(.76),long:long(1.12,-1.35)},
{genre:1,skin:[182,124,88],hair:[44,30,26],cloth:[90,60,150],out:rond(1.34),line:raie(.74),long:long(1.28,-2.3)},
{coupe:cp(.5,1.02),genre:-1,skin:[238,196,168],hair:[196,192,190],cloth:[196,60,60],out:court(1.38),line:raie(.84),lunettes:true,smile:.9},
{genre:1,skin:[214,162,126],hair:[52,36,30],cloth:[110,70,170],out:rond(1.55),line:raie(.78),curl:.9,mous:.0},
{coupe:cp(.95,.98,1.25,.2,.02),genre:-1,skin:[158,106,76],hair:[30,24,24],cloth:[30,140,130],out:court(1.6,1.1),line:raie(.82),bouc:.9,mous:.8}];
const w={type:'image/webp',q:.86},r={};for(const[i,c]of[[2,'carre-cote'],[3,'balaye'],[4,'garconne'],[7,'mi-long'],[11,'ebouriffe']])L[i].coif=c;for(const m of L)await prepare(m);L.forEach((m,i)=>r[i+'.jpg']=rendu(m,{fond:COL[i]}));r['couronne.webp']=rendu({},{...w,seule:true});r['scene-1.webp']=rendu(L[4],{...w,size:420,couronne:true});r['scene-2.webp']=rendu(L[1],{...w,size:340});r['scene-3.webp']=rendu(L[8],{...w,size:340});return r});
for(const[k,v]of Object.entries(o))fs.writeFileSync(path.join(R,'avatars',k),Buffer.from(v.split(',')[1],'base64'));await b.close();s.close()});
