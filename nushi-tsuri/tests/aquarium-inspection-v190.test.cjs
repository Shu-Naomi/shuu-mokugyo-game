const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');

const click=(w,selector)=>{const el=w.document.querySelector(selector);assert.ok(el,selector);assert.equal(el.disabled,false,selector);el.click();return el;};
function frameClock(w){
  const callbacks=new Map();let now=0,nextId=1000;
  w.requestAnimationFrame=fn=>{const id=++nextId;callbacks.set(id,fn);return id;};
  w.cancelAnimationFrame=id=>callbacks.delete(id);
  return {step(ms=100){now+=ms;const frames=[...callbacks.values()];callbacks.clear();frames.forEach(fn=>fn(now));},pending(){return callbacks.size;}};
}

test('tap a tiny Moroko beside a koi to inspect it at a readable size, then return to the physical scale',()=>{
  const app=boot({...seed(),caught:{...seed().caught,moroko:1,koi:1},money:5000},{petTankStage:[360,205],petInspectStage:[360,205]}),w=app.window;
  const clock=frameClock(w);let saved;
  try{
    assert.equal(w.eval('petUi.open("shop")'),true);
    click(w,'[data-pet-buy="moroko"]');click(w,'[data-pet-buy="koi"]');click(w,'[data-pet-action="aquarium"]');
    clock.step();const uid=read(w,'s.petLife.fish.find(f=>f.species==="moroko").uid');
    const normal=w.document.querySelector(`[data-pet-fish="${uid}"]`),koi=w.document.querySelectorAll('[data-pet-fish]')[1];
    assert.ok(parseFloat(normal.style.width)<parseFloat(koi.style.width),'whole tank keeps real size contrast');
    assert.ok(parseFloat(normal.style.width)<=12,'Moroko is tiny beside the koi');
    const target=w.document.querySelector(`#petTankStage [data-pet-inspect="${uid}"]`);
    assert.ok(parseFloat(target.style.width)>=44,'tiny fish still has a finger-size touch target');
    assert.ok(parseFloat(target.style.getPropertyValue('--marker-width'))<=36,'visible marker remains smaller than the finger-size target');
    assert.match(target.getAttribute('aria-label'),/モロコ.*拡大/);
    assert.equal(w.document.querySelectorAll('.pet-fish-roster button').length,2);
    target.click();clock.step();
    assert.ok(w.document.querySelector('#petInspectStage'));
    const inspected=w.document.querySelector('#petInspectFish');
    assert.ok(parseFloat(inspected.style.width)>120,'individual view does not inherit the koi tank scale');
    assert.match(inspected.dataset.aquariumFrame,/^moroko:/);
    assert.match(w.document.querySelector('.pet-tank-info h3').textContent,/モロコ/);assert.match(w.document.querySelector('.pet-inspect-caption').textContent,/7\.50cm/);
    assert.equal(w.document.querySelector('#petTankStage'),null);
    assert.equal(read(w,'s.petLife.selected'),uid);
    const frames=new Set();for(let i=0;i<100;i++){clock.step();frames.add(inspected.dataset.aquariumFrame);}
    assert.ok([...frames].some(frame=>frame.includes(':turn:2')),'enlarged fish uses actual front-facing pixel art');
    click(w,'[data-pet-action="focus-close"]');clock.step();
    assert.ok(w.document.querySelector('#petTankStage'));
    assert.ok(parseFloat(w.document.querySelector(`[data-pet-fish="${uid}"]`).style.width)<=12);
    assert.equal(w.document.querySelector('#petInspectStage'),null);
    saved=JSON.parse(w.localStorage.getItem(saveKey));
    assert.equal(saved.petLife.fish.length,2);assert.equal(saved.petLife.selected,uid);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
  const reload=boot(saved,{petTankStage:[360,205],petInspectStage:[360,205]});
  try{reload.window.eval('petUi.open("aquarium")');assert.ok(reload.window.document.querySelector('#petTankStage'));
    assert.equal(read(reload.window,'s.petLife.selected'),saved.petLife.selected);assert.deepEqual(reload.errors,[]);}
  finally{reload.dispose();}
});

test('fish list and picker switch specimens inside the large view without changing care or payments',()=>{
  const app=boot({...seed(),caught:{...seed().caught,moroko:1,koi:1},money:5000},{petTankStage:[360,205],petInspectStage:[360,205]}),w=app.window;
  const clock=frameClock(w);
  try{
    w.eval('petUi.open("shop")');click(w,'[data-pet-buy="moroko"]');click(w,'[data-pet-buy="koi"]');click(w,'[data-pet-action="aquarium"]');
    const before=read(w,'({money:s.money,food:s.petLife.food,fish:s.petLife.fish})');
    const moroko=read(w,'s.petLife.fish.find(f=>f.species==="moroko").uid');
    click(w,`.pet-fish-roster [data-pet-inspect="${moroko}"]`);clock.step();
    assert.match(w.document.querySelector('#petInspectFish').dataset.aquariumFrame,/^moroko:/);
    const koi=read(w,'s.petLife.fish.find(f=>f.species==="koi").uid');click(w,`.pet-fish-roster [data-pet-inspect="${koi}"]`);clock.step();
    assert.match(w.document.querySelector('#petInspectFish').dataset.aquariumFrame,/^koi:/);
    assert.ok(parseFloat(w.document.querySelector('#petInspectFish').style.width)>120);
    assert.match(w.document.querySelector('#petInspectStage').getAttribute('aria-label'),/コイ/);
    click(w,'[data-pet-action="focus-close"]');click(w,'[data-pet-action="zoom"]');
    assert.equal(w.document.querySelector('#petLifeModal').classList.contains('pet-zoomed'),true);
    clock.step();click(w,`#petTankStage [data-pet-inspect="${moroko}"]`);clock.step();
    assert.equal(w.document.querySelector('#petLifeModal').classList.contains('pet-zoomed'),false);
    assert.ok(w.document.querySelector('#petInspectStage'));
    assert.deepEqual(read(w,'({money:s.money,food:s.petLife.food,fish:s.petLife.fish})'),before);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('reduced motion shows one stable large frame; switching tanks or rehoming exits the old focus',()=>{
  const app=boot({...seed(),caught:{...seed().caught,moroko:1},money:5000},{petTankStage:[360,205],petInspectStage:[360,205]}),w=app.window;
  const clock=frameClock(w);
  try{
    w.matchMedia=()=>({matches:true});w.eval('petUi.open("shop")');click(w,'[data-pet-buy="moroko"]');
    click(w,'[data-pet-action="aquarium"]');click(w,'[data-pet-action="zoom"]');click(w,'[data-pet-action="zoom"]');
    click(w,'.pet-fish-roster [data-pet-inspect]');clock.step();
    const inspected=w.document.querySelector('#petInspectFish');assert.match(inspected.dataset.aquariumFrame,/moroko:swim:0/);
    assert.equal(clock.pending(),0);
    click(w,'[data-pet-action="tanks"]');click(w,'[data-pet-tank="1"]');
    assert.equal(w.document.querySelector('#petInspectStage'),null);
    assert.ok(w.document.querySelector('.pet-empty'));
    click(w,'[data-pet-action="tanks"]');click(w,'[data-pet-tank="0"]');
    click(w,'.pet-fish-roster [data-pet-inspect]');clock.step();
    click(w,'[data-pet-action="records"]');click(w,'[data-pet-panel-tab="manage"]');click(w,'[data-pet-action="rehome"]');click(w,'[data-pet-action="rehome-confirm"]');
    assert.equal(w.document.querySelector('#petInspectStage'),null);
    assert.ok(w.document.querySelector('.pet-empty'));
    assert.equal(read(w,'s.petLife.fish.length'),0);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('a closer view, half speed, pause and a frame step affect only this inspection',()=>{
  const app=boot({...seed(),caught:{...seed().caught,moroko:1},money:5000},
    {petTankStage:[360,205],petInspectStage:[360,205]}),w=app.window;
  const clock=frameClock(w),swim=w.ShuAquariumLife,draws=[];
  w.ShuAquariumLife={...swim,inspection(id,time,reduced){
    draws.push(time);
    return swim.inspection(id,time,reduced);
  }};
  const button=key=>'[data-observe="'+key+'"]';
  const tick=()=>{clock.step(100);return draws.at(-1);};
  const change=key=>{click(w,button(key));return tick();};
  const snapshot=()=>read(w,'({money:s.money,day:s.day,time:s.gameMinutes,care:s.petLife})');
  try{
    w.eval('petUi.open("shop")');click(w,'[data-pet-buy="moroko"]');
    click(w,'[data-pet-action="aquarium"]');clock.step();
    assert.equal(w.document.querySelector(button('lens')),null);
    click(w,'.pet-fish-roster [data-pet-inspect]');
    const start=tick(),before=snapshot();
    assert.ok(Math.abs(tick()-start-.1)<1e-8);
    const view=w.document.querySelector('#petInspectFish');
    const width=parseFloat(view.style.width);
    const t=change('lens');
    assert.ok(parseFloat(view.style.width)>width);
    assert.equal(change('slow'),t);
    assert.ok(Math.abs(tick()-t-.05)<1e-8);
    const paused=change('pause'),key=view.dataset.aquariumFrame;
    assert.equal(clock.pending(),0);
    assert.equal(tick(),paused);
    assert.equal(change('lens'),paused);
    assert.equal(parseFloat(view.style.width),width);
    assert.equal(view.dataset.aquariumFrame,key,'zoom preserves the paused pose');
    assert.ok(Math.abs(change('step')-paused-1/30)<1e-8);
    assert.notEqual(view.dataset.aquariumFrame,key);
    assert.equal(clock.pending(),0);
    const resume=change('pause');
    assert.ok(Math.abs(tick()-resume-.05)<1e-8);
    assert.deepEqual(snapshot(),before);
    click(w,'[data-pet-action="focus-close"]');clock.step();
    click(w,'.pet-fish-roster [data-pet-inspect]');tick();
    assert.equal(w.document.querySelector(button('slow')).getAttribute('aria-pressed'),'false');
    assert.ok(w.document.querySelector(button('step')).hidden);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
