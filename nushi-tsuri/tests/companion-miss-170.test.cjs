'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createCanvas, loadImage, Path2D} = require('@napi-rs/canvas');
const scripts = require('./fixtures/current-game-scripts.cjs');
const cast = scripts.load('pixel-cast');

async function scene(id) {
  const scope = {Path2D};
  for (const name of ['shu-companion', 'fish-tells']) {
    vm.runInNewContext(readFileSync(path.join(__dirname, '..', scripts.file(name)), 'utf8'), scope);
  }
  vm.runInNewContext('Math.random=()=>{throw Error("unexpected fishing RNG")}', scope);
  const load = name => loadImage(path.join(__dirname, '../assets', name+'.png'));
  const [idle, walk] = await Promise.all([load('dog-idles'), load(id+'-walk')]);
  const companion = scope.ShuCompanion;
  companion.bind(()=>({idle,walk:id==='shuu'?walk:null,other:{[id]:walk},lids(){}}));
  const layer = createCanvas(1280,592);
  const surface = {classList:{contains:()=>false}};
  const document = {defaultView:{matchMedia:()=>({matches:false})}, createElement:()=>layer};
  Object.assign(layer, {dataset:{},style:{},setAttribute(){},parentElement:surface,ownerDocument:document});
  const actor = {width:1280,height:592,ownerDocument:document,parentElement:{parentElement:surface}};
  const model = cast.model(1280,592,0,undefined,false,'boy',false,cast.groundFor('lake'));
  const state = Object.freeze({dog:id,dogFollowing:true,baits:Object.freeze({worm:2})});
  const b = Object.freeze({phase:'prep'});
  const paint = (t,battle=b,level=2,player=state) => {
    scope.ShuFishTells.surface(battle,model,actor,{x:52,y:50},player,()=>{},level,1000+t);
    return layer.dataset.pose;
  };
  const pixels = () => Buffer.from(layer.getContext('2d').getImageData(522,430,150,162).data);
  return {companion,layer,paint,pixels,b,state};
}

for (const id of ['shuu','riku','grey']) test(id+' watches, looks up at the angler, then digs silently and returns to the water', async()=>{
  const {companion,layer,paint,pixels,b} = await scene(id);
  paint(0);
  companion.react({miss:true},1000,b);
  assert.equal(paint(330),'miss');
  assert.equal(paint(510),'miss-turn');
  assert.equal(paint(960),'miss-look');
  assert.equal(layer.dataset.dog,id);
  assert.equal(layer.dataset.facing,'partner');
  assert.equal(layer.dataset.paired,undefined, 'the angler must remain visible');
  const looking = pixels();
  assert.ok(looking.some(Boolean));
  assert.equal(paint(1780),'miss-dig');
  assert.equal(layer.dataset.facing,'ground');
  const digging = pixels();
  assert.ok(digging.some(Boolean));
  assert.ok(!looking.equals(digging));
  assert.equal(paint(1880),'miss-dig');
  assert.ok(!digging.equals(pixels()), 'the paw moves on consecutive refreshes');
  assert.equal(paint(3100),'miss-return');
  assert.equal(paint(3400),id==='shuu'?'water':'stand');
  assert.equal(companion.missPose(b,3500),null);
});

test('a recast, a manual retrieve or a successful catch never inherits the dig', async()=>{
  const {companion,paint,b} = await scene('shuu');
  companion.react({miss:true},1000,b);
  assert.equal(paint(930),'miss-look');
  assert.equal(paint(1000,{phase:'cast'}),'aim');
  assert.equal(paint(2000),'water');
  companion.react(null,3100);
  assert.equal(paint(2200),'water');
  companion.react({first:true},3400,b);
  assert.equal(paint(2600),'first');
  assert.equal(paint(4250),'water');
});

test('reduced motion keeps the glance and still digging pose, and OFF or an absent companion hides the layer',async()=>{
  const {companion,layer,paint,pixels,b,state} = await scene('grey');
  companion.react({miss:true},1000,b);
  assert.equal(paint(850,b,1),'miss-look');
  assert.equal(paint(1800,b,1),'miss-dig');
  const frame = pixels();
  paint(2010,b,1);
  assert.ok(frame.equals(pixels()));
  paint(2050,b,0);
  assert.ok(layer.hidden);
  paint(2150,b,2,{...state,dogFollowing:false});
  assert.ok(layer.hidden);
  paint(2200,{phase:'prep',practice:true});
  assert.ok(layer.hidden);
});

test('the field return can face either side of the angler, then releases the map sprite',async()=>{
  const {companion} = await scene('riku');
  const canvas = createCanvas(320,320);
  canvas.dataset = {};
  function frame(mirror) {
    assert.equal(companion.fieldMiss(canvas,'riku',980,mirror,false),true);
    assert.equal(canvas.dataset.pose,'miss-look');
    return canvas.toBuffer('image/png');
  }
  assert.ok(!frame(false).equals(frame(true)));
  assert.equal(companion.fieldMiss(canvas,'riku',2150,true,false),true);
  assert.equal(canvas.dataset.pose,'miss-dig');
  assert.equal(companion.fieldMiss(canvas,'riku',3400,true,false),false);
});
