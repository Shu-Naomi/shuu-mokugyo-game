'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const J=require('../journey-252-156.js');
const {boot,seed,saveKey}=require('./game-harness.cjs');

test('new slot lesson, including practice, leads to a three-funa objective and a closed pass gate',()=>{
  const game=boot(null,undefined,{keepIntro:true});
  try{
    const w=game.window, el=q=>w.document.querySelector(q);
    el('#lakeIntroSkip').click();
    el('[data-journey="learn"]').click();
    assert.equal(w.eval('battle.practice && battle.tutorial'),true);
    w.eval('battle.f=fish.find(f=>f.id==="funa");caught();hideCatchCard()');
    assert.equal(w.eval('s.journey.funa'),0);
    assert.equal(w.eval('ShuJourney.sum(s.journey).total'),0);
    assert.equal(w.eval('travelMountain(true)'),false);
    assert.equal(w.eval('s.mapRegion'),"village");
    assert.equal(w.eval('journeyShopReady()'),false);
    assert.deepEqual(game.errors,[]);
  }finally{game.dispose()}
});

test('old slots retain shops, auto sale, and travel before and after voluntary enrolment',()=>{
  const a=boot({...seed(),caught:{funa:5}});
  try{
    const w=a.window;
    assert.equal(w.eval('journeyShopReady() && ShuJourney.automatic(s.journey)'),true);
    w.eval('renderSamShop();open("store")');
    w.document.querySelector('#samJourney').click();
    w.document.querySelector('[data-journey="join"]').click();
    assert.equal(w.eval('s.journey.funa'),3);
    assert.equal(w.eval('journeyShopReady() && ShuJourney.automatic(s.journey)'),true);
    const old=JSON.parse(w.localStorage.getItem(saveKey));
    assert.equal(old.journey.legacy,true);
    assert.equal(old.money,seed().money);
    assert.deepEqual(a.errors,[]);
  }finally{a.dispose()}
});

test('only catches after the client asks count, before or after a day change',()=>{
  const j=J.fresh();j.lesson="skip";
  for(let i=0;i<3;i++)J.catchFish(j,"funa",2500,"village","lake",125,false);
  assert.equal(j.funa,3);assert.deepEqual(j.requests,{});
  j.reported=true;
  for(const k of J.keys)j.requests[k]=0;
  J.catchFish(j,"funa",1499,"village","lake",150,false);
  assert.equal(j.requests["fish-market"],0);
  J.catchFish(j,"funa",1500,"village","lake",200,false);
  assert.ok(J.ready(j,"farmhouse"));assert.ok(J.ready(j,"fish-market"));
  assert.equal(j.requests["main-shrine"],0);
  J.catchFish(j,"koi",4200,"stream","river",700,true);
  assert.equal(j.requests["main-shrine"],0);
  const restored=J.normalize(JSON.parse(JSON.stringify(j)),["funa","koi"],()=>null);
  assert.deepEqual(J.sum(restored),{count:5,total:725});
  J.catchFish(restored,"koi",2400,"village","river",350,false);
  assert.ok(J.keys.every(k=>J.ready(restored,k)));
});

test('a forged or partial progress record cannot skip the village or duplicate counters',()=>{
  const j=J.normalize({...J.fresh(),pass:true,auto:true,wins:J.ids,met:J.ids,reported:true,helped:J.keys,
    bag:{funa:{count:-1,total:555},missing:{count:4,total:2000}}},["funa"],()=>null);
  assert.equal(j.pass,false);assert.equal(j.auto,false);assert.deepEqual(j.wins,[]);
  assert.deepEqual(J.sum(j),{count:0,total:0});assert.equal(J.unlocked(j,"sam"),false);
  assert.equal(J.offerAuto(j),false);
});
