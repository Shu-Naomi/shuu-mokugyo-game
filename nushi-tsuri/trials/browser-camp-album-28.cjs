'use strict';
const {chromium}=require('../tests/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),server=require('./serve-camp-album-28.cjs'),start=require('../tests/browser-start-adventure.cjs');
const out=path.join(__dirname,'evidence-camp-album-28');fs.mkdirSync(out,{recursive:true});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:'+server.address().port, url=base+'/nushi-tsuri/camp-album-28-preview.html';
 const sentinel={'nushi-inugoya-v2':'legacy-bytes','nushi-inugoya-v2-slot2':'other-legacy','nushi-production-reference-11016-v1-slot1':'production-bytes','nushi-production-reference-11016-v1-slot2':'production-other','nushi-inugoya-last-slot':'2','nushi-inugoya-effects-v1':'original-options'};
 await p.goto(base+'/seed-only');await p.evaluate(rows=>{for(const [k,v]of Object.entries(rows))localStorage.setItem(k,v);},sentinel);
 await p.clock.install({time:new Date('2026-12-15T00:00:00Z')});await p.clock.pauseAt('2026-12-15T00:00:01Z');
 await p.goto(url,{waitUntil:'load'});await start(p,true,{slot:1,avatar:'girl',dog:'shuu',name:'試遊の旅人'});if(await p.locator('#lakeIntroSkip').isVisible())await p.locator('#lakeIntroSkip').tap();
 assert.equal(await p.evaluate(()=>s.campMemories.length),0);
 const point=await p.evaluate(()=>{s.mapRegion='village';s.tournament=null;s.dog='shuu';s.dogFollowing=true;s.gameMinutes=1200;for(let x=1;x<240;x+=2)for(let y=1;y<135;y+=2){s.x=x;s.y=y;if(isWalkableWorld(x,y)&&canCampAtLake()){render();if(!save())throw Error('fixture save');return{x,y};}}return null;});assert.ok(point);
 const resources=()=>p.evaluate(()=>({hp:s.hp,money:s.money,baits:s.baits,x:s.x,y:s.y}));
 const initial=await resources(),tap=q=>p.locator(q).tap(),shot=name=>p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
 async function camp(time,cancel=false){await tap('#menu');await tap('#lakeCampMenu');await p.locator('#timedRestTime').fill(time);if(cancel){await tap('#timedRestCancel');return;}await tap('#timedRestStart');await p.evaluate(()=>beginTimedRest());await p.clock.runFor(500);await shot('camp-fire');if(await p.locator('#timedRestFilm').isVisible())await tap('#timedRestFilm');}
 await camp('21:00',true);assert.equal(await p.evaluate(()=>s.campMemories.length),0);assert.equal(await p.evaluate(()=>s.gameMinutes),1200);
 await camp('21:00');assert.equal(await p.evaluate(()=>s.campMemories.length),1);assert.deepEqual(await resources(),initial);
 await camp('22:00');assert.equal(await p.evaluate(()=>s.campMemories.length),1);
 const saved=await p.evaluate(()=>JSON.parse(ShuVillageProductionSession.read(1).raw).campMemories);assert.equal(saved.length,1);assert.equal(saved[0].dog,'shuu');
 await p.reload({waitUntil:'load'});await start(p,true,{slot:1,isNew:false});assert.deepEqual(await p.evaluate(()=>s.campMemories),saved);
 await tap('#menu');await tap('[data-field-menu-target="campAlbum"]');assert.equal(await p.locator('#campAlbumPosition').textContent(),'1 / 1');await shot('album-one');await tap('#campAlbumClose');
 await camp('23:00');assert.equal(await p.evaluate(()=>s.campMemories.length),1);
 assert.deepEqual(await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(sentinel)),sentinel);
 assert.equal(await p.evaluate(()=>ShuVillageProductionSession.read(2).exists),false);assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({point,checks:['cancel','one page','repeat same night','reload','album UI','real save-key sentinels unchanged','other trial slot empty'],errors},null,2));console.log('CAMP_ALBUM_INTEGRATION_PASS');
 await ctx.close();
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
