const {test}=require('node:test');
const assert=require('node:assert/strict');
const {load}=require('./fixtures/current-game-scripts.cjs');
const Coast=load('coast-voyage'), Island=load('offshore-island'), Life=load('world-life');

test('sand island keeps a path to the shelter between the lanterns and around the grove',()=>{
  for(const [x,y] of [[135,67],[161,64],[146,68],[155,94],[131,89],[119,85],[180,84],[117,56]]) {
    assert.equal(Coast.shore(x,y),false,'rock, tree or driftwood '+[x,y]);
    assert.equal(Coast.water(x,y),false,'solid barrier '+[x,y]);
  }
  for (const [x,y] of [[124,67],[173,70],[145,48]]) assert.ok(Coast.shore(x,y),'sand '+[x,y]);
  const walk=(x,y,d,n)=>Life.moveTarget(x,y,d,n,Coast.shore);
  assert.deepEqual(walk(115,77,'right',31),{x:146,y:77});
  assert.deepEqual(walk(146,77,'up',12),Coast.restPoint);
  assert.deepEqual(walk(146,70,'down',7),{x:146,y:77});
  assert.deepEqual(walk(146,77,'left',31),Coast.docks.sand.land);
});

test('exposed rocks block boat and casts while mooring and landing points stay usable',()=>{
  for(const [x,y] of [[41,88],[89,78],[90,105],[86,111],[126,101],[167,98],[107,70]]) {
    assert.equal(Coast.water(x,y),false,'sea stack '+[x,y]);
    assert.equal(Coast.shore(x,y),false);
    assert.equal(Coast.fishingWater(x,y,'up'),null);
  }
  for(const [id,dock] of Object.entries(Coast.docks)){
    for(const dx of [-7.8,0,7.8])assert.ok(Coast.water(dock.water.x+dx,dock.water.y),id);
    if(id!=='harbor')assert.ok(Coast.shore(dock.land.x,dock.land.y),id);
  }
});

test('island stairs reach the cove from both sides without crossing the cliff, barrel or fenced lookout',()=>{
  for(const [x,y] of [[139,80],[137,79],[141,81],[90,81],[150.5,85],[218,57]]) {
    assert.equal(Island.walkable(x,y),false,'cliff, barrel or fence '+[x,y]);
    assert.equal(Island.water(x,y),false);
  }
  const walk=(x,y,d,n)=>Life.moveTarget(x,y,d,n,Island.walkable);
  assert.deepEqual(walk(130,70,'down',10),{x:130,y:80});
  assert.deepEqual(walk(130,80,'up',10),{x:130,y:70});
  assert.ok(Island.water(97,86),'blue water at the west end of the beach');
  assert.equal(Island.fishingWater(95,80,'down')?.type,'cove');
  for(const p of Island.fishingPoints) assert.equal(Island.fishingWater(p.x,p.y,p.direction)?.type,p.id);
});

test('western rock shelf, lighthouse bend and quay lane have four-unit routes from the ferry',()=>{
  const q=[Island.entry],seen=new Set([Island.entry.x+','+Island.entry.y]);
  for(let n=0;n<q.length;n++)for(const d of ['left','right','up','down']){
    const p=Life.moveTarget(q[n].x,q[n].y,d,4,Island.walkable);
    const key=p.x+','+p.y;
    if(!seen.has(key)){seen.add(key);q.push(p);}
  }
  for(const [x,y] of [[19,25],[154,34],[153,76],[95,80],[130,74],[148,86],[218,55]]){
    assert.ok(seen.has(x+','+y),'walkable from ferry '+[x,y]);
  }
});
