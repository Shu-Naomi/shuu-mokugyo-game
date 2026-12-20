'use strict';
const assert=require("node:assert/strict");
const {test}=require("node:test");
const {boot,seed}=require("./game-harness.cjs");

test("all three companions offer the paw then petting at the shore, and respect active fish cues",()=>{
  const a=boot({...seed(),dogFollowing:true,soundEnabled:false}),w=a.window;
  try {
    const c=w.document.createElement("canvas");c.width=1280;c.height=720;
    c.getBoundingClientRect=()=>({left:0,top:0,width:640,height:360});
    const ctx=c.getContext("2d"),tap={clientX:323,clientY:270};
    let time=6000;
    w.Date.now=()=>time;
    for(const id of ['shuu','riku','grey']){
      w.eval('s.dog='+JSON.stringify(id));
      const b={phase:"prep"},show=(cue="")=>w.ShuCompanion.partner(ctx,c,b,323,290,54,280,289,1,time,cue);
      show('hide');assert.equal(w.ShuCompanion.tap(tap,b),false);
      for(const pose of ["paw","pet"]){
        show();assert.equal(w.ShuCompanion.tap(tap,b),true);time+=450;
        assert.equal(show(),true);assert.equal(c.dataset.pose,pose);
        time+=1600;
      }
    }
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose()}
});

test("free care gestures can be repeated at home or outside, leaving daily training available",()=>{
  const a=boot({...seed(),dogFollowing:true,soundEnabled:false}),w=a.window;
  try {
    for(const area of ['exterior','interior'])for(const id of ['shuu','riku','grey']){
      w.eval('playerHomeState.area='+JSON.stringify(area)+';s.dog='+JSON.stringify(id));
      w.openDogCare(id);
      const stats=()=>w.eval("JSON.stringify([s.money,s.dogAffinity,s.dogTricks,s.petLife.dogDaily])");
      const prior=stats();
      assert.equal(w.document.querySelector('#dogCareCall').hidden,false);
      for(const trick of ['お手','伏せ','お手']){
        const btn=w.document.querySelector('[data-care-trick="'+trick+'"]');
        assert.equal(btn.hidden,false);btn.click();
        assert.equal(w.eval('dogCareScene.itemId'),trick);
        w.drawDogCareScene(w.eval('dogCareScene.startedAt+600'));
        assert.match(w.document.querySelector('#dogCareSceneLabel').textContent,new RegExp(trick));
        w.resetDogCareScene(id);
      }
      assert.equal(stats(),prior);w.close();
    }
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose()}
});

test("Asual's shark shelf shortcut reveals the product without a purchase",()=>{
  const a=boot({...seed(),money:240000,soundEnabled:false}),w=a.window;
  try {
    w.openAsualHouse();
    const money=w.eval('s.money');
    w.document.querySelector('[data-asual="shark"]').click();
    assert.equal(w.eval('s.money'),money);
    assert.equal(w.eval('s.petLife.sharkTank'),false);
    assert.ok(w.document.querySelector('.compact-selected [data-pet-action="shark-tank"]'));
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose()}
});

test("the aquarium and Asual's door agree on opening day, including the trial after a pass",()=>{
  const a=boot({...seed(),soundEnabled:false}),w=a.window;
  try{
    w.eval('s.journey=ShuJourney.fresh();s.journey.lesson="skip"');
    assert.equal(w.openAsualHouse(),false);
    assert.equal(w.eval('petUi.open("shop")'),false);
    assert.equal(w.eval('petUi.open("aquarium")'),true);
    const visit=()=>w.document.querySelector('#petLifeModal [data-pet-action="shop"]').click();
    visit();
    assert.equal(w.eval('petUi.mode'),'aquarium');
    assert.match(w.document.querySelector('#petLifeModal .pet-message').textContent,/準備中/);
    w.eval('s.journey.funa=3;s.journey.reported=true;s.journey.helped=[...ShuJourney.keys];s.journey.wins=["sam"];s.journey.pass=true;s.journey.met=["asual"]');
    visit();
    assert.equal(w.eval('petUi.mode'),'shop');
    w.close();w.openAsualHouse();
    const trial=w.document.querySelector('#asualTrial');
    assert.equal(trial.hidden,false);
    trial.click();
    assert.ok(w.document.querySelector('#journey.open'));
    const apply=w.document.querySelector('[data-journey="trial-asual"]');
    assert.equal(apply.closest("details").open,true);
    apply.click();
    assert.equal(w.eval('s.journey.trial.id'),"asual");
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose()}
});
