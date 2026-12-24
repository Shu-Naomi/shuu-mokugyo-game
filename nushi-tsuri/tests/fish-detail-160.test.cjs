// node --test tests/fish-detail-160.test.cjs
// Pixel checks use @napi-rs/canvas and the actual bundled fish sheets.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const old=require('../fish-art-252-158.js'),art=require('../fish-art-252-160.js');
const ids=['namazu','namazuAlbino','tanago','tanagoGold','kawahagi','browntrout'];
let canvas;
try{canvas=require('@napi-rs/canvas');}catch(error){
  if(error.code!=='MODULE_NOT_FOUND')throw error;
}
const pixels={skip:canvas?false:'Install @napi-rs/canvas to compare the actual art'};

test('original fish assets, yaw steps and hook contacts stay registered',()=>{
  for(const id of ids){
    assert.deepEqual(art.assets(id),old.assets(id));
    for(let step=0;step<=96;step++){
      const p=art.pose(id,7,step/16,true);
      assert.deepEqual(p,old.pose(id,7,step/16,true));
      assert.deepEqual(art.fightLip(id,p),old.fightLip(id,p));
    }
  }
});

async function sides(id){
  const image=await canvas.loadImage(path.join(__dirname,'..',art.assets(id)[0]));
  return [old,art].map(api=>{
    const ctx=canvas.createCanvas(448,224).getContext('2d');
    assert.ok(api.draw(ctx,image,id,7,0,()=>image));
    return ctx.getImageData(0,0,448,224).data;
  });
}

test('catfish relax the arch before swimming while keeping face and whiskers',pixels,async()=>{
  for(const id of ['namazu','namazuAlbino']){
    const [a,b]=await sides(id);
    for(let x=0;x<448;x++){
      let count=0,shift=0;
      for(let y=0;y<224;y++){
        const i=(448*y+x)*4;
        if(x>=302)for(let j=i;j<i+4;j++)assert.equal(a[j],b[j]);
        count+=b[i+3]-a[i+3];
        shift+=(b[i+3]-a[i+3])*y;
      }
      assert.equal(count,0,'no lost outline pixels');
      if(x===55)assert.ok(shift<0,'tail lifts');
      if(x===165)assert.ok(shift>0,'back settles');
    }
  }
});

function count(data,box,match){
  let total=0;
  for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){
    const i=(448*y+x)*4;
    if(data[i+3]>200&&match(data[i],data[i+1],data[i+2]))total++;
  }
  return total;
}

test('silver and gold bitterlings carry more dark scales along the belly, fewer up the side',pixels,async()=>{
  const dark=(r,g,b)=>r<82&&g<78&&b<80;
  for(const id of ['tanago','tanagoGold']){
    const [a,b]=await sides(id);
    for(const rect of [[201,148,221,163],[250,158,266,172]])
      assert.ok(count(b,rect,dark)>count(a,rect,dark));
    const upper=[220,126,245,146];
    assert.ok(count(b,upper,dark)<count(a,upper,dark));
  }
});

test('filefish have deeper flank shadows and brighter flecks, with the same face',pixels,async()=>{
  const [a,b]=await sides('kawahagi');
  const upper=[241,108,297,132],lower=[260,145,303,171];
  const light=(r,g)=>g>164,shadow=(r,g)=>g<80;
  assert.ok(count(b,upper,light)>count(a,upper,light));
  assert.ok(count(b,lower,shadow)>count(a,lower,shadow));
  for(let y=0;y<224;y++){
    const i=(y*448+332)*4;
    assert.deepEqual(a.subarray(i,i+4*48),b.subarray(i,i+4*48));
  }
});

test('brown trout retain red spots in moderation and a dark, spotted back',pixels,async()=>{
  const [a,b]=await sides('browntrout');
  const red=(r,g,b)=>r>122&&r>g*1.8&&r>b*1.5;
  const box=[202,119,320,148];
  const after=count(b,box,red);
  assert.ok(after>12&&after<count(a,box,red)*.7);
  assert.ok(count(b,[208,110,318,130],(r,g,b)=>r<65&&g<65&&b<55)>60);
});
