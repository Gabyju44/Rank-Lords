// Refabrique les images de icones/ : NODE_PATH=$(npm root -g) node tools/icones.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const s=http.createServer((q,r)=>{if(q.url==='/')return r.setHeader('content-type','text/html'),r.end('<body style="margin:0">');r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(path.join(R,path.normalize(q.url))))}).listen(0,async()=>{
const px=process.env.HTTPS_PROXY,b=await chromium.launch({proxy:px?{server:px,bypass:'localhost'}:undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1024,height:1024}});await p.goto('http://localhost:'+s.address().port);
const ok=await p.evaluate(async()=>{const{rendu}=await import('/avatar/buste.js');const i=new Image;i.src=rendu({},{seule:true,type:'image/png',size:1400});await i.decode();
// couronne détourée au plus juste
const c=document.createElement('canvas');c.width=c.height=1400;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,1400,1400).data;let a=1400,z=0,h=1400,l=0;for(let y=0;y<1400;y++)for(let x=0;x<1400;x++)if(d[(y*1400+x)*4+3]>20){a=Math.min(a,x);z=Math.max(z,x);h=Math.min(h,y);l=Math.max(l,y)}
const k=document.createElement('canvas');k.width=z-a+1;k.height=l-h+1;k.getContext('2d').drawImage(c,-a,-h);
const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Lilita+One&display=block';document.head.append(f);await new Promise((o,n)=>{f.onload=o;f.onerror=()=>n(Error('police'))});await document.fonts.load('100px "Lilita One"');
const rays=Array.from({length:12},(_,i)=>{const t=i*Math.PI/6,r=900,q=.13;return `<path d="M512 420L${512+r*Math.cos(t-q)} ${420+r*Math.sin(t-q)}L${512+r*Math.cos(t+q)} ${420+r*Math.sin(t+q)}z"/>`}).join('');
const mot=(t,y,s,w,col)=>`<text x="512" y="${y}" font-size="${s}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${col}" stroke="#2b0615" stroke-width="44" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
document.body.innerHTML=`<svg width="1024" height="1024" viewBox="0 0 1024 1024" style="display:block"><rect width="1024" height="1024" fill="#c4164c"/><g fill="#a50f40">${rays}</g>
<g id="tout"><image href="${k.toDataURL()}" x="292" y="128" width="440" height="${440*k.height/k.width}"/><g font-family="Lilita One" text-anchor="middle"><g transform="translate(0 12)" >${mot('KING',600,262,610,'#2b0615')}${mot('LORD',826,262,610,'#2b0615')}</g>${mot('KING',600,262,610,'#fff')}${mot('LORD',826,262,610,'#ffe04d')}</g></g></svg>`;await document.querySelector('image').decode?.();return document.fonts.check('100px "Lilita One"')});
if(!ok)throw Error('police absente');
await p.waitForTimeout(300);// captures sans transparence : iOS n'aime pas les icônes transparentes
const vue=async(n,t,z)=>{await p.setViewportSize({width:t,height:t});await p.evaluate(([z,t])=>{document.querySelector('#tout').setAttribute('transform',`translate(512 512) scale(${z}) translate(-512 -504)`);const v=document.querySelector('svg');v.setAttribute('width',t);v.setAttribute('height',t)},[z,t]);await p.screenshot({path:path.join(R,n)})};
for(const t of[48,180,192,512])await vue('icones/king-lord-'+t+'.png',t,1.24);await vue('apple-touch-icon.png',180,1.24);await vue('icones/king-lord-rond-512.png',512,.86); // rond : Android peut découper en cercle
await b.close();s.close()});
