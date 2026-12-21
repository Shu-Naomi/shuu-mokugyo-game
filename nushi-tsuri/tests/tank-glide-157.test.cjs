'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('./fixtures/current-game-scripts.cjs').load('aquarium-life');
const ids=['aosame','yoshikirizame','onagazame','torafuzame','tachiuo','utsubo','moroko'];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);

test('the tank, inspection and home use a continuous half turn without braking to a standstill',()=>{
  for(const ease of [.32,.54]){
    const travel=8,turn=2.6,leg=travel+turn;
    const point=t=>A.swimPass(t,travel,turn,ease);
    for(const t of [travel,leg,leg+travel,2*leg]){
      const dt=.00001,before=point(t-dt),join=point(t),after=point(t+dt);
      const vx=(join.across-before.across)/dt;
      near(vx,(after.across-join.across)/dt);
      assert.ok(Math.abs(vx)>.04,'horizontal speed carries through entry and exit');
      near(before.near,after.near);
      near(before.yaw,after.yaw);
    }
    for(const start of [travel,leg+travel]){
      const entry=point(start),mid=point(start+.5*turn),exit=point(start+turn);
      near(entry.across,exit.across);
      near(mid.across,start===travel?1:0);
      near(mid.yaw,Math.PI/2);
      assert.ok(mid.near>entry.near&&mid.near<exit.near);
      assert.ok(Math.abs(mid.across-entry.across)>.03);
    }
  }
});

test('sharks, ribbonfish and morays approach the glass through the apex at both ends',()=>{
  for(const species of ids){
    const f=Object.freeze({species,uid:species,length:12000}),catalog=[{id:species,max:12000}];
    const at=t=>A.layout([f],catalog,720,350,t,()=>2).poses[0];
    const bottom=species==='torafuzame'||species==='utsubo';
    const gait=A.gait(species),leg=Math.PI/((bottom?.12:.20)*gait.speed);
    for(const t of [leg/2,leg*1.5]){
      const p=at(t),previous=at(t-.4),next=at(t+.4);
      assert.equal(p.bottomDweller,bottom);
      if(bottom)assert.ok(p.y>350*.60);
      assert.ok(previous.y<p.y&&p.y<next.y,species+' keeps sliding towards the glass');
      assert.ok((p.x-previous.x)*(next.x-p.x)<0,species+' changes course at the apex');
      near(p.yaw,Math.PI/2);
      assert.ok(previous.swimFrame<p.swimFrame&&p.swimFrame<next.swimFrame);
    }
    const t=4.2/gait.speed+gait.turnSeconds/2;
    const view=A.inspection(species,t);
    near(view.yaw,Math.PI/2);
    assert.ok(view.x>A.inspection(species,t-.5).x&&view.x>A.inspection(species,t+.5).x);
    assert.ok(A.inspection(species,t-.5).y<A.inspection(species,t+.5).y);
    assert.deepEqual(A.inspection(species,0,true),A.inspection(species,t,true));
  }
});

test('30 sharks can pass one another without a chain of sudden displacements',()=>{
  const fish=Array.from({length:30},(_,i)=>({uid:'shark'+i,species:'aosame',length:28000}));
  const at=(t,reduced=false)=>A.layout(fish,[{id:'aosame',max:38000}],720,350,t,()=>2,null,reduced).poses;
  const frozen=at(0,true);
  assert.equal(new Set(frozen.map(p=>[p.x,p.y].join())).size,fish.length);
  assert.deepEqual(frozen,at(18,true));
  let last=at(0);
  for(let tick=1;tick<=1200;tick++){
    const next=at(tick/60);
    for(let i=0;i<next.length;i++){
      const a=last[i],b=next[i];
      assert.ok(Math.abs(b.x-a.x)<3&&Math.abs(b.y-a.y)<3,'smooth motion at 60 Hz');
      assert.ok(b.y-b.height/2>=0&&b.y+b.height/2<=350*.78);
    }
    last=next;
  }
});
