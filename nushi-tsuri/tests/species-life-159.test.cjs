// node --test tests/species-life-159.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const art=require('../fish-art-252-159.js');
const tank=require('../aquarium-life-252-159.js');
const additions=require('../fish-additions-252-159.js');

for(const [species,first,second,kind,artId] of [
  ['torafuzame',9000,12500,'pearl','torafuzamePearl'],
  ['itachizame',14500,27500,'amber','itachizameAmber']
]){
  test(species+' uses the same three size bands for caught and resident fish',()=>{
    const looks=[first-1,first,second-1,second].map(length=>
      tank.appearance(Object.freeze({species,length}),[]));
    assert.deepEqual(looks.map(look=>art.growthBand(species,look.lengthCm)),[0,1,1,2]);
    assert.notEqual(looks[0].key,looks[1].key);
    assert.equal(looks[1].key,looks[2].key);
    assert.notEqual(looks[2].key,looks[3].key);
    assert.equal(new Set(looks.map(look=>look.label)).size,3);
    for(const unknown of [undefined,0,NaN])assert.equal(art.growthBand(species,unknown),2);
  });
  test(species+' preserves a saved mutation across stage changes',()=>{
    const mutation=Object.freeze({kind,checked:true});
    for(const length of [first-1,first,second]){
      const look=tank.appearance({species,length,mutation},[]);
      assert.equal(look.rare,true);
      assert.equal(look.artId,artId);
      assert.deepEqual(art.assets(look.artId),art.assets(species));
    }
  });
}

test('tank prawn walks, pauses, floats briefly and returns to the same bottom height',()=>{
  const prawn=Object.freeze({species:'tenagaebi',uid:'p1',length:930});
  const pose=(t,reduced=false)=>tank.layout([prawn],[],800,400,t,()=>2,null,reduced).poses[0];
  assert.equal(pose(0).bottomDweller,true);
  assert.ok(pose(2).x>pose(0).x);
  assert.equal(pose(3.2).x,pose(4.4).x);
  assert.ok(pose(9.6).y<pose(8).y);
  assert.equal(pose(12).y,pose(8).y);
  assert.ok(Math.abs(pose(12).x-pose(11.9999).x)<.01);
  assert.deepEqual(pose(0,true),pose(9.6,true));
});

test('both hooked crustaceans dart tail first and rest longer than the dart',()=>{
  const fightProfiles=Object.fromEntries(additions.definitions.map(d=>[d.base,{moods:[]}]));
  additions.install({fish:[],fishMouthProfiles:{},fishMotionProfiles:{},fishLifeProfiles:{},
    fightProfiles,fishSizeProfiles:{funa:Array.from({length:6},()=>({}))},
    fishEncyclopediaData:{},fishingSpots:[],tackle:{species:{}}});
  for(const id of ['tenagaebi','zarigani']){
    const moods=fightProfiles[id].moods;
    const dart=moods.find(m=>m.id==='crustacean-dart'),rest=moods.find(m=>m.calm);
    assert.equal(dart.motion,'tailflip');
    assert.ok(dart.speedX>rest.speedX);
    assert.ok(dart.max<rest.min);
    assert.equal(rest.motion,'rest');
  }
});
