'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species');
const points={up:[72,28],down:[72,116],left:[28,72],right:[116,72]};
const names={up:'上',down:'下',left:'左',right:'右'};

function scene(t,fx=0,stop=duel.pending){
  const {window:w}=new JSDOM('<main id="fishScene"><canvas id="rodWater"></canvas>'+
    '<div id="battleFish"></div><button id="pull"></button><button id="wait"></button></main>',
    {runScripts:'outside-only'});
  t.after(()=>w.close());
  const q=s=>w.document.querySelector(s),main=q('#fishScene'),inputs=[];
  q('#rodWater').getContext=()=>null;
  w.ShuRodDuel=duel;
  w.eval(fs.readFileSync(path.join(__dirname,'..',scripts.file('rod-panel')),'utf8'));
  const ui=w.ShuRodPanel;
  const b={x:42,y:50,startMeters:29,equipment:{strength:4.8,control:1.95,power:38}};
  const paint=()=>ui.paint(b,b.f.id,fx);
  function start(id){
    if(b.f)ui.close(main);
    b.f={id};
    const d=duel.begin(b,{species:species.get(id),strength:id==='kurouzu'?6.25:1,seed:27});
    ui.mount(main,key=>{inputs.push(key);duel.counter(b,key);paint();});
    paint();
    for(let i=0;i<60&&!stop(d);i++){duel.step(b);paint();}
    assert.ok(stop(d));
    return d;
  }
  const d=start('kurouzu'),panel=q('#rodPanel'),pad=q('#rodPad');
  Object.defineProperty(pad,'clientWidth',{value:144});
  function send(type,x=72,y=72,target=pad){
    const e=new w.MouseEvent('pointer'+type,{bubbles:true,cancelable:true,clientX:x,clientY:y});
    Object.defineProperties(e,{pointerId:{value:1},pointerType:{value:'touch'},timeStamp:{value:type==='down'?0:80}});
    target.dispatchEvent(e);
  }
  return {w,q,pad,panel,d,b,paint,send,start,inputs};
}

test('only a neutral timing pulse is visible while the boss guard direction is spoken',t=>{
  const {w,q,pad,panel,d,b,paint,send,inputs}=scene(t);
  assert.ok(panel.classList.contains('rod-reading'));
  assert.equal(q('#rodCall').getAttribute('aria-live'),'assertive');
  assert.equal(w.getComputedStyle(q('#rodCall')).clipPath,'inset(50%)');
  for(const arrow of pad.querySelectorAll('.rod-key'))assert.equal(w.getComputedStyle(arrow).display,'none');
  assert.ok(!pad.classList.contains('guard-gold'));
  send('down');send('up');
  assert.deepEqual(inputs,[]);
  const visible=new Set();
  for(const dir of Object.keys(points)){
    d.dir=dir;
    const help=paint();
    assert.ok(q('#rodCue').hidden);
    assert.doesNotMatch(q('#rodCue').textContent+help,/矢印|[↑↓←→]/);
    assert.ok(q('#rodCall').textContent.includes(names[dir]));
    assert.equal(pad.querySelector('.lit,.rod-ready,.rod-hit'),null);
    assert.ok(!pad.style.getPropertyValue('--aim'));
    visible.add([pad.className,help,...[...pad.querySelectorAll('button')].map(n=>n.className)].join('|'));
  }
  assert.equal(visible.size,1);
  while(!duel.just(d)&&d.phase==='tell'){duel.step(b);paint();}
  assert.ok(duel.just(d));
  assert.ok(pad.classList.contains('guard-gold'));
  assert.equal(d.answer,null);
  assert.equal(pad.querySelector('.lit,.rod-ready'),null);
});

test('a fake or delayed windup cannot leak the real guard through a stale prompt',t=>{
  const {q,pad,panel,d,paint}=scene(t);
  for(const phase of ['fake','wind']){
    Object.assign(d,{phase,dir:'right',realDir:'left',read:'早押し読み',feint:phase==='fake'});
    const help=paint();
    assert.equal(q('#rodCall').textContent,'');
    assert.equal(q('#rodRead').textContent,'');
    assert.ok(q('#rodCue').hidden);
    assert.doesNotMatch(help,/フェイント|矢印|[↑↓←→]/);
    assert.ok(!pad.classList.contains('guard-gold'));
    assert.ok(!panel.dataset.signal);
  }
});

