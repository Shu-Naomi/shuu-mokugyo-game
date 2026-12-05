const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const P=scripts.load('pet-life');
const oldP=require('../pet-life-252-111.js');
const tank=P.SHARK_TANK;
const catalog=['onagazame','oomejirozame','aji','koi'].map(id=>({
  id,name:id,min:400,start:1000,max:20000,price:300,waterLabel:id==='koi'?'淡水':'海水',
}));
const state=()=>({money:100000,caught:Object.fromEntries(catalog.map(({id})=>[id,1]))});
const reload=(s,day=0)=>{const next=structuredClone(s);P.normalize(next,catalog,[],day);return next;};

test('the optional shark tank and care supplies have separate purchase, inventory and daily limits',()=>{
  const s=state();P.normalize(s,catalog,[],0,{legacy:false});
  const p=s.petLife,original=structuredClone(s);
  assert.equal(P.canHouse(s,'onagazame',catalog,0),false);
  assert.equal(P.canHouse(s,'onagazame',catalog,tank),false);
  assert.equal(P.buySharkTank(s,()=>false).ok,false);assert.deepEqual(s,original);
  assert.equal(P.buySharkTank(s,()=>true).ok,true);
  assert.equal(P.buySharkTank(s).ok,false);assert.equal(s.money,original.money-P.SHARK_TANK_PRICE);
  assert.equal(P.canHouse(s,'aji',catalog,tank),false);
  assert.equal(P.totalCapacity(s),P.TANK_CAPACITY+P.SHARK_CAPACITY);
  const fish=P.acquire(s,'onagazame',catalog,0).fish,other=P.acquire(s,'aji',catalog,0,0).fish;
  assert.equal(fish.tank,tank);assert.equal(p.food,10);
  const xp=fish.xp;
  assert.equal(P.care(s,fish.uid,'feed',0,catalog).ok,false);
  assert.equal(P.buySharkSupply(s,'food',()=>false).ok,false);assert.equal(p.sharkSupplies.food,0);
  assert.equal(P.buySharkSupply(s,'food').ok,true);
  assert.equal(P.care(s,fish.uid,'feed',0,catalog).ok,true);
  assert.equal(P.care(s,fish.uid,'feed',0,catalog).ok,false);
  assert.equal(p.sharkSupplies.food,P.SHARK_SUPPLIES.food.amount-1);assert.equal(p.food,10);
  assert.ok(fish.xp>xp);assert.equal(other.fedDay,-1);
  assert.equal(P.buySharkSupply(s,'toy').ok,true);
  const beforeToy=structuredClone(s);
  assert.equal(P.giveSharkToy(s,other.uid,0).ok,false);
  assert.equal(P.giveSharkToy(s,fish.uid,0,()=>false).ok,false);assert.deepEqual(s,beforeToy);
  assert.equal(P.giveSharkToy(s,fish.uid,0,()=>true).ok,true);
  assert.equal(fish.xp,beforeToy.petLife.fish[0].xp+8);
  assert.equal(fish.health,beforeToy.petLife.fish[0].health+6);
  const loaded=reload(s);
  assert.equal(loaded.petLife.sharkSupplies.toy,0);
  assert.equal(P.buySharkSupply(loaded,'toy').ok,true);
  assert.equal(P.giveSharkToy(loaded,fish.uid,0).ok,false);
  assert.equal(loaded.petLife.sharkSupplies.toy,1);
  assert.equal(P.giveSharkToy(loaded,fish.uid,1).ok,true);
});

test('legacy sharks, eggs, boarding, breeding progress and fish in ordinary tanks survive a full pre-upgrade collection',()=>{
  const before=state();oldP.normalize(before,catalog,[],0);const old=before.petLife;
  const a=oldP.acquire(before,'oomejirozame',catalog,0,0).fish;
  const b=oldP.acquire(before,'oomejirozame',catalog,0,0).fish;
  Object.assign(a,{nickname:'ツノ',origin:'wild',catchOrdinal:7,length:1234,bornSize:1234,mutation:{kind:'orange',checked:true,ruleVersion:1}});
  const visitor=oldP.acquire(before,'onagazame',catalog,0,0).fish;
  assert.equal(oldP.boardFish(before,visitor.uid,catalog,0).ok,true);
  const normal=oldP.acquire(before,'aji',catalog,0,1).fish;
  const dormantEgg={uid:'egg-31',species:'oomejirozame',tank:0,laidDay:0,hatchDay:2,generation:2,water:100,parents:{mother:b.uid,father:a.uid},mutation:structuredClone(a.mutation)};
  old.eggs.push(dormantEgg);
  old.breeding['0:oomejirozame']={days:1,lastDay:0,mother:b.uid,father:a.uid};
  for(let t=0;t<6;t++){
    while(oldP.canHouse(before,'onagazame',catalog,t))oldP.acquire(before,'onagazame',catalog,0,t);
  }
  const s=reload(before),p=s.petLife;
  assert.equal(p.sharkTank,true);assert.equal(s.money,before.money);
  assert.equal(p.fish.length,old.fish.length);assert.equal(p.boarded.length,1);
  assert.equal(p.fish.find(f=>f.uid===normal.uid).tank,1);
  const wild=p.fish.find(f=>f.uid===a.uid);
  assert.deepEqual([wild.tank,wild.origin,wild.catchOrdinal,wild.nickname,wild.mutation],[tank,'wild',7,'ツノ',a.mutation]);
  assert.deepEqual(p.eggs,[{...dormantEgg,tank}]);
  assert.deepEqual(p.breeding[tank+':oomejirozame'],old.breeding['0:oomejirozame']);
  assert.equal(p.boarded[0].tank,tank);assert.equal(p.boarded[0].uid,visitor.uid);
  assert.equal(P.withdrawFish(s,visitor.uid,tank,catalog,0,()=>true).ok,true);
  assert.equal(P.canHouse(s,'onagazame',catalog,tank),false,'the egg reserves the 30th space');
  const restored=reload(s,2);
  assert.equal(restored.petLife.eggs.length,0);
  assert.equal(P.residents(restored,tank).length,30);
  const baby=restored.petLife.fish.find(f=>f.uid===restored.petLife.lastBirth.uid);
  assert.deepEqual([baby.tank,baby.mutation,baby.generation],[tank,dormantEgg.mutation,2]);
  assert.equal(restored.petLife.nextId,old.nextId+1);
  const clear=state();oldP.normalize(clear,catalog,[],0);
  assert.equal(reload(clear).petLife.sharkTank,false,'a catch record alone gives no free tank');
});
