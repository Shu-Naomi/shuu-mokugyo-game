'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {boot}=require('./game-harness.cjs');
const runner=require('./browser-reference-village-evidence.cjs');
test('CI read-only route planner reaches facilities and gates without automatic village exits',()=>{
 const app=boot(undefined,undefined,{url:'http://localhost/nushi-tsuri/?villageReference=1'});
 try{
  const w=app.window;w.eval('Math.random=()=>.999999');
  const facilities=['farmhouse','west-shrine','yaoya','diner','main-shrine','fish-market','harbor-shop','watermill','riao-tcg-shop','quest-board'];
  const goals=facilities.map(id=>[id,`(x,y,d)=>{const old=[s.x,s.y,s.direction];s.x=x;s.y=y;s.direction=d;const ok=nearbyWorldLandmark(x,y,d)?.id===${JSON.stringify(id)}&&!activeLandingDock()&&!nearbyRival()&&!nearbyTournamentNpc();[s.x,s.y,s.direction]=old;return ok;}`]);
  goals.push(['sam-shop','(x,y)=>isAtSamShopEntrance(x,y)'],['north-exit','(x,y)=>ShuMountain.atVillageGate(x,y)'],['east-exit','(x,y)=>ShuRural.atVillageGate(x,y)'],['home-west-approach','(x,y)=>!isAtPlayerHomeMapEntrance(x,y)&&((n)=>isAtPlayerHomeMapEntrance(n.x,n.y))(ShuWorldLife.moveTarget(x,y,"left",4,isWalkableWorld,ShuVillageReference.enabled))']);
  for(const [id,predicate] of goals){
   const destination=w.eval(`(${runner.villageDestination.toString()})(${JSON.stringify(id)})`);
   const route=w.eval(`(${runner.planVillageRoute.toString()})(${JSON.stringify({predicate,destination})})`);
   for(const d of route){
    const safe=w.eval(`!(${JSON.stringify(d)}==='left'&&isAtPlayerHomeMapEntrance()||${JSON.stringify(d)}==='right'&&ShuRural.atVillageGate(s.x,s.y)||${JSON.stringify(d)}==='up'&&s.y<=6&&ShuMountain.atVillageGate(s.x,s.y))`);assert.ok(safe,'planned edge cannot automatically leave village');
    // This is a planner fixture, not browser/control evidence. The CI runner
    // presses these directions through real controls and checks each result.
    w.eval(`Object.assign(s,(${runner.villageStep.toString()})(${JSON.stringify(d)}),{direction:${JSON.stringify(d)}})`);
   }
   assert.equal(w.eval(`(${predicate})(s.x,s.y,s.direction)`),true,predicate);
   if(predicate.includes('harbor-shop')){
    assert.equal(w.eval('s.direction'),'up','door is reached with an achievable up-facing direction');
    w.action();assert.ok(w.document.querySelector('#vehicleShop').classList.contains('open'),'actual A selects boat shop after real-direction route');w.eval('close()');
   }
  }
 }finally{app.dispose();}
});