test('the first portrait gives no free guard and the gold window leaves time to read the fish',t=>{
  const {d,b,q,pad,paint,send}=scene(t,0,d=>d.phase==='tell'&&d.elapsed===d.leadTicks-1);
  assert.ok(d.leadTicks>0);
  assert.equal(duel.pending(d),false);
  assert.equal(q('#rodCall').textContent,'');
  send('down');send('up',...points[d.dir]);
  assert.equal(d.answer,null);
  duel.step(b);paint();
  assert.ok(duel.pending(d));
  assert.ok(!pad.classList.contains('guard-gold'));
  assert.ok(Math.round(d.justStart*d.duration)-d.elapsed>=5);
  assert.ok(Math.round((d.justEnd-d.justStart)*d.duration)>=3);
});

for(const dir of Object.keys(points)){
  test('a boss compass swipe can start on the opposite rim and parry '+dir,t=>{
    const {q,d,b,paint,send,inputs}=scene(t,2);
    d.dir=dir;
    while(!duel.just(d)&&d.phase==='tell'){duel.step(b);paint();}
    assert.ok(duel.just(d));
    const opposite={up:'down',down:'up',left:'right',right:'left'}[dir];
    send('down',...points[opposite],q('[data-rod="'+opposite+'"]'));
    assert.deepEqual(inputs,[]);
    send('up',...points[dir]);
    assert.deepEqual(inputs,[dir]);
    assert.equal(d.answer,'turn');
    assert.equal(d.notice.effect,'parry');
    assert.ok(!q('#rodCall').textContent.includes(names[dir]+'へガード'));
  });
}

test('a wrong swipe misses, a deliberate tap recovers and the next ordinary fish still has arrows',t=>{
  const {q,d,b,paint,send,inputs,start,pad,panel}=scene(t);
  assert.equal(d.dir,'down');
  send('down');send('up',...points.up);
  assert.equal(d.answer,null);
  assert.equal(d.notice.kind,'miss');
  assert.doesNotMatch(q('#rodHelp').textContent+d.notice.text,/矢印|[↑↓←→]/);
  while(d.tick<d.lock){duel.step(b);paint();}
  const target=q('[data-rod=down]');
  send('down',...points.down,target);
  assert.equal(d.answer,null);
  send('up',...points.down,target);
  assert.deepEqual(inputs,['up','down']);
  assert.equal(d.answer,'turn');
  assert.equal(d.notice.effect,'guard');
  const next=start('funa');
  assert.ok(!panel.classList.contains('rod-reading'));
  assert.ok(!q('#rodCue').hidden);
  assert.equal(pad.querySelector('.lit').dataset.rod,next.dir);
  assert.match(q('#rodHelp').textContent,/→/);
  assert.equal(q('#rodCall').textContent,'');
});

test('an exhausted fish calls for winding, then a visible final warning replaces that prompt',t=>{
  const {q,d,b,paint,start}=scene(t);
  Object.assign(d,{phase:'open',answer:'turn',stage:3,fatigue:.99,elapsed:0,duration:10,boost:1});
  b.retrieval=.50;
  duel.step(b);
  assert.match(paint(),/長押し.*５m/);
  assert.equal(q('#rodChain').textContent,'失速');
  assert.equal(q('#rodStamina').style.width,'1%');
  assert.equal(q('#rodStamina').style.minWidth,'3px');
  assert.equal(q('#rodStamina').getAttribute('aria-valuenow'),'1');
  assert.equal(q('#rodLimit').textContent,'');
  assert.equal(q('#rodCue').hidden,true);
  b.retrieval=1-5/b.startMeters;
  assert.match(paint(),/最後の抵抗.*離そう/);
  assert.ok(!q('#pull').classList.contains('rod-on'));
  for(let i=0;i<10&&!d.finale;i++)duel.step(b);
  assert.equal(d.phase,'final');
  assert.match(paint(),/頭の向き/);
  const other=start('koi');
  other.fatigue=1;
  duel.step(b);
  assert.match(paint(),/一気に巻こう/);
  assert.equal(q('#rodStamina').style.width,'0%');
  assert.equal(q('#rodStamina').style.minWidth,'');
  assert.equal(q('#rodStamina').getAttribute('aria-valuenow'),'0');
  assert.ok(q('#rodCue').hidden);
});
