'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species'),fish=scripts.load('fishing-duel');

function cast(seed=27,id='kurouzu'){
  const b={f:{id},equipment:{strength:4.8,power:38,control:1.95},mood:{},
    x:88,y:59,offshoreType:'east',startMeters:29,ten:18};
  duel.begin(b,{seed,species:species.get(id),strength:fish.fishStrength[id],
    minimum:fish.minStrength[id],legend:duel.rankOf(id)>=6});
  return b;
}
function until(b,ready){
  for(let i=0;i<100;i++){
    if(ready(b.rodDuel))return;
    assert.notEqual(duel.step(b),'break');
  }
  assert.fail('stalled in '+b.rodDuel.phase);
}
function opening(seed,triples){
  const b=cast(seed),d=b.rodDuel;
  // Pair two histories at precisely the same last guard. The strike count
  // is the only difference; no reroll should occur after the colour appears.
  Object.assign(d,{stage:2,cycle:3,phase:'tell',event:'maelstrom',
    dir:'left',part:2,total:3,duration:10,justStart:.5,justEnd:.7});
  d.memory.triples.push(...triples);
  assert.ok(duel.counter(b,'left'));
  return b;
}

test('all ranks are used and practice/normal fish never inherit another duel’s reads',()=>{
  assert.deepEqual(['funa','koi','bass','kihada','hoojirozame','streamNushi','kurouzu'].map(duel.rankOf),
    [1,2,3,4,5,6,7]);
  const learned=opening(73,[1,1,1,1]);
  const d=learned.rodDuel;
  assert.ok(d.memory.triples.length);
  for(const id of ['kurouzu','koi']){
    const clean=cast(73,id).rodDuel;
    assert.deepEqual(clean.memory,{early:[],triples:[]});
    assert.equal(clean.read,'');
  }
  const practice=cast();
  practice.practice=true;
  const mode=duel.begin(practice,{species:species.get('kurouzu'),strength:6.25,seed:3});
  assert.equal(mode.rank,1);
  assert.equal(mode.boss,false);
});

test('recent triples favour counters with clear advance notice; alternating styles removes the bias',()=>{
  const count=[0,0,0];
  for(let i=0;i<100;i++){
    for(const [index,history] of [[0,[0,0,1,0]],[1,[0,1,1,0]],[2,[0,0,0,0]]]){
      const b=opening(i*1973,history),d=b.rodDuel;
      if(d.windowKind!=='safe'){
        count[index]++;
        assert.equal(d.read,index===1?'連斬読み':'');
      }
      const old=[d.seed,d.windowKind];
      for(let j=0;j<5;j++){duel.canFlick(b,true);duel.course(b);}
      assert.deepEqual([d.seed,d.windowKind],old);
    }
  }
  assert.equal(count[0],count[2]);
  assert.ok(count[1]>count[0]+20 && count[1]<100);
});

test('yellow allows two hits; overextending forfeits line but a perfect return opens a safe attack',()=>{
  const b=opening(73,[1,1]),d=b.rodDuel;
  assert.equal(d.windowKind,'risk');
  b.retrieval=.5;
  for(const dir of ['right','left']){
    assert.ok(duel.flick(b,dir));duel.step(b);
  }
  const hp=duel.stamina(d),meters=b.retrieval,ten=b.ten;
  assert.equal(d.hits,2);
  assert.ok(duel.flick(b,'up'));
  assert.equal(duel.stamina(d),hp);
  assert.ok(b.ten>ten && b.retrieval<meters);
  assert.equal(d.notice.effect,'punish');
  assert.equal(d.phase,'brace');
  assert.equal(duel.canFlick(b),false);
  const miss=structuredClone(b);
  until(miss,x=>x.phase==='calm');
  assert.equal(miss.rodDuel.windowKind,'safe');
  until(b,duel.just);
  assert.equal(d.event,'counter');
  assert.ok(duel.counter(b,d.dir));
  assert.equal(d.windowKind,'safe');
  assert.ok(duel.flick(b,'left'));
  assert.ok(d.damage.amount>Math.round(22*d.armor));
});

