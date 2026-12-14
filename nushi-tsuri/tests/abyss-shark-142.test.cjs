const test=require('node:test'),assert=require('node:assert/strict');
const {boot,seed}=require('./game-harness.cjs');
const {load}=require('./fixtures/current-game-scripts.cjs');

test('night challenge is opt-in, spends only on deep casts, and returns to the same shore once',()=>{
  const app=boot({...seed(),dogFollowing:true,dog:'shuu',soundEnabled:false});
  const run=s=>app.window.eval(s);
  try{
    run(`lakeEffects.reward=2;s.ownedRods.push("tideMaster");s.ownedHooks.push("large");s.baits.liveMinnow=9;
      Object.assign(s,{gameMinutes:720,mapRegion:'offshore',x:218,y:55});cast({zone:"sea",offshoreType:"east"})`);
    assert.ok(run('$("#abyssCast").hidden'));
    run('s.gameMinutes=1290;renderFishingPreparation();challengeBlackCurrent()');
    assert.ok(run('!$("#abyssCast").hidden && battle.phase==="prep"'));
    run('Object.assign(s,{selectedRod:"tideMaster",selectedBait:"liveMinnow",selectedHook:"large"});challengeBlackCurrent();clearInterval(timer)');
    assert.ok(run('battle.phase==="cast" && battle.blackCurrent'));
    run('battle.cast=10;launchSurfaceCast()');
    assert.ok(run('battle.phase==="cast" && s.baits.liveMinnow===9'));
    run('battle.cast=85;launchSurfaceCast();settleSurfaceCast();clearInterval(timer)');
    assert.ok(run('battle.f.id==="kurouzu" && s.baits.liveMinnow===8 && ShuRegional.legendary(battle.f.id)'));
    run('startFight();clearInterval(timer)');
    assert.ok(run('battle.whiteShark.boss && $("#fishScene").classList.contains("abyss-fight")'));
    run('caught()');
    assert.ok(run('!$("#fishScene").classList.contains("abyss-fight") && s.caught.kurouzu===1 && shoreTicket.reaction.id==="kurouzu"'));
    run('$("#catchClose").click();hideCatchCard()');
    assert.ok(run('battle.phase==="prep" && !battle.blackCurrent && !shoreTicket && s.caught.kurouzu===1'));
    assert.deepEqual(load('regional-nushi').candidates({},'offshore-east-deep','night'),{});
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose()}
});

test('surface alarm retains the size signal independently of the shark species',()=>{
  const a=boot();
  try{
    const pose=(id,tierId)=>a.window.ShuCompanion.sensor('hide',{fish:{id},battle:{specimen:{tierId}},shark:true},1550);
    const lord=pose('kurouzu','medium'),white=pose('hoojirozame','giant');
    assert.ok(lord.sea && white.sea && lord.peek<white.peek && !lord.mark && white.mark);
    assert.ok(pose('kurouzu','giant').mark);
  }finally{a.dispose()}
});

test('pressure, echo and suppression respect the presentation clock and clean up',()=>{
  const shark=load('white-shark');
  function play(boss,reduced){
    const cls=new Set(),scene={classList:{add:k=>cls.add(k),remove:k=>cls.delete(k)},style:{setProperty(){},removeProperty(){}}};
    const canvas={},state=shark.begin(scene,canvas,0,false,boss),notes=[];
    for(let i=0;i<=4260;i+=40){
      const frame=()=>shark.pressure(state,scene,i,reduced,n=>notes.push(n));
      frame();const count=notes.length;frame();assert.equal(notes.length,count);
    }
    shark.end(scene,state);
    assert.ok(canvas.hidden && !cls.size);
    return notes.length;
  }
  assert.ok(play(true,false)>play(false,false)&&play(false,false)>0);
  assert.equal(play(true,true),0);
});

test('field detail increases edge contrast without modifying transparency or flat fills',()=>{
  const data=new Uint8ClampedArray(15*7*4);
  for(let i=0;i<data.length;i+=4){
    const v=[30,30,30,30,30,30,50,68,87,110,110,110,110,110,110][i/4%15];
    data.set([v,v,v,i%251],i);
  }
  const before=data.slice();
  load('layered-scenery').fieldPixels({data,width:15,height:7});
  for(let i=3;i<data.length;i+=4)assert.equal(data[i],before[i]);
  const pixel=x=>data[4*(45+x)];
  assert.equal(pixel(3),30);assert.equal(pixel(11),110);
  assert.ok(pixel(9)-pixel(5)>80);
});

test('the tide lord uses a heavy shark stroke in combat and after landing',()=>{
  const motion=load('fish-motion');
  assert.equal(motion.profile('kurouzu').family,'thunniform');
  assert.ok(motion.fightProfile('kurouzu').cycle>motion.fightProfile('hoojirozame').cycle);
  assert.ok(motion.pelagicStrokes.kurouzu.sweep>motion.pelagicStrokes.hoojirozame.sweep);
  assert.ok(motion.landing('kurouzu',500,false).swimFrame<motion.landing('hoojirozame',500,false).swimFrame);
  assert.equal(motion.landing('kurouzu',500,true).landingLoad,0);
});
