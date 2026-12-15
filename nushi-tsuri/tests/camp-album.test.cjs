'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {album:A}=require('./fixtures/current-game-scripts.cjs').load('timed-rest');
const opts={kind:'camp',from:1200,to:1260,dogName:'シュウ',spot:'湖畔'};
test('night intervals are half open and include midnight',()=>{
  for(const [from,to,night] of [[360,1140,null],[1140,1200,0],[1440,1740,0],[1740,1800,null],[2580,2700,1],[1200,2640,0],[1500,2800,0]]){
    assert.equal(A.nightFor(from,to),night);
  }
  for(const [a,b] of [[-1,100],[NaN,10],[1200,1200],[1200,1100],[1200,3000],[1200.5,1300]])assert.equal(A.nightFor(a,b),null);
});
test('one page per night survives JSON and keeps original companion',()=>{
  const s={dog:'shuu',dogFollowing:true};
  const row=A.record(s,opts);
  const next=JSON.parse(JSON.stringify(s));
  next.dog='riku';
  assert.equal(A.record(next,{...opts,from:1500,to:1560}),null);
  assert.equal(A.record(next,{...opts,from:2640,to:2700,dogName:'リク'}).night,1);
  assert.deepEqual(next.campMemories[0],row);
  assert.equal(next.campMemories.length,2);
});
test('inn, daytime and no companion do not add a memory',()=>{
  const s={dog:'shuu',dogFollowing:true};
  assert.equal(A.record(s,{...opts,kind:'inn'}),null);
  assert.equal(A.record(s,{...opts,from:500,to:600}),null);
  s.dogFollowing=false;
  assert.equal(A.record(s,opts),null);
  assert.equal(s.campMemories,undefined);
});
test('old or malformed rows cannot shadow a valid page',()=>{
  const row=A.record({dog:'shuu',dogFollowing:true},opts);
  assert.deepEqual(A.normalize([null,{...row,dog:'unknown'},{...row,night:9},row,row]),[row]);
  assert.deepEqual(A.normalize(undefined),[]);
});
