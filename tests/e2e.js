// Joue de vraies parties avec des téléphones simulés.
// node tests/e2e.js multi 9001   puis   node tests/e2e.js retour 9101
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),aedes=require('aedes')(),{WebSocketServer,createWebSocketStream}=require('ws');
const path=require('path'),root=path.join(__dirname,'..'),out=path.join(require('os').tmpdir(),'qui-trone-');
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',jpg:'image/jpeg',webp:'image/webp'};
http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.join(root,path.normalize(u==='/'?'/index.html':u));if(!f.startsWith(root)||!fs.existsSync(f)){missing.push(u);r.statusCode=404;return r.end()}r.setHeader('content-type',types[f.split('.').pop()]||'application/octet-stream');r.end(fs.readFileSync(f))}).listen(+process.argv[3]);const missing=[];
const s=http.createServer();new WebSocketServer({server:s,handleProtocols:()=>'mqtt'}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(+process.argv[3]+1);
const seen=[];aedes.on('publish',p=>{if(p.payload.length&&!p.topic.startsWith('$SYS'))seen.push(p.topic+' '+p.payload.toString('latin1'))});const U=`http://localhost:${process.argv[3]}/?broker=ws://localhost:${+process.argv[3]+1}`,errs=[];
const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// photo d'essai : un de nos personnages, pour ne garder aucun vrai visage dans le dépôt
const face=path.join(root,'avatars/4.jpg'),vide=path.join(root,'avatars/couronne.webp');
const roi=async(p,nom,m)=>{const c=await p.evaluate(()=>[...document.querySelectorAll('.couronne')].map(e=>{if(e.closest('.pod'))return 'PODIUM';while(!e.textContent.trim())e=e.parentElement;return e.textContent}));ok(c.length>0&&c.every(t=>t.includes(nom)),'couronne sur le roi seul, '+m+(c.every(t=>t.includes(nom))?'':' '+c))};
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));return p};
const part=process.argv[2];const ps=[];if(part==='multi'){for(let i=0;i<4;i++)ps.push(await mk());const N=['Léa','Tom','<b>Zoé','Max'];
await ps[0].goto(U);await ps[0].waitForTimeout(800);await ps[0].screenshot({path:out+'home.png'});
await ps[0].fill('#name',N[0]);await ps[0].click('[data-a=create]');await ps[0].waitForSelector('.amb');ok((await ps[0].locator('.amb button').count())===10,'10 ambiances proposées au créateur');await ps[0].click('[data-x=noir]');await ps[0].click('[data-x=adulte]');await ps[0].waitForTimeout(300);await ps[0].screenshot({path:out+'ambiance.png',fullPage:true});for(const x of['tranquille','soiree','absurde'])await ps[0].click(`[data-x=${x}]`);await ps[0].click('[data-a=choisi]');const code=(await ps[0].textContent('.code')).trim();
for(let i=1;i<4;i++){await ps[i].goto(U+'#'+code);await ps[i].fill('#name',N[i]);if(i==1){await ps[1].setInputFiles('#fcam',vide);await ps[1].waitForSelector('text=On ne voit pas ton visage',{timeout:40000});ok(1,'photo sans visage');await ps[1].click('[data-a=stay]');await ps[1].setInputFiles('#fcam',face);await ps[1].waitForSelector('text=Refaire mon avatar',{timeout:40000});ok((await ps[1].locator('.face image').getAttribute('href')).startsWith('data:image/jpeg'),'avatar créé sans rien demander');await ps[1].screenshot({path:out+'avatar.png'})}await ps[i].click('[data-a=join]');await ps[i].waitForSelector('text=Vos propres')}
for(const i of[0,2,3])await ps[i].waitForSelector('.people image[href^=data]');ok(1,'photo reçue par tous');
await ps[1].fill('#theme','Qui a perdu les clés du van ?');await ps[1].keyboard.press('Enter');
await ps[0].waitForSelector('text=1 thème maison');ok(1,'thème maison');ok(await ps[2].locator('text=Humour noir, Humour +18').count()&&!(await ps[2].locator('[data-a=ambiance]').count()),'ambiance visible par tous, changée par le créateur seul');const permis=await ps[0].evaluate(()=>[...PACKS.noir.t,...PACKS.adulte.t]);
await ps[0].waitForTimeout(300);await ps[0].screenshot({path:out+'lobby.png',fullPage:true});
await ps[0].click('[data-a=start]');
for(let r=0;r<4;r++){
 let k;for(let t=0;t<50&&k===undefined;t++){for(let i=0;i<4;i++)if(await ps[i].locator('[data-a=pick]').count())k=i;await ps[0].waitForTimeout(100)}
 ok(k!==undefined,'roi '+N[k]);
 if(r==0){for(let i=0;i<4;i++)if(i!==k)ok(!(await ps[i].locator('[data-a=pick]').count()),'secret pour '+N[i]);await ps[k].screenshot({path:out+'choose.png'})}
 const th=(await ps[k].locator('[data-a=pick]').allTextContents());ok(th.every(x=>permis.includes(x)||x==='Qui a perdu les clés du van ?'.replace(' ?','\u00a0?')||x==='Qui a perdu les clés du van ?'),'thèmes de l\'ambiance choisie');const theme=th[0];await ps[k].locator('[data-a=pick]').first().click();
 await ps[k].waitForSelector('[data-a=put]');
 if(r==1){await ps[k].reload();await ps[k].waitForSelector('[data-a=put]');ok(1,'rechargement du roi')}
 if(r==2){await ps[0].reload();await ps[0].waitForTimeout(1200);ok(await ps[k].locator('[data-a=put]').count()>0,"rechargement de l'hôte")}
 const o1=[0,1,2,3].filter(i=>i!==k);if(r==0){await ps[k].locator('[data-a=put]').first().click();let nn=0;for(let t=0;t<30&&nn!==1;t++){await ps[0].waitForTimeout(100);nn=0;for(const i of o1)nn+=await ps[i].locator('.num.on').count()}ok(nn===1,'numéro en direct chez un seul joueur');for(const i of o1)if(await ps[i].locator('.num.on').count()){ok((await ps[i].textContent('.num b'))==='1','numéro 1');await ps[i].screenshot({path:out+'num.png'})}await roi(ps[o1[0]],N[k],'numéro');ok(await ps[k].evaluate(()=>document.body.className)==='king','interface roi');await ps[k].reload();await ps[k].waitForSelector('[data-a=unput]');ok(1,'classement gardé')}
 while(await ps[k].locator('[data-a=put]').count())await ps[k].locator('[data-a=put]').first().click();
 if(r==0)await ps[k].screenshot({path:out+'rank.png'});
 await ps[k].click('[data-a=rank]');
 const v=[0,1,2,3].filter(i=>i!==k);
 for(const i of v){await ps[i].waitForSelector('[data-a=vote]');if(r==0&&i==v[0]){ok(!(await ps[i].locator('[data-a=vote]').allTextContents()).some(x=>!x)&&(await ps[i].locator('[data-a=vote]').count())===5,'5 propositions');await roi(ps[i],N[k],'vote');await ps[i].waitForTimeout(700);await ps[i].screenshot({path:out+'vote.png',fullPage:true});await ps[k].screenshot({path:out+'kvote.png',fullPage:true});await ps[i].click('[data-a=invite]');ok((await ps[i].textContent('.code')).trim()===code,'inviter en jeu');await ps[i].click('[data-a=stay]')}
  const o=ps[i].locator('[data-a=vote]');if(i==v[2]){await o.first().click()}else await o.filter({hasText:theme}).click()}
 await ps[0].waitForSelector('[data-a=next]');await ps[v[0]].waitForSelector('text=Bien vu');ok((await ps[v[0]].textContent('.card h3'))===theme,'révélation');
 if(r==0){await roi(ps[v[0]],N[k],'révélation');await ps[v[0]].waitForTimeout(700);await ps[v[0]].screenshot({path:out+'reveal.png',fullPage:true})}
 await ps[0].click('[data-a=next]')}
for(const p of ps)await p.waitForSelector('text=Partie terminée');ok(1,'fin sur les 4');await ps[1].waitForTimeout(700);await ps[1].screenshot({path:out+'end.png',fullPage:true});
await ps[0].click('[data-a=lobby]');await ps[3].click('[data-a=menu]');await ps[3].click('[data-a=bye]');await ps[0].waitForSelector('text=3 joueurs');ok(1,'départ');
await ps[0].click('[data-a=start]');await ps[3].fill('#code',code);await ps[3].click('[data-a=join]');await ps[3].waitForSelector('text=prochaine manche');ok(1,'arrivée en cours');
await ps[0].click('[data-a=menu]');await ps[0].click('[data-a=bye]');await ps[1].waitForSelector('text=La partie est terminée');ok(1,'fermeture');
ok(!seen.some(x=>/players|image\/jpeg|Léa|Tom/.test(x)||x.includes(code)),'rien en clair sur '+seen.length+' messages');await ps[2].fill('#code','ZZZZZZ');await ps[2].click('[data-a=join]');await ps[2].waitForSelector('text=Aucune partie trouvée',{timeout:20000});ok(1,'code inconnu');
}
if(part==='retour'){// un téléphone déjà venu est reconnu, sans compte ni nouvelle photo
const l=await mk(),h=await mk(),h2=await mk();await l.goto(U);await l.fill('#name','Ana');await l.setInputFiles('#fcam',face);await l.waitForSelector('text=Refaire mon avatar',{timeout:40000});await l.click('[data-a=create]');await l.click('[data-a=choisi]');await l.waitForSelector('.code');await l.click('[data-a=menu]');await l.click('[data-a=bye]');await l.waitForSelector('text=Re-bonjour Ana');
const pic=()=>l.locator('.face image').first().getAttribute('href'),un=await pic();await l.click('[data-a=allure]');await l.waitForFunction(x=>document.querySelector('.face image').getAttribute('href')!==x,un);ok(1,'traits du personnage modifiables');const deux=await pic();
await l.goto('about:blank');await l.goto(U);await l.waitForSelector('text=Re-bonjour Ana');ok(await pic()===deux&&!(await l.locator('#name').count()),'prénom et avatar retrouvés');await l.screenshot({path:out+'retour.png'});
await l.click('[data-a=renom]');await l.fill('#name','Anna');await l.setViewportSize({width:360,height:700});ok(await l.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'largeur 360');
await h.goto(U);await h.fill('#name','Bob');await h.click('[data-a=create]');await h.click('[data-a=choisi]');const code=(await h.textContent('.code')).trim();
await l.goto('about:blank');await l.goto(U+'#'+code);await l.waitForSelector('text=Vos propres');await h.waitForSelector('.people image[href^=data]');ok(1,'lien scanné : entrée directe avec son avatar');
await l.evaluate(()=>{const m=JSON.parse(localStorage['qt-me']);m.mv=0;localStorage['qt-me']=JSON.stringify(m)});await l.reload();await l.waitForFunction(()=>JSON.parse(localStorage['qt-me']).mv>0);ok(1,'avatar redessiné tout seul après une mise à jour');await l.waitForSelector('text=2 joueurs');
await l.click('[data-a=menu]');await l.click('[data-a=bye]');await l.reload();await l.waitForSelector('text=Re-bonjour');ok(1,'quitter ne fait pas revenir de force');
{// lecteur de QR code : une fausse caméra filme le QR code affiché par l'hôte
const film=async(p,f)=>{const b64=(await p.locator('.qr').screenshot()).toString('base64');const y=await p.evaluate(async b=>{const i=new Image;i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d');g.fillStyle='#999';g.fillRect(0,0,640,480);g.drawImage(i,190,110,260,260);const d=g.getImageData(0,0,640,480).data;return Array.from({length:640*480},(_,k)=>16+Math.round(d[k*4+1]*219/255))},b64);fs.writeFileSync(f,Buffer.concat([Buffer.from('YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\nFRAME\n'),Buffer.from(y),Buffer.alloc(640*480/2,128)]))};
const f=out+'camera.y4m';await film(h,f);const c=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+f]}),p=await (await c.newContext({viewport:{width:390,height:844}})).newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.route('**/jsqr.js',async r=>{await new Promise(x=>setTimeout(x,1200));r.continue()});await p.click('[data-a=scan]');await p.waitForFunction(()=>document.querySelector('#scan').open&&document.querySelector('#scan video').videoWidth);await p.waitForTimeout(300);await p.screenshot({path:out+'scan.png'});
await p.waitForSelector('text=Partie trouvée');ok(!(await p.evaluate(()=>document.querySelector('#scan').open||document.querySelector('#scan video').srcObject)),'scan : fenêtre fermée et caméra coupée');await p.fill('#name','Cam');await p.click('[data-a=join]');await h.waitForSelector('text=Cam');ok(1,'scan sans prénom : partie trouvée puis rejointe');
await p.click('[data-a=menu]');await p.click('[data-a=bye]');await p.click('[data-a=scan]');await p.waitForSelector('text=Vos propres');ok(1,'scan avec prénom : entrée directe');await c.close();
const n=await mk();await n.goto(U);await n.evaluate(()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('','NotAllowedError'))});await n.click('[data-a=scan]');await n.waitForSelector('text=est bloqué');await n.click('#scan button');ok(await n.locator('#code').isVisible(),'caméra refusée : message, puis code à la main')}
await h2.addInitScript(()=>window.claude={});await h2.goto(U);ok(await h2.locator('text=Chacun joue sur son téléphone').count()&&!(await h2.locator('[data-a=create],[data-a=local]').count()),'aperçu Claude : renvoi vers le site')
}
ok(!missing.filter(x=>x!=='/favicon.ico').length,'fichiers présents '+missing);ok(!errs.length,'erreurs JS '+errs);await b.close();process.exit()})().catch(e=>{console.log('CRASH',e.message,errs);process.exit(1)});
