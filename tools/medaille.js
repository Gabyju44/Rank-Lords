// Refabrique avatars/medaille.webp, la médaille 3D du joueur en tête : NODE_PATH=$(npm root -g) node tools/medaille.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const s=http.createServer((q,r)=>{if(q.url==='/')return r.setHeader('content-type','text/html'),r.end('<body>');r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(path.join(R,path.normalize(q.url))))}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();await p.goto('http://localhost:'+s.address().port);
const o=await p.evaluate(async()=>{const T=await import('/avatar/lib/three.module.min.js');const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(768,768,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;
const S=new T.Scene,cam=new T.PerspectiveCamera(20,1,.1,50);cam.position.set(0,.1,10.6);cam.lookAt(0,.1,0);
S.add(new T.HemisphereLight(0xffffff,0xffe0b0,2));const k=new T.DirectionalLight(0xffffff,2.6);k.position.set(-3,4,6);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.normalBias=.03;S.add(k);const f=new T.DirectionalLight(0xffffff,1);f.position.set(4,-1,5);S.add(f);
const or=(c,e)=>new T.MeshPhysicalMaterial({color:c,roughness:.26,metalness:.45,clearcoat:.8,emissive:e,emissiveIntensity:.45}),jaune=or(0xffc81e,0x7a4600),fonce=or(0xf09a00,0x6a3000);
const add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;S.add(o);return o};
const bis=(sh,d,v)=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:v,bevelThickness:v,bevelSegments:8,curveSegments:40});
// ruban en deux pans croisés
for(const[c,sg,z]of[[0x3ec6ff,1,-.5],[0xc4164c,-1,-.38]]){const h=new T.Shape;h.moveTo(-.3,0);h.lineTo(.3,0);h.lineTo(.3,1.5);h.lineTo(-.3,1.5);h.closePath();const o=add(bis(h,.08,.04),new T.MeshPhysicalMaterial({color:c,roughness:.6,sheen:.5}),sg*.1,.25,z);o.rotation.z=-sg*.42;const l=new T.Shape;l.moveTo(-.09,0);l.lineTo(.09,0);l.lineTo(.09,1.52);l.lineTo(-.09,1.52);l.closePath();const t=add(bis(l,.1,.03),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.6}),sg*.1,.25,z+.03);t.rotation.z=o.rotation.z}
const G=new T.CylinderGeometry(1,1,.24,90);G.rotateX(Math.PI/2);add(G,fonce,0,-.45,0);add(new T.TorusGeometry(.98,.15,28,120),jaune,0,-.45,.06);
const st=new T.Shape;for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?.3:.62;st[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}st.closePath();add(bis(st,.1,.07),jaune,0,-.47,.14);
r.setClearColor(0,0);r.render(S,cam);const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,192,192);return c.toDataURL('image/webp',.9)});
fs.writeFileSync(path.join(R,'avatars/medaille.webp'),Buffer.from(o.split(',')[1],'base64'));await b.close();s.close()});
