const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas,loadImage} = require('@napi-rs/canvas');
const art = require('./fixtures/current-fish-art.cjs');
const {boot,seed,read} = require('./game-harness.cjs');

function fixture(mode) {
  const app=boot({...seed(),hp:100,ownedRods:['bamboo','tideMaster'],selectedRod:'tideMaster',fightMode:mode});
  app.window.eval(`
    cast();beginFishing();battle.cast=60;launchSurfaceCast();settleSurfaceCast();
    var now133=20000;Date.now=()=>now133;
    Object.assign(battle,{f:fish.find(f=>f.id==="hirame"),x:58,y:76,startX:58,startY:76,sandLifted:false});
    startFight();clearInterval(timer);stopBattleFishArt();finishHookReveal();releaseBattleAction();
  `);
  return app;
}
for (const mode of ['gauge','nushi']) {
  test(mode+' holds the sand anchor and releases it exactly once',()=>{
    const app=fixture(mode),w=app.window;
    try {
      const result=read(w,`(()=>{
        const camera=battle.underwaterCamera=ShuUnderwaterCamera.create(now133);
        const before=JSON.stringify(camera),anchors=new Set(),poses=new Set();
        battle.reeling=true;
        for(let i=0;i<10;i++){
          now133+=120;battle.retrieval=i*.012;battle.retrievalDelta=.012;
          moveBattleFish(battle.mood);advanceUnderwaterTravel();renderBattleFish();
          poses.add($("#battleFish").style.transform);
          anchors.add([battle.x,battle.y,battle.vx,battle.vy].join(','));
        }
        const fixed=before===JSON.stringify(camera);
        const rest=fightProfiles.hirame.moods.find(m=>m.calm);
        battle.mood=rest;battle.retrieval=.11999;battle.nushiWindow=null;
        updateRetrieval(rest);
        const lift=[];
        for(let i=0;i<7;i++){
          now133+=120;moveBattleFish(rest);renderBattleFish();lift.push(hirameLift());
        }
        const y=battle.y;
        chooseFishMood(true);
        return {anchors:[...anchors],fixed,poses:poses.size,lift,y,again:releaseHirameFromSand(),
          lifted:battle.sandLifted,mood:battle.mood.id};
      })()`);
      assert.deepEqual(result.anchors,['58,76,0,0']);
      assert.ok(result.fixed && result.poses>3);
      assert.ok(result.lifted && !result.again && result.y<76);
      assert.equal(result.lift[0],0);
      assert.equal(result.lift.at(-1),1);
      assert.ok(result.lift.every((v,i,a)=>!i||v>=a[i-1]));
      assert.notEqual(result.mood,'cling');
      assert.deepEqual(app.errors,[]);
    }finally{app.dispose();}
  });
  test(mode+' keeps all species painting between late simulation ticks, and respects pause',()=>{
    const app=fixture(mode),w=app.window;
    try {
      const failures=read(w,`(()=>{
        const bad=[],el=$("#battleFish");
        for(const f of fish){
          const mood=fightProfiles[f.id].moods.find(m=>m.calm)||fightProfiles[f.id].moods[0];
          Object.assign(battle,{f,mood,sandLifted:true,nushiWindow:null,turning:null,swimPhase:0,
            frame:0,swimTick:15,artTickAt:now133,strokeAtTick:0,strokeRate:5});
          animateFishBody(mood,0);
          const sample=()=>{renderBattleFish();return [Number(el.dataset.artSwimFrame),el.querySelector('canvas').dataset.atlasKey]};
          now133+=125;const a=sample();
          now133+=90;const b=sample();
          animateFishBody(mood,4);const c=sample();
          if(!(b[0]>a[0])||a[1]===b[1]||Math.abs(b[0]-c[0])>1e-6)bad.push(f.id);
        }
        pauseBattle();const last=samplePhase();now133+=5000;const paused=samplePhase();
        resumeBattle();if(last!==paused||last!==samplePhase())bad.push("pause");
        function samplePhase(){renderBattleFish();return el.dataset.artSwimFrame}
        return bad;
      })()`);
      assert.deepEqual(failures,[]);
      assert.deepEqual(app.errors,[]);
    }finally{app.dispose();}
  });
}

test('flounder tail and fin edges travel vertically without displacing the hooked lip',async()=>{
  const image=await loadImage(path.join(__dirname,'..',art.species.hirame.asset));
  const ctx=createCanvas(448,224).getContext('2d');
  const [u,v]=art.fightLip('hirame',art.pose('hirame',8,0,true));
  const rows=[],mouths=[];
  for(let i=0;i<16;i++){
    art.draw(ctx,image,'hirame',8,0,()=>image,{swimFrame:i/2,swimDrive:.82,flatLift:1});
    mouths.push(Buffer.from(ctx.getImageData(Math.floor(u*448)-4,Math.floor(v*224)-4,9,9).data));
    const pixels=ctx.getImageData(0,0,448,224).data;
    rows.push([109,204].map(x=>{
      const ys=[];
      for(let y=0;y<224;y++)if(pixels[(448*y+x)*4+3]>80)ys.push(y);
      assert.ok(ys.length>5 && ys[0]>1 && ys.at(-1)<222);
      return [ys[0],ys.at(-1)];
    }));
  }
  const range=a=>Math.max(...a)-Math.min(...a);
  for(const m of mouths)assert.deepEqual(m,mouths[0]);
  assert.ok(range(rows.map(r=>r[0][0]+r[0][1]))>24,'tail beat');
  assert.ok(range(rows.map(r=>r[1][1]-r[1][0]))>6,'disc fin wave');
});
