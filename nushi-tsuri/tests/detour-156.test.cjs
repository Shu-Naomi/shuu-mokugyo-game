'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../tools/templates/game-index.html'),'utf8');
const mountain = require('../mountain-region-252-156.js');
const rural = require('../rural-canals-252-127.js');
const village = require('../village-reference-252-127.js');
const pet = require('../pet-life-252-125.js');

function part(start,end) {
  const a=html.indexOf(start), b=html.indexOf(end,a);
  assert.ok(a>0 && b>a, start);
  return html.slice(a,b);
}
function fixture(extra={}) {
  const ctx=vm.createContext({
    s:{mapRegion:"stream",x:152,y:96,baits:{river:3}},
    fish:[{id:"iwana",name:"イワナ"}],
    ShuRegional:{legendary:id=>id==="streamNushi"},ShuMountain:mountain,ShuRural:rural,
    save:()=>true,...extra
  });
  vm.runInContext(part("function paddyCast(","function mountainAction("),ctx);
  return ctx;
}

test("A 30 cm stream delivery survives reload, save failure and a second click",()=>{
  const c=fixture();
  assert.equal(c.bearNote(),"");
  assert.equal(c.nearStreamBear(),true);
  assert.ok(mountain.walkable(c.s.x,c.s.y,'stream'));
  assert.ok(c.bearExchange());
  const reserve=(size,extra={},id="iwana",trip={})=>c.reserveBearFish({id},{hundredths:size,...extra},{mountainType:"stream",...trip});
  assert.equal(reserve(2999),false);
  assert.equal(reserve(3000,{},"streamNushi"),false);
  assert.equal(reserve(3000,{mutation:{kind:"albino"}}),false);
  for(const trip of [{practice:true},{tournamentCast:true},{mountainType:"pond"},{trialCast:true}])
    assert.equal(reserve(3000,{},"iwana",trip),false);
  assert.ok(reserve(3000));
  assert.equal(reserve(4400),false);
  c.s=JSON.parse(JSON.stringify(c.s));
  assert.match(c.bearNote(),/イワナ 30.00cm/);
  c.save=()=>false;
  assert.equal(c.bearExchange(),false);
  assert.equal(c.s.streamBear.step,"carrying");
  assert.equal(c.s.baits.river,3);
  c.save=()=>true;
  assert.ok(c.bearExchange());
  assert.equal(c.bearExchange(),false);
  assert.equal(c.s.baits.river,8);
  assert.match(c.bearNote(),/ザリガニ/);
});

test("Three low berms reach the paddies, but never turn the field into a footpath",()=>{
  const c=fixture();c.s.mapRegion=rural.id;
  for(const [px,py,dir] of [[360,560,"down"],[1050,562,"down"],[900,332,"up"]]){
    const {x,y}=rural.point([px,py]);
    const row=c.paddyCast(x,y,dir);
    assert.equal(row.type,'ricePaddy');
    assert.equal(mountain.walkable(row.x,row.y,rural.id),false);
    assert.equal(c.paddyCast(x,y,'right'),null);
  }
  for(const {x,y,type,direction} of rural.fishingPoints){
    assert.equal(c.paddyCast(x,y,direction),null);
    assert.equal(mountain.fishingWater(x,y,direction,rural.id).type,type);
  }
});

test("Mandy walks on the village paths, pauses to chat and returns to the veranda",()=>{
  const marker={...village.anchor(285,184)},sprite={style:{},classList:{add(){},remove(){}}};
  const c=fixture({s:{mapRegion:"village",x:85,y:85},ShuVillageReference:{...village,enabled:true},
    worldLandmarks:[{...marker,id:'mandy'}],mandyPorch:{...marker,interaction:{}},mandySprite:sprite,
    worldToMapX:x=>x/2.4,worldToMapY:y=>y/1.35,gameStarted:true,battle:null,playerHomeIsActive:()=>false,
    fieldMenuIsOpen:()=>false,matchMedia:()=>({matches:false}),document:{hidden:false,querySelector:()=>null},
    $:()=>({classList:{contains:()=>false}}),nearbyWorldLandmark:()=>({id:"mandy"})});
  vm.runInContext(part("const mandyMarker=","const mandySprite ="),c);
  c.paintMandyWalk=()=>{};
  const m=c.worldLandmarks[0];
  let distance=0;
  for(let i=1;i<=450;i++){
    c.strollMandy();
    if(i>184&&i<446)assert.ok(village.walkable(m.x,m.y),"walk step "+i);
    distance=Math.max(distance,Math.hypot(m.x-marker.x,m.y-marker.y));
    if(i===256){
      Object.assign(c.s,{x:m.x,y:m.y});
      const x=m.x;c.strollMandy();assert.equal(m.x,x);
      Object.assign(c.s,{x:85,y:85});
    }
  }
  assert.ok(distance>14);
  assert.deepEqual([m.x,m.y,m.facing],[marker.x,marker.y,"up"]);
});

test("The home shortcut opens the purchased shark tank without paying twice",()=>{
  const s={money:pet.SHARK_TANK_PRICE,petLife:{fish:[],unlockedTanks:1}};
  let opened=0;
  const button={};
  const ctx={s,ShuPetLife:pet,petUi:{open:view=>{assert.equal(view,"aquarium");opened++;}},
    $:id=>id==="#homeSharkTank"?button:{classList:{contains:()=>true}}};
  vm.runInNewContext(part('$("#homeSharkTank").onclick=','$("#homePetAquarium").onclick='),ctx);
  button.onclick();assert.equal(opened,0);
  assert.ok(pet.buySharkTank(s,()=>true).ok);
  assert.ok(pet.selectTank(s,0));
  button.onclick();
  assert.equal(s.money,0);
  assert.equal(opened,1);
  assert.equal(s.petLife.selectedTank,pet.SHARK_TANK);
});
