'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species');

function fight(t,id='funa'){
  const {window:w}=new JSDOM(`<main id="fishScene"><canvas id="rodWater"></canvas>
    <div id="battleFish"></div><button id="pull"></button><button id="wait"></button></main>`,
    {runScripts:'outside-only'});
  t.after(()=>w.close());
  w.ShuRodDuel=duel;
  w.eval(fs.readFileSync(path.join(__dirname,'..',scripts.file('rod-panel')),'utf8'));
  const panel=w.ShuRodPanel,q=s=>w.document.querySelector(s),inputs=[];
  const b={f:{id},x:42,y:50,startMeters:20,equipment:{strength:5,control:1,power:20}};
  const d=duel.begin(b,{species:species.get(id),strength:2,seed:1500});
  const paint=()=>panel.paint(b,id,0);
  panel.mount(q('#fishScene'),(key,dir)=>{
    inputs.push(key);
    if(key==='flick')duel.flick(b,dir);else duel.counter(b,key);
    paint();
  });
  const pad=q('#rodPad'),arrow=dir=>q('[data-rod="'+dir+'"]');
  Object.defineProperty(pad,'clientWidth',{value:144});
  // Put a fish directly beyond the right edge to catch leaked attack gestures.
  q('#battleFish').getBoundingClientRect=()=>({width:60,height:40,left:150,top:52});
  function send(type,x=72,y=72,ms=0,pointerId=1,target=pad){
    const e=new w.MouseEvent(type==='lost'?'lostpointercapture':'pointer'+type,{bubbles:true,cancelable:true,clientX:x,clientY:y});
    Object.defineProperties(e,{pointerId:{value:pointerId},pointerType:{value:'touch'},timeStamp:{value:ms}});
    target.dispatchEvent(e);
  }
  function until(condition){
    for(let i=0;i<60&&!condition(d);i++){duel.step(b);paint();}
    assert.ok(condition(d));
  }
  paint();
  return {panel,d,arrow,inputs,paint,send,until};
}

for(const [dir,x,y] of [['up',75,37],['down',68,106],['left',36,70],['right',105,77]]){
  test('compass guards '+dir+' once on '+(dir==='down'?'quick release':'threshold crossing'),t=>{
    const {d,inputs,paint,send,until}=fight(t);
    until(duel.pending);d.dir=dir;paint();
    send('down');send('move',74,73,10);paint();
    assert.deepEqual(inputs,[]);
    send(dir==='down'?'up':'move',x,y,80);
    assert.equal(d.answer,'turn');
    assert.equal(d.notice.effect,'guard');
    send('move',172,72,95);send('up',180,72,120);
    // Even a new sweep over the fish cannot attack if it began on the compass.
    send('down',72,72,130);send('up',180,72,200);
    assert.deepEqual(inputs,[dir]);
    assert.equal(d.damage,null);
  });
}

test('each arrow in a bass combo can be parried at the moment of the flick',t=>{
  const {d,inputs,send,until}=fight(t,'bass');
  const points={up:[73,38],down:[73,106],left:[38,72],right:[106,72]};
  until(duel.pending);
  const count=d.total;
  assert.ok(count>=2&&count<=3);
  for(let part=0;part<count;part++){
    until(duel.pending);
    assert.equal(d.part,part);
    assert.equal(duel.just(d),false);
    send('down');
    until(duel.just);
    const [x,y]=points[d.dir];
    send('move',x,y,150);send('up',x,y,170);
    assert.equal(d.notice.effect,part===2?'stun':'parry');
  }
  assert.deepEqual(inputs.slice(0,2),['up','up']);
  assert.equal(inputs.length,count);
  assert.equal(d.chain,count);
});

test('starting on an unlit key allows a flick, while a lit tap guards immediately',t=>{
  const {d,arrow,inputs,paint,send,until}=fight(t,'bass');
  until(duel.pending);d.dir='right';paint();
  send('down',24,72,0,1,arrow('left'));
  assert.deepEqual(inputs,[]);
  send('move',69,72,50);send('up',130,72,80);
  assert.equal(d.notice.effect,'guard');
  until(duel.just);
  assert.equal(d.part,1);
  const next=d.dir;
  send('down',24,72,100,2,arrow(next));
  assert.equal(d.notice.effect,'parry');
  send('up',180,72,130,2);
  assert.deepEqual(inputs,['right',next]);
  assert.equal(d.chain,2);
});

test('a thumb resting on the shield can wait for the cue before flicking',t=>{
  const {d,inputs,send,until}=fight(t);
  send('down');until(duel.pending);
  send('move',83,74,1850);send('up',111,74,1920);
  assert.deepEqual(inputs,['right']);
  assert.equal(d.notice.effect,'guard');
});

test('an ambiguous diagonal is ignored, while a tap on an unlit arrow misses',t=>{
  const {arrow,d,inputs,send,until}=fight(t);
  until(duel.pending);
  send('down');send('move',99,99,40);send('up',110,110,80);
  assert.deepEqual(inputs,[]);
  send('down',24,72,110,1,arrow('left'));send('up',25,70,160);
  assert.deepEqual(inputs,['left']);
  assert.equal(d.notice.kind,'miss');
  assert.equal(d.answer,null);
});

test('cancelled, stale, slow, short and second-finger movements do not submit a guard',t=>{
  const {panel,d,inputs,paint,send,until}=fight(t);
  until(d=>d.phase==='calm'&&d.elapsed===d.duration-1);
  send('down');send('move',89,72,40);
  until(duel.pending);send('up',115,72,150);
  d.dir='right';paint();
  for(const action of ['cancel','lost','pause','short','slow']){
    send('down');
    if(action==='pause')panel.cancelFlick(); // releaseHeldInputs on pause
    if(action==='cancel')send('cancel');
    if(action==='lost')send('lost');
    send('up',action==='short'?74:112,72,action==='slow'?600:90);
  }
  send('down');send('down',72,72,0,2);send('up',115,72,60,2);
  assert.deepEqual(inputs,[]);
  send('up',34,72,110);
  assert.deepEqual(inputs,['left']);
  assert.equal(d.notice.kind,'miss');
  assert.equal(d.answer,null);
});
