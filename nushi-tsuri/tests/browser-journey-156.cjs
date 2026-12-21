'use strict';
// Browser-only integration. Use fresh private contexts and deterministic catches.
// Visits use real doorway coordinates. These checks do not measure fish difficulty.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const build=require('../tools/build-village-production-candidate.cjs');
const base=path.resolve(__dirname,'..');
async function testJourney(mode, shot=async()=>{}) {
  const w=window;
  const check=(v,msg)=>{if(!v)throw Error(msg+" "+JSON.stringify({where:s.mapRegion,modal:document.querySelector(".modal.open")?.id,j:s.journey,phase:battle?.phase}))};
  const click=selector=>{
    const b=document.querySelector(selector);
    check(b&&!b.disabled&&!b.hidden&&b.getBoundingClientRect().width>0,selector+" is not available");
    b.click();
  };
  const act=id=>click('[data-journey="'+id+'"]');
  function visit(id){
    const pos=ShuVillageReference.landmarks[id];
    check(pos,"no position "+id);
    Object.assign(s,{mapRegion:"village",x:pos.x,y:pos.y,direction:"up"});
    dogWorldPosition=null;render();action();
    if(id==="sam-shop")click("#samJourney");
  }
  const next=()=>["#titleNew",'[data-save-slot="1"]','#titleSlotsNext','#titleCharacterNext','[data-dog="shuu"]','#titleDogsNext','#start','#lakeIntroSkip'].forEach(click);
  const resume=()=>["#titleContinue",'[data-save-slot="1"]','#titleResume'].forEach(click);
  function reel(id="funa",zone="lake"){
    if(!battle)cast({zone});
    check(battle?.phase==="prep","prep "+zone);
    beginFishing();clearInterval(timer);battle.cast=35;
    check(launchSurfaceCast(),"cast "+zone);
    battle.f=fish.find(f=>f.id===id);
    battle.specimen=rollFishSpecimen(battle.f,()=>.8);
    caught();hideCatchCard();
  }
  if(mode==="resume"){
    resume();check(s.journey.pass && s.journey.auto && s.journey.wins.length===4 && s.journey.special===3 && s.caught.starNushi===1 && !s.journey.trial,"saved finale");
    return "resume";
  }
  next();check(s.journey&&!s.journey.lesson,"new game");
  s.soundEnabled=false;
  await shot("lesson");
  if(mode==="learn"){
    act("learn");check(battle?.practice&&battle.tutorial,"learn");
    battle.f=fish.find(f=>f.id==="funa");caught();hideCatchCard();
    check(s.practiceTutorialComplete&&!s.journey.funa&&!ShuJourney.sum(s.journey).count,"practice must not count");
    return "learn";
  }
  act("skip");check(journeyLocked()&&!travelMountain(true)&&!journeyShopReady(),"new access");
  const money=s.money;s.baits.worm=50;
  for(let i=0;i<3;i++)reel();
  check(s.journey.funa===3&&ShuJourney.sum(s.journey).count===3&&s.money===money,"three funa");
  visit("sam-shop");await shot("report");
  act("report");const sales=ShuJourney.sum(s.journey).total;act("sell");
  check(!ShuJourney.sum(s.journey).count&&s.money===money+sales,"sell");
  close();
  for(const k of ShuJourney.keys){
    visit(k);act("accept");close();
  }
  reel("koi");reel("funa");reel("funa","river");
  check(ShuJourney.keys.every(k=>ShuJourney.ready(s.journey,k)),"all requests");
  for(const k of ShuJourney.keys){
    visit(k);act("deliver");if(k==="farmhouse")await shot("requests");
    if(k==="fish-market"){const pre=s.money,amount=ShuJourney.sum(s.journey).total;act("sell");check(s.money===pre+amount,"market sale");}
    close();
  }
  visit("sam-shop");act("trial-sam");check(s.journey.trial?.id==="sam","trial");
  for(let k=0;k<3;k++)reel("koi");
  visit("sam-shop");const cost=s.money;act("pass");
  check(s.money===cost-500 && !journeyLocked() && journeyShopReady(),"open shops");close();
  check(travelMountain(true),"mountain gate");check(s.journey.met.includes("liao"),"meet Liao");travelMountain(false);
  check(travelRural(),"rural gate");check(s.journey.met.includes("dancer"),"meet Dan");travelMountain(false);
  Object.assign(s,ShuVillageReference.routes.boat.land);
  s.ownedVehicles=[Object.keys(vehicleData)[0]];s.equipment.vehicle=s.ownedVehicles[0];
  check(boardBoat() && s.journey.met.includes("asual"),"coast meet");
  s.mapRegion="village";s.boatActive=false;
  for(const id of ["liao","dancer","asual"]){
    openJourney();const b=document.querySelector('[data-journey="trial-'+id+'"]');
    check(b,"rival "+id);b.closest("details").open=true;
    if(id==="liao"){
      b.scrollIntoView({block:"nearest",behavior:"instant"});
      await shot("rivals");
    }
    act("trial-"+id);
    for(const _ of journeyTrialRule(id).sizes)reel("koi");
  }
  check(s.journey.special===4&&s.journey.wins.length===4,"wins");
  s.money=99999;visit("sam-shop");check($('[data-journey="auto"]').disabled,"cost");
  s.money=100000;openJourney("sam");const value=ShuJourney.sum(s.journey).total;
  act("auto");check(s.money===value&&s.journey.auto&&!ShuJourney.sum(s.journey).count,"auto");
  close();reel();check(s.money>value&&!ShuJourney.sum(s.journey).count,"auto payout");
  s.gameMinutes=1200;Object.assign(s.caught,{streamNushi:1,caveNushi:1,coastNushi:1});
  s.ownedHooks.push("large");s.selectedHook="large";
  cast({zone:"lake"});click("#abyssCast");clearInterval(timer);battle.cast=69;
  check(launchSurfaceCast()&&battle.f.id==="starNushi","star target");
  caught();check(s.journey.special===3&&s.caught.starNushi===1&&save(),"star catch");
  return {pass:s.journey.pass,requests:s.journey.helped,wins:s.journey.wins,special:s.journey.special};
}
(async()=>{
  build({sourcePath:'tools/templates/game-index.html',outputPath:'journey-review.html'});
  const mime={'.js':'application/javascript','.css':'text/css','.html':'text/html; charset=utf-8',
    '.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.svg':'image/svg+xml','.json':'application/json'};
  const server=http.createServer((req,res)=>{
    const file=path.resolve(base,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
      res.writeHead(404);res.end();return;
    }
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser=await chromium.launch();
    const dir=path.join(__dirname,'opening-review','journey');
    fs.mkdirSync(dir,{recursive:true});
    for(const [width,height,mode] of [[640,320,"skip"],[844,390,"learn"],[844,390,"skip"]]){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true});
      const page=await ctx.newPage(),errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      const ready=async()=>{
        await page.waitForFunction(()=>window.ShuVillageRuntimeReady);
        // A programmatic click can reach the title through the studio logo.
        // Wait for the same unobstructed view a player has before navigating.
        await page.locator('#studio-launch').waitFor({state:'detached'});
        await page.locator('#title.active').waitFor({state:'visible'});
      };
      await page.exposeFunction('journeyEvidence',async name=>{
        await page.locator('#journey.open').waitFor({state:'visible'});
        const heading=page.locator('#journeyHead');
        assert.equal(await heading.textContent(),{
          lesson:'旅のはじまり',report:'サムの釣具屋',requests:'釣り宿の主人',rivals:'旅の手帳'
        }[name]);
        await page.evaluate(()=>document.fonts.ready);
        assert.ok(await heading.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }),name+' heading is visible and unobstructed');
        await page.screenshot({path:path.join(dir,width+'-'+name+'.png')});
      });
      await page.goto('http://127.0.0.1:'+server.address().port+'/journey-review.html');
      await ready();
      await page.evaluate(testJourney.toString().replace('async function testJourney','window.runRoute=async function testJourney'));
      const results=await page.evaluate(mode=>window.runRoute(mode,window.journeyEvidence),mode);
      console.log(width,mode,results);
      if(mode==='skip'){
        assert.equal(results.special,3);
        await page.reload();
        await ready();
        assert.equal(await page.evaluate(testJourney,"resume"),"resume");
        await page.locator('#menu').tap();
        await page.locator('[data-field-menu-target="journey"]').tap();
        await page.locator('#journeyClose').tap();
        assert.equal(await page.locator('#journey.open').count(),0);
      }else assert.equal(results,"learn");
      assert.deepEqual(errors,[]);
      await ctx.close();
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
