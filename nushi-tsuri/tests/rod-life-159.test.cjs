// node --test tests/rod-life-159.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fishing=require('../fishing-duel-252-148.js');
const moves=require('../rod-species-252-153.js');
const duel=require('../rod-duel-252-159.js');
const rods={bamboo:{power:16,control:1},clearStream:{power:22,control:1.2},tideMaster:{power:38,control:1.95}};

function encounter(id,rod,{seed=1,level=0,pull=1,startMeters=18,practice=false}={}){
  const equipment=fishing.rod({rodLevels:{[rod]:level}},rod,rods);
  const b={f:{id},equipment,x:52,y:37,facing:1,mood:{},waterZone:'lake',startMeters,practice,
    whiteShark:id==='kurouzu'};
  duel.begin(b,{species:moves.get(id),strength:fishing.fishStrength[id],minimum:fishing.minStrength[id],
    pull,legend:id==='kurouzu'||id==='starNushi',hookMs:250,seed});
  return b;
}

// Exercise the normal input paths, including missed finisher and guard retries.
function fight(b,{attack=false,retry=false}={}){
  const d=b.rodDuel,events=[];
  let spent=false,heals=0,refilledAt=0,finalAt=0;
  for(let i=0;i<2500;i++){
    b.reeling=d.phase==='open'||d.phase==='calm';
    if(retry&&d.finale&&!d.attempt&&d.part<2&&duel.pending(d)&&!duel.just(d)){
      duel.counter(b,'feed');
    }else if(duel.just(d))duel.counter(b,d.dir);
    const finish=d.phase==='finish'&&(!retry||d.attempt>1);
    if((finish||attack&&d.phase!=='finish'&&(d.windowKind!=='risk'||d.hits<2))&&duel.canFlick(b)){
      assert.equal(duel.flick(b,'left'),true);
    }
    const before=d.event;
    const status=duel.step(b);
    assert.notEqual(status,'break');
    if(d.event!==before)events.push(d.event);
    if(d.exhausted)spent=true;
    if(d.event==='revive'){
      if(before!=='revive'){heals++;refilledAt=d.tick;}
      assert.equal(duel.stamina(d),100);
      assert.equal(d.stage,3);
      assert.equal(d.exhausted,false);
      assert.ok(Math.abs((1-b.retrieval)*b.startMeters-5)<1e-6);
    }
    if(d.finale){
      if(!finalAt)finalAt=d.tick;
      assert.equal(duel.stamina(d),1);
    }
    if(d.resistance&&!d.exhausted)assert.ok(b.retrieval<=d.resistAt);
    if(status==='land')return {ticks:d.tick,spent,heals,refilledAt,finalAt,events};
    if(status!=='stop')duel.course(b);
  }
  assert.fail('Fight did not finish for '+b.f.id);
}

test('a bamboo rod must wear out brown trout; suitable tackle keeps its advantage',()=>{
  for(const seed of [1,5,21,34]){
    const starter=encounter('browntrout','bamboo',{seed});
    const suitable=encounter('browntrout','clearStream',{seed});
    const upgraded=encounter('browntrout','bamboo',{seed,level:4});
    const plain=fight(starter);
    assert.ok(plain.spent&&duel.stamina(starter.rodDuel)===0);
    assert.ok(plain.ticks>fight(suitable).ticks);
    assert.ok(plain.ticks>fight(upgraded).ticks);
    for(const pull of [.68,1,1.75]){
      const fish=encounter('browntrout','bamboo',{seed,pull});
      assert.equal(fight(fish,{attack:true}).spent,true);
    }
  }
});

test('small fish, lessons and the legendary rod limit stay independent',()=>{
  for(const b of [encounter('funa','bamboo',{pull:1.75}),encounter('browntrout','bamboo',{practice:true})]){
    assert.equal(b.rodDuel.resistance,0);
    assert.equal(fight(b).heals,0);
  }
  const weak=encounter('kurouzu','bamboo');
  assert.ok(weak.rodDuel.weak);
  assert.equal(weak.rodDuel.resistance,0);
  assert.equal(duel.counter(weak,'feed'),true);
  assert.equal(duel.counter(weak,'feed'),'release');
});

test('Black Current refills once at five metres and requires a second fight before the final rush',()=>{
  for(const attack of [true,false])for(const startMeters of [5,18,55]){
    const boss=encounter('kurouzu','tideMaster',{startMeters});
    const match=fight(boss,{attack,retry:true});
    assert.equal(match.heals,1);
    assert.ok(match.finalAt>match.refilledAt+18);
    assert.ok(match.events.includes('rage',match.events.indexOf('revive')+1));
    assert.equal(boss.rodDuel.attempt,2);
    assert.equal(boss.rodDuel.vortexCleared,true);
    assert.equal(duel.stamina(boss.rodDuel),0);
  }
});

test('a prawn kicks backwards and slows down with no mid-turn tail flip',()=>{
  for(const facing of [1,-1]){
    const b=encounter('tenagaebi','bamboo');
    b.facing=facing;
    while(b.rodDuel.phase!=='run'&&b.rodDuel.tick<100)duel.step(b);
    duel.course(b);
    assert.equal(b.mood.motion,'tailflip');
    assert.equal(b.moodTick,0);
    assert.ok(b.targetVx*facing<0);
    const speed=Math.abs(b.targetVx);
    duel.step(b);duel.course(b);
    assert.ok(Math.abs(b.targetVx)<speed);
    b.turning={frame:1};duel.course(b);
    assert.equal(b.mood.motion,'rod');
    assert.ok(b.targetVx===0);
  }
});
