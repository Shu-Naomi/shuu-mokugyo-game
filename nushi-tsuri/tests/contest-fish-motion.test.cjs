const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed}=require('./game-harness.cjs');

test('the contest fish swims on a level path between contest actions and holds still with reduced motion',()=>{
  const app=boot({...seed(),caught:{funa:1},money:50000,soundEnabled:false});
  const w=app.window,doc=w.document;
  const frames=new Map();
  let nextFrame=0;
  w.requestAnimationFrame=cb=>{frames.set(++nextFrame,cb);return nextFrame;};
  w.cancelAnimationFrame=id=>frames.delete(id);
  function advance(time){
    const scheduled=[...frames.values()];frames.clear();
    scheduled.forEach(paint=>paint(time));
  }
  try{
    assert.equal(w.eval('ShuPetLife.acquire(s,"funa",petCatalog,gameClockAt(s.gameMinutes).dayIndex).ok'),true);
    w.eval('petUi.open("shop")');
    doc.querySelector('[data-pet-tab="contests"]').click();
    const select=doc.querySelector('#petContestKind');
    select.value='fish';select.dispatchEvent(new w.Event('change',{bubbles:true}));
    doc.querySelector('[data-pet-action="enter"]').click();
    const phase=w.eval('s.petLife.contest.phase');
    const fish=doc.querySelector('[data-contest-fish="funa"]');
    assert.ok(fish);
    const x=new Set(),art=new Set(),angles=new Set();
    for(let t=100;t<=2000;t+=100){
      advance(t);
      x.add(fish.style.left);
      art.add(fish.dataset.aquariumFrame);
      angles.add(fish.style.transform);
    }
    assert.ok(x.size>4,'contestant continues moving laterally across animation frames');
    assert.ok(art.size>2,'tail continues to beat between contest actions');
    assert.ok([...art].every(key=>key&&!key.includes('NaN')));
    assert.deepEqual([...angles],['translate(-50%,-50%) scaleX(1)']);
    w.matchMedia=q=>({matches:q.includes('reduce'),addEventListener(){},removeEventListener(){}});
    advance(2100);
    const resting=fish.dataset.aquariumFrame;
    advance(3000);
    assert.equal(fish.dataset.aquariumFrame,resting);
    assert.equal(fish.style.left,'50%');
    assert.equal(w.eval('s.petLife.contest.phase'),phase);
  }finally{app.dispose();}
});
