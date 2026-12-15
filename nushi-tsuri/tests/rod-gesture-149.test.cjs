'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./game-harness.cjs');

function setup(t,fishId='funa') {
  const app=boot(),w=app.window,q=id=>w.document.getElementById(id);
  t.after(()=>app.dispose());
  w.eval(`cast();s.fightMode='rod';beginFishing();battle.cast=65;launchSurfaceCast();
    settleSurfaceCast();battle.f=fish.find(f=>f.id===${JSON.stringify(fishId)});
    battle.biteShownAt=Date.now();startFight();releaseBattleAction();
    clearInterval(timer);stopBattleFishArt();
    for(let n=0;n<8;n++)rodFightStep();`);
  const events=[];
  for(const id of ['battleFish','rodStroke']){
    q(id).animate=(frames,params)=>{
      const animation={id,frames,params,cancel(){this.cancelled=true;}};
      events.push(animation);return animation;
    };
  }
  function send(type,x,ms,pointerId=1,target='battleFish'){
    const e=new w.MouseEvent(type,{clientX:x,clientY:125,button:0,bubbles:true,cancelable:true});
    Object.defineProperties(e,{pointerId:{value:pointerId},timeStamp:{value:ms}});
    q(target).dispatchEvent(e);
  }
  return {w,q,send,events,errors:app.errors};
}

test('a fast swipe owns one pointer, never fires from a control or cancelled input, and clears at fight end',t=>{
  const {w,q,send,events,errors}=setup(t);
  const hp=()=>w.eval('ShuRodDuel.stamina(battle.rodDuel)');
  const before=hp();
  for(const id of ['rodPad','rodCard']){
    send('pointerdown',300,0,1,id);send('pointerup',380,105);
  }
  for(const end of ['pointercancel','lostpointercapture']){
    send('pointerdown',300,0);send(end,340,50);send('pointerup',400,130);
  }
  send('pointerdown',300,0);send('pointerup',310,150);
  send('pointerdown',300,0);send('pointerup',390,550);
  send('pointerdown',300,0);w.pauseBattle();w.resumeBattle();send('pointerup',360,210);
  send('pointerdown',300,0);send('pointerup',380,100,2);
  assert.equal(before,hp());assert.equal(events.length,0);
  send('pointerup',395,200);
  assert.equal(before-hp(),8);
  assert.equal(q('rodDamage').textContent,'−8');
  assert.equal(q('rodDamage').hidden,false);
  assert.equal(w.eval('battle.rodDuel.damage.dir'),'right');
  assert.deepEqual(events.map(e=>e.id),['battleFish','rodStroke']);
  assert.match(events[0].frames[0].filter,/invert\(1\)/);
  send('pointerdown',300,0);send('pointerup',120,170);w.drawBattle();
  assert.equal(before-hp(),8);assert.equal(events.length,2);
  w.endBattle();
  assert.ok(events.every(e=>e.cancelled));assert.ok(q('rodDamage').hidden);
  assert.deepEqual(errors,[]);
});

for(const [fishId,guards] of [['funa',1],['bass',2]]) {
test(fishId+': guard prompts suppress swipes, Space counters once, and disabling effects retains the actual number',t=>{
  const {w,q,send,events,errors}=setup(t,fishId);
  w.eval('lakeEffects.reward=0');
  const hp=()=>w.eval('ShuRodDuel.stamina(battle.rodDuel)');
  for(let part=0;part<guards;part++){
    w.eval('for(let i=0;i<50&&!ShuRodDuel.just(battle.rodDuel);i++)rodFightStep()');
    assert.equal(w.eval('battle.rodDuel.total'),guards);
    assert.equal(w.eval('battle.rodDuel.part'),part);
    const atCue=hp();
    assert.match(q('rodHelp').textContent,/ガード/);
    send('pointerdown',370,0);send('pointerup',210,130);
    assert.equal(w.eval('battle.rodDuel.answer'),null);
    w.document.querySelector('#rodPad .lit').click();
    assert.equal(hp(),atCue);
    if(part+1<guards){
      assert.match(q('rodHelp').textContent,/次の矢印もガード/);
      send('pointerdown',370,0);send('pointerup',210,130);
      assert.equal(hp(),atCue);
    }
  }
  const before=hp();
  assert.match(q('rodHelp').textContent,/フリックで反撃/);
  for(const repeat of [true,false,false]){
    w.dispatchEvent(new w.KeyboardEvent('keydown',{key:' ',repeat,bubbles:true}));
    if(repeat)assert.equal(hp(),before);
  }
  assert.equal(hp(),before-22);
  assert.equal(q('rodDamage').textContent,'−22');
  assert.ok(!q('rodDamage').hidden);assert.equal(events.length,0);
  w.eval('for(let i=0;i<8;i++)rodFightStep()');
  assert.ok(q('rodDamage').hidden);
  assert.deepEqual(errors,[]);
});
}
