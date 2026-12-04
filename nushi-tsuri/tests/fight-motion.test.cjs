const currentScripts = require('./fixtures/current-game-scripts.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const M=currentScripts.load('fish-motion'),A=require('./fixtures/current-fish-art.cjs');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {reference,silhouette,checkCoverage}=require('./projected-fish-silhouette.cjs');
const {boot,seed,read}=require('./game-harness.cjs');
test('fight strokes are species-specific, bounded and monotonic at all presentation rates',()=>{
 assert.ok(M.fightProfile('starNushi').effort>M.fightProfile('nushi').effort);
 assert.ok(M.fightProfile('hiramasa').cadence>M.fightProfile('koi').cadence);
 assert.notDeepEqual(M.fightProfile('unagi'),M.fightProfile('moroko'));
 for(const id of Object.keys(A.species))for(const hz of [10,20,30,60,120]){
  let previous=-1;
  for(let step=0;step<=hz*4;step++){
   const t=step/hz,p=M.fight(id,t,{age:t,remaining:5-t});
   assert.ok(p.extraFrame>previous,id+' forward phase');previous=p.extraFrame;
   assert.ok(p.effort>=1&&p.effort<=2.8);
   assert.deepEqual(M.fight(id,t,{reduced:true}),{extraFrame:0,effort:1});
   for(const opts of [{calm:true},{quiet:true}])assert.equal(M.fight(id,t,opts).extraFrame,p.extraFrame,'no phase reset at cues');
  }
 }
});
test('maximum fight effort preserves every fish original, pixel volume, lips and raster cache',async()=>{
 const ctx=createCanvas(448,224).getContext('2d'),images=new Map();
 for(const [id,spec]of Object.entries(A.species)){
  for(const src of A.assets(id))if(!images.has(src))images.set(src,await loadImage(path.join(__dirname,'..',src)));
  const image=images.get(spec.asset),resolve=src=>images.get(src);
  A.draw(ctx,image,id,8,2,resolve,{swimFrame:2});const defaultPixels=silhouette(ctx).bytes;
  A.draw(ctx,image,id,8,2,resolve,{swimFrame:2,swimEffort:1});assert.deepEqual(silhouette(ctx).bytes,defaultPixels,id+' default unchanged');
  for(const heading of [0,1.5,3,4.5,6]){
   const drive={swimDrive:1,swimEffort:2.8},pose=A.pose(id,7,heading,true);
   reference.ShuFishArt.draw(ctx,image,id,7,heading,resolve,{...drive,swimFrame:0});
   const neutral=silhouette(ctx),[u,v]=reference.ShuFishArt.fightLip(id,pose);
   const mouth=()=>Buffer.from(ctx.getImageData(Math.floor(u*448)-4,Math.floor(v*224)-4,9,9).data);
   const lip=mouth();
   A.draw(ctx,image,id,7,heading,resolve,{...drive,swimFrame:1});
   const metrics=A.metrics();
   for(const phase of [0,2,4,6]){
    A.draw(ctx,image,id,7,heading,resolve,{...drive,swimFrame:phase});
    checkCoverage(silhouette(ctx),neutral,id+'/'+heading);
    assert.deepEqual(mouth(),lip,id+'/'+heading+' fixed registered lip');
   }
   assert.equal(A.metrics().builds,metrics.builds,'effort never rebuilds base raster');assert.equal(A.metrics().outputs,metrics.outputs);
  }
 }
});
function fixture(){const app=boot({...seed(),hp:100,fightMode:'nushi',ownedRods:['tideMaster'],selectedRod:'tideMaster'},
 {fishScene:[844,328],battleFish:[286,143]});
 const scene=app.window.document.querySelector('#fishScene'),element=app.window.document.querySelector('#battleFish');
 for(const [node,values]of [[scene,{clientWidth:844,clientHeight:328}],[element,{offsetWidth:286,offsetHeight:143}]])
  for(const [key,value]of Object.entries(values))Object.defineProperty(node,key,{configurable:true,value});
 app.window.document.querySelector('#pull').parentElement.getBoundingClientRect=()=>({top:310,width:200});
 app.window.eval('cast();beginFishing();battle.cast=50;launchSurfaceCast();settleSurfaceCast();battle.f=fish.find(f=>f.id==="starNushi");var motionNow=10000;Date.now=()=>motionNow;startFight();clearInterval(timer);stopBattleFishArt();releaseBattleAction();battle.gillWash=null;');return app;}
test('the displayed stroke and heading carry through a mid-turn change of course',()=>{
 const app=fixture(),w=app.window;
 try{
  const samples=read(w,`(()=>{
   Object.assign(battle,{f:fish.find(f=>f.id==="ishidai"),nushiWindow:null,
     facing:1,turning:null,swimPhase:3.4,mood:{calm:false},pitch:15,vx:-2});
   const profile=fishMotionProfiles.ishidai,log=[];
   const sample=()=>{renderBattleFish();return {
     heading:turnHeading(motionNow),stroke:Number($("#battleFish").dataset.artSwimFrame),
     drive:Number($("#battleFish").dataset.swimDrive),angle:battleFishVisualPose().rotation
   }};
   for(const direction of [...Array(4).fill(-1),...Array(8).fill(1)]){
     updateFishTurn(direction,profile);
     animateFishBody(battle.mood,2);
     battle.renderAngle=battle.pitch*battle.facing;
     const start=sample();motionNow+=120;log.push([start,sample()]);
   }
   return log;
  })()`);
  for(let i=1;i<samples.length;i++){
   const end=samples[i-1][1],start=samples[i][0];
   assert.ok(Math.abs(start.heading-end.heading)<1e-6,'no jump on reversal');
   assert.ok(Math.abs(start.stroke-end.stroke)<1e-6,'no phase reset at front');
   assert.ok(Math.abs(start.drive-end.drive)<1e-6,'drive is continuous');
   assert.ok(Math.abs(start.angle-end.angle)<1e-6,'pitch passes through frontal without flipping');
  }
  const furthest=Math.max(...samples.map(row=>row[1].heading));
  assert.ok(furthest>3 && furthest<6,'the fish crosses the front, then reacts before completing its original turn');
  assert.equal(samples.at(-1)[1].heading,0,'the fish follows the new course');
  assert.ok(M.strokeDrive(5,{danger:true},false,false,0)>M.strokeDrive(.3,{calm:true},false,false,0)+.65);
  assert.deepEqual(app.errors,[]);
 }finally{app.dispose();}
});
test('fight painting leaves geometry, balance and saves unchanged; pause/resume freezes its phase',()=>{
 const app=fixture(),w=app.window;
 try{
  w.eval('battle.mood=fightProfiles.starNushi.moods.find(m=>!m.calm);battle.nextMood=motionNow+10000;for(var i=0;i<12;i++){motionNow+=120;moveBattleFish(battle.mood)};motionNow+=48;renderBattleFish();');
  const before=read(w,'JSON.stringify({x:battle.x,y:battle.y,vx:battle.vx,vy:battle.vy,ten:battle.ten,retrieval:battle.retrieval,swimPhase:battle.swimPhase,swimAdvance:battle.swimAdvance,bounds:fishSwimBounds(),pose:battleFishVisualPose(),save:s})');
  w.eval('for(var i=0;i<20;i++)renderBattleFish()');
  assert.equal(read(w,'JSON.stringify({x:battle.x,y:battle.y,vx:battle.vx,vy:battle.vy,ten:battle.ten,retrieval:battle.retrieval,swimPhase:battle.swimPhase,swimAdvance:battle.swimAdvance,bounds:fishSwimBounds(),pose:battleFishVisualPose(),save:s})'),before);
  const phase=w.document.querySelector('#battleFish').dataset.artSwimFrame;
  w.eval('pauseBattle();motionNow+=60000;renderBattleFish()');assert.equal(w.document.querySelector('#battleFish').dataset.artSwimFrame,phase);
  w.eval('resumeBattle();renderBattleFish()');assert.equal(w.document.querySelector('#battleFish').dataset.artSwimFrame,phase);
  assert.equal(read(w,'battle.pausedAt'),0);assert.deepEqual(app.errors,[]);
 }finally{app.dispose();}
});

test('seeded simulation and responsive bounds match with fight effort enabled or neutral',()=>{
 const app=fixture(),w=app.window;
 try{
  w.eval('var originalMotion=ShuFishMotion, savedMotionBattle=JSON.stringify(battle);');
  function trace(enabled){return read(w,`(()=>{
   battle=JSON.parse(savedMotionBattle);motionNow=10000;let rng=310,count=0;
   Math.random=()=>{count++;rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
   ShuFishMotion=${enabled?'originalMotion':'{...originalMotion,fight:()=>({extraFrame:0,effort:1})}'};
   const samples=[];
   for(let i=0;i<90;i++){
    motionNow+=120;ShuFishing.windowPhase(battle,motionNow);
    if(motionNow>battle.nextMood)chooseFishMood();
    battle.reeling=Boolean(battle.mood.calm&&!battle.nushiWindow?.warning);
    if(battle.reeling)ShuFishing.acceptPull(battle,motionNow);
    updateRetrieval(battle.mood);moveBattleFish(battle.mood);renderBattleFish();
    samples.push({x:battle.x,y:battle.y,vx:battle.vx,vy:battle.vy,ten:battle.ten,retrieval:battle.retrieval,
     bounds:fishSwimBounds(),window:battle.nushiWindow?JSON.parse(JSON.stringify(battle.nushiWindow)):null,mood:battle.mood.id,rng:count});
   }
   return samples;
  })()`);}
  const neutral=trace(false),enhanced=trace(true);assert.deepEqual(enhanced,neutral);
  assert.ok(enhanced.every(p=>p.bounds.maxY<68),'nonzero viewport limits participate');
  assert.deepEqual(app.errors,[]);
 }finally{app.dispose();}
});

test('an old cached motion module falls back safely during an interrupted update',()=>{
 const app=fixture(),w=app.window;
 try{
  w.eval('ShuFishMotion={profile:ShuFishMotion.profile,phase:ShuFishMotion.phase};renderBattleFish()');
  assert.equal(w.document.querySelector('#battleFish').dataset.swimEffort,'1');
  assert.deepEqual(app.errors,[]);
 }finally{app.dispose();}
});

test('the tail stays attached across the old mid-oblique source switch',async()=>{
  const ctx=createCanvas(448,224).getContext('2d');
  for(const id of ['nigoi','shirogisu','ainame']){
    const sheet=await loadImage(path.join(__dirname,'..',A.assets(id)[0]));
    for(const heading of [1.5,4.5]){
      const spans=[];
      for(const yaw of [heading-1/16,heading,heading+1/16]){
        assert.ok(A.draw(ctx,sheet,id,7,yaw,()=>sheet,{swimFrame:3.1,swimEffort:1.25,swimDrive:.6}));
        const data=ctx.getImageData(0,0,448,224).data;
        let left=448,right=-1;
        for(let i=0;i<448*224;i++)if(data[i*4+3]>=150){
          left=Math.min(left,i%448);right=Math.max(right,i%448);
        }
        assert.ok(right>left,id+' visible');
        spans.push(right-left+1);
      }
      assert.ok(Math.max(...spans)-Math.min(...spans)<32,id+' has a continuous oblique span');
    }
  }
});
