'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {load}=require('./fixtures/current-game-scripts.cjs');
const scenes=load('scene-layers'),water=load('fishing-water'),shark=load('white-shark');
const views=scenes.ids.filter(id=>id.startsWith('surface-'));
const file=name=>path.join(__dirname,'..',name);

test('cast views use unique source art and atlas rectangles, including each island landing',()=>{
  const sw=readFileSync(file('sw.js'),'utf8');
  for(const period of ['morning','day','evening','night']){
    const used=new Map();
    for(const id of views){
      const def=scenes.get(id,{period});
      const key=createHash('sha256').update(readFileSync(file(def.source))).digest('hex')+
        (def.sourceRect||[0,0,1,1]).join('/');
      assert.ok(!used.has(key),id+' duplicates '+used.get(key));
      used.set(key,id);
      if(def.castGround?.panorama){
        assert.ok(sw.includes('./'+def.source));
        assert.ok(def.castLane.every(([x,y])=>x>0&&x<100&&y<def.castGround.y*100));
      }
    }
  }
  assert.ok(views.length>=25);
});

test('painted water moves on every non-stream view after compositing, with a fixed dry foreground',async()=>{
  const env={period:'day',weather:'cloudy'};
  for(const id of views){
    if(/stream/.test(id))continue;
    const def=scenes.get(id,env),img=await loadImage(file(def.source));
    const [x,y,w,h]=def.sourceRect||[0,0,1,1];
    const art=createCanvas(640,Math.round(640*img.height*h/(img.width*w)));
    art.getContext('2d').drawImage(img,x*img.width,y*img.height,w*img.width,h*img.height,0,0,640,art.height);
    const target=createCanvas(1,1);target.style={};
    const draw=water.breakers(target,art,id.slice(8),env);
    const output=createCanvas(640,art.height),ctx=output.getContext('2d');
    function frame(t){
      draw(t);ctx.drawImage(art,0,0);ctx.drawImage(target,0,0);
      return ctx.getImageData(0,0,640,art.height).data;
    }
    const a=frame(.3),b=frame(.82);
    let moved=0,foam=0;
    for(let k=0;k<a.length;k+=4){
      if(Math.abs(a[k+1]-b[k+1])>9){
        moved++;
        if(Math.max(a[k],b[k])>124 && Math.max(a[k+2],b[k+2])>154)foam++;
      }
    }
    assert.ok(moved>125,id+' moved '+moved);
    if(id.includes('offshore')||id.endsWith('coast-reef'))assert.ok(foam>90,id+' moving bright pixels '+foam);
    const dry=id.endsWith('bridge-south')?.15:.94;
    const offset=4*640*Math.floor(art.height*dry);
    if(id!=='surface-harbor')assert.deepEqual(a.slice(offset,offset+2560),b.slice(offset,offset+2560),id);
    assert.deepEqual(frame(.3),a,id+' stable phase');
  }
});

test('shark echoes do not stack after a skipped beat, reduced motion or a pause',()=>{
  const css=new Map(),sound=[];
  const scene={classList:{add(){},remove(){}},style:{setProperty:(k,v)=>css.set(k,v),removeProperty:k=>css.delete(k)}};
  const state=shark.begin(scene,{},800,false);
  const at=(t,reduce=false)=>shark.pressure(state,scene,800+t,reduce,v=>sound.push(v));
  at(1040);assert.ok(Number(css.get('--shark-rim'))>.5);
  at(2130);at(2130);at(2320,true);at(3580);at(4900);
  assert.equal(sound.length,1);
  shark.end(scene,state);
  assert.equal(css.size,0);
});

test('the cast panorama and water use the same crop before and after the bitmap loads',async()=>{
  const scenery=load('layered-scenery'),env={period:'day',season:'spring',weather:'sunny'};
  const art=createCanvas(640,320),waterLayer=createCanvas(1,1);
  art.style={};waterLayer.style={};
  waterLayer.ownerDocument={createElement:()=>createCanvas(1,1)};
  const controller=scenery.createController({
    loadImage:name=>loadImage(file(name)),canvasFactory:createCanvas,isHidden:()=>true,
    createMotionCanvas:()=>Object.assign(createCanvas(1,1),{dataset:{}}),
    onError:error=>assert.fail(error.message),
  });
  try{
    for(const id of ['mountain-highPond','mountain-highMarsh','offshore-east','offshore-west','offshore-cove']){
      const ready=controller.paint(art,'surface-'+id,env);
      assert.notEqual(art.style.backgroundImage,'none',id);
      assert.ok(water.surface(waterLayer,art,id,env,null,true),id);
      const waiting=waterLayer.style.objectPosition;
      assert.equal(waiting,'center var(--cast-align, 100%)',id);
      assert.equal(art.style.backgroundPosition,waiting,id);
      assert.ok(await ready,id);
      assert.equal(art.style.backgroundImage,'none',id);
      assert.ok(water.surface(waterLayer,art,id,env,null),id);
      assert.equal(waterLayer.style.objectPosition,waiting,id);
    }
    for(const [id,position] of [['harbor','center 20%'],['mountain-pond','100% 0%']]){
      const ready=controller.paint(art,'surface-'+id,env);
      assert.equal(art.style.backgroundPosition,position,id);
      assert.ok(await ready,id);
    }
  }finally{controller.dispose();}
});
