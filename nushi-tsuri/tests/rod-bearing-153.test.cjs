'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species');

function read(pose){
  const flank=pose.frame<3?1:-1;
  if(Math.abs(pose.angle)>45)return flank*pose.angle>0?'down':'up';
  return flank>0?'right':'left';
}
function move(dir,side=1){
  return {boss:true,phase:'tell',dir,side,elapsed:5,duration:10,progress:.5,justStart:.5,justEnd:.8};
}

test('each nose direction settles before gold and holds through the late catch, from either flank',()=>{
  for(const side of [1,-1])for(const dir of ['left','right','up','down']){
    const d=move(dir,side),b={rodDuel:d,mood:{}};
    for(const course of [0,2.25,3,5,6]){
      for(let elapsed=3;elapsed<10;elapsed++){
        Object.assign(d,{phase:'tell',elapsed,progress:elapsed/10});
        for(const quiet of [false,true]){
          const p=duel.readPose(d,course,.95,quiet);
          assert.equal(read(p),dir);
          assert.equal(p.glint,elapsed>=5&&elapsed<8);
          if(quiet)assert.ok([p.x,p.y,p.approach,p.bend].every(n=>n===0));
        }
      }
      for(const elapsed of [0,1]){
        Object.assign(d,{phase:'run',elapsed,duration:6,progress:elapsed/6});
        assert.ok(duel.pending(d));
        const p=duel.readPose(d,course,.99);
        assert.equal(read(p),dir);
        assert.equal(p.glint,false);
      }
      d.duration=10;
    }
    Object.assign(d,move(dir,side),{fatigue:0});
    duel.course(b);
    assert.deepEqual([b.targetVx,b.targetVy].map(n=>Math.sign(n)||0),
      {left:[-1,0],right:[1,0],down:[0,1],up:[0,-1]}[dir]);
  }
});

test('a feint falls back to the swimming course, never glints and cannot reroll the committed move',()=>{
  for(const dir of ['right','left','up','down']){
    const d={...move(dir),phase:'fake',duration:5,feint:true,realDir:'left',seed:47};
    const before={...d};
    for(const t of [0,1,2.5,3.25,5]){
      const pose=duel.readPose({...d,elapsed:Math.floor(t)},3,t%1);
      assert.equal(pose.glint,false);
      if(t===2.5)assert.equal(read(pose),dir);
      if(t===0||t===5)assert.ok(pose.power<1e-6);
    }
    assert.deepEqual(d,before);
    for(const phase of ['shift','wind','brace','calm','finish','land'])
      assert.equal(duel.readPose({...d,phase},0),null);
    assert.equal(duel.readPose({...d,boss:false},0),null);
  }
});

test('portrait time is outside the read, and later strikes of a chain get three full gold ticks',()=>{
  const b={f:{id:'kurouzu'},x:88,y:50,mood:{},startMeters:29,ten:18,
    equipment:{strength:4.8,control:1.95,power:38}};
  const d=duel.begin(b,{species:species.get('kurouzu'),strength:6.25,seed:47,legend:true});
  for(let i=0;i<40&&d.phase!=='tell';i++)duel.step(b);
  assert.equal(d.leadTicks,5);
  const line=[b.ten,b.retrieval];
  for(let i=0;i<5;i++){
    assert.ok(b.ten<=line[0]);
    assert.equal(b.retrieval,line[1]);
    assert.equal(duel.pending(d),false);
    assert.equal(duel.readPose(d,0,.99),null);
    assert.equal(duel.counter(b,d.dir),false);
    duel.step(b);
  }
  assert.ok(duel.pending(d));
  assert.ok(d.justStart*d.duration>=d.leadTicks+5);
  for(let i=0;i<25&&!duel.just(d);i++)duel.step(b);
  assert.ok(duel.counter(b,read(duel.readPose(d,6))));
  for(let i=0;i<20&&!duel.pending(d);i++)duel.step(b);
  assert.equal(d.part,1);
  assert.equal(d.leadTicks,0);
  assert.ok(d.justStart*d.duration>=5);
  let gold=0;
  for(let i=0;i<30&&d.phase==='tell';i++){
    if(duel.readPose(d,3).glint)gold++;
    duel.step(b);
  }
  assert.equal(gold,3);
});
