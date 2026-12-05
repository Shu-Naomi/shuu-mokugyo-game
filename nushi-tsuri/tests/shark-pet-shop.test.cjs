const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');

test('Asual sells the special tank, rations and a shark-shaped toy, and each purchase reaches aquarium care',()=>{
  const app=boot({...seed(),money:120000,caught:{oomejirozame:1,isaki:1}});
  const w=app.window;
  const get=q=>{const n=w.document.querySelector(q);assert.ok(n,q);return n;};
  const click=q=>{const n=get(q);assert.equal(n.disabled,false,q);n.click();};
  let saved;
  try{
    w.eval('petUi.open("shop")');
    assert.equal(get('[data-pet-buy="oomejirozame"]').disabled,true);
    assert.match(get('[data-pet-buy="oomejirozame"]').closest('article').textContent,/サメ専用水槽を購入/);
    click('[data-pet-tab="supplies"]');
    const before=read(w,'({money:s.money,ordinary:s.petLife.unlockedTanks,food:s.petLife.food})');
    for(const q of ['[data-pet-action="shark-tank"]','[data-pet-buy-shark="food"]','[data-pet-buy-shark="toy"]']){
      assert.ok(get(q).closest('.compact-product').querySelector('.compact-art svg.pixel-item-icon'));
      click(q);
    }
    assert.equal(get('[data-pet-action="shark-tank"]').disabled,true);
    assert.deepEqual(read(w,'[s.money,s.petLife.unlockedTanks,s.petLife.selectedTank,s.petLife.sharkSupplies]'),
      [before.money-18480,before.ordinary,8,{food:10,toy:1}]);
    click('[data-pet-tab="fish"]');
    assert.equal(get('[data-pet-buy="isaki"]').disabled,true);
    click('[data-pet-buy="oomejirozame"]');
    click('[data-pet-action="aquarium"]');
    assert.match(get('.pet-tank-current').textContent,/サメ専用水槽/);
    click('[data-pet-action="feed"]');
    assert.deepEqual(read(w,'[s.petLife.food,s.petLife.sharkSupplies.food]'),[before.food,9]);
    click('.pet-fish-roster [data-pet-inspect]');
    click('[data-pet-action="race-treats"]');
    const xp=read(w,'s.petLife.fish[0].xp');
    click('[data-pet-action="shark-toy"]');
    assert.deepEqual(read(w,'[s.petLife.sharkSupplies.toy,s.petLife.fish[0].xp]'),[0,xp+8]);
    assert.equal(get('[data-pet-action="shark-toy"]').disabled,true);
    saved=JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
  const resumed=boot(saved);
  try{
    assert.deepEqual(read(resumed.window,'[s.petLife.sharkTank,s.petLife.sharkSupplies,s.petLife.fish[0].tank]'),
      [true,{food:9,toy:0},8]);
    assert.deepEqual(resumed.errors,[]);
  }finally{resumed.dispose();}
});
