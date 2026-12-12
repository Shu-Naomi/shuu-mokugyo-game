'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed} = require('./game-harness.cjs');
const scripts = require('./fixtures/current-game-scripts.cjs');
const cues = scripts.load('fish-tells');

test('only real, non-practice catches produce signs and they never consume fishing RNG', () => {
  const b = {f:{id:'funa'},specimen:{tierId:'small'}};
  assert.equal(cues.classify(b), '');
  b.specimen.tierId='large';
  assert.equal(cues.classify(b),'ears');
  assert.equal(cues.classify(b,null,4),'watch');
  assert.equal(cues.classify(b,null,1,true),'watch');
  b.f.id='oomejirozame';
  assert.equal(cues.classify(b,null,4,false,true),'back');
  assert.equal(cues.classify(b,{kind:'orange'},4,false,true),'wag');
  b.f.id='hoojirozame';
  assert.equal(cues.classify(b,{kind:'obsidian'},5,false,true),'hide');
  assert.equal(cues.classify({...b,practice:true},null,5,true,true),'');
  assert.equal(cues.classify({...b,tutorial:true},null,5,true,true),'');
});

test('bait signs follow registered feet and the selected companion; resetting removes the layer and the audio dip', () => {
  const app=boot({...seed(),soundEnabled:false});
  const w=app.window;
  try {
    w.eval(`
      lakeEffects.reward=2;
      cast(fishingSpots[0]); beginFishing();
      pick=()=>fish.find(row=>row.id==='hoojirozame');
      battle.cast=72; launchSurfaceCast(); settleSurfaceCast(); clearInterval(timer);
    `);
    const el=w.document.querySelector('#castFishSigns');
    const before=w.eval('JSON.stringify([battle.f,battle.specimen,battle.biteAt,battle.nibbleAt,s.money,s.baits])');
    w.eval(`Math.random=()=>{throw Error('extra roll')}; syncSurfaceCastRig(Date.now()+560)`);
    assert.equal(el.dataset.cue,'hide');
    assert.equal(el.dataset.dog,'shuu');
    assert.equal(w.ShuFishTells.ambience('harborBirds'),0);
    w.eval('s.dogFollowing=false; syncSurfaceCastRig(Date.now()+850)');
    assert.equal(el.dataset.dog,undefined);
    assert.equal(el.dataset.cue,'hide');
    assert.equal(w.eval('JSON.stringify([battle.f,battle.specimen,battle.biteAt,battle.nibbleAt,s.money,s.baits])'),before);
    w.eval('lakeEffects.reward=0; syncSurfaceCastRig(Date.now()+980)');
    assert.ok(el.hidden);
    assert.equal(w.ShuFishTells.ambience('harborBirds'),1);
    w.resetBattleFeedback();
    assert.equal(w.ShuFishTells.music(),1);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('colour emerges once on a pause-aware clock, without replacing the hooked specimen or delaying game inputs', () => {
  const form=scripts.load('aquarium-mutations').form('oomejirozame','orange');
  const b=Object.freeze({phase:'fight',f:{id:'oomejirozame',name:form.title}});
  const label={}, style={}, tones=[];
  const el={style:{setProperty:(key,val)=>style[key]=+val},ownerDocument:{getElementById:()=>label}};
  const paint=ms=>cues.frame(b,el,ms,2,false,1,1,t=>tones.push(t));
  cues.resolve(b,form,4,false,true);
  assert.equal(cues.name(b,0),form.title);
  assert.equal(cues.name(b,2),form.name);
  cues.hook(b,100,2);
  paint(160);
  assert.ok(style['--fish-color']<.2);
  cues.resume(b,3000);
  paint(3700);
  assert.ok(style['--fish-color']>.3);
  assert.equal(cues.name(b,2),form.name);
  paint(4500);
  assert.equal(label.textContent,form.title);
  assert.equal(cues.name(b,2),form.title);
  paint(4600);
  assert.equal(tones.length,2);
  cues.end();
});

test('the shark approach does not queue missed beats, and an early exit restores the music', () => {
  const b=Object.freeze({phase:'fight',f:{id:'hoojirozame'},sharkShot:{}});
  const tones=[];
  cues.hook(b,100,2);
  assert.equal(cues.music(),0);
  cues.frame(b,null,600,2,false,1,1,t=>tones.push(t));
  cues.frame(b,null,1500,2,false,1,1,t=>tones.push(t));
  assert.equal(tones.length,1);
  cues.end();
  assert.equal(cues.music(),1);
  cues.hook(b,100,1);
  assert.equal(cues.music(),1);
  cues.end();
});
