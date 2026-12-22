// Joue de vraies parties avec des téléphones simulés.
// node tests/e2e.js multi 9001   puis   node tests/e2e.js solo 9101
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),aedes=require('aedes')(),{WebSocketServer,createWebSocketStream}=require('ws');
const path=require('path'),root=path.join(__dirname,'..'),out=path.join(require('os').tmpdir(),'qui-trone-');
const files={'/':'index.html','/themes.js':'themes.js','/qrcode.js':'qrcode.js'};
http.createServer((q,r)=>{const f=files[q.url.split('?')[0]];if(!f){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');r.end(fs.readFileSync(path.join(root,f)))}).listen(+process.argv[3]);
const s=http.createServer();new WebSocketServer({server:s,handleProtocols:()=>'mqtt'}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(+process.argv[3]+1);
const seen=[];aedes.on('publish',p=>{if(p.payload.length&&!p.topic.startsWith('$SYS'))seen.push(p.topic+' '+p.payload.toString('latin1'))});const U=`http://localhost:${process.argv[3]}/?broker=ws://localhost:${+process.argv[3]+1}`,errs=[];
const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();
const fp=await b.newPage();await fp.setContent('<body style="background:linear-gradient(#fc9,#936)"><h1>:-)</h1>');const face={name:'face.png',mimeType:'image/png',buffer:await fp.screenshot()};await fp.close();
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));return p};
const part=process.argv[2];const ps=[];if(part==='multi'){for(let i=0;i<4;i++)ps.push(await mk());const N=['Léa','Tom','<b>Zoé','Max'];
await ps[0].goto(U);await ps[0].waitForTimeout(800);await ps[0].screenshot({path:out+'home.png'});
await ps[0].fill('#name',N[0]);await ps[0].click('[data-a=create]');const code=(await ps[0].textContent('.code')).trim();
for(let i=1;i<4;i++){await ps[i].goto(U+'#'+code);await ps[i].fill('#name',N[i]);if(i==1){await ps[1].setInputFiles('#fcam',face);await ps[1].waitForSelector('.stage');await ps[1].evaluate(()=>{const z=document.querySelector('#zoom');z.value=3.2;z.dispatchEvent(new Event('input',{bubbles:true}))});const q=await ps[1].locator('.stage').boundingBox();await ps[1].mouse.move(q.x+100,q.y+100);await ps[1].mouse.down();await ps[1].mouse.move(q.x+130,q.y+240,{steps:4});await ps[1].mouse.up();await ps[1].waitForTimeout(200);await ps[1].screenshot({path:out+'cam.png'});for(const m of['pop','photo','bd']){await ps[1].click(`[data-x=${m}]`);await ps[1].locator('.stage').screenshot({path:out+'cam-'+m+'.png'})}await ps[1].click('[data-a=camok]')}await ps[i].click('[data-a=join]');await ps[i].waitForSelector('text=Vos propres')}
for(const i of[0,2,3])await ps[i].waitForSelector('.people image');ok(1,'photo reçue par tous');
await ps[1].fill('#theme','Qui a perdu les clés du van ?');await ps[1].keyboard.press('Enter');
await ps[0].waitForSelector('text=1 thème maison');ok(1,'thème maison');
await ps[0].waitForTimeout(300);await ps[0].screenshot({path:out+'lobby.png',fullPage:true});
await ps[0].click('[data-a=start]');
for(let r=0;r<4;r++){
 let k;for(let t=0;t<50&&k===undefined;t++){for(let i=0;i<4;i++)if(await ps[i].locator('[data-a=pick]').count())k=i;await ps[0].waitForTimeout(100)}
 ok(k!==undefined,'roi '+N[k]);
 if(r==0){for(let i=0;i<4;i++)if(i!==k)ok(!(await ps[i].locator('[data-a=pick]').count()),'secret pour '+N[i]);await ps[k].screenshot({path:out+'choose.png'})}
 const theme=await ps[k].locator('[data-a=pick]').first().textContent();await ps[k].locator('[data-a=pick]').first().click();
 await ps[k].waitForSelector('[data-a=put]');
 if(r==1){await ps[k].reload();await ps[k].waitForSelector('[data-a=put]');ok(1,'rechargement du roi')}
 if(r==2){await ps[0].reload();await ps[0].waitForTimeout(1200);ok(await ps[k].locator('[data-a=put]').count()>0,"rechargement de l'hôte")}
 const o1=[0,1,2,3].filter(i=>i!==k);if(r==0){await ps[k].locator('[data-a=put]').first().click();let nn=0;for(let t=0;t<30&&nn!==1;t++){await ps[0].waitForTimeout(100);nn=0;for(const i of o1)nn+=await ps[i].locator('.num.on').count()}ok(nn===1,'numéro en direct chez un seul joueur');for(const i of o1)if(await ps[i].locator('.num.on').count()){ok((await ps[i].textContent('.num b'))==='1','numéro 1');await ps[i].screenshot({path:out+'num.png'})}ok(await ps[k].evaluate(()=>document.body.className)==='king','interface roi');await ps[k].reload();await ps[k].waitForSelector('[data-a=unput]');ok(1,'classement gardé')}
 while(await ps[k].locator('[data-a=put]').count())await ps[k].locator('[data-a=put]').first().click();
 if(r==0)await ps[k].screenshot({path:out+'rank.png'});
 await ps[k].click('[data-a=rank]');
 const v=[0,1,2,3].filter(i=>i!==k);
 for(const i of v){await ps[i].waitForSelector('[data-a=vote]');if(r==0&&i==v[0]){ok(!(await ps[i].locator('[data-a=vote]').allTextContents()).some(x=>!x)&&(await ps[i].locator('[data-a=vote]').count())===5,'5 propositions');await ps[i].waitForTimeout(700);await ps[i].screenshot({path:out+'vote.png',fullPage:true});await ps[k].screenshot({path:out+'kvote.png',fullPage:true});await ps[i].click('[data-a=invite]');ok((await ps[i].textContent('.code')).trim()===code,'inviter en jeu');await ps[i].click('[data-a=stay]')}
  const o=ps[i].locator('[data-a=vote]');if(i==v[2]){await o.first().click()}else await o.filter({hasText:theme}).click()}
 await ps[0].waitForSelector('[data-a=next]');await ps[v[0]].waitForSelector('text=Bien vu');ok((await ps[v[0]].textContent('.card h3'))===theme,'révélation');
 if(r==0){await ps[v[0]].waitForTimeout(700);await ps[v[0]].screenshot({path:out+'reveal.png',fullPage:true})}
 await ps[0].click('[data-a=next]')}
for(const p of ps)await p.waitForSelector('text=Partie terminée');ok(1,'fin sur les 4');await ps[1].waitForTimeout(700);await ps[1].screenshot({path:out+'end.png',fullPage:true});
await ps[0].click('[data-a=lobby]');await ps[3].click('[data-a=menu]');await ps[3].click('[data-a=bye]');await ps[0].waitForSelector('text=3 joueurs');ok(1,'départ');
await ps[0].click('[data-a=start]');await ps[3].fill('#code',code);await ps[3].click('[data-a=join]');await ps[3].waitForSelector('text=prochaine manche');ok(1,'arrivée en cours');
await ps[0].click('[data-a=menu]');await ps[0].click('[data-a=bye]');await ps[1].waitForSelector('text=La partie est terminée');ok(1,'fermeture');
ok(!seen.some(x=>/players|image\/jpeg|Léa|Tom/.test(x)||x.includes(code)),'rien en clair sur '+seen.length+' messages');await ps[2].fill('#code','ZZZZZZ');await ps[2].click('[data-a=join]');await ps[2].waitForSelector('text=Aucune partie trouvée',{timeout:20000});ok(1,'code inconnu');
}
if(part==='solo'){// un seul téléphone, dans le cadre Claude
const l=await mk();await l.addInitScript(()=>window.claude={});await l.goto(U);ok(!(await l.locator('[data-a=create]').count()),'pas de réseau dans Claude');await l.click('[data-a=local]');
for(const n of['Ana','Bob','Cléo','Dan','Eve']){await l.fill('#lname',n);await l.keyboard.press('Enter')}
{const[fc]=await Promise.all([l.waitForEvent('filechooser'),l.locator('[data-a=cam]').nth(1).click()]);await fc.setFiles(face);await l.click('[data-a=camok]');await l.waitForSelector('.slots image')}await l.screenshot({path:out+'setup.png'});await l.click('[data-a=lstart]');await l.click('[data-a=start]');
for(let r=0;r<5;r++){if(r==0)await l.screenshot({path:out+'pass.png'});await l.click('[data-a=show]');await l.locator('[data-a=pick]').first().click();while(await l.locator('[data-a=put]').count())await l.locator('[data-a=put]').first().click();await l.click('[data-a=rank]');await l.locator('[data-a=vote]').first().click();await l.click('[data-a=next]')}
ok(await l.locator('text=Partie terminée').count(),'un seul téléphone');
for(const w of[360]){await l.setViewportSize({width:w,height:700});ok(await l.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'largeur '+w)}
}
ok(!errs.length,'erreurs JS '+errs);await b.close();process.exit()})().catch(e=>{console.log('CRASH',e.message,errs);process.exit(1)});
