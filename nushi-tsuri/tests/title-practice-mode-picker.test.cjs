'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');
const Slots=require('../save-slots.js');

const click=(w,selector)=>{
  const node=w.document.querySelector(selector);
  assert.ok(node,selector);
  node.click();
};

test('title lesson replaces the redundant B quit with a working three-style selector and preserves both saves',()=>{
  const slotOne={...seed(),fightMode:'nushi',money:4321};
  const slotTwo={...seed(),fightMode:'rod',money:87654};
  const app=boot(slotOne,undefined,{start:false,storage:{[Slots.keys[2]]:slotTwo}}),w=app.window;
  try{
    const first=w.localStorage.getItem(saveKey),second=w.localStorage.getItem(Slots.keys[2]);
    click(w,'#titlePractice');
    assert.equal(read(w,'gameStarted'),false);
    assert.equal(w.document.querySelector('#game').classList.contains('title-practice'),true);
    assert.match(w.document.querySelector('#lessonExit').textContent,/タイトルへ/);
    assert.match(w.document.querySelector('#wait').textContent,/釣り方/);
    assert.doesNotMatch(w.document.querySelector('#wait').textContent,/やめる/);
    assert.equal(read(w,'s.fightMode'),'gauge','title training begins in the familiar style');
    click(w,'#wait');
    assert.ok(w.document.querySelector('#tackle.open'),'B opens fight options rather than exiting');
    assert.match(w.document.querySelector('#castTackleTitle').textContent,/練習する釣り方/);
    assert.equal(w.document.querySelector('#castTackle-fight').hidden,false);
    assert.equal(w.document.querySelector('#castTackle-bait').hidden,true);
    for(const [mode,label] of Object.entries({gauge:'テンション方式',nushi:'クラシック方式',rod:'竿さばき'}))
      assert.equal(w.document.querySelector('#castFightOptions [data-fight-mode="'+mode+'"]').textContent,label);
    click(w,'#castFightOptions [data-fight-mode="rod"]');
    assert.equal(read(w,'s.fightMode'),'rod');
    assert.match(w.document.querySelector('#phaseLabel').textContent,/竿さばき/);
    assert.equal(w.document.querySelector('#castFightOptions [data-fight-mode="rod"]').getAttribute('aria-pressed'),'true');
    assert.equal(w.localStorage.getItem(saveKey),first,'practice changes are not saved to slot one');
    assert.equal(w.localStorage.getItem(Slots.keys[2]),second,'slot two stays untouched');
    w.close();
    assert.equal(w.document.querySelector('#tackle').classList.contains('open'),false);
    assert.equal(read(w,'battle.phase'),'prep','closing the selector returns to the same cast preview');
    assert.equal(w.beginFishing(),undefined,'the game starts the selected mode');
    assert.equal(read(w,'battle.fightMode'),'rod');
    assert.match(w.document.querySelector('#wait').textContent,/構え直す/);
    click(w,'#wait');
    assert.equal(read(w,'battle.phase'),'prep','B recasts instead of quitting the lesson');
    assert.equal(read(w,'s.fightMode'),'rod','the preferred training style survives the recast');
    assert.match(w.document.querySelector('#wait').textContent,/釣り方/);
    click(w,'#wait');
    click(w,'#castFightOptions [data-fight-mode="nushi"]');
    assert.equal(read(w,'s.fightMode'),'nushi');
    w.close();
    w.beginFishing();
    assert.equal(read(w,'battle.fightMode'),'nushi','classic mode is also selectable');
    click(w,'#lessonExit');
    assert.equal(w.document.querySelector('#title').classList.contains('active'),true);
    assert.equal(w.document.querySelector('#game').classList.contains('title-practice'),false);
    assert.equal(read(w,'s.fightMode'),'nushi','original adventure preference is restored');
    assert.equal(w.localStorage.getItem(saveKey),first);
    assert.equal(w.localStorage.getItem(Slots.keys[2]),second);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('Sam shop practice keeps its existing B exit and normal game mode',()=>{
  const app=boot({...seed(),fightMode:'nushi'}),w=app.window;
  try{
    w.openPracticePond();
    assert.equal(w.document.querySelector('#game').classList.contains('title-practice'),false);
    assert.match(w.document.querySelector('#wait').textContent,/やめる/);
    click(w,'#wait');
    assert.equal(read(w,'battle'),null);
    assert.equal(read(w,'s.fightMode'),'nushi');
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
