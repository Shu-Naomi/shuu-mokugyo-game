'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),fish=scripts.load('fishing-duel'),species=scripts.load('rod-species');

function cast(id,seed=42){
  const b={f:{id},equipment:{strength:4.8,power:38,control:1.95},mood:{},
    x:88,y:59,offshoreType:'east',startMeters:29,ten:18};
  duel.begin(b,{seed,species:species.get(id),strength:fish.fishStrength[id],
    minimum:fish.minStrength[id],legend:duel.rankOf(id)>=6});
  return b;
}
function respond(b){
  const d=b.rodDuel;
  if(duel.just(d))assert.ok(duel.counter(b,d.dir));
  if(d.phase==='finish')assert.ok(duel.flick(b,'up'));
}
function opening(id){
  const b=cast(id),d=b.rodDuel;
  for(let i=0;i<80&&d.phase!=='open';i++){respond(b);duel.step(b);}
  assert.equal(d.phase,'open');
  return b;
}
test('a last-tick hit can empty the meter without spawning another attack or reviving the fish',()=>{
  const b=opening('koi'),d=b.rodDuel;
  d.elapsed=d.duration-1;
  d.fatigue=.98;
  assert.ok(duel.flick(b,'up'));
  assert.equal(duel.stamina(d),0);
  const previous=b.retrieval;
  for(let i=0;i<80;i++){
    assert.equal(duel.step(b),'move');
    duel.course(b);
    assert.deepEqual([b.targetVx,b.targetVy],[0,0]);
    assert.equal(d.exhausted,true);
    assert.equal(duel.stamina(d),0);
    assert.equal(duel.pending(d)||duel.canFlick(b),false);
  }
  assert.equal(b.retrieval,previous);
  b.reeling=true;
  duel.step(b);
  assert.ok(b.retrievalDelta>d.rate*4);
  for(let i=0;i<100&&d.phase!=='land';i++)duel.step(b);
  assert.equal(d.phase,'land');
});

test('signature openings reward lifting off the bottom, landing, two slashes and a rapid reply',()=>{
  const goby=opening('kawayoshinobori'),bass=opening('bass'),carp=opening('funa'),aji=opening('aji');
  for(const b of [goby,bass,carp,aji])assert.match(b.rodDuel.species.tip,/速巻き|巻きが速く/);
  const fast=b=>duel.reelBonus(b.rodDuel);
  assert.ok(fast(goby)&&!fast(bass));
  for(let i=0;i<6;i++){duel.step(goby);duel.step(bass);}
  assert.ok(!fast(goby)&&fast(bass));
  assert.ok(duel.flick(carp,'up'));duel.step(carp);
  assert.equal(fast(carp),false);
  assert.ok(duel.flick(carp,'up'));duel.step(carp);
  assert.ok(fast(carp));
  assert.ok(duel.flick(carp,'up'));
  assert.equal(fast(carp),false);
  const late=structuredClone(aji);
  assert.ok(duel.flick(aji,'up'));
  for(let i=0;i<6;i++){duel.step(aji);duel.step(late);}
  assert.ok(duel.flick(late,'up'));
  assert.equal(fast(aji),true);
  assert.equal(fast(late),false);
  aji.reeling=late.reeling=true;
  duel.step(aji);duel.step(late);
  assert.ok(aji.retrievalDelta>late.retrievalDelta*1.5);
});

test('an exhausted weak-rod fish still obeys the tackle gate and can be released',()=>{
  const b=opening('bass'),d=b.rodDuel;
  d.weak=true;d.fatigue=1;b.reeling=true;
  for(let i=0;i<60;i++)duel.step(b);
  assert.equal(b.retrieval,.6);
  assert.ok(d.exhausted);
  assert.equal(duel.counter(b,'feed'),true);
  assert.equal(duel.counter(b,'feed'),'release');
});

test('Black Current slows before the last stand, keeps HP until the finish and still punishes constant pulling',()=>{
  for(const seed of [42,1500,2584,93,99999]){
    for(const hold of [false,true]){
      const b=cast('kurouzu',seed),d=b.rodDuel;
      let slow=0,guards=0,result;
      for(let t=0;t<1300;t++){
        if(d.phase!=='victory')assert.ok(duel.stamina(d)>0);
        if(d.exhausted){slow++;assert.equal(duel.pending(d),false);}
        if(d.finale){
          assert.ok(slow>=8);
          assert.ok(Math.abs((1-b.retrieval)*b.startMeters-5)<.0001);
          if(duel.just(d))guards++;
        }
        b.reeling=hold||d.phase==='open'||d.phase==='calm';
        if(hold){
          if(duel.pending(d)&&d.elapsed-d.leadTicks===3)duel.counter(b,d.dir);
        }else{
          respond(b);
          if(duel.canFlick(b)&&d.hits<(d.windowKind==='risk'?2:3))duel.flick(b,'up');
        }
        result=duel.step(b);
        if(result==='land'||result==='break')break;
      }
      assert.equal(result,hold?'break':'land');
      if(!hold)assert.equal(guards,5);
    }
  }
});

test('reaching the last five metres between attacks also gives a warning before the rush',()=>{
  const b=cast('kurouzu'),d=b.rodDuel;
  Object.assign(d,{phase:'calm',elapsed:7,duration:8,stage:3,fatigue:.81});
  b.retrieval=1-5/b.startMeters;
  for(let i=0;i<8;i++){
    duel.step(b);
    assert.ok(d.exhausted&&!d.finale);
  }
  duel.step(b);
  assert.equal(d.phase,'final');
});
