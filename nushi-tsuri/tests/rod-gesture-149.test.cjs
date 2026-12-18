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
  q('battleFish').getBoundingClientRect=()=>({left:310,top:90,width:80,height:65});
  w.eval('window.sounds=[];rodSound.play=kind=>sounds.push(kind)');
  for(const id of ['battleFish','rodStroke','rodCross','rodGuard']){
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
  assert.deepEqual(events.map(e=>e.id).sort(),['battleFish','rodStroke']);
  assert.match(events.find(e=>e.id==='battleFish').frames[0].filter,/invert\(1\)/);
  send('pointerdown',300,0);send('pointerup',120,170);w.drawBattle();
  assert.equal(before-hp(),8);assert.equal(events.length,2);
  w.endBattle();
  assert.ok(events.every(e=>e.cancelled));assert.ok(q('rodDamage').hidden);
  assert.deepEqual(errors,[]);
});

test('a miss leaves the opening available for three strokes and one finishing cross',t=>{
  const {w,q,send,events}=setup(t);
  const before=w.eval('battle.rodDuel.fatigue');
  send('pointerdown',12,0);send('pointerup',170,100);
  assert.equal(w.eval('battle.rodDuel.fatigue'),before);
  assert.equal(events.length,0);assert.equal(w.sounds.length,0);
  send('pointerdown',230,150);send('pointerup',470,270);
  w.drawBattle();w.drawBattle();
  assert.equal(q('rodDamage').textContent,'−8');
  assert.deepEqual([...w.sounds],['slash']);
  assert.equal(events.filter(e=>e.id==='rodStroke').length,1);
  // The next stroke may start immediately, but each hit needs its own clock tick.
  send('pointerdown',470,280);w.rodFightStep();send('pointerup',230,390);
  assert.equal(q('rodDamage').textContent,'−5');
  assert.equal(events.filter(e=>e.id==='rodCross').length,0);
  send('pointerdown',230,410);w.rodFightStep();send('pointerup',470,520);
  assert.equal(q('rodDamage').textContent,'−8');
  assert.equal(q('rodChain').textContent,'3 HIT');
  w.rodFightStep();
  send('pointerdown',470,550);send('pointerup',230,660);
  assert.deepEqual([...w.sounds],['slash','slash2','slash3']);
  assert.equal(events.filter(e=>e.id==='rodStroke').length,3);
  assert.equal(events.filter(e=>e.id==='rodCross').length,1);
  assert.equal(events.filter(e=>e.id==='battleFish').length,3);
});

test('a wrong arrow does not ring or show the shield, an early guard rings once',t=>{
  const {w,q,events}=setup(t);
  w.eval('for(let i=0;i<40&&!ShuRodDuel.pending(battle.rodDuel);i++)rodFightStep()');
  w.document.querySelector('#rodPad button:not(.lit)').click();
  assert.ok(!w.sounds.includes('guard'));assert.equal(events.length,0);
  w.eval('for(let i=0;i<4;i++)rodFightStep()');
  w.document.querySelector('#rodPad .lit').click();
  w.drawBattle();w.drawBattle();
  assert.equal(w.sounds.filter(s=>s==='guard').length,1);
  assert.equal(events.filter(e=>e.id==='rodGuard').length,1);
  assert.match(q('rodHelp').textContent,/魚をフリック/);
  w.dispatchEvent(new w.KeyboardEvent('keydown',{key:' ',bubbles:true}));
  assert.equal(q('rodDamage').textContent,'−15');
  assert.ok(events[0].cancelled);
  assert.equal(w.sounds.at(-1),'slash');
});

for(const [fishId,minimum] of [['funa',1],['bass',2]]) {
test(fishId+': guard prompts suppress swipes, Space counters once, and disabling effects retains the actual number',t=>{
  const {w,q,send,events,errors}=setup(t,fishId);
  w.eval('lakeEffects.reward=0');
  const hp=()=>w.eval('ShuRodDuel.stamina(battle.rodDuel)');
  w.eval('for(let i=0;i<50&&!ShuRodDuel.pending(battle.rodDuel);i++)rodFightStep()');
  const guards=w.eval('battle.rodDuel.total');
  assert.ok(guards>=minimum&&guards<=3);
  for(let part=0;part<guards;part++){
    w.eval('for(let i=0;i<50&&!ShuRodDuel.just(battle.rodDuel);i++)rodFightStep()');
    assert.equal(w.eval('ShuRodDuel.just(battle.rodDuel)'),true);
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
  const amount=guards===3?28:22;
  assert.equal(hp(),before-amount);
  assert.equal(w.sounds.filter(k=>k==='parry').length,Math.min(2,guards));
  assert.equal(w.sounds.filter(k=>k==='stun').length,guards===3?1:0);
  assert.equal(w.sounds.filter(k=>k==='riposte').length,1);
  assert.equal(q('rodDamage').textContent,'−'+amount);
  assert.ok(!q('rodDamage').hidden);assert.equal(events.length,0);
  w.eval('for(let i=0;i<8;i++)rodFightStep()');
  assert.ok(q('rodDamage').hidden);
  assert.deepEqual(errors,[]);
});
}
