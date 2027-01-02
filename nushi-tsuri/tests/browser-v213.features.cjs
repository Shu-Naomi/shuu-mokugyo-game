const {prepareFightFrames,fightCoverage}=require('./browser-fight-frames.cjs');
const currentScripts = require('./fixtures/current-game-scripts.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs'),R=currentScripts.load('regional-nushi');
module.exports=async function motionAndCoast(url,mobile){
  const browser=await chromium.launch({headless:true}),errors=[],failedAssets=[];
  const context=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:720},
    isMobile:mobile,hasTouch:mobile,locale:'ja-JP'});
  const state={...seed(),hp:100,soundEnabled:false,mapRegion:'coast',boatActive:true,x:95,y:84,direction:'up',
    ownedVehicles:['canoe'],equipment:{hands:null,vehicle:'canoe'},ownedRods:['shoreReed'],selectedRod:'shoreReed',
    fightMode:'nushi',baits:{shrimp:40},selectedBait:'shrimp',selectedHook:'large',
    regionalCaught:{coast:Object.fromEntries(R.ordinary.coast.map(id=>[id,1]))},regionalCatchVersion:1};
  await context.addInitScript(({key,state})=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},{key:saveKey,state});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&/fish-art|fishing-duel|\/assets\/fish-/.test(r.url()))failedAssets.push(r.status()+' '+r.url());});
  const press=selector=>page.locator(selector)[mobile?'tap':'click']();
  try{
    // Use the game's own cast and bite windows even when a test runner
    // needs more than a second to dispatch a touch. Resume before the
    // frame-by-frame checks of the underwater turn.
    await page.clock.install({time:new Date('2026-10-09T06:00:00Z')});
    await page.clock.pauseAt('2026-10-09T06:00:01Z');
    await page.goto(url,{waitUntil:'domcontentloaded'});await require('./browser-start-adventure.cjs')(page,mobile);await press('#action');
    assert.equal(await page.evaluate(()=>battle.phase),'prep');await press('#pull');
    await page.evaluate(()=>{Math.random=()=>.999999;battle.cast=85;});await press('#pull');
    for(let i=0;i<30&&await page.evaluate(()=>battle?.phase==='cast-flight');i++)await page.clock.runFor(120);
    assert.equal(await page.evaluate(()=>battle?.phase),'wait');
    assert.equal(await page.evaluate(()=>battle.f.id),'coastNushi');
    assert.equal(await page.evaluate(()=>battle.spot),'coast-reef-deep');
    await page.evaluate(()=>{battle.specimen=rollFishSpecimen(battle.f,()=>.5);battle.biteAt=Date.now()+180;});
    await page.clock.runFor(240);
    assert.equal(await page.evaluate(()=>battle?.phase),'bite');await press('#pull');
    assert.equal(await page.evaluate(()=>battle.phase),'fight');
    assert.equal(await page.evaluate(()=>battle.awaitFightRelease),false,'pointer release completes the hook set');
    await page.clock.resume();
    await page.waitForFunction(()=>{
      const c=document.querySelector('#battleFish canvas');if(!c)return false;
      const data=c.getContext('2d').getImageData(0,0,448,224).data;let opaque=0;
      for(let i=3;i<data.length;i+=4)if(data[i]>100)opaque++;return opaque>3500;
    });
    // Keep the actual animation loop running while the physics clock is held.
    const smoothFrames=await page.evaluate(async()=>{
      clearInterval(timer);timer=0;finishHookReveal();
      const desired=-battle.facing;
      battle.turning=null;battle.turnIntent=desired;battle.turnHold=99;
      updateFishTurn(desired,fishMotionProfiles[battle.f.id]);
      // Warm the first original before measuring. Observe inside the page,
      // so transport delays cannot consume the whole 120ms logical tick.
      renderBattleFish();battle.artTickAt=Date.now();
      const sample=()=>{
        const el=document.querySelector('#battleFish');
        const bytes=el.querySelector('canvas').getContext('2d').getImageData(0,0,448,224).data;let hash=2166136261;
        for(let n=0;n<bytes.length;n+=61)hash=Math.imul(hash^bytes[n],16777619);
        return {frame:Number(el.dataset.spriteFrame),mode:el.dataset.spriteMode,hash:hash>>>0};
      };
      const frames=[sample()];
      for(let i=0;i<12;i++){
        await new Promise(resolve=>requestAnimationFrame(resolve));frames.push(sample());
      }
      return frames;
    });
    assert.ok(smoothFrames.every(v=>v.mode==='turn'),'real turn was started '+JSON.stringify(smoothFrames));
    assert.ok(new Set(smoothFrames.map(v=>v.hash)).size>=2,'RAF paints intermediate bodies between 120ms physics ticks '+JSON.stringify(smoothFrames));
    assert.ok(smoothFrames.some(v=>!Number.isInteger(v.frame)),'turn frames are fractional '+JSON.stringify(smoothFrames));
    // Check the full rendered body and hook at intermediate headings for all species.
    await page.evaluate(()=>stopBattleFishArt());
    await page.evaluate(prepareFightFrames);
    const {poses,approaches}=await page.evaluate(()=>{
      const poses=[],approaches=[];
      // The approach overrides the requested heading for 1.79 s. Sample
      // it on a fixed clock before measuring the 25 free-swimming poses.
      const element=document.querySelector('#battleFish');
      for(const id of Object.keys(ShuFishArt.species)){
        battle.f=fish.find(f=>f.id===id);battle.specimen=null;battle.specimenVisualScale=1;
        startFight();stopBattleFishArt();finishHookReveal();let previous=null;
        if(battle.whiteShark){
          const start=battle.whiteShark.start,prior=battle.pausedAt;
          const canvas=element.querySelector('canvas'),art=battleFishArtId(id);
          let last=null;
          Object.assign(battle,{turning:{from:1,to:-1},turnSpriteFrame:0,x:50,y:56});
          for(let ms=0;ms<=1792;ms+=16){
            battle.pausedAt=start+ms;
            renderBattleFish();drawBattle();
            const heading=Number(element.dataset.spriteFrame);
            const [u,v]=ShuFishArt.fightLip(art,ShuFishArt.bodyPose(art,7,heading,true));
            const alpha=canvas.getContext('2d').getImageData(Math.floor(u*canvas.width),Math.floor(v*canvas.height),1,1).data[3];
            const [x,y]=document.querySelector('#linePath').getAttribute('d').split(' ').slice(-2).map(Number);
            approaches.push({id,ms,heading,alpha,delta:last?Math.hypot(x-last.x,y-last.y):0});
            last={x,y};
          }
          battle.pausedAt=prior;
        }
        for(let step=0;step<=24;step++){
          const frame=step/4;Object.assign(battle,{turning:{from:1,to:-1},turnSpriteFrame:frame,artTickAt:null,sandLifted:true,x:50,y:56});
          renderBattleFish();drawBattle();
          if(Number(element.dataset.spriteFrame)!==frame)throw Error('Wrong rendered heading '+id+'/'+frame);
          const {visible,edge}=readFightFrame(id,frame);
          const hook=battleMouthAndHook(),point=[hook.rootX,hook.rootY];
          poses.push({id,frame,visible,edge,finite:[hook.rootX,hook.rootY,hook.lineX,hook.lineY].every(Number.isFinite),
            delta:previous?Math.hypot(point[0]-previous[0],point[1]-previous[1]):0});previous=point;
        }
        // This sweep reuses one battle. Never pass a shark camera on
        // to the next species in the catalogue.
        if(battle.whiteShark)endWhiteSharkFight();
      }
      return {poses,approaches};
    });
    for(const id of ['hoojirozame','kurouzu']){
      const shots=approaches.filter(s=>s.id===id);
      assert.equal(shots.length,113,id+' approach');
      assert.equal(shots[0].heading,3);
      assert.equal(shots.at(-1).heading,0);
      for(const s of shots)assert.ok(s.alpha>=150&&s.delta<40,'approach hook '+JSON.stringify(s));
    }
    const checkCoverage=await fightCoverage();
    for(const p of poses){checkCoverage(p.id,p.frame,p.visible);assert.equal(p.edge,0);assert.ok(p.finite);assert.ok(p.delta<40,p.id+' continuous hook '+p.delta);}
    // Restart the same real sea cast and use its normal DOM A events. Only
    // elapsed time is accelerated; moods, retrieval, landing and rewards run normally.
    await page.evaluate(()=>{endBattle();action();beginFishing();Math.random=()=>.999999;battle.cast=85;launchSurfaceCast();settleSurfaceCast();
      battle.specimen=rollFishSpecimen(battle.f,()=>.5);battle.biteAt=Date.now();syncBitePhase();pull();releaseBattleAction();clearInterval(timer);stopBattleFishArt();});
    const result=await page.evaluate(()=>{
      const originalInterval=window.setInterval,originalNow=Date.now;let now=originalNow(),rng=301,tick;
      window.setInterval=(callback,ms)=>ms===120?(tick=callback,9001):originalInterval(callback,ms);
      Date.now=()=>now;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);battleTick();
      let ticks=0;
      const event=type=>document.querySelector('#pull').dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,pointerType:'touch'}));
      try{
        for(;ticks<6000&&battle?.phase==='fight';ticks++){
          now+=120;
          const scene=document.querySelector('#fishScene'),phase=scene.dataset.nushiPhase;
          if(!scene.classList.contains('gill-wash')&&(phase==='slack'||phase==='pulling')){if(!battleActionHeld)event('pointerdown');}
          else if(battleActionHeld)event('pointerup');tick();
        }
        return {ticks,phase:battle?.phase,retrieval:battle?.retrieval,ten:battle?.ten};
      }finally{window.setInterval=originalInterval;Date.now=originalNow;}
    });
    assert.equal(result.phase,'landing',JSON.stringify(result));assert.ok(result.retrieval>=.999);assert.ok(result.ten<100);
    await page.waitForFunction(()=>s.caught.coastNushi===1&&battle===null);
    assert.equal(await page.evaluate(()=>s.baits.shrimp),38,'two real casts consume two baits');
    await page.reload({waitUntil:'domcontentloaded'});await require('./browser-start-adventure.cjs')(page,mobile);
    assert.equal(await page.evaluate(()=>s.caught.coastNushi),1,'sea boss persists after reload');
    assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
    console.log('V214_MOTION_AND_COAST_SMOKE_PASS '+JSON.stringify({mobile,poses:poses.length,smoothFrames,seaBoss:result,reload:true,errors}));
  }finally{await browser.close();}
};
