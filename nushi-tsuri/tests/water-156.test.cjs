'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const Mountain=require('../mountain-region-252-156.js');
const tackle=require('../tackle-art-252-156.js');
const water=require('../fishing-water-252-156.js');
const {createCanvas,loadImage}=require('@napi-rs/canvas');

test('facing the diagonal shores of three ponds reaches only their own water',()=>{
  for(const [region,x,y,type] of [['stream',76,32,'pond'],['wetland',52,14,'wetPond'],['mountainPond',138,24,'highPond']]){
    assert.ok(Mountain.walkable(x,y,region));
    for(const dir of ['left','down']){
      const entry=Mountain.fishingWater(x,y,dir,region);
      assert.equal(entry?.type,type);
      assert.equal(entry.zone,'lake');
      assert.equal(Mountain.waterType(entry.x,entry.y,region),type);
      assert.ok(Math.hypot(entry.x-x,entry.y-y)<=8);
      assert.ok(!Mountain.walkable(entry.x,entry.y,region));
    }
    assert.equal(Mountain.fishingWater(x,y,'right',region),null);
    assert.equal(Mountain.fishingWater(x,y,'up',region),null);
  }
  assert.equal(Mountain.fishingWater(112,72,'left','stream'),null);
  assert.equal(Mountain.fishingWater(120,70,'up','mountainMarsh'),null);
  assert.equal(Mountain.fishingWater(120,61,'up','mountainMarsh').type,'highMarsh');
});

test('the practice pond is accessible from all four sides, independently of real fish',()=>{
  const ref=require('../village-reference-252-127.js');
  const html=fs.readFileSync(path.join(root,'tools/templates/game-index.html'),'utf8');
  const code=html.slice(html.indexOf('function isNearPracticePond('),html.indexOf('function isBlockedStructure('));
  const ctx={s:{mapRegion:'village'},practicePondBounds:ref.geometry.practicePondBounds,
    isWalkableWorld:ref.walkable,isBlockedStructure:ref.blocked,ShuSceneLayers:{propSolid:()=>false},
    isPracticePondWater:(x,y)=>ref.water(x,y)==='practice'};
  vm.runInNewContext(code,ctx);
  for(const [px,py,dir] of [[1500,435,'down'],[1417,505,'right'],[1590,504,'left'],[1500,565,'up']]){
    const [x,y]=ref.point([px,py]);
    assert.ok(ref.walkable(x,y),'reachable bank '+px+','+py);
    assert.ok(ctx.isNearPracticePond(x,y,dir),'practice '+px+','+py);
  }
  assert.ok(!ctx.isNearPracticePond(...ref.point([1500,435]),'up'));
  assert.ok(!ctx.isNearPracticePond(...ref.point([1330,604]),'right'));
  ctx.s.mapRegion='stream';
  assert.ok(!ctx.isNearPracticePond(...ref.point([1500,435]),'down'));
});

test('rain ripples move on the painted river, never the sky or near bank',async()=>{
  const image=await loadImage(path.join(root,'assets/cast-river-day-soft-v77.jpg'));
  const layer=createCanvas(1,1);layer.style={};layer.ownerDocument={createElement:()=>createCanvas(1,1)};
  const draw=water.surface(layer,image,'river',{weather:'rain',period:'day'},{});
  function frame(t){
    draw(t,Object.freeze({phase:'cast'}));
    return layer.getContext('2d').getImageData(0,0,layer.width,layer.height).data;
  }
  const a=frame(.1),b=frame(.74);
  let changed=0;
  for(let i=3;i<a.length;i+=4) {
    if(Math.abs(a[i]-b[i])>5)changed++;
    if(i<a.length*.34||i>a.length*.91)assert.equal(a[i]+b[i],0);
  }
  assert.ok(changed>180,'moving river details '+changed);
});

test('a new visit to the same water waits for a visible backdrop',()=>{
  const source={width:640,height:320,style:{backgroundImage:'url(loading.jpg)'},dataset:{locale:'river'}};
  const motion={dataset:{scene:'surface-river'}};
  const view={querySelector:()=>motion};
  const scene={classList:{contains:()=>true}};
  let next,created=0;
  const ctx={CanvasRenderingContext2D:function(){},requestAnimationFrame:fn=>(next=fn,1),cancelAnimationFrame:()=>{},
    matchMedia:()=>({matches:false}),document:{getElementById:id=>({fishScene:scene,castSurface:view,castBackdrop:source})[id],
    querySelector:()=>null,createElement:()=>{created++;throw Error('premature sampling');}}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'fishing-water-252-156.js'),'utf8'),ctx);
  ctx.ShuFishingWater.start(()=>({phase:'cast'}),()=>2,()=>({key:'rain'}));
  next(100);next(210);
  assert.equal(created,0);
  ctx.ShuFishingWater.stop();
});

test('soft worm flexes independently around the fixed jig eye and respects reduced motion',()=>{
  assert.match(tackle.swimmingWorm(),/data-worm-tail/);
  const angles={};
  const node={querySelector:key=>({setAttribute:(_,v)=>angles[key]=v})};
  tackle.flexWorm(node,Object.freeze({speed:1,ticks:3}),false);
  const a=angles['[data-worm-tail]'];
  tackle.flexWorm(node,Object.freeze({speed:1,ticks:7}),false);
  assert.notEqual(a,angles['[data-worm-tail]']);
  assert.match(angles['[data-worm-body]'],/ 5 9\)/);
  tackle.flexWorm(node,{speed:1,ticks:7},true);
  assert.equal(angles['[data-worm-tail]'],'rotate(0 32 14)');
});