test('a feint has one committed answer and mistiming it is recoverable',()=>{
  const b=cast(),d=b.rodDuel;
  Object.assign(d,{stage:3,phase:'shift',duration:1,cycle:4});
  for(let i=0;i<250&&d.phase!=='fake';i++){
    if(duel.pending(d)&&duel.just(d))duel.counter(b,d.dir);
    duel.step(b);
  }
  assert.equal(d.phase,'fake');
  const answer=d.realDir,wrong=d.dir,clean=structuredClone(b);
  assert.notEqual(answer,wrong);
  assert.equal(duel.pending(d),false);
  assert.ok(duel.counter(b,wrong));
  assert.ok(b.ten>clean.ten);
  until(b,duel.just);until(clean,duel.just);
  assert.equal(d.dir,answer);
  assert.equal(d.dir,clean.rodDuel.dir);
  assert.ok(duel.counter(b,answer));
  assert.equal(d.notice.effect,'guard');
  assert.equal(d.justChain,0);
});

test('early blocks prompt more windups and fall out of the four-guard history',()=>{
  let plain=0,trained=0;
  for(let i=0;i<100;i++){
    const b=cast(i*1973),d=b.rodDuel;
    Object.assign(d,{phase:'shift',duration:1,cycle:4,stage:2});
    const clean=structuredClone(b);
    d.memory.early.push(1,1,1,1);
    duel.step(clean);duel.step(b);
    if(clean.rodDuel.phase==='wind')plain++;
    if(d.phase==='wind'){trained++;assert.equal(d.read,'早押し読み');}
    for(let j=0;j<4;j++){
      until(b,duel.just);
      duel.counter(b,d.dir);
    }
    assert.deepEqual(d.memory.early,[0,0,0,0]);
  }
  assert.ok(trained>plain+20 && trained<100);
});

test('a third perfect stuns and a fifth deals an automatic riposte; a normal guard resets the streak',()=>{
  const b=cast(),d=b.rodDuel;
  for(let n=1;n<=5;n++){
    until(b,duel.just);
    const hp=duel.stamina(d);
    assert.ok(duel.counter(b,d.dir));
    assert.equal(d.justChain,n);
    if(n===3){assert.equal(d.notice.effect,'stun');assert.ok(d.stunned);}
    if(n===5){
      assert.equal(d.notice.effect,'ultimate');
      assert.ok(duel.stamina(d)<hp);
      assert.equal(d.damage.amount,hp-duel.stamina(d));
    }
  }
  until(b,duel.pending);duel.counter(b,d.dir);
  assert.equal(d.justChain,0);
});

test('a missed finisher allows another attempt and cannot be bypassed by holding A',()=>{
  const b=cast(),d=b.rodDuel;
  Object.assign(d,{stage:3,phase:'open',fatigue:.99,duration:1});
  b.retrieval=1-5/b.startMeters;b.reeling=true;
  duel.step(b);
  assert.equal(d.phase,'final');
  for(let turn=0;turn<2;turn++){
    for(let i=0;i<5;i++){
      b.reeling=false;until(b,duel.just);duel.counter(b,d.dir);
    }
    until(b,v=>v.phase==='finish');
    b.reeling=true;
    assert.equal(duel.stamina(d),1);
    assert.equal(d.attempt,turn);
    if(turn===0){
      until(b,v=>v.phase==='final');
      assert.equal(d.finalHits,0);
      assert.ok(b.retrieval<1);
    }
  }
  b.pausedAt=1;
  assert.equal(duel.flick(b,'left'),false);
  b.pausedAt=0;
  assert.ok(duel.flick(b,'left'));
  assert.equal(d.damage.amount,1);
  assert.equal(duel.stamina(d),0);
  assert.equal(duel.flick(b,'left'),false);
  assert.equal(d.phase,'victory');
  until(b,x=>x.phase==='land');
  assert.equal(b.retrieval,1);
});
